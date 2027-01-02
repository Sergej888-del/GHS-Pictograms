/**
 * Единая чистка строки поиска вещества — №149, session 91.
 *
 * Зачем: лог «искал и не нашёл» (`tool_search_miss`, s88–s90) показал промахи на
 * вещества, которые В БАЗЕ ЕСТЬ:
 *   • «１０８－８８－３» — полноширинные цифры японской раскладки, ×5 за три недели —
 *     толуол 108-88-3 лежит в справочнике;
 *   • «CAS 111-90-0», «CAS 1317-36-8» — номер скопирован из паспорта безопасности
 *     вместе с подписью;
 *   • «98‑95‑3», «98–95–3» — неразрывный дефис и тире из PDF.
 * Шесть островов искали шестью способами: PStatementSelector снимал префикс «CAS»
 * с session 74, остальные пять — нет, и ни один не видел полноширинных цифр.
 * Здесь — один вход для всех шести и для `/api/classify/lookup`.
 *
 * ⚠⚠ Чистим ТОЛЬКО форму записи. Регистр и орфографию (sulph → sulf,
 * aluminium → aluminum) каждый остров приводит сам, потому что то же правило он
 * применяет к своему индексу Fuse; здесь их трогать нельзя — индекс этого не увидит.
 * Цифры не переставляем, номер не «исправляем», контрольную сумму не считаем:
 * задача — чтобы то, что человек вставил, совпало с тем, что лежит в базе.
 *
 * Сторож: `scripts/check-search.ts` (`npm run check:search`) — фикстуры из живого
 * лога промахов + прогон через Fuse по `dist/data/substances-index.json`.
 */

/** Все виды тире, которые люди и PDF подставляют вместо дефиса. NFKC их не трогает. */
const DASHES = /[‐-―−⁃﹘﹣]/g

/** Неразрывный и типографские пробелы → обычный. */
const SPACES = /[   -​  　]/g

/**
 * Подпись «CAS» перед номером: «CAS 108-88-3», «CAS No. 108-88-3», «CAS№ 108-88-3»,
 * «CAS#108-88-3», «CAS RN: 108-88-3», «CAS Nr. 108-88-3», «cas-108-88-3».
 * ⚠ `(?![a-z])` — а не `\b`: «castor oil» и «Caspofungin» трогать нельзя,
 * а «CAS108-88-3» (без пробела) — можно.
 * ⚠ NFKC превращает «№» в «No» — поэтому слово-подпись допускается и ВПРИТЫК к «CAS»
 * («CAS№ 98-95-3» → «CASNo 98-95-3»), а запрет на букву стоит уже ПОСЛЕ него.
 */
const CAS_PREFIX = /^cas[\s.:#-]*(?:no\.?|number|nummer|numer|numero|nr\.?|rn)?(?![a-z])[\s.:#-]*/i

/** Знак препинания, прилипший к концу («108-88-3.», «acetone,»). */
const TRAILING_PUNCT = /[\s.,;:·•]+$/

/**
 * s130: what the miss log still showed after s91 — the paste carries its wrapping with it:
 *   • «**7732-18-5**» — markdown bold from a chat or a note (ATE, 30.11);
 *   • «(CAS-nummer 2650-17-1 / 4463-44-9» — an unclosed bracket, the Dutch/German «nummer», two numbers (05.12);
 *   • «DMF CAS» — the label written after the name (29.11).
 * Asterisks, underscores, backticks and double quotes are cut at the ends only. A bracket is cut only when it has
 * no partner in the string: «(R)-3-hydroxybutanoic acid» and «nickel (II) oxide» keep theirs.
 */
const WRAP_ENDS = /^[*_`"“”«»]+|[*_`"“”«»]+$/g
const TRAILING_CAS = /\s+cas(?:[\s.:#-]*(?:no\.?|number|nr\.?))?$/i
/** Several CAS numbers pasted together («2650-17-1 / 4463-44-9») — the first one is searched. */
const CAS_LIST = /^(\d{2,7}-\d{2}-\d)(?:\s*[\/,;]\s*\d{2,7}-\d{2}-\d)+$/

function stripWrapping(s: string): string {
  let t = s.replace(WRAP_ENDS, '').trim()
  if (/^[([]/.test(t) && !/[)\]]/.test(t)) t = t.slice(1).trim()
  if (/[)\]]$/.test(t) && !/[([]/.test(t)) t = t.slice(0, -1).trim()
  return t
}

export function normalizeSearchQuery(raw: string | null | undefined): string {
  const s = (raw ?? '')
    // полноширинные цифры/латиница/знаки → ASCII: １０８ → 108, ＣＡＳ → CAS, － → -
    .normalize('NFKC')
    .replace(DASHES, '-')
    .replace(SPACES, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const t = stripWrapping(stripWrapping(s).replace(CAS_PREFIX, '').replace(TRAILING_PUNCT, '').replace(TRAILING_CAS, '').trim())
  return t.replace(CAS_LIST, '$1')
}

/**
 * Похоже ли введённое на номер CAS: 2–7 цифр, дефис, две цифры, дефис, контрольная.
 * Один регэксп на всех — чтобы остров с точным поиском по номеру и остров с Fuse
 * понимали под «номером» одно и то же.
 */
export const CAS_SHAPE = /^\d{2,7}-\d{2}-\d$/

/** Нормализованная строка — номер CAS? */
export function looksLikeCas(normalized: string): boolean {
  return CAS_SHAPE.test(normalized)
}

/** EC number: 200-578-6. */
export const EC_SHAPE = /^\d{3}-\d{3}-\d$/

/** REACH registration number: 01-2119436643-00, with or without the registrant's four digits at the end. */
export const REACH_SHAPE = /^\d{2}-\d{10}-\d{2}(?:-\d{4})?$/

/** Annex VI index number: 601-021-00-3, 017-002-01-X (ZZZ-NNN-VV-Y: element, entry, form, check digit). */
export const INDEX_SHAPE = /^\d{3}-\d{3}-\d{2}-[\dX]$/i

/** The fields `exactHits` reads; every island row has some of them. */
export type ExactFields = {
  cas_number?: string | null
  ec_number?: string | null
  index_number?: string | null
  iupac_name?: string | null
  common_name?: string | null
  display_name_short?: string | null
  synonyms?: string[] | null
}

/**
 * Exact hits that a fuzzy index cannot be trusted with (s130).
 *
 * The miss log 10–12.2026: «HCl», «NaOH», «HNO3» (in `synonyms` of hydrochloric acid, sodium hydroxide, nitric acid),
 * «016-064-00-8» (the index number of sodium bisulphite) — all in the snapshot, none found: the label maker and the
 * substance browser search four name and CAS fields only, and no island searched `index_number`.
 *
 * By shape: a CAS number, an EC number or an index number is compared with its own field; an index number with no
 * row of its own falls back to the same Annex VI entry in another form (same ZZZ-NNN, e.g. 017-002-01-X → 017-002-00-2,
 * whose «… %» row has no CAS and is not in the snapshot). Anything else must equal a name or a synonym, case aside.
 * The rows come back in their own order; the caller puts them before the fuzzy results (`withExactFirst`).
 */
export function exactHits<T extends ExactFields>(rows: readonly T[], normalized: string): T[] {
  const q = normalized.trim()
  if (q.length < 2) return []
  const whole = identifierHits(rows, q)
  if (whole) return whole
  // s150: accents aside — «méthanol», «Éthanol», «acétone» are the English names with a French accent, and the fuzzy
  // index put «sodium methanolate» before «Methanol» for them
  const lq = foldName(q)
  const same = (v: string | null | undefined) => foldName(v ?? '') === lq
  const named = rows.filter((r) => same(r.common_name) || same(r.display_name_short) || same(r.iupac_name) || (r.synonyms ?? []).some(same))
  if (named.length) return named
  // s150: numbers pasted together with other text — every number is looked up, in the order it was pasted
  const out: T[] = []
  for (const t of identifierTokens(q)) for (const r of identifierHits(rows, t.value) ?? []) if (!out.includes(r)) out.push(r)
  return out
}

/** Lower case, no accents, no spaces at the ends — for comparing whole names only. */
function foldName(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/** The rows for a string that is one CAS, EC or index number; null when the string is not a number of these shapes. */
function identifierHits<T extends ExactFields>(rows: readonly T[], q: string): T[] | null {
  const cas = CAS_SHAPE.test(q) ? q : dashlessCas(q)
  if (cas) return rows.filter((r) => formsIn(r.cas_number, CAS_SHAPE).includes(cas))
  if (INDEX_SHAPE.test(q)) {
    const u = q.toUpperCase()
    const own = rows.filter((r) => (r.index_number ?? '').trim().toUpperCase() === u)
    if (own.length) return own
    const entry = u.slice(0, 8)
    return rows.filter((r) => (r.index_number ?? '').trim().toUpperCase().startsWith(entry))
  }
  if (EC_SHAPE.test(q)) return rows.filter((r) => formsIn(r.ec_number, EC_SHAPE).includes(q))
  return null
}

/**
 * The complete numbers in the cell of a group entry: «1313-99-1[1]11099-02» → [1313-99-1] (the column is cut at 20
 * characters, the second number did not survive). The rule of `idFormsFrom` in substanceIdentifiers.ts, repeated here
 * because this module is also loaded by node scripts, the Pages Functions and the MCP worker and imports nothing.
 * Without it a number of a group entry was found by the fuzzy index only — and a number no longer goes there (s150).
 */
function formsIn(raw: string | null | undefined, shape: RegExp): string[] {
  const s = (raw ?? '').trim()
  if (!s) return []
  if (shape.test(s)) return [s]
  if (!/\[\d+\]/.test(s)) return []
  const parts = s.split(/\[\d+\]/)
  return parts.slice(0, -1).map((v) => v.trim()).filter((v) => shape.test(v))
}

/** The whole string is one CAS, EC or index number. */
export function isIdentifier(normalized: string): boolean {
  const q = normalized.trim()
  return CAS_SHAPE.test(q) || EC_SHAPE.test(q) || INDEX_SHAPE.test(q) || dashlessCas(q) !== null
}

/**
 * A CAS number typed without its hyphens («1009974», storage matrix 26.11; «7732185») — with the hyphens put back,
 * or null. Only when the check digit agrees: five to ten digits in a row are otherwise just digits.
 */
export function dashlessCas(normalized: string): string | null {
  const q = normalized.trim()
  if (!/^\d{5,10}$/.test(q)) return null
  const cas = `${q.slice(0, -3)}-${q.slice(-3, -1)}-${q.slice(-1)}`
  return casChecksumOk(cas) ? cas : null
}

/** The check digit of a CAS number: the digits from the right, times 1, 2, 3…, sum modulo 10. */
export function casChecksumOk(cas: string): boolean {
  if (!CAS_SHAPE.test(cas)) return false
  const digits = cas.replace(/-/g, '')
  let sum = 0
  for (let i = digits.length - 2, w = 1; i >= 0; i--, w++) sum += Number(digits[i]) * w
  return sum % 10 === Number(digits[digits.length - 1])
}

export type IdToken = { kind: 'cas' | 'ec' | 'index'; value: string }

/**
 * CAS, EC and index numbers inside a longer paste (s150).
 *
 * The miss log 10–12.2026: «Cetiol OE 629-82-3 211-112-6» (a name with its numbers), «111-76-2 1-5» (a number with a
 * concentration range), «1675-54-3, 216-823-5, 603-073-00-2, 01-2119456619-26, …» (a row copied from section 3 of a
 * safety data sheet). The string as a whole is neither a number nor a name, so nothing was found, while the number
 * the person meant stood right there.
 *
 * A string that is one number gives no tokens: it is handled by its shape. Inside other text a CAS number must also
 * pass its check digit — here we guess which piece is a number, and «2024-12-5» is not one. The REACH registration
 * number (01-2119456619-26) has none of the three shapes and is skipped.
 */
export function identifierTokens(normalized: string): IdToken[] {
  const q = normalized.trim()
  if (q.length < 5 || isIdentifier(q)) return []
  const out: IdToken[] = []
  const seen = new Set<string>()
  for (const piece of q.split(/[\s,;/|()[\]·•]+/)) {
    const t = piece.replace(/^[^0-9]+|[^0-9xX]+$/g, '')
    const kind = INDEX_SHAPE.test(t) ? 'index' : EC_SHAPE.test(t) ? 'ec' : casChecksumOk(t) ? 'cas' : null
    if (!kind) continue
    const value = kind === 'index' ? t.toUpperCase() : t
    if (seen.has(value)) continue
    seen.add(value)
    out.push({ kind, value })
    if (out.length === 6) break
  }
  return out
}

/**
 * A fuzzy index may add its guesses to a name, never to a number (s150).
 *
 * Replaying the miss log showed it: «1317-36-8» (lead monoxide, not in the snapshot under this number) came back from
 * Fuse as methyl salicylate 119-36-8 and four more — numbers that differ by a digit or two. A number either is in the
 * list or is not; a neighbouring number is another substance. The same holds for a paste that carries numbers.
 * An unfinished number («108-88-») is still text, so the list narrows while the person types.
 */
export function fuzzyAllowed(normalized: string): boolean {
  return !isIdentifier(normalized) && identifierTokens(normalized).length === 0
}

/** What a search box shows for a cleaned query: the exact hits, then — for text only — what the fuzzy index adds. */
export function searchRows<T extends ExactFields>(rows: readonly T[], normalized: string, fuzzy: () => readonly T[]): T[] {
  const exact = exactHits(rows, normalized)
  return fuzzyAllowed(normalized) ? withExactFirst(exact, fuzzy()) : exact
}

/** Exact hits first, then the fuzzy ones; a row never twice (compared by reference, then by CAS). */
export function withExactFirst<T extends { cas_number?: string | null }>(exact: readonly T[], fuzzy: readonly T[]): T[] {
  if (!exact.length) return [...fuzzy]
  const rows = new Set<T>(exact)
  const cas = new Set(exact.map((r) => r.cas_number ?? ''))
  return [...exact, ...fuzzy.filter((r) => !rows.has(r) && !(r.cas_number && cas.has(r.cas_number)))]
}

/**
 * Water (s130): 8 people in the miss log looked for it — 7732-18-5, «H2O», «H20» — mostly in the ATE calculator and the
 * classifier, to put it into a mixture. Water has no Annex VI entry and is not a hazardous substance, so it is not in
 * the snapshot; the islands answer with a sentence that says so instead of «nothing matches».
 */
const WATER = /^(?:(?:de-?ioni[sz]ed|deminerali[sz]ed|distilled|purified|process|tap)\s+)?water(?:\s*\(carrier\))?$|^(?:h2o|h20|aqua|7732-18-5|7732185)$/i

export function isWaterQuery(normalized: string): boolean {
  return WATER.test(normalized.trim())
}

/**
 * A pictogram code typed into a substance search («GHS02», «ghs 5»; 6 people, label maker) — the code of the
 * pictogram filter the island already has, or null.
 */
export function pictogramQuery(normalized: string): string | null {
  const m = normalized.trim().match(/^ghs\s*0?([1-9])$/i)
  return m ? `GHS0${m[1]}` : null
}

/**
 * Is a search that found nothing worth a row in the miss log (s150)?
 *
 * The log 09–12.2026 carried 39 rows that nobody searched for: the tail of a query being deleted («7447» after
 * «7447-40-7», «carboh» after «carbohydrate», «win» after «windex») and numbers caught half-typed («2855-», «899»).
 * They were written because the person paused for a second. Three rules, all on the cleaned lower-case string:
 *   • an unfinished number — digits and hyphens that are not yet a CAS, EC or index number — is not a query;
 *   • a query that is the beginning of one already logged in this session, cut inside a word, is that query being
 *     deleted; cut at a space it is a deliberate shorter try («calcium stearate» after «calcium stearate tallow
 *     based») and is logged;
 *   • a query that only lengthens the last word of the query logged just before is the same miss («acetonx» →
 *     «acetonxy»); a new word makes a new query («denatured» → «denatured alcohol»).
 * A REACH registration number (01-2119436643-00) is a finished number of its own kind and is logged: people paste it.
 * `sentBefore` holds what this page has already sent for the tool, lower-case.
 */
export function worthLoggingMiss(query: string, sentBefore: readonly string[]): boolean {
  const q = normalizeSearchQuery(query).toLowerCase()
  if (q.length < 2) return false
  if (/^[\d\s.\-/]+$/.test(q) && !isIdentifier(q) && identifierTokens(q).length === 0 && !REACH_SHAPE.test(q)) return false
  for (const sent of sentBefore) {
    if (sent === q) return false
    if (sent.startsWith(q) && !/\s/.test(sent.charAt(q.length))) return false
  }
  const last = sentBefore[sentBefore.length - 1]
  return !(last && q.startsWith(last) && !/\s/.test(q.slice(last.length)))
}
