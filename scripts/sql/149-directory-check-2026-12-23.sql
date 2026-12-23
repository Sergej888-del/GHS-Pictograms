-- 149 - check:directory --only 221,288,298,324,332,355 (2026-12-23, s130): seed corrections promised in outreach wave 9
-- (letters no. 81-87, sent 2026-12-11), 46 addresses, all pages ok. Report: directory-check-2026-12-23.json (second run
-- of the day, after the evidence fixes below). 202 facts found; 21 of them were not confirmed before.
-- 1) Wave 9 promises:
--    - Strober & Partner #221: 9583 - SDS course now EUR 1285.00 per participant plus VAT (was 1275), 2027 dates.
--    - Sussex Compliance #324: 19721 new - Annual programme GBP 550 a day, minimum 6 days a year, paid monthly.
--      7027-7029: "(no VAT charged)" dropped - neither the page nor the current rate card states it; the page was
--      reworded, so the evidence follows the new wording. 7025 (fixed project fee) the same.
--    - Quality-Coach.ch #332: 19722-19725 new - the Lausanne prices from the French page (845 / 830 / 995 / 955).
--      19723 (ADR et SGH, CHF 830): the duration cell reads "1" with no unit, so the page text is "... 2027 1 830" and
--      the number reader takes "1 830" for 1830; the evidence is the whole row so the check finds this cell.
--    - iRyzyko #288: 4219 - "Darmowy dostep" is 7 days of access with no card, not a free plan; 4217 (freemium) removed;
--      19726-19729 new - Standard PLN 129 / 3 months and 459 / year, Plus PLN 199 / 749, net (FAQ on /cennik).
--    - Kompetences centrs #355: 7719, 7720 - course dates taken out of the labels (no longer on the page);
--      7724, 7725 - the page dropped the colon after "Ilgums", evidence updated.
-- 2) Businesslabels #298 (our error, fixed without a promise): 4420 perpetual_licence -> one_off_purchase. The blog page
--    shows a random set of products on every load (EUR 52,80 was there in 2 loads of 3), so 4420, 4422 and 4423 now
--    cite the product page /product/diamondlabels-25652746-76x124mm; 4422 reads "From EUR 52.80 per roll at 32+ rolls
--    (EUR 64.00 for one roll), excl. VAT". 4421 (starter kit) and 4417 (kit hardware bundle) removed - their page on
--    kleurenlabelprinter.nl now redirects to the Businesslabels home page.
-- 3) 4233 (iRyzyko governing law, Polish law): found by this check for the first time.
-- 4) Not confirmed: 7031 (Sussex rate-card PDF, "carry no VAT" - waiting for the vendor's answer) and nine facts that
--    were never found before (iRyzyko 4224, 4225; Quality-Coach terms PDF and contact pages 7174, 7188, 7189, 9249-9251,
--    9267). Nothing was confirmed before and is missing now.
-- 5) Snapshot into the directory history (s103). Must stay the last statement.
do $$
declare n integer;
begin
  update directory_facts set confirmed = true, confirmed_on = '2026-12-23'
   where confirmed is distinct from true and id in (
     9583,
     4219, 4233, 19726, 19727, 19728, 19729,
     4420, 4422, 4423,
     7025, 7027, 7028, 7029, 19721,
     19722, 19723, 19724, 19725,
     7724, 7725);
  get diagnostics n = row_count;
  if n <> 21 then raise exception 'check 2026-12-23: % facts confirmed, expected 21', n; end if;
end $$;
select * from directory_snapshot('2026-12-23');
