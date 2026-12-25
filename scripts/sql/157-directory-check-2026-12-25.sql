-- 157 - check:directory --only 64,175,215,281,399,400,401 (2026-12-25, s140): three new independent consultants and the
-- services that were missing on the cards of AidPro, Alchemy, Petra Laacks and Konsiglio. 45 addresses, all pages ok.
-- Report: directory-check-2026-12-25-run1.json: 134 of 140 facts found, 72 of them were not confirmed before.
-- 1) New entries: ALR InSight #399, Midwest Chemical Safety #400, Denehurst Chemical Safety #401: 19740-19810, all facts
--    that carry evidence (60).
-- 2) Old facts, found for the first time (12): Alchemy 5883, 5886; AidPro 6308, 6311, 6312, 13459; Laacks 6468;
--    Konsiglio 4152, 4155, 13551, 13552, 19341.
-- 3) Three facts of the first run were not found because of our evidence, and it follows the page now (second run,
--    --only 64,215): 6470 and 6471 (Laacks: the sentence goes on, or ends without a full stop), 5882 (Alchemy: the same;
--    the page also names the US and Canada, so the fact names them too).
-- 4) Not confirmed: 814 and 815 (Alchemy: the page names the US and Canada, but neither OSHA nor WHMIS; 5882 covers both
--    countries), 9543 (Laacks: the e-mail address is not in the text of the page), and the facts without evidence.
-- 5) Snapshot into the directory history (s103). Must stay the last statement.
do $$
declare n integer;
begin
  update directory_facts set confirmed = true, confirmed_on = '2026-12-25'
   where confirmed is distinct from true and evidence is not null and (
     id between 19740 and 19810
     or id in (5882, 5883, 5886, 6308, 6311, 6312, 13459, 6468, 6470, 6471, 4152, 4155, 13551, 13552, 19341));
  get diagnostics n = row_count;
  if n <> 75 then raise exception 'check 2026-12-25: % facts confirmed, expected 75', n; end if;
end $$;
select * from directory_snapshot('2026-12-25');
