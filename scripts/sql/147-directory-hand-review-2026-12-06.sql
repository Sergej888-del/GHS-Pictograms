-- 147 - hand review of the facts check:directory no longer finds, and of the dead own addresses (2026-12-06, s126).
-- Source: directory-check-2026-12-06.json, list "unconfirm": 394 facts of 81 entries on 128 pages. Every page was opened
-- in the browser pane on 2026-12-06 and the quote looked for in the visible text and in the full DOM.
-- Seed first (scripts/data/directory-v3.json, same day): 12 quotes follow the new wording of their page; entry 339 is
-- Forwise now (KBO: denomination FORWISE since 19 October 2026; new fact 19720); entries 168, 331 and 394 carry their
-- new addresses (15 facts of 331 and 12 of 394 moved with their page); entries 223, 347 and 365 are closed and their
-- facts left the live table (directory_fact_history keeps them). Run AFTER npm run import:directory.
-- Owner-verified entries (28, 113, 116, 148, 398) are not touched: facts 5118, 18106 (SDSentry), 6626 (Kallik) and
-- 15328 (GTS) stay as they are although their quotes are not on the page now.
do $$
declare n integer;
begin
  -- Guard: nothing below may reach an owner-verified entry.
  select count(*) into n from directory_facts f join directory_entries e on e.id = f.entry_id
   where e.tier <> 'listed' and f.id in (
    select generate_series(split_part(r, '-', 1)::int, coalesce(nullif(split_part(r, '-', 2), ''), split_part(r, '-', 1))::int)
    from unnest(string_to_array(
    '164-166,1157,1204-1205,1398,1402-1403,1879,1939-1940,1944,1947-1948,1950,1953-1954,2084-2085,2090,2111-2114,2116,2267,2450,2584,2586-2587,2590,2642-2643,2647-2648,2876,2889-2893,2934,2997,3133,3272,3462,3468,3483,3512,3520-3522,3524-3525,3636,3902,3946,3948,3954,3973,4317,4325,4417,4421,4423,4629,4639-4640,4703,4847,5006,5009-5010,5012-5013,5015,5017,5020,5056,5107,5139,5266,5319-5320,5322-5323,5368,5375-5376,5378,5407-5408,5418,5420,5641-5642,5680-5681,5919,5996-5997,6261-6264,6266-6268,6402-6404,6445,6447-6448,6572,6634-6635,6644-6645,6705,6893,6911,7014-7016,7159,7335,7338-7347,7350,7355-7356,7358,7652,7768,7868,8392,8495,8555-8557,8591,8884,8899-8900,8959-8960,9004-9005,9009,9289,9316,9365,9394,9459,9471,9473,9529-9530,9583,9906,9911,10583,10824,10826-10828,10831-10832,11265,11271-11273,11461-11464,11751-11756,11784,11849,12278,12335,12978,13052,13056,13227,13256,13304,13443,13449-13450,13462,13464-13466,13517-13519,13543,13614-13615,13631,13636,13656,14011,14414,14473,14476,14485,14489,14511,14519,14660,14771,14816,14859,14861,14962,14967,14972,15021,15026-15027,15059-15060,15295,15297-15299,15301,16911,16913,16915,16979,16981,16983,17345,17349-17351,17361-17362,17411,17417-17418,17464-17466,17732,' ||
    '13-15,1974,2134,2278-2279,2291-2293,2437,2442-2446,2448,2588-2589,3427,3430-3431,3433-3453,3455,3457-3461,3463-3464,3466-3467,3471-3474,3507,3727-3730,3900,5105-5106,6573-6575,6577,6579,7724-7725,8667-8668,12267-12277,12279-12288,12294-12295,12297-12300,12314,14506,14510,17828,17830-17832,' ||
    '3815-3816,3974,5657,7628,7646,10510,10579,13451,18110-18112,7149-7152,7154-7158,7160-7161,9227,9229-9231,8689,8693,15169,19720', ',')) as r);
  if n <> 0 then raise exception 'hand review 2026-12-06: % facts belong to owner-verified entries', n; end if;

  -- 1) 263 facts whose quote is not on the page any more (page rewritten, removed or moved): unconfirmed, they stop
  --    printing and wait for the next collection pass. The facts themselves are unchanged.
  --    262 from the report plus 7159 (Swiss Safety Center course price 875 CHF; the 2027 session page shows 890).
  update directory_facts set confirmed = false, confirmed_on = '2026-12-06'
   where confirmed = true and id in (
    select generate_series(split_part(r, '-', 1)::int, coalesce(nullif(split_part(r, '-', 2), ''), split_part(r, '-', 1))::int)
    from unnest(string_to_array(
    '164-166,1157,1204-1205,1398,1402-1403,1879,1939-1940,1944,1947-1948,1950,1953-1954,2084-2085,2090,2111-2114,2116,2267,2450,2584,2586-2587,2590,2642-2643,2647-2648,2876,2889-2893,2934,2997,3133,3272,3462,3468,3483,3512,3520-3522,3524-3525,3636,3902,3946,3948,3954,3973,4317,4325,4417,4421,4423,4629,4639-4640,4703,4847,5006,5009-5010,5012-5013,5015,5017,5020,5056,5107,5139,5266,5319-5320,5322-5323,5368,5375-5376,5378,5407-5408,5418,5420,5641-5642,5680-5681,5919,5996-5997,6261-6264,6266-6268,6402-6404,6445,6447-6448,6572,6634-6635,6644-6645,6705,6893,6911,7014-7016,7159,7335,7338-7347,7350,7355-7356,7358,7652,7768,7868,8392,8495,8555-8557,8591,8884,8899-8900,8959-8960,9004-9005,9009,9289,9316,9365,9394,9459,9471,9473,9529-9530,9583,9906,9911,10583,10824,10826-10828,10831-10832,11265,11271-11273,11461-11464,11751-11756,11784,11849,12278,12335,12978,13052,13056,13227,13256,13304,13443,13449-13450,13462,13464-13466,13517-13519,13543,13614-13615,13631,13636,13656,14011,14414,14473,14476,14485,14489,14511,14519,14660,14771,14816,14859,14861,14962,14967,14972,15021,15026-15027,15059-15060,15295,15297-15299,15301,16911,16913,16915,16979,16981,16983,17345,17349-17351,17361-17362,17411,17417-17418,17464-17466,17732', ',')) as r);
  get diagnostics n = row_count;
  if n <> 263 then raise exception 'hand review 2026-12-06: % facts unconfirmed, expected 263', n; end if;

  -- 2) 108 facts that stand on their page as a visitor sees it (text drawn by script, hidden in a tab, or the address
  --    redirects): kemXpro 66, TUV go>safe 12, Mitti 6, Necsi 4, ExactSDS 3, SAP 3 and ten more entries. They keep
  --    their confirmation; the date records the reading by hand.
  update directory_facts set confirmed_on = '2026-12-06'
   where confirmed = true and id in (
    select generate_series(split_part(r, '-', 1)::int, coalesce(nullif(split_part(r, '-', 2), ''), split_part(r, '-', 1))::int)
    from unnest(string_to_array(
    '13-15,1974,2134,2278-2279,2291-2293,2437,2442-2446,2448,2588-2589,3427,3430-3431,3433-3453,3455,3457-3461,3463-3464,3466-3467,3471-3474,3507,3727-3730,3900,5105-5106,6573-6575,6577,6579,7724-7725,8667-8668,12267-12277,12279-12288,12294-12295,12297-12300,12314,14506,14510,17828,17830-17832', ',')) as r);
  get diagnostics n = row_count;
  if n <> 108 then raise exception 'hand review 2026-12-06: % standing facts dated, expected 108', n; end if;

  -- 3) 31 facts confirmed by hand after the import reset them (quote, value or address changed in the seed):
  --    12 quotes that follow the new wording of the page (3815, 3816 Quimi-Reach; 3974 THETA; 5657 MSDS.com;
  --    7628, 7646 Cobuilder; 10510 ATQ; 10579 RISCTOX; 13451 EKOS; 18110-18112 Valenc, Brazil added);
  --    15 facts of the Swiss Safety Center course, found on the page of the 4 March 2027 session;
  --    8689, 8693, 15169 of the GlobalSTD course, found on its course page; 19720 Forwise SRL in the KBO register.
  update directory_facts set confirmed = true, confirmed_on = '2026-12-06'
   where confirmed is distinct from true and id in (
    3815, 3816, 3974, 5657, 7628, 7646, 10510, 10579, 13451, 18110, 18111, 18112,
    7149, 7150, 7151, 7152, 7154, 7155, 7156, 7157, 7158, 7160, 7161, 9227, 9229, 9230, 9231,
    8689, 8693, 15169, 19720);
  get diagnostics n = row_count;
  if n <> 31 then raise exception 'hand review 2026-12-06: % facts confirmed by hand, expected 31', n; end if;
end $$;
-- 4) Not changed: SDSpro (entry 20) - its site refused the connection on 2026-12-06 only; checked again before any decision.
select setval('directory_facts_id_seq', (select max(id) from directory_facts));
-- History (s103): must stay the last statement.
select * from directory_snapshot('2026-12-06');
