-- 141 - Chemply (entry 398) claimed by its owner, 2026-12-04 (s117); Valenc (entry 397) ai_status vendor_wide.
-- Seed first (Claude outputs/s117-chemply/claim_chemply.py --apply): tier claimed, claimed_on and owner_confirmed_on
-- 2026-12-04 (line-by-line reply from the listing's own domain), owner description, pricing and terms links; owner facts
-- 18205 (languages: 24 EU languages + Turkish + Arabic), 18269 legal_entity (sole trader, Portugal), 18270 service_scope
-- sds_translation, 18271-18272 features - printed "stated by the vendor" until the same facts appear on chemply.co.
-- 18237 (Amazon seller offer) changed only in its detail ("currently available", owner's wording) - the import resets its
-- confirmation, so it is confirmed again here: price 99 found on https://www.chemply.co/amazon-sds on 2026-12-04 with
-- priceFound. 18273 (Valenc ai_status vendor_wide): evidence "Valenc uses AI in two places" found on
-- https://www.valenc.com/ai/ on 2026-12-04 (same text extraction and match as scripts/check-directory.ts).
-- The directory_claims row (owner e-mail, name, role) was inserted by MCP and is NOT archived here: the repository is
-- public and claim rows hold personal data (service_role only, s96).
-- 18270 (service_scope sds_translation): import requires evidence for service_scope; "plus multilingual SDS for
-- export-ready businesses" found on https://www.chemply.co/ on 2026-12-04.
-- Run AFTER the import.
update public.directory_facts set confirmed = true, confirmed_on = '2026-12-04'
where (entry_id = 398 and id in (18237, 18270)) or (entry_id = 397 and id = 18273);

-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-04');
