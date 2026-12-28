-- 168 - correction of load B (167): an entry holds one market fact (2026-12-28, s145).
-- The card prints one market line and check:dist asks for every confirmed market fact on the page. Load B added a second
-- market fact to two entries that had one; check:dist stopped on entry 316 (Tenviro).
-- Seed first (scripts/data/directory-v3.json): fact 6753 of entry 316 now carries the wider statement of the same page
-- («Netherlands and the rest of the EU», it was «Netherlands»); the two added facts 21817 (entry 316) and 22285 (entry 29,
-- a launch in Australia, read through a live fetch, never confirmed) leave the table. Their versions stay in the history.
-- Run AFTER npm run import:directory.
do $$
declare n integer;
begin
  select count(*) into n from directory_facts where id in (21817, 22285);
  if n <> 0 then raise exception 'one market fact: run npm run import:directory first (% of the two facts still in the table)', n; end if;

  -- the quote «Nederland en de rest van de EU» stands verbatim in the page saved on 2026-12-28
  update directory_facts set confirmed = true, confirmed_on = '2026-12-28'
   where id = 6753 and confirmed is distinct from true and value = 'Netherlands and the rest of the EU';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'one market fact: % facts confirmed, expected 1', n; end if;

  insert into directory_fact_checks (pass_date, pass, fact_id, entry_id, verdict,
   kind, label, value, detail, status, quote, evidence, source_url, source_kind, num, num_max, num_qual, unit, unit_qty,
   period, currency, price_role, basket, provided_by, fact_store, confirmed, confirmed_on, checked_on)
  select '2026-12-28', 'year-end reading 2026-12-28, correction', f.id, f.entry_id, 'changed',
         f.kind, f.label, f.value, f.detail, f.status, f.quote, f.evidence, f.source_url, f.source_kind, f.num, f.num_max, f.num_qual, f.unit, f.unit_qty,
         f.period, f.currency, f.price_role, f.basket, f.provided_by, f.fact_store, f.confirmed, f.confirmed_on, f.checked_on
    from directory_facts f where f.id = 6753
  on conflict (pass, fact_id) do nothing;
end $$;
-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-28');
