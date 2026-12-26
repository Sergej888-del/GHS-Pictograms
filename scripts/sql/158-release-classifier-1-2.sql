-- 158-release-classifier-1-2.sql
-- APPLIED 2026-12-26 through the Supabase MCP, with Sergej's consent. Checked afterwards: data_release and
-- get_classifier_reference() both say 'classifier 1.2'. This file is the archive of that change.
-- Session 141: modules A2 (skin and eye) and A3 (the aquatic environment) are written, so the engine of the site is no longer
-- "classifier 1.1". The stamp lives in two places on purpose -- in the code (src/lib/classifier/version.ts) and in this row --
-- and the engine prints BOTH when they disagree (warning ENGINE_STAMP_DRIFT, lesson of s84). This migration moves the row.
--
-- What changes: one column of one row. No table, no function, no data of Annex VI.
--
-- BEFORE (checked 2026-12-26 through the Supabase MCP):
--   release_key 'r-2026-05-01' | engine_version 'classifier 1.1' | parser_version 'a0-parser 1.1'
-- AFTER:
--   engine_version 'classifier 1.2'; the parser is untouched -- A0 did not change in this session.
--
-- NOTE for whoever reads the archive: the guard inside 84-report-stamp-and-counts.sql was written against 'classifier 1.1' and will
-- fail if that old file is ever re-run after this one. It is an archive of an applied migration, not a check to repeat.

begin;

update public.data_release
   set engine_version = 'classifier 1.2'
 where release_key = 'r-2026-05-01'
   and engine_version = 'classifier 1.1';

-- One row, and the stamp has moved. Anything else means the release row is not what this migration was written against.
do $$
declare
  v_engine text;
begin
  select engine_version into v_engine from public.data_release where release_key = 'r-2026-05-01';
  if v_engine is distinct from 'classifier 1.2' then
    raise exception 'data_release still says %, expected classifier 1.2', coalesce(v_engine, 'nothing');
  end if;
end $$;

commit;

-- Check:
--   select release_key, engine_version, parser_version from public.data_release order by released_at desc limit 1;
--   -> r-2026-05-01 | classifier 1.2 | a0-parser 1.1 (...)
