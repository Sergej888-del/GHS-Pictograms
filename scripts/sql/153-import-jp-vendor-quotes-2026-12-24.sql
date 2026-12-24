-- 153 - Four jurisdiction facts that name Japan in the vendor's own words (2026-12-24, s137).
-- Why: on /directory/import-jp/ six of thirteen providers stood with «Names Japan» and no quoted words, because their fact
-- covers many countries and its evidence is a line about another one. The sites were read in the browser on 2026-12-24.
-- 148 and 139 quote JIS Z 7252 and JIS Z 7253, so their chip becomes «Names the JIS standards».
-- The facts that were there stay as they are. epos (207) and CSB Compliance (153) list the word «Japan» alone: no line to quote.
-- Seed: scripts/data/directory-v3.json carries the same four rows, so the next import does not drop them.
-- Applied 2026-12-24 through MCP execute_sql after Sergej's "yes".
do $$
declare n integer;
begin
  if (select max(id) from directory_facts) <> 19735 then raise exception 'ids moved: take new ones'; end if;
  insert into directory_facts (id, entry_id, kind, label, value, detail, source_url, evidence, sort, checked_on, confirmed, confirmed_on, provided_by)
  values
   (19736, 148, 'jurisdiction', 'sds_format', 'SDS translation into Japanese to JIS Z 7253 and JIS Z 7252', 'JP',
    'https://www.gts-translation.com/services/msds-translation-services/', 'JIS Z 7253 & JIS Z 7252', 5, '2026-12-24', true, '2026-12-24', 'editor'),
   (19737, 139, 'jurisdiction', 'sds_format', 'SDS and labels for Japan to JIS Z 7252:2025 and JIS Z 7253:2025', 'JP',
    'https://www.cirs-group.com/en/chemicals/global-ghs-sds-and-labelling-authoring', 'Japan GHS- JIS Z 7252:2025/JIS Z 7253:2025', 6, '2026-12-24', true, '2026-12-24', 'editor'),
   (19738, 124, 'jurisdiction', 'sds_format', 'SDSs for Turkey, Japan, Korea, the USA, Canada and China', 'TR,JP,KR,US,CA,CN',
    'https://tge-consult.de/en/services/safety-data-sheet', 'Turkey · Japan · Korea · USA · Canada · China', 6, '2026-12-24', true, '2026-12-24', 'editor'),
   (19739, 167, 'jurisdiction', 'sds_format', 'Help with Turkish and Japanese SDSs', 'TR,JP',
    'https://www.regartis.com/en/menu/services/sds-management/', 'assist with Turkish or Japanese SDS', 3, '2026-12-24', true, '2026-12-24', 'editor');
  get diagnostics n = row_count;
  if n <> 4 then raise exception '% rows, expected 4', n; end if;
end $$;
select * from directory_snapshot('2026-12-24');
