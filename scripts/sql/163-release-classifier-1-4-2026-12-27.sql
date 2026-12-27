-- 163-release-classifier-1-4-2026-12-27.sql
-- Session 143, run it right after the site and the MCP Worker are deployed.
--
-- 1. Five specific limits of Annex VI name the class without a category: "Resp. Sens.; H334: C >= 0,2 %" (ammonium dichromate,
--    sodium chromate) and "Eye Irrit.; H319: C >= 5 %" (4-isocyanatosulphonyltoluene). The engine could not place them and used
--    the generic limit: 0,5 % of ammonium dichromate came out without H334 and H317. The category is the one that the same entry
--    has in its classification column. The text of the regulation (column raw) stays as it is.
-- 2. The checksum of annex6_limits is counted again: the report of the classifier prints it.
-- 3. The stamp of the engine: EUH031 and EUH032 are part of the result since "classifier 1.4" (src/lib/classifier/version.ts).
--    The engine warns when the stamp and the code differ.
--
-- The rows work at once on the site and in the MCP server. A second run stops with an error and changes nothing.

begin;

do $$
declare v_n int; v_md5 text; v_stored text; v_engine text;
begin
  select count(*) into v_n from public.annex6_limits where kind = 'SCL' and class_cat in ('Resp. Sens.', 'Skin Sens.', 'Eye Irrit.');
  if v_n <> 5 then raise exception '% limits without a category, 5 expected. Has this file been run already?', v_n; end if;
  select md5(string_agg(l::text, '|' order by l.index_number, l.seq)) into v_md5 from public.annex6_limits l;
  select limits_md5, engine_version into v_stored, v_engine from public.data_release where is_current;
  if v_md5 is distinct from v_stored then raise exception 'annex6_limits does not match its checksum: % and %', v_md5, v_stored; end if;
  if v_engine is distinct from 'classifier 1.3' then raise exception 'the release says %, classifier 1.3 expected', v_engine; end if;
end $$;

update public.annex6_limits l
   set class_cat = v.class_cat
  from (values
    ('024-003-00-1', 2, 'H334', 'Resp. Sens. 1'),
    ('024-003-00-1', 3, 'H317', 'Skin Sens. 1'),
    ('024-018-00-3', 1, 'H334', 'Resp. Sens. 1'),
    ('024-018-00-3', 2, 'H317', 'Skin Sens. 1'),
    ('615-012-00-7', 1, 'H319', 'Eye Irrit. 2')
  ) as v(index_number, seq, h_code, class_cat)
 where l.index_number = v.index_number and l.seq = v.seq and l.h_code = v.h_code and l.kind = 'SCL';

update public.data_release
   set limits_md5 = (select md5(string_agg(l::text, '|' order by l.index_number, l.seq)) from public.annex6_limits l),
       engine_version = 'classifier 1.4'
 where is_current;

do $$
declare v_n int; v_bad text; v_engine text;
begin
  select count(*) into v_n from public.annex6_limits where kind = 'SCL' and class_cat in ('Resp. Sens.', 'Skin Sens.', 'Eye Irrit.');
  if v_n <> 0 then raise exception '% limits are still without a category', v_n; end if;

  -- the category of the limit is the category of the entry
  select string_agg(l.index_number || ' ' || l.class_cat, ', ') into v_bad
    from public.annex6_limits l
   where l.index_number in ('024-003-00-1', '024-018-00-3', '615-012-00-7') and l.h_code in ('H334', 'H317', 'H319') and l.kind = 'SCL'
     and not exists (select 1 from public.annex6_classification c
                      where c.index_number = l.index_number and c.h_code = l.h_code and c.raw = l.class_cat);
  if v_bad is not null then raise exception 'not the category of the entry: %', v_bad; end if;

  select engine_version into v_engine from public.data_release where is_current;
  if v_engine is distinct from 'classifier 1.4' then raise exception 'the release says %', coalesce(v_engine, 'nothing'); end if;
end $$;

commit;
