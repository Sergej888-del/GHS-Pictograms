-- 142 - vocabulary v2.2 (2026-12-05): industry block.
-- Mirrors src/lib/directoryVocab.ts (VOCAB_VERSION 2026-12-05); spec: claude/directory-sector-recon-results-2026-12-05.md.
-- 1 new kind (customer_role) and 44 new codes; directory_vocab gains the column `side` (sector: maker / user);
-- sector gains statuses (one not_stated fact per vendor that names no customer industry) and a basis in label;
-- 8 sector regimes are allowed as regulation labels.
-- No fact is written, changed or removed by this script. Facts of the industry block come later through import:directory.

BEGIN;

-- 1. Sector side: maker = makes chemical products, user = uses chemicals at work.
ALTER TABLE public.directory_vocab ADD COLUMN side text;
ALTER TABLE public.directory_vocab ADD CONSTRAINT directory_vocab_side_chk
  CHECK (side IS NULL OR (vocab = 'sector' AND side = ANY (ARRAY['maker', 'user'])));
UPDATE public.directory_vocab
   SET side = CASE WHEN code = ANY (ARRAY['laboratories_research', 'retail_distribution']) THEN 'user' ELSE 'maker' END
 WHERE vocab = 'sector';

-- 2. Kinds.
INSERT INTO public.directory_fact_kinds (kind, store, tier, scope, codes_in, is_numeric, has_status, country_detail, language_detail, retired_on, note, vocab_version) VALUES
  ('customer_role', 'public', 'T1', ARRAY['all'], 'value', false, false, false, false, NULL, 'Supply-chain role the vendor addresses as its customer; not a role named only in an explanation of the law', '2026-12-05');
UPDATE public.directory_fact_kinds
   SET tier = 'T1', has_status = true, vocab_version = '2026-12-05',
       note = 'v2.2: customer industries the vendor names; label = sector.basis (how it is stated); one fact value not_stated + status not_stated when none is named'
 WHERE kind = 'sector';
UPDATE public.directory_fact_kinds
   SET vocab_version = '2026-12-05',
       note = 'Joined to regulatory_instruments for Regulatory Currency; label = regime, value = act name (directoryNumbers.REGULATION_VALUES)'
 WHERE kind = 'regulation';

-- 3. Codes (sort = position in the vocabulary file).
INSERT INTO public.directory_vocab (vocab, code, label, sort, legacy, side, vocab_version) VALUES
  ('service_scope', 'cosmetic_responsible_person', 'Cosmetics Responsible Person', 21, '{}', NULL, '2026-12-05'),
  ('service_scope', 'cosmetic_safety_report', 'Cosmetic product safety report (CPSR)', 22, '{}', NULL, '2026-12-05'),
  ('service_scope', 'cosmetic_notification', 'Cosmetic product notification (CPNP, SCPN)', 23, '{}', NULL, '2026-12-05'),
  ('service_scope', 'biocide_authorisation', 'Biocidal product authorisation', 24, '{}', NULL, '2026-12-05'),
  ('service_scope', 'ppp_registration', 'Plant protection product registration', 25, '{}', NULL, '2026-12-05'),
  ('service_scope', 'us_pesticide_registration', 'US pesticide registration (EPA, FIFRA)', 26, '{}', NULL, '2026-12-05'),
  ('service_scope', 'food_contact_compliance', 'Food contact compliance', 27, '{}', NULL, '2026-12-05'),
  ('sector', 'healthcare', 'Healthcare', 24, '{}', 'user', '2026-12-05'),
  ('sector', 'manufacturing_general', 'Manufacturing (general)', 25, '{}', 'user', '2026-12-05'),
  ('sector', 'education', 'Education', 26, '{}', 'user', '2026-12-05'),
  ('sector', 'transport_logistics', 'Transport and logistics', 27, '{}', 'user', '2026-12-05'),
  ('sector', 'energy_utilities', 'Energy and utilities', 28, '{}', 'user', '2026-12-05'),
  ('sector', 'government_public', 'Government and public sector', 29, '{}', 'user', '2026-12-05'),
  ('sector', 'hospitality_facilities', 'Hospitality and facility services', 30, '{}', 'user', '2026-12-05'),
  ('sector', 'waste_recycling', 'Waste and recycling', 31, '{}', 'user', '2026-12-05'),
  ('sector', 'agriculture_farming', 'Agriculture and farming', 32, '{}', 'user', '2026-12-05'),
  ('sector', 'maritime', 'Maritime and shipping', 33, '{}', 'user', '2026-12-05'),
  ('sector', 'not_stated', 'No customer industry named', 34, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'dedicated_page', 'Own page or section for the sector', 0, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'industries_page', 'Item in a list of industries served', 1, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'service_line', 'Service line for the product group', 2, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'product_module', 'Software module or edition', 3, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'case_study', 'Case study', 4, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'client_list', 'Clients grouped by industry', 5, '{}', NULL, '2026-12-05'),
  ('sector.basis', 'page_text', 'Sentence on the page', 6, '{}', NULL, '2026-12-05'),
  ('customer_role', 'manufacturer', 'Manufacturers', 0, '{}', NULL, '2026-12-05'),
  ('customer_role', 'formulator', 'Formulators', 1, '{}', NULL, '2026-12-05'),
  ('customer_role', 'importer', 'Importers', 2, '{}', NULL, '2026-12-05'),
  ('customer_role', 'distributor', 'Distributors', 3, '{}', NULL, '2026-12-05'),
  ('customer_role', 'downstream_user', 'Downstream users', 4, '{}', NULL, '2026-12-05'),
  ('customer_role', 'employer', 'Employers and workplaces', 5, '{}', NULL, '2026-12-05'),
  ('customer_role', 'retailer', 'Retailers', 6, '{}', NULL, '2026-12-05'),
  ('customer_role', 'brand_owner_private_label', 'Brand owners and private label', 7, '{}', NULL, '2026-12-05'),
  ('customer_role', 'non_eu_exporter', 'Non-EU companies and exporters', 8, '{}', NULL, '2026-12-05'),
  ('capability', 'voc_calculation', 'VOC calculation', 30, '{}', NULL, '2026-12-05'),
  ('capability', 'ifra_allergens', 'IFRA standards and fragrance allergens', 31, '{}', NULL, '2026-12-05'),
  ('regulation', 'eu_biocides', 'Biocidal products', 5, '{}', NULL, '2026-12-05'),
  ('regulation', 'eu_cosmetics', 'EU cosmetics', 6, '{}', NULL, '2026-12-05'),
  ('regulation', 'eu_detergents', 'EU detergents', 7, '{}', NULL, '2026-12-05'),
  ('regulation', 'eu_packaging', 'EU packaging and packaging waste', 8, '{}', NULL, '2026-12-05'),
  ('regulation', 'eu_product_safety', 'EU general product safety', 9, '{}', NULL, '2026-12-05'),
  ('regulation', 'us_tsca', 'US TSCA', 10, '{}', NULL, '2026-12-05'),
  ('regulation', 'us_prop65', 'California Proposition 65', 11, '{}', NULL, '2026-12-05'),
  ('regulation', 'us_mocra', 'US cosmetics (MoCRA)', 12, '{}', NULL, '2026-12-05');

-- 4. Housekeeping: pricing_model.one_off_purchase stands at position 7 in the vocabulary file, the table had 8.
UPDATE public.directory_vocab SET sort = 7 WHERE vocab = 'pricing_model' AND code = 'one_off_purchase' AND sort = 8;

-- 5. Regulation labels: the five SDS / hazard-communication regimes plus eight sector regimes.
ALTER TABLE public.directory_facts DROP CONSTRAINT directory_facts_regulation_label_chk;
ALTER TABLE public.directory_facts ADD CONSTRAINT directory_facts_regulation_label_chk CHECK ((kind <> 'regulation') OR (label = ANY (ARRAY[
  'eu_sds_format', 'eu_clp_revision', 'us_hcs', 'ca_whmis', 'ghs_revision',
  'eu_biocides', 'eu_cosmetics', 'eu_detergents', 'eu_packaging', 'eu_product_safety', 'us_tsca', 'us_prop65', 'us_mocra'])));

-- 6. The tables must now equal the vocabulary file: 76 kinds, 485 codes, 34 sided sector codes (22 maker, 12 user).
DO $$
DECLARE k integer; c integer; mk integer; us integer;
BEGIN
  SELECT count(*) INTO k FROM public.directory_fact_kinds;
  SELECT count(*), count(*) FILTER (WHERE side = 'maker'), count(*) FILTER (WHERE side = 'user') INTO c, mk, us FROM public.directory_vocab;
  IF k <> 76 OR c <> 485 OR mk <> 22 OR us <> 12 THEN
    RAISE EXCEPTION 'v2.2: % kinds, % codes, % maker, % user; expected 76, 485, 22, 12', k, c, mk, us;
  END IF;
END $$;

COMMIT;

SELECT vocab, count(*) AS codes, count(side) AS sided FROM public.directory_vocab
 WHERE vocab_version = '2026-12-05' GROUP BY vocab ORDER BY vocab;
