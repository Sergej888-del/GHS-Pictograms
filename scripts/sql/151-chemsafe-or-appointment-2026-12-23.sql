-- 151 - Chemsafe #245, fact 3603 (2026-12-23, s131): only_representative -> or_appointment_support.
-- Why: the vendor's page (https://www.chemsafe-consulting.com/services/chemicals/, read in the browser on 2026-12-23) lists
-- "Only Representative appointment" among its REACH services and says "you can appoint an Only Representative in EU". It does
-- not say that Chemsafe itself acts as the representative. The evidence and the source stay as they were.
-- Seed: scripts/data/directory-v3.json carries the same value, so the next import does not bring the old one back.
-- History: directory_snapshot closes the old version and opens the new one.
-- Applied 2026-12-23 through MCP execute_sql after Sergej's "yes".
do $$
declare n integer;
begin
  update directory_facts set value = 'or_appointment_support'
   where id = 3603 and entry_id = 245 and value = 'only_representative';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'fact 3603: % rows, expected 1', n; end if;
end $$;
select * from directory_snapshot('2026-12-23');
