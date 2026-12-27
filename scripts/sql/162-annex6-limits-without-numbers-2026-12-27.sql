-- 162-annex6-limits-without-numbers-2026-12-27.sql
-- Session 143: specific concentration limits of Annex VI, Table 3, that stand in annex6_limits without a number.
--
-- 36 of 474 rows had limit_low and limit_high empty, because the parser met something it did not know between the H code and the
-- condition: "(blood)", an asterisk, a footnote, a semicolon in the wrong place, two limits in one line. The classifier then used the
-- generic limit of Annex I and warned about it. For the anticoagulant rodenticides that is far too mild: bromadiolone has STOT RE 1
-- from 0,005 %, the generic limit is 10 %.
--
-- Every number was read in the consolidated text 02008R1272-20260501 (EUR-Lex PDF), entry by entry. `raw` keeps the words of the
-- regulation, misprints included; only the two rows that held two limits in one line are split.
--
-- Misprints of the consolidated text itself, met here (the number that is missing is taken from the neighbouring band):
--   009-007-00-3  "Skin Irrit. 2; H315: 0,1 % <= C < %"   Skin Corr. 1B starts at 1 %, Eye Irrit. 2 ends at 1 %
--   028-014-00-2  "STOT RE 2; H373:0,1 % <= C < %"        STOT RE 1 starts at 1 %
--   028-053-00-5  "STOT RE 2; H373: 0,1 % <= C < %"       STOT RE 1 starts at 1 %
--   028-053-00-5  "H317:C>=0,01 %1", 028-026-00-8 "H317:C;>=0,01 %", 607-001-00-0 "314:" for "H314:"
--
-- Left as they are: 017-006-00-4 (perchloric acid), Ox. Liq. 1 "C > 50 %" and Ox. Liq. 2 "C <= 50 %". The columns mean "low <= C"
-- and "C < high", which cannot say "more than 50". Physical hazards are not calculated, so nothing rests on these two rows.
--
-- What changes: 34 rows get their numbers, 2 rows are added, the checksum in data_release follows. The classifier of the site and the
-- MCP server read this table on every calculation: the change is live as soon as the transaction commits.

begin;

do $$
declare v_empty int; v_md5 text; v_stored text;
begin
  select count(*) into v_empty from public.annex6_limits where kind = 'SCL' and limit_low is null and limit_high is null;
  if v_empty <> 36 then raise exception '% limits without a number, 36 expected. Has this file been run already?', v_empty; end if;
  select md5(string_agg(l::text, '|' order by l.index_number, l.seq)) into v_md5 from public.annex6_limits l;
  select limits_md5 into v_stored from public.data_release where is_current;
  if v_md5 is distinct from v_stored then raise exception 'annex6_limits does not match its checksum: % and %', v_md5, v_stored; end if;
end $$;

-- 1. The number stands in the text of the row.
update public.annex6_limits l
   set limit_low = v.low, limit_high = v.high, class_cat = v.class_cat, h_code = v.h_code, condition_text = v.condition, needs_review = false
  from (values
    -- hydrogen peroxide
    ('008-003-00-9', 1, 'Ox. Liq. 1',    'H271',  70,     null,   'C ≥ 70 %'),
    ('008-003-00-9', 2, 'Ox. Liq. 2',    'H272',  50,     70,     '50 % ≤ C < 70 %'),
    ('008-003-00-9', 8, 'STOT SE 3',     'H335',  35,     null,   'C ≥ 35 %'),
    -- sodium bifluoride
    ('009-007-00-3', 3, 'Skin Irrit. 2', 'H315',  0.1,    1,      '0,1 % ≤ C < 1 %'),
    -- nickel compounds
    ('028-014-00-2', 2, 'STOT RE 2',     'H373',  0.1,    1,      '0,1 % ≤ C < 1 %'),
    ('028-026-00-8', 3, 'Skin Sens. 1',  'H317',  0.01,   null,   'C ≥ 0,01 %'),
    ('028-053-00-5', 2, 'STOT RE 2',     'H373',  0.1,    1,      '0,1 % ≤ C < 1 %'),
    ('028-053-00-5', 3, 'Skin Sens. 1',  'H317',  0.01,   null,   'C ≥ 0,01 %'),
    -- cadmium chloride, cadmium sulphate
    ('048-008-00-3', 1, 'Carc. 1B',      'H350',  0.01,   null,   'C ≥ 0,01 %'),
    ('048-009-00-9', 1, 'Carc. 1B',      'H350',  0.01,   null,   'C ≥ 0,01 %'),
    ('048-006-00-2', 1, 'Carc. 1B',      'H350',  0.01,   null,   'C ≥ 0,01 %'),
    -- dichlorodioctylstannane, lead compounds, lead alkyls
    ('050-021-00-4', 1, 'Repr. 1B',      'H360D', 0.03,   null,   'C ≥ 0,03 %'),
    ('082-001-00-6', 1, 'Repr. 2',       'H361f', 2.5,    null,   'C ≥ 2,5 %'),
    ('082-002-00-1', 1, 'Repr. 1A',      'H360D', 0.1,    null,   'C ≥ 0,1 %'),
    -- anticoagulant rodenticides, organ: blood
    ('606-014-00-9', 2, 'STOT RE 1',     'H372',  0.1,    null,   'C ≥ 0,1 %'),
    ('606-014-00-9', 3, 'STOT RE 2',     'H373',  0.01,   0.1,    '0,01 % ≤ C < 0,1 %'),
    ('607-056-00-0', 2, 'STOT RE 1',     'H372',  0.5,    null,   'C ≥ 0,5 %'),
    ('607-056-00-0', 3, 'STOT RE 2',     'H373',  0.05,   0.5,    '0,05 % ≤ C < 0,5 %'),
    ('607-059-00-7', 2, 'STOT RE 1',     'H372',  1,      null,   'C ≥ 1,0 %'),
    ('607-059-00-7', 3, 'STOT RE 2',     'H373',  0.1,    1,      '0,1 % ≤ C < 1,0 %'),
    ('607-157-00-X', 2, 'STOT RE 1',     'H372',  0.02,   null,   'C ≥ 0,02 %'),
    ('607-157-00-X', 3, 'STOT RE 2',     'H373',  0.002,  0.02,   '0,002 % ≤ C < 0,02 %'),
    ('607-172-00-1', 2, 'STOT RE 1',     'H372',  0.02,   null,   'C ≥ 0,02 %'),
    ('607-172-00-1', 3, 'STOT RE 2',     'H373',  0.002,  0.02,   '0,002 % ≤ C < 0,02 %'),
    ('607-375-00-5', 2, 'STOT RE 1',     'H372',  0.05,   null,   'C ≥ 0,05 %'),
    ('607-375-00-5', 3, 'STOT RE 2',     'H373',  0.005,  0.05,   '0,005 % ≤ C < 0,05 %'),
    ('607-716-00-8', 2, 'STOT RE 1',     'H372',  0.005,  null,   'C ≥ 0,005 %'),
    ('607-716-00-8', 3, 'STOT RE 2',     'H373',  0.0005, 0.005,  '0,0005 % ≤ C < 0,005 %'),
    ('607-717-00-3', 2, 'STOT RE 1',     'H372',  0.02,   null,   'C ≥ 0,02 %'),
    ('607-717-00-3', 3, 'STOT RE 2',     'H373',  0.002,  0.02,   '0,002 % ≤ C < 0,02 %'),
    -- formic acid, CMIT/MIT (3:1)
    ('607-001-00-0', 5, 'Skin Corr. 1B', 'H314',  10,     90,     '10 % ≤ C < 90 %'),
    ('613-167-00-5', 1, 'Skin Corr. 1C', 'H314',  0.6,    null,   'C ≥ 0,6 %')
  ) as v(index_number, seq, class_cat, h_code, low, high, condition)
 where l.index_number = v.index_number and l.seq = v.seq and l.kind = 'SCL' and l.limit_low is null and l.limit_high is null;

-- 2. Two limits in one line: the first keeps the row, the second gets its own.
update public.annex6_limits set raw = 'Carc. 1B; H350: C ≥ 0,01 %', condition_text = 'C ≥ 0,01 %', limit_low = 0.01, needs_review = false
 where index_number = '016-023-00-4' and seq = 1 and limit_low is null;                          -- dimethyl sulphate
update public.annex6_limits set raw = 'STOT RE 1; H372: C ≥ 7 %', condition_text = 'C ≥ 7 %', limit_low = 7, needs_review = false
 where index_number = '048-006-00-2' and seq = 2 and limit_low is null;                          -- cadmium fluoride
insert into public.annex6_limits (index_number, seq, kind, raw, class_cat, h_code, condition_text, limit_low, limit_high, needs_review)
select v.index_number, (select max(m.seq) + 1 from public.annex6_limits m where m.index_number = v.index_number), 'SCL',
       v.raw, v.class_cat, v.h_code, v.condition, v.low, v.high, false
  from (values
    ('016-023-00-4', 'Muta. 2 H341: C ≥ 0,01 %',      'Muta. 2',   'H341', 'C ≥ 0,01 %',      0.01, null),
    ('048-006-00-2', 'STOT RE 2: 0,1 % ≤ C <7 %',     'STOT RE 2', 'H373', '0,1 % ≤ C < 7 %', 0.1,  7::numeric)
  ) as v(index_number, raw, class_cat, h_code, condition, low, high);

-- 3. The checksum of the table, by the formula of 80-classifier-scaffold.sql. The report of the classifier prints it.
update public.data_release
   set limits_md5 = (select md5(string_agg(l::text, '|' order by l.index_number, l.seq)) from public.annex6_limits l)
 where is_current;

-- 4. Checks. Any miss rolls everything back.
do $$
declare v_empty text; v_n int; v_bad text;
begin
  select string_agg(index_number || ' #' || seq, ', ' order by index_number, seq) into v_empty
    from public.annex6_limits where kind = 'SCL' and limit_low is null and limit_high is null;
  if v_empty is distinct from '017-006-00-4 #5, 017-006-00-4 #6' then raise exception 'still without a number: %', v_empty; end if;

  select count(*) into v_n from public.annex6_limits where kind = 'SCL';
  if v_n <> 476 then raise exception '% specific limits, 476 expected', v_n; end if;

  -- every number of a corrected row stands in the text of the regulation; the three missing upper bounds are named above
  select string_agg(index_number || ' #' || seq, ', ') into v_bad from public.annex6_limits
   where kind = 'SCL' and index_number in ('008-003-00-9','016-023-00-4','028-026-00-8','048-006-00-2','048-008-00-3','048-009-00-9',
         '050-021-00-4','082-001-00-6','082-002-00-1','606-014-00-9','607-001-00-0','607-056-00-0','607-059-00-7','607-157-00-X',
         '607-172-00-1','607-375-00-5','607-716-00-8','607-717-00-3','613-167-00-5')
     and (position(replace(trim_scale(limit_low)::text, '.', ',') in raw) = 0
       or (limit_high is not null and position(replace(trim_scale(limit_high)::text, '.', ',') in raw) = 0));
  if v_bad is not null then raise exception 'a number that is not in the text: %', v_bad; end if;

  -- the bands of one hazard meet and do not overlap
  select string_agg(a.index_number, ', ') into v_bad
    from public.annex6_limits a join public.annex6_limits b on b.index_number = a.index_number
   where a.kind = 'SCL' and b.kind = 'SCL' and a.class_cat = 'STOT RE 1' and b.class_cat = 'STOT RE 2' and a.limit_low is distinct from b.limit_high;
  if v_bad is not null then raise exception 'STOT RE 1 and 2 do not meet: %', v_bad; end if;
end $$;

commit;
