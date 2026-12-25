-- 155-service-requests.sql (s140): customer requests for SDS and GHS work.
-- Two tables: the work (may be shown to consultants) and the contact details (never shown to them).
-- Both are closed: RLS on, no policies, no grants. The only way in is submit_service_request(), service_role only,
-- called by the site function after the Turnstile check.
-- Rollback: drop function public.submit_service_request(jsonb, uuid);
--           drop table public.service_request_contacts; drop table public.service_requests;

begin;

create table public.service_requests (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  status        text not null default 'new'
                check (status in ('new','open','choosing','matched','closed','rejected')),
  services      text[] not null check (cardinality(services) between 1 and 7 and services <@ array[
                  'sds_new','sds_update','sds_review','sds_translation','classification','label','pcn_ufi']),
  markets       text[] not null check (cardinality(markets) between 1 and 8 and markets <@ array[
                  'eu','gb','us','ca','tr','cn','au','other']),
  languages     text check (length(languages) <= 200),
  products      text not null check (products in ('1','2_5','6_20','21_100','over_100')),
  product_type  text not null check (product_type in ('candles_fragrance','cleaning','paints_adhesives','industrial','other')),
  deadline      text not null check (deadline in ('3_days','5_days','10_days','flexible')),
  customer_role text not null check (customer_role in ('manufacturer','importer','reseller','other')),
  composition   text not null check (composition in ('full','partial','none')),
  description   text not null check (length(description) between 20 and 1000),
  share_outside boolean not null default false
);

create table public.service_request_contacts (
  request_id    bigint primary key references public.service_requests(id) on delete cascade,
  name          text not null check (length(name) between 2 and 80),
  company       text not null check (length(company) between 2 and 120),
  country       text not null check (length(country) between 2 and 60),
  email         text not null check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  visitor_id    uuid not null,
  consent_at    timestamptz not null default now(),
  delete_after  date not null default (current_date + 180)
);
create index service_request_contacts_visitor_idx on public.service_request_contacts (visitor_id, consent_at);

alter table public.service_requests enable row level security;
alter table public.service_request_contacts enable row level security;
revoke all on public.service_requests, public.service_request_contacts from public, anon, authenticated;

comment on table public.service_requests is 'Customer requests, without contact details. Closed: service_role only.';
comment on table public.service_request_contacts is 'Contact details of customers. Passed on only to the consultant whom the customer chooses. Delete after delete_after.';

create function public.submit_service_request(p jsonb, p_visitor uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if p_visitor is null or (p->>'consent') is distinct from 'true' then
    return jsonb_build_object('ok', false, 'reason', 'no_consent');
  end if;
  if (select count(*) from service_request_contacts
      where visitor_id = p_visitor and consent_at > now() - interval '1 day') >= 3 then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;
  insert into service_requests (services, markets, languages, products, product_type, deadline,
                                customer_role, composition, description, share_outside)
  values (array(select jsonb_array_elements_text(p->'services')), array(select jsonb_array_elements_text(p->'markets')),
          nullif(trim(p->>'languages'), ''), p->>'products', p->>'product_type', p->>'deadline',
          p->>'customer_role', p->>'composition', trim(p->>'description'), coalesce((p->>'share_outside')::boolean, false))
  returning id into v_id;
  insert into service_request_contacts (request_id, name, company, country, email, visitor_id)
  values (v_id, trim(p->>'name'), trim(p->>'company'), trim(p->>'country'), lower(trim(p->>'email')), p_visitor);
  return jsonb_build_object('ok', true, 'id', v_id);
exception when check_violation or not_null_violation or invalid_text_representation or invalid_parameter_value then
  return jsonb_build_object('ok', false, 'reason', 'bad_input');
end $$;
revoke all on function public.submit_service_request(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.submit_service_request(jsonb, uuid) to service_role;

commit;
