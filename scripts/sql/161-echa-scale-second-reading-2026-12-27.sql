-- 161-echa-scale-second-reading-2026-12-27.sql
-- Session 143: the ECHA scale of precautionary statements (Guidance on Labelling and Packaging v4.2, section 7.3) was read a
-- second time, table by table, and compared with what the parser of session 63 had stored.
--
-- Why the first reading was wrong. Three losses, none of which raised an error:
--   1. The last word of a line was cut in narrow columns. "Recommended for inclusion in the safety data sheet" became
--      "... in the safety sheet", the rule that looks for "safety data sheet" did not fire, and the row was stored for the LABEL.
--   2. A cell that runs over a page break lost the bullets on the next page. The skin rinse of H314 (P303+P361+P353) had no level
--      at all and left the label, and so did P330 "Rinse mouth" for acute oral toxicity 1-3.
--   3. Two bullets on neighbouring lines were stored as one, and footnotes 52-56 were glued to the bullet above them.
-- Aerosols: the guidance says "Assigned in accordance with Directive 75/324/EEC" instead of a level. These statements are required
-- by law (Annex, point 2.2 of the Directive), so they are stored as "mandatory".
--
-- Sources: v4.2 (March 2021), read twice; v4.0 (March 2019) for the cells that v4.2 breaks over a page; the raw text of the first
-- parse, which still holds the lost bullets in echa_p_block.raw_text and echa_p_block_note.
-- Not touched, because the two readings do not settle them: P411 of self-reactive substances and organic peroxides, the second
-- bullet of P241 for flammable liquids, the owner of the last bullet of pyrophoric solids.
--
-- What changes: rows of echa_p_recommendation, echa_p_block, echa_p_block_note and echa_p_table_scope. No table, no function.
-- Order: run this file, then build and deploy the site (the snapshot /data/p-precedence.json is built from these tables), then the
-- MCP Worker.

begin;

do $$
begin
  if (select count(*) from public.echa_p_recommendation) <> 422 or (select count(*) from public.echa_p_block) <> 352 then
    raise exception 'unexpected start: % recommendations, % blocks (422 and 352 expected). Has this file been run already?',
      (select count(*) from public.echa_p_recommendation), (select count(*) from public.echa_p_block);
  end if;
end $$;

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 1. Rows stored for the label although the guidance sends the statement to the safety data sheet.
-- ---------------------------------------------------------------------------------------------------------------------------------
update public.echa_p_recommendation set scope = 'sds', condition_text = 'Recommended for inclusion in the safety data sheet'
 where rec_id in (1157, 1161) and scope = 'label';                       -- skin irritation 2: P302+P352, P362+P364
update public.echa_p_recommendation set scope = 'sds',
       condition_text = 'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'
 where rec_id = 1049 and scope = 'label';                                -- organic peroxides B: P501

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 2. Wrong level or wrong audience.
-- ---------------------------------------------------------------------------------------------------------------------------------
update public.echa_p_recommendation set level = 'mandatory', audience = 'general_public',
       condition_text = 'Mandatory for the general public if the substance / mixture is subject to legislation on hazardous waste. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'
 where rec_id = 926;                                                     -- flammable liquids: P501, the word "Mandatory" was lost
update public.echa_p_recommendation set audience = 'both', condition_text = 'Optional where P201 is assigned'
 where rec_id in (1190, 1199);                                           -- mutagens, carcinogens: P202, a footnote set the audience
update public.echa_p_recommendation set audience = 'both', condition_text = 'Recommended for category 2'
 where rec_id in (1192, 1201, 1209);                                     -- CMR category 2: P308+P313, the same footnotes

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 3. Text only: words lost at the end of a line, footnotes glued to the bullet. The site prints these conditions word for word.
-- ---------------------------------------------------------------------------------------------------------------------------------
update public.echa_p_recommendation r set condition_text = v.t
  from (values
    (863,  'Highly recommended if the explosive is mechanically sensitive'),
    (891,  'Highly recommended if the explosive is mechanically sensitive'),
    (894,  'Face protection highly recommended for industrial/professional users where articles are able to form hazardous fragments'),
    (895,  'Recommended for explosives supplied to the general public (where Member States allows such supply).'),
    (885,  'Optional unless other conditions deem it necessary'),
    (911,  'Highly recommended'),
    (940,  'Highly recommended if specific extinguishing media are required or appropriate'),
    (1024, 'Highly recommended if specific extinguishing media are required or appropriate'),
    (1015, 'Highly recommended if specific extinguishing media are required or appropriate'),
    (988,  'Recommended where incompatible materials are likely to produce a particular risk. If this statement is used, text clarifying the incompatible materials should be added as supplemental information'),
    (1008, 'Recommended where incompatible materials are likely to produce a particular risk. If this statement is used, text clarifying the incompatible materials should be added as supplemental information'),
    (1042, 'Recommended where incompatible materials are likely to produce a particular risk. If this statement is used, text clarifying the incompatible materials should be added as supplemental information'),
    (1051, 'Recommended where incompatible materials are likely to produce a particular risk. If this statement is used, text clarifying the incompatible materials should be added as supplemental information'),
    (964,  'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'),
    (1071, 'Highly recommended for the general public'),
    (1072, 'Optional for industrial / professional users unless other conditions (Member State legislation) deem it necessary'),
    (1076, 'Recommended for the general public'),
    (1084, 'Highly recommended for the general public'),
    (1124, 'Highly recommended only in exceptional cases where specific treatment is known and required'),
    (1129, 'Recommended, in combination with P304+P340'),
    (1150, 'Recommended for the general public'),
    (1152, 'Highly recommended, in combination with P303+P361+P353, P305+P351+P338 or P301+P330+P331'),
    (1158, 'Recommended only in exceptional cases where specific treatment is known and required'),
    (1162, 'Highly recommended'),
    (1164, 'Highly recommended, in combination with P305+P351+P338'),
    (1167, 'Recommended'),
    (1170, 'Recommended'),
    (1179, 'Optional for industrial/professional users'),
    (1188, 'Highly recommended for category 1A and 1B'),
    (1193, 'Highly recommended for the general public'),
    (1202, 'Highly recommended for the general public'),
    (1210, 'Highly recommended for the general public'),
    (1194, 'Optional for industrial / professional users unless other conditions (Member State legislation) deem it necessary'),
    (1203, 'Optional for industrial / professional users unless other conditions (Member State legislation) deem it necessary'),
    (1211, 'Optional for industrial / professional users unless other conditions (Member State legislation) deem it necessary'),
    (1266, 'Highly recommended, in combination with P301+P310')
  ) as v(id, t)
 where r.rec_id = v.id;

update public.echa_p_recommendation set condition_text = 'Mandatory for the general public if the substance / mixture is subject to legislation on hazardous waste. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'
 where rec_id in (958, 1010, 1058, 1195, 1204, 1212);
update public.echa_p_recommendation set condition_text = 'Recommended for industrial / professional users if there are specific disposal requirements above the normal expectation for the disposal of chemicals. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'
 where rec_id in (927, 1074, 1148, 1239);

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 4. One empty block is no statement of the table: "in combination with P304+P340" of P311 was read as a second P304+P340.
-- ---------------------------------------------------------------------------------------------------------------------------------
delete from public.echa_p_block where block_id = 241 and p_code = 'P304+P340' and raw_text = '';

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 5. Two cells the first parse never saw.
-- ---------------------------------------------------------------------------------------------------------------------------------
insert into public.echa_p_block (block_id, table_id, page, column_type, p_code, raw_text) values
  (353, 15, 116, 'response', 'P370+P380+P375+P378', 'In case of fire: Evacuate area. Fight fire remotely due to the risk of explosion. [Use ... to extinguish]. (added by hand in session 143)'),
  (354, 30, 140, 'response', 'P330', 'Rinse mouth. (added by hand in session 143)');

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 6. Lost bullets. Fragments of them sat in echa_p_block_note; those notes go, the bullets come back.
-- ---------------------------------------------------------------------------------------------------------------------------------
delete from public.echa_p_block_note where block_id in (2, 14, 22, 23, 39, 40, 41, 42, 43, 44, 45, 55, 89, 138, 163, 175, 187, 195, 201, 207, 209, 257);

insert into public.echa_p_recommendation (block_id, seq, level, scope, audience, condition_text) values
  -- acute toxicity, oral 1-3
  (195, 11, 'highly_recommended', 'label', 'general_public', 'Highly recommended for the general public for categories 1 and 2'),
  (195, 12, 'recommended',        'label', 'general_public', 'Recommended for the general public for category 3'),
  (195, 13, 'optional',           'label', 'professional',   'Optional for industrial / professional users'),
  (195, 14, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet'),
  (197, 11, 'highly_recommended', 'label', 'both',           'Highly recommended only in exceptional cases where specific treatment is known and required'),
  (354, 11, 'highly_recommended', 'label', 'general_public', 'Highly recommended for the general public for categories 1 and 2, unless P301+P330+P331 is assigned'),
  (354, 12, 'recommended',        'label', 'general_public', 'Recommended for the general public for category 3, unless P301+P330+P331 is assigned'),
  (354, 13, 'recommended',        'label', 'professional',   'Recommended for industrial / professional users for categories 1 and 2, unless P301+P330+P331 is assigned'),
  (354, 14, 'optional',           'label', 'professional',   'Optional for industrial / professional users for category 3, unless P301+P330+P331 is assigned'),
  -- acute toxicity, oral 4 and dermal 1-2
  (201, 11, 'optional',           'label', 'professional',   'Optional for industrial / professional users'),
  (207, 11, 'optional',           'label', 'professional',   'Optional for industrial / professional users'),
  (209, 11, 'highly_recommended', 'label', 'both',           'Highly recommended, in combination with P302+P352'),
  -- skin corrosion 1, 1A, 1B, 1C
  (253, 11, 'highly_recommended', 'label', 'both',           'Highly recommended'),
  (251, 11, 'highly_recommended', 'label', 'professional',   'Highly recommended for industrial / professional users, unless P280 has already been assigned'),
  (260, 11, 'highly_recommended', 'label', 'both',           'Highly recommended only in exceptional cases where specific treatment is known and required'),
  (257, 11, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet'),
  -- CMR
  (301, 11, 'optional',           'label', 'both',           'Optional where P201 is assigned'),
  (292, 11, 'recommended',        'label', 'professional',   'Recommended for industrial / professional users if there are specific disposal requirements above the normal expectation for the disposal of chemicals. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'),
  (298, 11, 'recommended',        'label', 'professional',   'Recommended for industrial / professional users if there are specific disposal requirements above the normal expectation for the disposal of chemicals. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'),
  (304, 11, 'recommended',        'label', 'professional',   'Recommended for industrial / professional users if there are specific disposal requirements above the normal expectation for the disposal of chemicals. It is recommended to specify the site of disposal while a reference to the applicable legislation is not necessary.'),
  -- flammable liquids
  (55,  11, 'highly_recommended', 'label', 'both',           'Highly recommended for category 1, unless P404 has already been assigned'),
  (57,  11, 'highly_recommended', 'label', 'both',           'Highly recommended if specific extinguishing media are required or appropriate'),
  -- explosives 1.4 and 1.5
  (22,  11, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'),
  (33,  11, 'highly_recommended', 'label', 'professional',   'Protective gloves/protective clothing/eye protection highly recommended for industrial/professional users'),
  (33,  12, 'highly_recommended', 'label', 'professional',   'Face protection highly recommended for industrial/professional users where articles are able to form hazardous fragments'),
  (33,  13, 'recommended',        'label', 'general_public', 'Recommended for explosives supplied to the general public (where Member States allows such supply).'),
  -- self-reactive substances B and C-F
  (353, 11, 'highly_recommended', 'label', 'both',           'Highly recommended'),
  (84,  11, 'optional',           'label', 'both',           'Optional unless other conditions deem it necessary'),
  (84,  12, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet'),
  (87,  11, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'),
  (89,  11, 'recommended',        'label', 'both',           'Recommended where incompatible materials are likely to produce a particular risk. If this statement is used, text clarifying the incompatible materials should be added as supplemental information'),
  (91,  11, 'highly_recommended', 'label', 'both',           'Highly recommended'),
  (92,  11, 'recommended',        'label', 'both',           'Recommended'),
  -- organic peroxides
  (138, 11, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'),
  (163, 11, 'optional',           'label', 'both',           'Optional if P411 or P235 has already been assigned'),
  (172, 11, 'optional',           'label', 'both',           'Optional unless other conditions deem it necessary'),
  (172, 12, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet'),
  (175, 11, 'optional',           'label', 'both',           'Optional if P411 or P235 has already been assigned'),
  (187, 11, 'recommended',        'sds',   'both',           'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'),
  -- contact with water 1-2, oxidising liquids 1
  (125, 11, 'recommended',        'label', 'both',           'Recommended'),
  (136, 11, 'highly_recommended', 'label', 'both',           'Highly recommended if specific extinguishing media are required or appropriate'),
  -- aerosols: required by Directive 75/324/EEC, not graded by ECHA
  (39,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (40,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (41,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (42,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (43,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (44,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC'),
  (45,  11, 'mandatory',          'label', 'both',           'Assigned in accordance with Directive 75/324/EEC');

-- contact with water 1-2: P501, found by its place because it is the only P501 of table 20
insert into public.echa_p_recommendation (block_id, seq, level, scope, audience, condition_text)
select b.block_id, 11, 'recommended', 'sds', 'both', 'Recommended for inclusion in the safety data sheet if there are specific disposal requirements above the normal expectation for the disposal of chemicals. Specify the applicable regulation.'
  from public.echa_p_block b where b.table_id = 20 and b.p_code = 'P501';

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 7. Which categories a table covers.
-- ---------------------------------------------------------------------------------------------------------------------------------
-- The heading of the H314 table reads "Sub-categories 1A, 1B, 1C and Category 1". Category 1 was not mapped, and the site said the
-- guidance had no scale for it.
insert into public.echa_p_table_scope (table_id, class_code, category_code, mapped_by, note)
values (38, 'SKIN_CORR_IRRIT', '1', 'by hand, session 143', 'Sub-categories 1A, 1B, 1C and Category 1 Danger H314 Causes severe skin burns and eye damage');
-- Table 7 is aerosols 1 and 2. Category 3 has its own table (8) and does not carry P211.
delete from public.echa_p_table_scope where table_id = 7 and class_code = 'AEROSOL' and category_code = '3';

-- ---------------------------------------------------------------------------------------------------------------------------------
-- 8. Checks. Any miss rolls everything back.
-- ---------------------------------------------------------------------------------------------------------------------------------
do $$
declare
  v_recs int; v_blocks int; v_bad int; v_miss text;
begin
  select count(*) into v_recs from public.echa_p_recommendation;
  select count(*) into v_blocks from public.echa_p_block;
  if v_recs <> 471 or v_blocks <> 353 then
    raise exception 'counts after the change: % recommendations, % blocks (471 and 353 expected)', v_recs, v_blocks;
  end if;

  -- nothing that names the safety data sheet as the place may stand for the label
  select count(*) into v_bad from public.echa_p_recommendation
   where scope = 'label' and condition_text ~* 'recommended for inclusion in';
  if v_bad > 0 then raise exception '% rows still send a safety data sheet statement to the label', v_bad; end if;

  -- no footnote left in a condition
  select count(*) into v_bad from public.echa_p_recommendation
   where condition_text ~* '(annex xvii|echa\.europa|labelling for|substances and mixtures which)';
  if v_bad > 0 then raise exception '% conditions still carry a footnote', v_bad; end if;

  -- poles: one per kind of loss
  with want(class_code, category_code, p_code, level, scope, audience) as (values
    ('SKIN_CORR_IRRIT',  '1',  'P303+P361+P353', 'highly_recommended', 'label', 'both'),
    ('SKIN_CORR_IRRIT',  '1B', 'P303+P361+P353', 'highly_recommended', 'label', 'both'),
    ('SKIN_CORR_IRRIT',  '2',  'P302+P352',      'recommended',        'sds',   'both'),
    ('SKIN_CORR_IRRIT',  '2',  'P362+P364',      'recommended',        'sds',   'both'),
    ('EYE_DAMAGE_IRRIT', '2',  'P305+P351+P338', 'recommended',        'sds',   'both'),
    ('ACUTE_TOX_ORAL',   '1',  'P330',           'highly_recommended', 'label', 'general_public'),
    ('ACUTE_TOX_ORAL',   '3',  'P270',           'recommended',        'label', 'general_public'),
    ('ACUTE_TOX_DERMAL', '1',  'P310',           'highly_recommended', 'label', 'both'),
    ('FLAM_LIQ',         '2',  'P501',           'mandatory',          'label', 'general_public'),
    ('CARCINOGEN',       '2',  'P308+P313',      'recommended',        'label', 'both'),
    ('AEROSOL',          '1',  'P211',           'mandatory',          'label', 'both'),
    ('AEROSOL',          '3',  'P410+P412',      'mandatory',          'label', 'both'))
  select string_agg(w.class_code || ' ' || w.category_code || ' ' || w.p_code, '; ') into v_miss
    from want w
   where not exists (
     select 1 from public.echa_p_table_scope s
       join public.echa_p_block b on b.table_id = s.table_id
       join public.echa_p_recommendation r on r.block_id = b.block_id
      where s.class_code = w.class_code and s.category_code = w.category_code and b.p_code = w.p_code
        and r.level = w.level and r.scope = w.scope and r.audience = w.audience);
  if v_miss is not null then raise exception 'missing after the change: %', v_miss; end if;
end $$;

commit;
