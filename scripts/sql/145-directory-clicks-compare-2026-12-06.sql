-- 145-directory-clicks-compare-2026-12-06.sql — session 125 (2026-12-06)
-- Comparison shortlist (/directory/compare/): a click to a vendor from the comparison table is counted with its own
-- placement `compare`, next to card / entry / entry-hero / table / contact.
--
-- BEFORE: directory_clicks.placement accepts five values; record_directory_click turns any other value into NULL,
--         so a click from the comparison page would be stored without a placement (it is not lost).
-- AFTER:  both accept `compare`. Nothing else in the function changes: the body below is the current definition
--         (pg_get_functiondef, 2026-12-06) with `compare` added to one list. Same signature, so the grants stay
--         (EXECUTE for service_role only; anon and authenticated have none).
-- ORDER:  apply BEFORE the deploy of s125. The change only widens what is accepted, so the live site is not affected.
-- ROLLBACK: run the two statements again with `compare` taken out of both lists (rows already stored with `compare`
--         must be set to NULL first: update public.directory_clicks set placement = null where placement = 'compare').
--
-- REPORT (clicks from the comparison page, data-centre networks left out):
--   select e.title, count(*) as clicks, count(distinct c.visitor_id) as visitors
--   from public.directory_clicks c join public.directory_entries e on e.id = c.entry_id
--   where c.placement = 'compare'
--     and (c.asn is null or c.asn not in (45102, 37963, 45090, 132203, 16509, 14618, 15169, 396982, 8075))
--   group by e.title order by clicks desc;

alter table public.directory_clicks
  drop constraint directory_clicks_placement_check,
  add constraint directory_clicks_placement_check
    check (placement is null or placement in ('card', 'entry', 'entry-hero', 'table', 'contact', 'compare'));

create or replace function public.record_directory_click(
  p_category    text,
  p_slug        text,
  p_link_kind   text,
  p_placement   text,
  p_visitor     uuid,
  p_page        text   default null,
  p_target_host text   default null,
  p_country     text   default null,
  p_asn         bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_kind    text := lower(trim(coalesce(p_link_kind, '')));
  v_place   text := nullif(lower(trim(coalesce(p_placement, ''))), '');
  v_page    text := nullif(left(coalesce(p_page, ''), 200), '');
  v_host    text := nullif(left(lower(trim(coalesce(p_target_host, ''))), 100), '');
  v_country text := nullif(upper(trim(coalesce(p_country, ''))), '');
  v_asn     bigint := case when p_asn between 0 and 4294967295 then p_asn else null end;
  v_today   timestamptz := date_trunc('day', now());
  v_entry   integer;
  v_n       int;
begin
  if p_visitor is null or p_category is null or p_slug is null then
    return jsonb_build_object('ok', false, 'reason', 'bad_request');
  end if;
  if v_kind not in ('website', 'contact') then
    return jsonb_build_object('ok', false, 'reason', 'unknown_kind');
  end if;
  if v_place is not null and v_place not in ('card', 'entry', 'entry-hero', 'table', 'contact', 'compare') then
    v_place := null;
  end if;
  if v_host is not null and v_host !~ '^[a-z0-9.-]+$' then
    v_host := null;
  end if;
  if v_country is not null and v_country !~ '^[A-Z0-9]{2}$' then
    v_country := null;
  end if;

  select id into v_entry from public.directory_entries
    where category = p_category and slug = p_slug;
  if v_entry is null then
    return jsonb_build_object('ok', false, 'reason', 'unknown_entry');
  end if;

  select count(*) into v_n from public.directory_clicks
    where visitor_id = p_visitor and created_at >= v_today;
  if v_n >= 60 then
    return jsonb_build_object('ok', true, 'counted', false, 'reason', 'rate_limited');
  end if;

  if exists (select 1 from public.directory_clicks
             where visitor_id = p_visitor and entry_id = v_entry and link_kind = v_kind
               and created_at >= now() - interval '30 seconds') then
    return jsonb_build_object('ok', true, 'counted', false, 'reason', 'duplicate');
  end if;

  insert into public.directory_clicks (entry_id, link_kind, placement, target_host, page, country, asn, visitor_id)
    values (v_entry, v_kind, v_place, v_host, v_page, v_country, v_asn, p_visitor);
  return jsonb_build_object('ok', true, 'counted', true);
end;
$function$;
