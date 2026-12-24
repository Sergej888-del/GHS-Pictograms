-- 152 - Six jurisdiction facts that name China in the vendor's own words (2026-12-24, s136).
-- Why: on /directory/import-cn/ seven of sixteen providers stood with «Names China» and no quoted words, because their fact
-- covers many countries and its evidence is a line about another one. The six sites were read in the browser on 2026-12-24.
-- 148 and 139 quote the GB standards, so their chip becomes «Names the GB standards». 201 names six countries in one line.
-- The facts that were there stay as they are. CSB Compliance (153) has no line to quote: its page lists the country alone.
-- Seed: scripts/data/directory-v3.json carries the same six rows, so the next import does not drop them.
-- Applied 2026-12-24 through MCP execute_sql after Sergej's "yes".
do $$
declare n integer;
begin
  if (select max(id) from directory_facts) <> 19729 then raise exception 'ids moved: take new ones'; end if;
  insert into directory_facts (id, entry_id, kind, label, value, detail, source_url, evidence, sort, checked_on, confirmed, confirmed_on, provided_by)
  values
   (19730, 148, 'jurisdiction', 'sds_format', 'SDS translation into Chinese to GB/T 16483 and GB/T 17519', 'CN',
    'https://www.gts-translation.com/services/msds-translation-services/', 'GB/T 16483 & GB/T 17519', 4, '2026-12-24', true, '2026-12-24', 'editor'),
   (19731, 139, 'jurisdiction', 'sds_format', 'SDS and labels for China to the GB 30000 series', 'CN',
    'https://www.cirs-group.com/en/chemicals/global-ghs-sds-and-labelling-authoring', 'GB 30000.2-29-2013', 5, '2026-12-24', true, '2026-12-24', 'editor'),
   (19732, 203, 'jurisdiction', 'sds_format', 'SDSs for China, written with a partner company there', 'CN',
    'https://www.adeego.de/sicherheitsdatenblaetter_erstellen.html',
    'Wir erstellen Sicherheitsdatenblätter für China in Zusammenarbeit mit einem Partnerunternehmen vor Ort.', 1, '2026-12-24', true, '2026-12-24', 'editor'),
   (19733, 201, 'jurisdiction', 'sds_format', 'SDSs for Mexico, Brazil, China, Japan, Australia and New Zealand', 'MX,BR,CN,JP,AU,NZ',
    'https://www.ifz.berlin/', 'für andere Rechtsräume(Mexiko, Brasilien China, Japan, Australien, Neuseeland...)', 3, '2026-12-24', true, '2026-12-24', 'editor'),
   (19734, 216, 'jurisdiction', 'sds_format', 'SDS for China', 'CN',
    'https://asseso.eu/de/dienstleistungen/sicherheitsdatenblatt', 'China (CN)', 5, '2026-12-24', true, '2026-12-24', 'editor'),
   (19735, 140, 'jurisdiction', 'label', 'Labels to local requirements, China among them', 'CN',
    'https://trinityconsultants.com/services/hazard-communications/hazard-communications-and-ghs-services/',
    'labels that comply with local requirements, including U.S., EU, Brazil, China, and other jurisdictions', 2, '2026-12-24', true, '2026-12-24', 'editor');
  get diagnostics n = row_count;
  if n <> 6 then raise exception '% rows, expected 6', n; end if;
end $$;
select * from directory_snapshot('2026-12-24');
