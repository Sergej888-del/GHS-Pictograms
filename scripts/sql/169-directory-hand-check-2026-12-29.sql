-- 169 - seven entries read again by hand in the browser (2026-12-29, s146).
-- Seed first (scripts/data/directory-v3.json): entry 129 (Chemscape) is live again - it was closed on 2026-10-18 on a
-- misread banner; entries 54 (Haz-Map) and 223 (invitro-connect) stay closed with a corrected description and a successor;
-- the reasons of the not-listed entries 105 (Molhaven), 135 (GHS-expert) and 179 (SDS Xperts) follow the pages as they
-- stand; entry 181 (SYSPRO) carries the new address of its page. The seed changes no fact, it only re-dates the 20 facts
-- of entry 129 (checked_on). Run AFTER npm run import:directory.
-- Entry 129: the service page and the terms of use were read on 2026-12-29, hidden text included. 19 of its 20 facts
-- stand. Fact 1540 (jurisdiction "EU CLP") is not stated any more: the page names neither CLP nor the EU nor REACH.
-- It loses its confirmation, so the card does not print it; it stays in the table and in the history.
-- Rule of 2026-12-29: whatever names a vendor is checked twice. Owner-verified entries are not touched.
do $$
declare n integer;
begin
  select count(*) into n from directory_entries
   where (id = 129 and state = 'live' and tier = 'listed') or (id in (54, 223) and state = 'closed' and successor is not null);
  if n <> 3 then raise exception 'hand check 2026-12-29: run npm run import:directory first (% of 3 entries as expected)', n; end if;
  select count(*) into n from directory_facts where entry_id = 129 and checked_on = '2026-12-29';
  if n <> 20 then raise exception 'hand check 2026-12-29: entry 129 holds % facts dated 2026-12-29, expected 20', n; end if;

  -- the 19 facts found on the pages today
  update directory_facts set confirmed = true, confirmed_on = '2026-12-29' where entry_id = 129 and id <> 1540;
  get diagnostics n = row_count;
  if n <> 19 then raise exception 'hand check 2026-12-29: % facts confirmed, expected 19', n; end if;

  -- the one fact the page does not state
  update directory_facts set confirmed = false, confirmed_on = '2026-12-29' where entry_id = 129 and id = 1540;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'hand check 2026-12-29: % facts unconfirmed, expected 1', n; end if;

  -- the log of checks (165b): one row per fact that was read
  insert into directory_fact_checks (pass_date, pass, fact_id, entry_id, verdict,
   kind, label, value, detail, status, quote, evidence, source_url, source_kind, num, num_max, num_qual, unit, unit_qty,
   period, currency, price_role, basket, provided_by, fact_store, confirmed, confirmed_on, checked_on)
  select '2026-12-29', 'hand check 2026-12-29', f.id, f.entry_id, case when f.id = 1540 then 'gone' else 'same' end,
         f.kind, f.label, f.value, f.detail, f.status, f.quote, f.evidence, f.source_url, f.source_kind, f.num, f.num_max, f.num_qual, f.unit, f.unit_qty,
         f.period, f.currency, f.price_role, f.basket, f.provided_by, f.fact_store, f.confirmed, f.confirmed_on, f.checked_on
    from directory_facts f where f.entry_id = 129
  on conflict (pass, fact_id) do nothing;
  get diagnostics n = row_count;
  if n <> 20 then raise exception 'hand check 2026-12-29: % rows in the log, expected 20', n; end if;
end $$;
select id, kind, value, confirmed, confirmed_on from directory_facts where entry_id = 129 order by id;
-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-29');
