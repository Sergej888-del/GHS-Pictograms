-- 140 - Chemply (chemply.co, Lisbon; entry 398, new listing in authoring-services-consultants / sds-authoring-eu), 2026-12-04 (s117).
-- The vendor suggested itself through the directory form (tool_feedback #12, 30 Oct 2026, hello@chemply.co).
-- The entry and its 77 facts come from scripts/data/directory-v3.json (npm run import:directory); 2 private facts from
-- ghs-research/directory-research.json (npm run import:research). Builder: Claude outputs/s117-chemply/build_chemply.py.
-- Every evidence below was found on 2026-12-04 in the HTML of its source page on chemply.co, read in the browser pane
-- with the same text extraction and match as scripts/check-directory.ts (prices with priceFound, quotes with normWords). 66 facts.
-- Facts without evidence (deployment 'service', not_stated contract flags, ai_status not_stated) stay unconfirmed, as for every other vendor.
-- No AI claim on any of the 30 chemply.co pages read on 2026-12-04.
-- Run AFTER the import.
update public.directory_facts set confirmed = true, confirmed_on = '2026-12-04'
where entry_id = 398 and id in (
  18192, 18193, 18194, 18195, 18196, 18197, 18198, 18199, 18200, 18201, 18202, 18203,
  18204, 18205, 18207, 18208, 18209, 18210, 18211, 18212, 18213, 18214, 18215, 18216,
  18217, 18218, 18219, 18220, 18221, 18222, 18223, 18224, 18225, 18226, 18227, 18228,
  18229, 18230, 18231, 18232, 18233, 18234, 18235, 18236, 18237, 18238, 18239, 18240,
  18241, 18242, 18243, 18244, 18245, 18246, 18247, 18248, 18249, 18258, 18259, 18260,
  18261, 18262, 18263, 18264, 18267, 18268
);

-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-04');
