-- 148 - check:directory --only 370,388 (2026-12-09, s128): Data Sheet Solutions #370 and Kalium Solutions #388,
-- 16 addresses, all pages ok. Report: directory-check-2026-12-09.json.
-- 1) 8077 - Data Sheet Solutions, SDS Autopilot 100-450 chemicals, "$6.50": on the pricing page since October, never
--    found. check-directory.ts read the table cell run "100-450 $6.50 500-950" as one number "6.50500" (a space before a
--    three-digit group was taken for a thousands separator). The rule is fixed in the script (normNumbers); the fact is
--    unchanged. Promised in outreach letter no. 79.
-- 2) 8043 - Data Sheet Solutions founding year: the About page now reads "family owned business started in 2018"
--    (it read 2017 on 2026-10-18). The seed follows the page: value "Founded in 2018", num 2018, new evidence.
-- 3) Not confirmed, on purpose:
--    - 8519 (price "From CAD 225 per month ...") and 8509 (interface in French, English and Spanish) - Kalium's own
--      statements in its replies of 8 and 9 December 2026. The page still names neither; both print with
--      "stated by the vendor" and carry no evidence, so no re-check can confirm them from the bare "225".
--      The number itself stays watched by 8517 (pricing_model, evidence "225", confirmed).
--    - 8495 (Kalium founded 2015): no Kalium page names the year any more (checked by hand, EN and FR); stays false,
--      and the year is taken out of the entry description.
-- 4) Snapshot into the directory history (s103). Must stay the last statement.
do $$
declare n integer;
begin
  update directory_facts set confirmed = true, confirmed_on = '2026-12-09'
   where confirmed is distinct from true and id in (8043, 8077);
  get diagnostics n = row_count;
  if n <> 2 then raise exception 'check 2026-12-09: % facts confirmed, expected 2', n; end if;
end $$;
select * from directory_snapshot('2026-12-09');
