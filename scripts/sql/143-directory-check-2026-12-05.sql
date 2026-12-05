-- 143 - check:directory after the industry-block import (2026-12-05, s119): 391 entries, 19 038 facts, 2 738 addresses.
-- Report: directory-check-2026-12-05.json (pages ok 2359 · blocked 284 · dead 37 · script-only 35 · error 23).
-- 1) 1356 facts found on their source page are confirmed now: 1246 facts of the industry block (ids above 18273:
--    sector 802, customer_role 265, regulation 99, service_scope 71, capability 9) and 110 older facts whose page could not be read before.
--    Already-confirmed rows are untouched. Facts on pages closed to scripts or drawn by scripts stay unconfirmed.
-- 2) Not changed here: 405 facts that were confirmed but are not found now (all on pages that opened; the vendor
--    page changed since the check of 2026-10-20). They keep their confirmation and are checked by hand first;
--    the list is in the report under "unconfirm".
--    Dead own URL: #223, #347, #365, #394 (candidates for closed; a human decides).
-- 3) directory_facts_id_seq realigned to max(id) (the import writes explicit ids).
-- 4) Snapshot into the directory history (s103). Must stay the last statement.
do $$
declare n integer;
begin
  update directory_facts set confirmed = true, confirmed_on = '2026-12-05'
   where confirmed is distinct from true and id in (
    select generate_series(split_part(r, '-', 1)::int, coalesce(nullif(split_part(r, '-', 2), ''), split_part(r, '-', 1))::int)
    from unnest(string_to_array(
    '2669,2671-2676,2678-2683,2850,2852,3524,3727-3730,6467,6472-6473,9399,9401-9404,9500-9502,9542,9544-9545,9550,' ||
    '9866-9869,11267-11270,11343,11456-11457,11459,12046-12048,12326-12328,12463,12465-12467,12520,12633,12635,1263' ||
    '7-12640,13145,13147-13148,13151,13164,13239-13241,13359,13389,14407,14421,14424,14426,14429-14430,14432-14433,' ||
    '14566-14568,15422,15438-15440,15465-15466,16633,17184-17186,17189-17190,17250-17251,17253-17258,17260-17262,17' ||
    '276,17699,18274-18307,18309,18311-18331,18333,18335-18363,18365-18456,18459,18461-18470,18473-18486,18488-1849' ||
    '7,18499-18501,18503-18580,18582,18586-18608,18611-18754,18756,18758-18790,18792-18798,18801,18803-18805,18807,' ||
    '18810-18814,18816-18818,18820-18825,18827-18837,18839-18880,18882-18888,18890-18894,18897-18932,18934-18938,18' ||
    '940-18955,18957-18971,18973-18996,18999-19000,19002-19027,19029-19064,19067,19071,19074-19085,19087,19090-1909' ||
    '7,19101-19109,19113-19138,19140-19170,19172-19182,19185-19190,19192,19194-19221,19223-19249,19251-19261,19263-' ||
    '19268,19270,19273-19281,19283-19284,19286-19291,19294-19303,19305-19340,19349-19367,19369-19370,19374-19396,19' ||
    '398-19405,19407-19416,19419-19449,19455-19461,19463-19490,19492,19495-19498,19500-19509,19512-19513,19515-1951' ||
    '6,19518-19521,19523-19530,19532-19535,19537-19538,19540-19556,19558-19562,19564-19568,19570-19572,19574,19579-' ||
    '19581,19585-19615,19617-19626,19629-19644', ',')) as r);
  get diagnostics n = row_count;
  if n <> 1356 then raise exception 'check 2026-12-05: % facts confirmed, expected 1356', n; end if;
end $$;
select setval('directory_facts_id_seq', (select max(id) from directory_facts));
select * from directory_snapshot('2026-12-05');
