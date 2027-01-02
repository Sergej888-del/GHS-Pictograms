/**
 * check:search — сторож чистки строки поиска (№149, session 91).
 *
 *   npm run check:search
 *
 * Что сторожит:
 *   1. `normalizeSearchQuery` (src/lib/searchQuery.ts) на фикстурах, снятых с живого
 *      лога `tool_search_miss` (s88–s90): полноширинные цифры японской раскладки,
 *      подпись «CAS …» из паспорта безопасности, неразрывный дефис и тире из PDF.
 *      Фикстура — не «ожидаемое из головы», а то, что люди реально вводили и не находили.
 *   2. Что чистка СТОИТ во всех шести островах с поиском и в `/api/classify/lookup`:
 *      грепом по исходникам — снять импорт по случайности нельзя молча.
 *   3. Сквозной прогон через Fuse с настройками `SubstancePicker` по снимку
 *      `dist/data/substances-index.json` (если собран): «１０８－８８－３» обязан найти
 *      толуол, а БЕЗ чистки — обязан НЕ найти (контроль, что сторож сторожит).
 *
 * ⚠ Без сети. Если `dist/` не собран, часть 3 пропускается с предупреждением —
 * на машине Сергея после `astro build` она обязательна.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Fuse from 'fuse.js'
import {
  normalizeSearchQuery, looksLikeCas, CAS_SHAPE, EC_SHAPE, INDEX_SHAPE, REACH_SHAPE, exactHits, withExactFirst, isWaterQuery, pictogramQuery,
  identifierTokens, isIdentifier, casChecksumOk, dashlessCas, fuzzyAllowed, searchRows, worthLoggingMiss,
} from '../src/lib/searchQuery.ts'

const ROOT = resolve(import.meta.dirname, '..')

let failed = 0
let total = 0
function check(name: string, cond: boolean, detail = '') {
  total++
  if (cond) console.log(`  ✓ ${name}`)
  else { failed++; console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`) }
}

// ── 1. Фикстуры из лога промахов ───────────────────────────────────────────────
console.log('\n1. normalizeSearchQuery — фикстуры из tool_search_miss')
const FIXTURES: Array<[string, string, string]> = [
  // [ввод, ожидание, откуда]
  ['１０８－８８－３', '108-88-3', 'полноширинные цифры, ×5 в логе (толуол)'],
  ['ＣＡＳ １０８－８８－３', '108-88-3', 'полноширинная подпись + цифры'],
  ['CAS 111-90-0', '111-90-0', 'лог 09.2026'],
  ['CAS 1317-36-8', '1317-36-8', 'лог 09.2026'],
  ['CAS No. 98-95-3', '98-95-3', 'подпись из SDS'],
  ['CAS No 98-95-3', '98-95-3', 'подпись без точки'],
  ['CAS№ 98-95-3', '98-95-3', 'русская подпись'],
  ['CAS#98-95-3', '98-95-3', 'решётка без пробела'],
  ['CAS RN: 50-00-0', '50-00-0', 'CAS RN'],
  ['CAS Nr. 50-00-0', '50-00-0', 'немецкая подпись Nr.'],
  ['casnothing', 'casnothing', '«casno…» внутри слова — не подпись'],
  ['cas-67-64-1', '67-64-1', 'дефис после подписи'],
  ['CAS108-88-3', '108-88-3', 'подпись впритык'],
  ['98 95 3', '98 95 3', 'неразрывные пробелы → обычные (номер остров склеит сам)'],
  ['98‑95‑3', '98-95-3', 'неразрывный дефис U+2011'],
  ['98–95–3', '98-95-3', 'короткое тире U+2013'],
  ['98−95−3', '98-95-3', 'знак минус U+2212'],
  ['  acetone  ', 'acetone', 'обрезка'],
  ['acetone,', 'acetone', 'запятая на конце'],
  ['108-88-3.', '108-88-3', 'точка на конце'],
  ['castor oil', 'castor oil', '«cas» внутри слова — не подпись'],
  ['Caspofungin', 'Caspofungin', '«Cas» внутри имени — не подпись'],
  ['cas', '', 'одна подпись без номера → пусто'],
  ['tolu　ene', 'tolu ene', 'идеографический пробел U+3000'],
  ['', '', 'пусто'],
  // s130 — the miss log after s91
  ['**7732-18-5**', '7732-18-5', 'markdown asterisks, ATE 30.11'],
  ['(CAS-nummer 2650-17-1 / 4463-44-9', '2650-17-1', 'unclosed bracket, «nummer», two numbers — label maker 05.12'],
  ['CAS-nummer 2650-17-1', '2650-17-1', 'Dutch/German «nummer»'],
  ['DMF CAS', 'DMF', 'the label after the name — label maker 29.11'],
  ['"acetone"', 'acetone', 'quotes around'],
  ['(R)-3-Hydroxybutanoic acid', '(R)-3-Hydroxybutanoic acid', 'a paired bracket at the start stays'],
  ['nickel (II) oxid', 'nickel (II) oxid', 'a bracket inside the name stays'],
  ['[acetone]', '[acetone]', 'paired square brackets stay'],
  // s150 — the miss log 10–12.2026
  ['60-00-4 ·', '60-00-4', 'a middle dot left over from a table cell — classifier 09.10'],
  ['111-76-2 •', '111-76-2', 'a bullet at the end'],
]
for (const [input, expected, why] of FIXTURES) {
  const got = normalizeSearchQuery(input)
  check(`${JSON.stringify(input)} → ${JSON.stringify(expected)} (${why})`, got === expected, `получено ${JSON.stringify(got)}`)
}
check('null/undefined → пусто', normalizeSearchQuery(null) === '' && normalizeSearchQuery(undefined) === '')
check('регистр и орфография НЕ трогаются (это дело островов)', normalizeSearchQuery('Sulphuric Acid') === 'Sulphuric Acid')
check('looksLikeCas после чистки', looksLikeCas(normalizeSearchQuery('CAS No. 98-95-3')) && !looksLikeCas('98-95') && !looksLikeCas('acetone'))
check('CAS_SHAPE — 2–7 цифр', CAS_SHAPE.test('50-00-0') && CAS_SHAPE.test('1234567-12-3') && !CAS_SHAPE.test('1-00-0'))

// s130: shapes, water, pictogram codes
check('EC_SHAPE', EC_SHAPE.test('231-595-7') && !EC_SHAPE.test('7647-01-0') && !EC_SHAPE.test('017-002-00-2'))
check('INDEX_SHAPE (X as check digit)', INDEX_SHAPE.test('017-002-01-X') && INDEX_SHAPE.test('016-064-00-8') && !INDEX_SHAPE.test('231-595-7'))
for (const w of ['water', 'H2O', 'h20', '7732-18-5', 'Deionised water', 'water (carrier)', 'aqua']) {
  check(`isWaterQuery(${JSON.stringify(w)})`, isWaterQuery(normalizeSearchQuery(w)))
}
for (const w of ['waterglass', 'hydrogen peroxide', 'H2O2', 'heavy water']) {
  check(`not water: ${JSON.stringify(w)}`, !isWaterQuery(normalizeSearchQuery(w)))
}
check('pictogramQuery', pictogramQuery('GHS02') === 'GHS02' && pictogramQuery('ghs 5') === 'GHS05' && pictogramQuery('ghs10') === null && pictogramQuery('acetone') === null)

// s150: numbers inside a paste, numbers without hyphens, no fuzzy guesses for a number, what goes to the miss log
console.log('\n1b. s150 — numbers inside other text, the miss log')
const tok = (raw: string) => identifierTokens(normalizeSearchQuery(raw)).map((t) => `${t.kind}:${t.value}`).join(' ')
const TOKENS: Array<[string, string, string]> = [
  ['111-76-2 1-5', 'cas:111-76-2', 'a number with a concentration range — label maker 14.10'],
  ['Cetiol OE 629-82-3 211-112-6', 'cas:629-82-3 ec:211-112-6', 'a name with its numbers — label maker 11.11'],
  ['1675-54-3, 216-823-5, 603-073-00-2, 01-2119456619-26, 01-2119454392-40, 25068-38-6', 'cas:1675-54-3 ec:216-823-5 index:603-073-00-2 cas:25068-38-6', 'a row of section 3 of an SDS: the REACH numbers are skipped — label maker 02.12'],
  ['benzene (CAS: 71-43-2)', 'cas:71-43-2', 'a label and brackets around the number'],
  ['017-002-01-x and 7647-01-0', 'index:017-002-01-X cas:7647-01-0', 'the check letter of an index number in lower case'],
  ['108-88-3', '', 'a string that is one number gives no tokens: it is handled by its shape'],
  ['delivered 2024-12-5', '', 'a date has the shape of a CAS number but not its check digit'],
  ['2,4-D 1,2-dichloroethane', '', 'locants in a name are not numbers'],
  ['acetone', '', 'plain text'],
]
for (const [input, expected, why] of TOKENS) check(`identifierTokens(${JSON.stringify(input)}) → «${expected}» (${why})`, tok(input) === expected, `got «${tok(input)}»`)
check('casChecksumOk', casChecksumOk('108-88-3') && casChecksumOk('7732-18-5') && casChecksumOk('11099-02-8') && !casChecksumOk('108-88-4') && !casChecksumOk('acetone'))
check('dashlessCas: hyphens put back only when the check digit agrees', dashlessCas('7732185') === '7732-18-5' && dashlessCas('1310732') === '1310-73-2' && dashlessCas('1009974') === null && dashlessCas('12345') === null && dashlessCas('108-88-3') === null)
check('isIdentifier', isIdentifier('108-88-3') && isIdentifier('231-595-7') && isIdentifier('017-002-01-X') && isIdentifier('7732185') && !isIdentifier('108-88-') && !isIdentifier('acetone') && !isIdentifier('111-76-2 1-5'))
check('fuzzyAllowed: text and an unfinished number yes, a number or a paste with numbers no', fuzzyAllowed('acetone') && fuzzyAllowed('108-88-') && fuzzyAllowed('nickel (II) oxid') && !fuzzyAllowed('1317-36-8') && !fuzzyAllowed('231-595-7') && !fuzzyAllowed('111-76-2 1-5'))
check('REACH_SHAPE', REACH_SHAPE.test('01-2119436643-00') && REACH_SHAPE.test('01-2119456619-26-0001') && !REACH_SHAPE.test('108-88-3'))
{
  // exactHits on a group entry: the cell is cut at 20 characters, the first number is whole, the second is not
  const rows = [
    { cas_number: '1313-99-1[1]11099-02', ec_number: '215-215-7[1]234-323-', index_number: '028-003-00-2', common_name: null, display_name_short: 'nickel monoxide [1] nickel oxide [2] bunsenite [3]' },
    { cas_number: '12267-73-1[1]1330-43-4[2]', ec_number: '235-541-3[1]215-540-4[2]', index_number: '005-011-00-4', common_name: null, display_name_short: 'tetraboron disodium heptaoxide, hydrate [1] disodium tetraborate, anhydrous [2]' },
    { cas_number: '108-88-3', ec_number: '203-625-9', index_number: '601-021-00-3', common_name: 'Toluene', display_name_short: 'Toluene' },
  ]
  const idx = (q: string) => exactHits(rows, q).map((r) => r.index_number).join(' ')
  check('exactHits: the first CAS number of a group entry', idx('1313-99-1') === '028-003-00-2', idx('1313-99-1'))
  check('exactHits: the second CAS number when the cell kept it whole', idx('1330-43-4') === '005-011-00-4', idx('1330-43-4'))
  check('exactHits: a number cut off by the column is not found here (the server is asked — remoteLookup.ts)', idx('11099-02-8') === '')
  check('exactHits: the EC number of a group entry', idx('215-215-7') === '028-003-00-2' && idx('215-540-4') === '005-011-00-4')
  check('exactHits: numbers inside a paste, in the order they were pasted', idx('toluene 108-88-3 / 1313-99-1') === '601-021-00-3 028-003-00-2', idx('toluene 108-88-3 / 1313-99-1'))
  check('exactHits: a CAS number without hyphens', idx('108883') === '601-021-00-3', idx('108883'))
  check('exactHits: a name with an accent that the English name does not have', idx('toluène') === '601-021-00-3' && idx('TOLUÈNE') === '601-021-00-3' && idx('toluenes') === '')
  check('searchRows: a number never reaches the fuzzy index', searchRows(rows, '108-88-4', () => rows).length === 0 && searchRows(rows, 'tolu', () => [rows[2]]).length === 1)
}
const MISS: Array<[string, string[], boolean, string]> = [
  // [query, sent before on this page, worth a row?, where it comes from]
  ['windex', [], true, 'a product name is a query'],
  ['7447-40-7', [], true, 'a finished CAS number'],
  ['7447', ['7447-40-7'], false, 'the tail of a number being deleted — classifier 25.09'],
  ['2855-', [], false, 'a number caught half-typed — classifier 12.11'],
  ['899', [], false, 'three digits'],
  ['97-99.5', [], false, 'a concentration range'],
  ['017-002-01', ['017-002-01-x'], false, 'an index number being deleted — label maker 11.10'],
  ['01-2119436643-00', [], true, 'a REACH registration number is a finished number'],
  ['7732185', [], true, 'a CAS number without hyphens'],
  ['carboh', ['carbohydrate'], false, 'the tail of a word being deleted — classifier 08.10'],
  ['win', ['windex'], false, 'the same — label maker 14.10'],
  ['calcium stearate', ['calcium stearate tallow based'], true, 'cut at a space: a deliberate shorter try — label maker 24.09'],
  ['acetonxy', ['acetonx'], false, 'the same word made longer is the same miss (s88)'],
  ['denatured alcohol', ['denatured'], true, 'a new word is a new query — label maker 19.11'],
  ['polyuréthan', ['polyuré', 'foam'], true, 'longer than an earlier fragment, but not than the last query: logged'],
  ['CAS 1317-36-8', ['1317-36-8'], false, 'the same query with its label'],
  ['DMF', ['dmf'], false, 'the same query in another case'],
]
for (const [q, sent, expected, why] of MISS) check(`worthLoggingMiss(${JSON.stringify(q)}, after ${JSON.stringify(sent)}) → ${expected} (${why})`, worthLoggingMiss(q, sent) === expected)

// ── 2. Чистка стоит везде, где есть поиск ──────────────────────────────────────
console.log('\n2. normalizeSearchQuery стоит во всех островах с поиском и в API')
const SITES: Array<[string, string]> = [
  ['src/components/SubstancePicker.tsx', "from '../lib/searchQuery'"],
  ['src/components/SubstanceFilterBrowse.tsx', "from '../lib/searchQuery'"],
  ['src/components/AteMixtureCalculator.tsx', "from '../lib/searchQuery'"],
  ['src/components/StorageTool.tsx', "from '../lib/searchQuery'"],
  ['src/components/PStatementSelector.tsx', "from '../lib/searchQuery'"],
  ['src/components/MixtureClassifier.tsx', "from '../lib/searchQuery'"],
  ['functions/api/classify/lookup.ts', "from '../../../src/lib/searchQuery.ts'"],
]
for (const [rel, importTail] of SITES) {
  const src = readFileSync(resolve(ROOT, rel), 'utf8')
  const imported = src.includes(importTail) && src.includes('normalizeSearchQuery')
  const used = (src.match(/normalizeSearchQuery\(/g) ?? []).length >= 1
  check(`${rel}: импорт + вызов`, imported && used)
}
// Острова с Fuse обязаны передавать в .search() уже вычищенную строку — сырой `query` туда идти не должен
for (const rel of ['src/components/SubstancePicker.tsx', 'src/components/SubstanceFilterBrowse.tsx']) {
  const src = readFileSync(resolve(ROOT, rel), 'utf8')
  check(`${rel}: fuse.search() не получает сырой query`, !/fuse\.search\(query(\.trim\(\))?\)/.test(src))
}
// s130: the four islands with a local index put exact hits (formulas, EC, index numbers) before the fuzzy ones
for (const rel of ['src/components/SubstancePicker.tsx', 'src/components/SubstanceFilterBrowse.tsx', 'src/components/AteMixtureCalculator.tsx', 'src/components/StorageTool.tsx']) {
  const src = readFileSync(resolve(ROOT, rel), 'utf8')
  check(`${rel}: searchRows(all, …) — exact hits first, no fuzzy guesses for a number`, /searchRows\(all, /.test(src) && !/withExactFirst\(/.test(src) && src.includes('isWaterQuery('))
  // s150: what the snapshot cannot know is asked from the server before a miss is logged
  check(`${rel}: useRemoteLookup + the miss waits for the server`, src.includes("from '../lib/remoteLookup'") && /useRemoteLookup\(/.test(src) && src.includes("remote.status !== 'pending'"))
}
{
  const src = readFileSync(resolve(ROOT, 'src/components/MixtureClassifier.tsx'), 'utf8')
  check('MixtureClassifier: a water search adds a row named «water»', src.includes("isWaterQuery(normalizeSearchQuery(query)) ? 'water'"))
}
{
  const src = readFileSync(resolve(ROOT, 'src/components/PStatementSelector.tsx'), 'utf8')
  check('PStatementSelector: свой CAS_SHAPE удалён, берётся общий', !/const CAS_SHAPE = /.test(src) && src.includes('CAS_SHAPE'))
  check('PStatementSelector: index number, a number inside a paste, the server before a miss (s150)', src.includes('INDEX_SHAPE.test(clean)') && src.includes('identifierTokens(clean)') && (src.match(/await fromServer\(/g) ?? []).length === 2)
}
{
  const src = readFileSync(resolve(ROOT, 'functions/api/classify/lookup.ts'), 'utf8')
  check('/api/classify/lookup: numbers inside a paste are looked up one by one; brief=1 skips the cards and has its own allowance', src.includes('identifierTokens(q)') && src.includes("'lookup-brief'") && src.includes('!brief'))
}
{
  const src = readFileSync(resolve(ROOT, 'src/lib/toolSignals.ts'), 'utf8')
  check('toolSignals: worthLoggingMiss decides, the pause is 2.5 s', src.includes('worthLoggingMiss(q, sent)') && /MISS_QUIET_MS = 2500\b/.test(src))
}

// ── 3. Сквозной прогон по снимку справочника ──────────────────────────────────
console.log('\n3. Fuse по dist/data/substances-index.json (настройки SubstancePicker)')
const SNAPSHOT = resolve(ROOT, 'dist', 'data', 'substances-index.json')
if (!existsSync(SNAPSHOT)) {
  console.log('  ⚠ dist/data/substances-index.json не собран — часть 3 пропущена (на машине Сергея после astro build она обязательна)')
} else {
  type Row = { cas_number: string | null; iupac_name: string | null; common_name: string | null; display_name_short: string | null }
  const snap = JSON.parse(readFileSync(SNAPSHOT, 'utf8')) as { substances: Row[] }
  const all = snap.substances
  check(`снимок прочитан: ${all.length} веществ`, all.length > 3000)
  // ⚠ Ровно те же ключи и порог, что в SubstancePicker / SubstanceFilterBrowse — иначе прогон врёт.
  const fuse = new Fuse(all, {
    keys: ['cas_number', 'iupac_name', 'common_name', 'display_name_short'],
    threshold: 0.3,
    minMatchCharLength: 2,
  })
  const firstCas = (q: string) => fuse.search(q).map(r => r.item.cas_number)[0] ?? null
  const E2E: Array<[string, string]> = [
    ['１０８－８８－３', '108-88-3'],   // толуол — ×5 в логе
    ['CAS 108-88-3', '108-88-3'],
    ['CAS No. 67-64-1', '67-64-1'],  // ацетон
    ['108‑88‑3', '108-88-3'],
    ['ＣＡＳ：６７－６４－１', '67-64-1'],
  ]
  for (const [q, cas] of E2E) {
    const got = firstCas(normalizeSearchQuery(q))
    check(`${JSON.stringify(q)} → первым ${cas}`, got === cas, `первым ${got}`)
  }
  // Контроль: сторож проверен снятием того, что он сторожит — без чистки толуол НЕ находится.
  check('контроль: без чистки «１０８－８８－３» толуола не находит', firstCas('１０８－８８－３') !== '108-88-3')
  check('контроль: без чистки «CAS 108-88-3» толуол не первый', firstCas('CAS 108-88-3') !== '108-88-3')

  // s130: exact hits first — what the islands now do (SubstancePicker and the others)
  type Full = Row & { ec_number: string | null; index_number: string | null; synonyms: string[] | null }
  const full = all as Full[]
  const firstWithExact = (raw: string) => {
    const q = normalizeSearchQuery(raw)
    return withExactFirst(exactHits(full, q), fuse.search(q).map(r => r.item as Full))[0]?.cas_number ?? null
  }
  const EXACT: Array<[string, string, string]> = [
    ['HCl', '7647-01-0', 'formula in synonyms — label maker 09.11'],
    ['NaOH', '1310-73-2', 'formula in synonyms — classifier 09.10'],
    ['HNO3', '7697-37-2', 'formula in synonyms — label maker 19.10'],
    ['caustic soda', '1310-73-2', 'common name in synonyms'],
    ['016-064-00-8', '7631-90-5', 'index number — label maker 26.11'],
    ['017-002-01-X', '7647-01-0', 'index number of a form without CAS → the same Annex VI entry — label maker 11.10'],
    ['231-595-7', '7647-01-0', 'EC number'],
    ['DMF CAS', '68-12-2', 'name + label — label maker 29.11'],
    ['１０８－８８－３', '108-88-3', 'full-width digits still first'],
    ['acetone', '67-64-1', 'a plain name still first'],
  ]
  for (const [q, cas, why] of EXACT) {
    const got = firstWithExact(q)
    check(`${JSON.stringify(q)} → first ${cas} (${why})`, got === cas, `first ${got}`)
  }
  // s150: numbers inside a paste, group entries, no neighbours for a number that is not in the list
  const all150 = (raw: string) => { const q = normalizeSearchQuery(raw); return searchRows(full, q, () => fuse.search(q).map(r => r.item as Full)) }
  const S150: Array<[string, string, string]> = [
    ['111-76-2 1-5', '111-76-2', 'a number with a concentration range — label maker 14.10'],
    ['60-00-4 ·', '60-00-4', 'a middle dot at the end — classifier 09.10'],
    ['1675-54-3, 216-823-5, 603-073-00-2, 01-2119456619-26, 01-2119454392-40, 25068-38-6', '1675-54-3', 'a row of section 3 of an SDS — label maker 02.12'],
    ['1310732', '1310-73-2', 'a CAS number without hyphens'],
  ]
  for (const [q, cas, why] of S150) check(`${JSON.stringify(q.slice(0, 40))} → first ${cas} (${why})`, all150(q)[0]?.cas_number === cas, `first ${all150(q)[0]?.cas_number ?? null}`)
  check('«1313-99-1» → the group entry 028-003-00-2 (its first number; the cell is cut at 20 characters)', all150('1313-99-1').some(r => r.index_number === '028-003-00-2'))
  check('a paste with two numbers gives both entries', all150('1675-54-3, 25068-38-6 and more').length === 2)
  check('«1317-36-8» is not in the snapshot → nothing, not the neighbouring numbers', all150('1317-36-8').length === 0)
  check('control: Fuse alone lists other substances for «1317-36-8»', fuse.search('1317-36-8').length > 0)
  check('«méthanol» → Methanol first (an accent on the English name)', all150('méthanol')[0]?.cas_number === '67-56-1', `first ${all150('méthanol')[0]?.cas_number ?? null}`)
  check('an unfinished number still narrows the list («108-88-»)', all150('108-88-').some(r => r.cas_number === '108-88-3'))

  // Control: the guard guards — without exact hits the old Fuse does not put these first
  check('control: Fuse alone does not find «HNO3» first', firstCas(normalizeSearchQuery('HNO3')) !== '7697-37-2')
  check('control: Fuse alone does not find «016-064-00-8» first', firstCas(normalizeSearchQuery('016-064-00-8')) !== '7631-90-5')
}

console.log(`\n${failed === 0 ? '✅' : '❌'} check:search — ${total - failed} из ${total}`)
process.exit(failed === 0 ? 0 : 1)
