-- 156-consultant-profiles.sql (s140): profiles that independent consultants fill in themselves.
-- Two tables: the card (readable by everyone only when status = 'published') and the private part (e-mail, the key of the
-- personal link; closed). The only ways in: submit_consultant_profile() and consultant_profile_action(), service_role only,
-- called by functions/api/consultant-profile.ts. Also: the question «where may the consultant work» in customer requests.
-- Rollback: drop function public.consultant_profile_action(text, text, jsonb); drop function public.submit_consultant_profile(jsonb, uuid, text, text);
--           drop table public.consultant_profile_private; drop table public.consultant_profiles;
--           alter table public.service_requests drop column consultant_area;  (then submit_service_request from 155)

begin;

create table public.consultant_profiles (
  id               bigint generated always as identity primary key,
  created_at       timestamptz not null default now(),
  confirmed_on     date not null default current_date,
  status           text not null default 'new' check (status in ('new','confirmed','published','hidden')),
  name             text not null check (length(name) between 2 and 60),
  country          text not null check (length(country) between 2 and 60),
  practice         text not null check (practice in ('alone','small')),
  link             text not null check (link ~ '^https://[^[:space:]]+$' and length(link) <= 200),
  services         text[] not null check (cardinality(services) between 1 and 9 and services <@ array[
                     'sds_writing','sds_review','sds_translation','classification','label','pcn_ufi','registration','transport','training']),
  markets          text[] not null check (cardinality(markets) between 1 and 9 and markets <@ array[
                     'eu','gb','us','ca','tr','cn','au','in','other']),
  languages        text not null check (length(languages) between 2 and 120),
  since_year       int check (since_year between 1960 and 2100),
  price            text check (length(price) <= 60),
  turnaround       text check (length(turnaround) <= 60),
  proofs           text[] not null default '{}' check (cardinality(proofs) <= 3),
  wants_requests   boolean not null default false,
  link_checked_on  date,
  check_kind       text check (check_kind in ('case','by_hand')),
  check_on         date,
  published_on     date,
  check ((check_kind is null) = (check_on is null)),
  check (status <> 'published' or (link_checked_on is not null and published_on is not null))
);

create table public.consultant_profile_private (
  profile_id         bigint primary key references public.consultant_profiles(id) on delete cascade,
  email              text not null unique check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  token_hash         text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  link_code          text not null,
  visitor_id         uuid not null,
  consent_at         timestamptz not null default now(),
  requests_at        timestamptz,
  email_confirmed_at timestamptz,
  link_claimed_at    timestamptz,
  case_attempts      int not null default 0
);

alter table public.consultant_profiles enable row level security;
alter table public.consultant_profile_private enable row level security;
revoke all on public.consultant_profiles, public.consultant_profile_private from public, anon, authenticated;
create policy "published cards" on public.consultant_profiles for select to anon, authenticated using (status = 'published');
grant select on public.consultant_profiles to anon, authenticated;

comment on table public.consultant_profiles is 'Cards that consultants fill in themselves. Everyone reads published rows only.';
comment on table public.consultant_profile_private is 'E-mail and personal link of a consultant. Closed: service_role only.';

create function public.submit_consultant_profile(p jsonb, p_visitor uuid, p_token_hash text, p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_status text; v_email text := lower(trim(p->>'email'));
begin
  if p_visitor is null or (p->>'consent') is distinct from 'true' then
    return jsonb_build_object('ok', false, 'reason', 'no_consent');
  end if;
  delete from consultant_profiles where status = 'new' and created_at < now() - interval '7 days';
  select c.id, c.status into v_id, v_status
    from consultant_profile_private x join consultant_profiles c on c.id = x.profile_id where x.email = v_email;
  if v_status = 'new' then
    delete from consultant_profiles where id = v_id;
  elsif v_id is not null then
    update consultant_profile_private set token_hash = p_token_hash where profile_id = v_id;
    return jsonb_build_object('ok', true, 'id', v_id, 'existing', true);
  end if;
  insert into consultant_profiles (name, country, practice, link, services, markets, languages, since_year, price, turnaround, proofs, wants_requests)
  values (trim(p->>'name'), trim(p->>'country'), p->>'practice', p->>'link',
          array(select jsonb_array_elements_text(p->'services')), array(select jsonb_array_elements_text(p->'markets')),
          trim(p->>'languages'), (p->>'since_year')::int, nullif(trim(p->>'price'), ''), nullif(trim(p->>'turnaround'), ''),
          array(select jsonb_array_elements_text(p->'proofs')), coalesce((p->>'wants_requests')::boolean, false))
  returning id into v_id;
  insert into consultant_profile_private (profile_id, email, token_hash, link_code, visitor_id, requests_at)
  values (v_id, v_email, p_token_hash, p_code, p_visitor, case when (p->>'wants_requests')::boolean then now() end);
  return jsonb_build_object('ok', true, 'id', v_id, 'existing', false);
exception when check_violation or not_null_violation or invalid_text_representation or invalid_parameter_value then
  return jsonb_build_object('ok', false, 'reason', 'bad_input');
end $$;

-- One personal link, six actions: open, confirm, placed, update, case, delete. Always answers with the state after the action.
create function public.consultant_profile_action(p_token_hash text, p_action text, p jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c consultant_profiles; x consultant_profile_private;
begin
  select * into x from consultant_profile_private where token_hash = p_token_hash for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_found'); end if;
  select * into c from consultant_profiles where id = x.profile_id for update;

  if p_action = 'delete' then
    delete from consultant_profiles where id = c.id;
    return jsonb_build_object('ok', true, 'id', c.id, 'deleted', true);
  elsif p_action = 'confirm' then
    if x.email_confirmed_at is null then
      update consultant_profile_private set email_confirmed_at = now() where profile_id = c.id;
      update consultant_profiles set status = 'confirmed', confirmed_on = current_date,
             link_checked_on = case when (p->>'link_ok')::boolean then current_date end where id = c.id;
    end if;
  elsif p_action <> 'open' and x.email_confirmed_at is null then
    return jsonb_build_object('ok', false, 'reason', 'not_confirmed');
  elsif p_action = 'placed' then
    update consultant_profile_private set link_claimed_at = now() where profile_id = c.id;
  elsif p_action = 'case' then
    if c.check_on is not null or x.case_attempts >= 3 or x.case_attempts <> (p->>'attempt')::int then
      return jsonb_build_object('ok', false, 'reason', 'case_closed');
    end if;
    update consultant_profile_private set case_attempts = case_attempts + 1 where profile_id = c.id;
    if (p->>'passed')::boolean then
      update consultant_profiles set check_kind = 'case', check_on = current_date where id = c.id;
    end if;
  elsif p_action = 'update' then
    if p->>'link' <> c.link then
      update consultant_profile_private set link_claimed_at = null where profile_id = c.id;
    end if;
    update consultant_profile_private
       set requests_at = case when (p->>'wants_requests')::boolean then coalesce(requests_at, now()) end where profile_id = c.id;
    update consultant_profiles set
      name = trim(p->>'name'), country = trim(p->>'country'), practice = p->>'practice', link = p->>'link',
      services = array(select jsonb_array_elements_text(p->'services')), markets = array(select jsonb_array_elements_text(p->'markets')),
      languages = trim(p->>'languages'), since_year = (p->>'since_year')::int,
      price = nullif(trim(p->>'price'), ''), turnaround = nullif(trim(p->>'turnaround'), ''),
      proofs = array(select jsonb_array_elements_text(p->'proofs')), wants_requests = coalesce((p->>'wants_requests')::boolean, false),
      link_checked_on = case when p->>'link' = c.link then link_checked_on when (p->>'link_ok')::boolean then current_date end,
      status = 'confirmed', confirmed_on = current_date
    where id = c.id;
  elsif p_action <> 'open' then
    return jsonb_build_object('ok', false, 'reason', 'bad_input');
  end if;

  select * into x from consultant_profile_private where token_hash = p_token_hash;
  select * into c from consultant_profiles where id = x.profile_id;
  return jsonb_build_object('ok', true, 'id', c.id, 'profile', to_jsonb(c), 'email', x.email, 'code', x.link_code,
    'email_confirmed', x.email_confirmed_at is not null, 'link_claimed', x.link_claimed_at is not null, 'attempts', x.case_attempts);
exception when check_violation or not_null_violation or invalid_text_representation or invalid_parameter_value then
  return jsonb_build_object('ok', false, 'reason', 'bad_input');
end $$;

revoke all on function public.submit_consultant_profile(jsonb, uuid, text, text) from public, anon, authenticated;
revoke all on function public.consultant_profile_action(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.submit_consultant_profile(jsonb, uuid, text, text) to service_role;
grant execute on function public.consultant_profile_action(text, text, jsonb) to service_role;

-- Customer requests: where may the consultant work? The function of 155 with one more field.
alter table public.service_requests add column consultant_area text not null default 'any'
  check (consultant_area in ('any','eea','same_country'));

create or replace function public.submit_service_request(p jsonb, p_visitor uuid)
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
                                customer_role, composition, description, share_outside, consultant_area)
  values (array(select jsonb_array_elements_text(p->'services')), array(select jsonb_array_elements_text(p->'markets')),
          nullif(trim(p->>'languages'), ''), p->>'products', p->>'product_type', p->>'deadline',
          p->>'customer_role', p->>'composition', trim(p->>'description'), coalesce((p->>'share_outside')::boolean, false),
          coalesce(p->>'consultant_area', 'any'))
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

-- After a person has seen the code on the page of the consultant (N = number of the profile):
--   update public.consultant_profiles set link_checked_on = current_date, published_on = current_date, status = 'published'
--    where id = N and status = 'confirmed';
-- Then build and push: the card is read at build time.
