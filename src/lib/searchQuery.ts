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
const TRAILING_PUNCT = /[.,;:]+$/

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
  if (CAS_SHAPE.test(q)) return rows.filter((r) => (r.cas_number ?? '').trim() === q)
  if (INDEX_SHAPE.test(q)) {
    const u = q.toUpperCase()
    const own = rows.filter((r) => (r.index_number ?? '').trim().toUpperCase() === u)
    if (own.length) return own
    const entry = u.slice(0, 8)
    return rows.filter((r) => (r.index_number ?? '').trim().toUpperCase().startsWith(entry))
  }
  if (EC_SHAPE.test(q)) return rows.filter((r) => (r.ec_number ?? '').trim() === q)
  const lq = q.toLowerCase()
  const same = (v: string | null | undefined) => (v ?? '').trim().toLowerCase() === lq
  return rows.filter((r) => same(r.common_name) || same(r.display_name_short) || same(r.iupac_name) || (r.synonyms ?? []).some(same))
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
