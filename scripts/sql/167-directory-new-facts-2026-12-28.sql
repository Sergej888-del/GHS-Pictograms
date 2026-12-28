-- 167 - year-end reading of 2026-12-28, load B: the facts the reading found new, and entry 218 read again (s145).
-- Seed first (scripts/data/directory-v3.json): 2815 facts are new (ids 19892-22706) on the cards of 356 live entries;
-- a card holds 12 prices at most. Facts the validators of the import did not accept (127) wait for hand coding
-- and are not in the seed. Entry 218 (TÜV SÜD): its pages were saved again in German the same day, 9 facts that
-- could not be read from the translated copies stand. Run AFTER npm run import:directory.
-- Owner-verified entries (28, 113, 116, 148, 398) get no new fact. Nothing is deleted.
do $$
declare n integer;
begin
  select count(*) into n from directory_facts where id between 19892 and 22706;
  if n <> 2815 then raise exception 'load B: run npm run import:directory first (% new facts in the table, expected 2815)', n; end if;
  select count(*) into n from directory_facts f join directory_entries e on e.id = f.entry_id
   where e.tier <> 'listed' and (f.id between 19892 and 22706 or f.id in (2714, 2715, 2716, 2718, 2853, 6491, 6492, 6494, 9559));
  if n <> 0 then raise exception 'load B: % facts belong to owner-verified entries', n; end if;

  -- 1) 2355 new facts whose quote stands verbatim in a page saved on 2026-12-28 (ids 19892-22246).
  --    The other 460 new facts stay unconfirmed: read through a live fetch, stating an absence, or a quote on liability
  --    (95 new ones: they print only after a person has looked at the document and the quote).
  update directory_facts set confirmed = true, confirmed_on = '2026-12-28'
   where confirmed is distinct from true and id between 19892 and 22246;
  get diagnostics n = row_count;
  if n <> 2355 then raise exception 'load B: % new facts confirmed, expected 2355', n; end if;

  -- 2) entry 218: 8 confirmed facts read again from the German pages saved the same day: only the date changes.
  update directory_facts set confirmed_on = '2026-12-28'
   where confirmed = true and id in (2714, 2715, 2716, 2718, 2853, 6491, 6492, 6494);
  get diagnostics n = row_count;
  if n <> 8 then raise exception 'load B: % facts of entry 218 dated, expected 8', n; end if;

  -- 3) the second reading of entry 218 in the log of checks (165b): its own pass, the rows of the first stay.
  insert into directory_fact_checks (pass_date, pass, fact_id, entry_id, verdict,
   kind, label, value, detail, status, quote, evidence, source_url, source_kind, num, num_max, num_qual, unit, unit_qty,
   period, currency, price_role, basket, provided_by, fact_store, confirmed, confirmed_on, checked_on)
  select '2026-12-28', 'year-end reading 2026-12-28, pages saved again', f.id, f.entry_id, 'same',
         f.kind, f.label, f.value, f.detail, f.status, f.quote, f.evidence, f.source_url, f.source_kind, f.num, f.num_max, f.num_qual, f.unit, f.unit_qty,
         f.period, f.currency, f.price_role, f.basket, f.provided_by, f.fact_store, f.confirmed, f.confirmed_on, f.checked_on
    from directory_facts f where f.id in (2714, 2715, 2716, 2718, 2853, 6491, 6492, 6494, 9559)
  on conflict (pass, fact_id) do nothing;
  get diagnostics n = row_count;
  if n <> 9 then raise exception 'load B: % rows in the log of checks, expected 9', n; end if;
end $$;
select setval('directory_facts_id_seq', (select max(id) from directory_facts));
-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-28');
