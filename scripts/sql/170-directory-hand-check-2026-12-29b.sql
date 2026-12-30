-- 170 - one regulation fact read again by hand in the browser (2026-12-29, s146). No seed change, no import needed.
-- Fact 3002 (entry 4, regulation "OSHA HCS 2012") says the act is "cited in the SDSpro section of the homepage".
-- Read on 2026-12-29, hidden text included: the home page names neither SDSpro nor HazCom 2012. The sentence stands
-- only in an undated news item about the purchase of SDSpro (/news/sdspro-acquisition/). A news item about the past
-- is not a statement of the rule the vendor works to. The fact loses its confirmation, so the card does not print it;
-- it stays in the table and in the history. Sergej said yes on 2026-12-29.
-- Rule of 2026-12-29: whatever names a vendor is checked twice. Owner-verified entries are not touched.
do $$
declare n integer;
begin
  select count(*) into n from directory_facts f join directory_entries e on e.id = f.entry_id
   where f.id = 3002 and f.entry_id = 4 and f.kind = 'regulation' and f.value = 'OSHA HCS 2012'
     and f.confirmed is true and e.owner_confirmed_on is null;
  if n <> 1 then raise exception 'hand check 2026-12-29b: fact 3002 is not as expected (% rows)', n; end if;

  update directory_facts set confirmed = false, confirmed_on = '2026-12-29' where id = 3002;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'hand check 2026-12-29b: % facts unconfirmed, expected 1', n; end if;

  -- the log of checks (165b): one row per fact that was read
  insert into directory_fact_checks (pass_date, pass, fact_id, entry_id, verdict,
   kind, label, value, detail, status, quote, evidence, source_url, source_kind, num, num_max, num_qual, unit, unit_qty,
   period, currency, price_role, basket, provided_by, fact_store, confirmed, confirmed_on, checked_on)
  select '2026-12-29', 'hand check 2026-12-29', f.id, f.entry_id, 'gone',
         f.kind, f.label, f.value, f.detail, f.status, f.quote, f.evidence, f.source_url, f.source_kind, f.num, f.num_max, f.num_qual, f.unit, f.unit_qty,
         f.period, f.currency, f.price_role, f.basket, f.provided_by, f.fact_store, f.confirmed, f.confirmed_on, f.checked_on
    from directory_facts f where f.id = 3002
  on conflict (pass, fact_id) do nothing;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'hand check 2026-12-29b: % rows in the log, expected 1', n; end if;
end $$;
select id, entry_id, kind, value, confirmed, confirmed_on, checked_on from directory_facts where id = 3002;
-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-29');
