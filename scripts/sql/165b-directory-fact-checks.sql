-- 165b - log of checks: what every reading of the directory found, kept pass by pass (2026-12-28, s145).
-- Sergej's rule of this day: earlier versions of earlier checks stay, for history and analysis.
-- directory_fact_history keeps the versions of a fact (value, source, confirmed) but rewrites the date of the latest
-- confirmation in place, and it holds neither the quote (evidence) nor the day of each check. This table holds them:
-- one row per fact per pass, a full copy of the fact as that pass left it, and the verdict of the reading.
-- Rows are only added: no statement in this repository updates or deletes them.
-- Apply BEFORE npm run import:directory of the load of 2026-12-28: part 2 copies the state that the import overwrites.
create table if not exists directory_fact_checks (
  id           bigint generated always as identity primary key,
  pass_date    date not null,
  pass         text not null,
  fact_id      integer not null,   -- directory_facts.id; no foreign key: a fact may leave the table, its checks stay
  entry_id     integer not null,
  verdict      text check (verdict in ('same', 'changed', 'gone', 'cannot_tell')),   -- null: a copy of the state, no reading
  kind text not null, label text, value text not null, detail text, status text, quote text,
  evidence text, source_url text not null, source_kind text,
  num numeric, num_max numeric, num_qual text, unit text, unit_qty numeric, period text, currency text,
  price_role text, basket text, provided_by text, fact_store text,
  confirmed boolean, confirmed_on date, checked_on date,
  created_at   timestamptz not null default now(),
  unique (pass, fact_id)
);
create index if not exists directory_fact_checks_fact_idx on directory_fact_checks (fact_id, pass_date);
-- Closed to anon, as the history tables are: row level security on, no policy, no grants.
alter table directory_fact_checks enable row level security;
revoke all on directory_fact_checks from anon, authenticated;

-- 2) The state before the reading of 2026-12-28: every fact as the checks up to 2026-12-27 left it
--    (quote, source, day of the last check, confirmation and its day).
insert into directory_fact_checks (pass_date, pass, fact_id, entry_id, verdict,
   kind, label, value, detail, status, quote, evidence, source_url, source_kind, num, num_max, num_qual, unit, unit_qty,
   period, currency, price_role, basket, provided_by, fact_store, confirmed, confirmed_on, checked_on)
select '2026-12-27', 'state before the year-end reading of 2026-12-28', f.id, f.entry_id, null,
         f.kind, f.label, f.value, f.detail, f.status, f.quote, f.evidence, f.source_url, f.source_kind, f.num, f.num_max, f.num_qual, f.unit, f.unit_qty,
         f.period, f.currency, f.price_role, f.basket, f.provided_by, f.fact_store, f.confirmed, f.confirmed_on, f.checked_on
  from directory_facts f
on conflict (pass, fact_id) do nothing;
select pass, count(*) as facts, count(*) filter (where confirmed) as confirmed, min(checked_on) as first_check, max(checked_on) as last_check
  from directory_fact_checks group by pass order by min(pass_date);
