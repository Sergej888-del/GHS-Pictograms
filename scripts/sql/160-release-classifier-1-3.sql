-- 160-release-classifier-1-3.sql
-- Session 142: module A4 counts a class that Annex VI gives by a specific concentration limit only (2-aminoethanol:
-- "STOT SE 3; H335: C >= 5 %", no STOT SE in the classification column). The engine of the site becomes "classifier 1.3".
-- The stamp lives in the code (src/lib/classifier/version.ts) and in this row, and the engine warns when they differ.
--
-- What changes: one column of one row. No table, no function, no data of Annex VI.
-- Run it right after the site and the MCP Worker are deployed: until then the live engine is 1.2.

begin;

update public.data_release
   set engine_version = 'classifier 1.3'
 where release_key = 'r-2026-05-01'
   and engine_version = 'classifier 1.2';

do $$
declare
  v_engine text;
begin
  select engine_version into v_engine from public.data_release where release_key = 'r-2026-05-01';
  if v_engine is distinct from 'classifier 1.3' then
    raise exception 'data_release still says %, expected classifier 1.3', coalesce(v_engine, 'nothing');
  end if;
end $$;

commit;
