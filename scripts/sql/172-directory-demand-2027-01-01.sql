-- 172-directory-demand-2027-01-01.sql
-- Session 149. What visitors look for in the directory. Applied on 01.01.2027 as migration directory_demand_s149.
--
-- BEFORE: the directory recorded one thing, the click to a vendor (directory_clicks). The filters a visitor set,
--         the words typed into the search box and the listings put side by side on /directory/compare/ left no trace.
-- AFTER:  table directory_demand and function record_directory_demand(), callable by service_role only.
--         Written by functions/api/directory-signal.ts, sent by src/lib/directoryDemandClient.ts.
--
-- WHAT A ROW HOLDS: kind (filter | compare), the directory page, the filters as the page names them, the search words,
--         the listings compared, how many listings were left on the page, the country and the network number that
--         Cloudflare reports, and the daily visitor key of the click counter.
-- WHAT IT DOES NOT HOLD: no IP address, no user agent, no identifier that lasts beyond one day. An e-mail address typed
--         into the search box is dropped. /privacy/ says the same: change the scheme, change the text there.
--
-- ROLLBACK: drop function public.record_directory_demand(text, text, text[], jsonb, text, integer, uuid, text, bigint);
--           drop table public.directory_demand;
--
-- READING IT (examples):
--   -- what is searched for, by country of the visitor
--   select country, query_norm, count(*) as n, count(distinct visitor_id) as visitor_days
--   from public.directory_demand where kind = 'filter' and query_norm is not null
--   group by 1, 2 order by visitor_days desc, n desc limit 100;
--   -- which filters are used
--   select f.key, f.value, count(*) as n, count(distinct d.visitor_id) as visitor_days
--   from public.directory_demand d, jsonb_each_text(d.filters - 'source') f where d.kind = 'filter'
--   group by 1, 2 order by visitor_days desc;
--   -- which listings are compared with which
--   select a.s as listing, b.s as compared_with, count(distinct d.id) as comparisons
--   from public.directory_demand d, unnest(d.entries) a(s), unnest(d.entries) b(s)
--   where d.kind = 'compare' and a.s < b.s group by 1, 2 order by comparisons desc;

create table public.directory_demand (
  id          bigint generated always as identity primary key,
  kind        text        not null,
  page        text        not null,
  entries     text[],
  filters     jsonb       not null default '{}'::jsonb,
  query       text,
  query_norm  text,
  results     integer,
  country     text,
  asn         bigint,
  visitor_id  uuid        not null,
  created_at  timestamptz not null default now(),
  constraint directory_demand_kind_chk    check (kind in ('filter', 'compare')),
  constraint directory_demand_page_chk    check (page like '/directory/%' and length(page) <= 200),
  constraint directory_demand_entries_chk check (entries is null or cardinality(entries) between 2 and 12),
  constraint directory_demand_filters_chk check (jsonb_typeof(filters) = 'object' and length(filters::text) <= 1000),
  constraint directory_demand_query_chk   check (query is null or length(query) between 2 and 120),
  constraint directory_demand_results_chk check (results is null or results between 0 and 2000),
  constraint directory_demand_country_chk check (country is null or country ~ '^[A-Z0-9]{2}$'),
  constraint directory_demand_asn_chk     check (asn is null or asn between 0 and 4294967295),
  constraint directory_demand_shape_chk   check (
    (kind = 'compare' and entries is not null and query is null)
    or (kind = 'filter' and entries is null and (filters - 'source' <> '{}'::jsonb or query is not null)))
);
comment on table public.directory_demand is
  'What visitors look for in the directory: filters, search words, comparisons (s149). Closed to anon; written only through record_directory_demand().';
create index directory_demand_created_idx     on public.directory_demand (created_at);
create index directory_demand_visitor_day_idx on public.directory_demand (visitor_id, created_at);
alter table public.directory_demand enable row level security;

create or replace function public.record_directory_demand(
  p_kind    text,
  p_page    text,
  p_entries text[]  default null,
  p_filters jsonb   default null,
  p_query   text    default null,
  p_results integer default null,
  p_visitor uuid    default null,
  p_country text    default null,
  p_asn     bigint  default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_kind    text := lower(trim(coalesce(p_kind, '')));
  v_page    text := left(coalesce(p_page, ''), 200);
  v_entries text[];
  v_filters jsonb := '{}'::jsonb;
  v_q       text := nullif(left(regexp_replace(trim(coalesce(p_query, '')), '\s+', ' ', 'g'), 120), '');
  v_norm    text;
  v_results integer := case when p_results between 0 and 2000 then p_results else null end;
  v_country text := nullif(upper(trim(coalesce(p_country, ''))), '');
  v_asn     bigint := case when p_asn between 0 and 4294967295 then p_asn else null end;
  v_today   timestamptz := date_trunc('day', now());
  v_n       int;
  v_prev    bigint;
  k         text;
  v         text;
begin
  if p_visitor is null or v_kind not in ('filter', 'compare') or v_page not like '/directory/%' then
    return jsonb_build_object('ok', false, 'reason', 'bad_request');
  end if;
  if v_country is not null and v_country !~ '^[A-Z0-9]{2}$' then
    v_country := null;
  end if;

  -- Filters: the keys the page has and short values. Anything else is dropped, not stored.
  if p_filters is not null and jsonb_typeof(p_filters) = 'object' then
    for k, v in select key, value from jsonb_each_text(p_filters) loop
      if k in ('juris', 'geo', 'ops', 'tier', 'section', 'svc', 'regime', 'named', 'source')
         and v ~ '^[A-Za-z0-9:@_.+-]{1,40}$' then
        v_filters := v_filters || jsonb_build_object(k, v);
      end if;
    end loop;
  end if;

  if v_kind = 'compare' then
    -- Listings that exist, each once, in alphabetical order: the same set is the same row whatever order it came in.
    select array_agg(s order by s) into v_entries
    from (select distinct s from unnest((coalesce(p_entries, '{}'))[1:12]) as t(s)
          where s ~ '^[a-z0-9][a-z0-9-]{0,99}$'
            and exists (select 1 from public.directory_entries e where e.slug = s)) u;
    if v_entries is null or cardinality(v_entries) < 2 then
      return jsonb_build_object('ok', false, 'reason', 'too_few_entries');
    end if;
    v_q := null;
  else
    -- An e-mail address typed into a search box is not a search. It is not stored.
    if v_q is not null and (length(v_q) < 2 or position('@' in v_q) > 0) then
      v_q := null;
    end if;
    if v_filters - 'source' = '{}'::jsonb and v_q is null then
      return jsonb_build_object('ok', false, 'reason', 'empty');
    end if;
  end if;
  v_norm := lower(v_q);

  select count(*) into v_n from public.directory_demand
    where visitor_id = p_visitor and created_at >= v_today;
  if v_n >= 60 then
    return jsonb_build_object('ok', true, 'counted', false, 'reason', 'rate_limited');
  end if;

  -- The same state of the same page by the same visitor on the same day is one row.
  if exists (select 1 from public.directory_demand d
             where d.visitor_id = p_visitor and d.created_at >= v_today and d.kind = v_kind and d.page = v_page
               and d.entries is not distinct from v_entries
               and d.filters - 'source' = v_filters - 'source'
               and d.query_norm is not distinct from v_norm) then
    return jsonb_build_object('ok', true, 'counted', false, 'reason', 'duplicate');
  end if;

  -- A longer version of words typed a moment ago replaces them: "sds au" and then "sds authoring" is one search.
  if v_kind = 'filter' and v_norm is not null then
    select d.id into v_prev from public.directory_demand d
      where d.visitor_id = p_visitor and d.kind = 'filter' and d.page = v_page
        and d.created_at >= now() - interval '10 minutes'
        and d.query_norm is not null and length(d.query_norm) < length(v_norm)
        and left(v_norm, length(d.query_norm)) = d.query_norm
        and d.filters - 'source' = v_filters - 'source'
      order by d.created_at desc limit 1;
    if v_prev is not null then
      update public.directory_demand
        set query = v_q, query_norm = v_norm, results = v_results, created_at = now()
        where id = v_prev;
      return jsonb_build_object('ok', true, 'counted', true, 'reason', 'extended');
    end if;
  end if;

  insert into public.directory_demand (kind, page, entries, filters, query, query_norm, results, country, asn, visitor_id)
    values (v_kind, v_page, v_entries, v_filters, v_q, v_norm, v_results, v_country, v_asn, p_visitor);
  return jsonb_build_object('ok', true, 'counted', true);
end;
$function$;

revoke execute on function public.record_directory_demand(text, text, text[], jsonb, text, integer, uuid, text, bigint) from public, anon, authenticated;
grant  execute on function public.record_directory_demand(text, text, text[], jsonb, text, integer, uuid, text, bigint) to service_role;

-- Guard: nobody but service_role may call the function, and the table has no policy for anybody.
do $$
declare n int;
begin
  select count(*) into n from information_schema.routine_privileges
    where specific_schema = 'public' and routine_name = 'record_directory_demand'
      and grantee in ('anon', 'authenticated', 'PUBLIC') and privilege_type = 'EXECUTE';
  if n <> 0 then raise exception 'record_directory_demand: % EXECUTE grants left for anon/authenticated/PUBLIC, expected 0', n; end if;
  select count(*) into n from pg_policies where schemaname = 'public' and tablename = 'directory_demand';
  if n <> 0 then raise exception 'directory_demand: % policies, expected 0', n; end if;
end $$;
