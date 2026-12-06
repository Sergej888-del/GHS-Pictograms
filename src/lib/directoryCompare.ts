/**
 * src/lib/directoryCompare.ts — the comparison shortlist of the directory (s125): up to four listings side by side.
 *
 * A visitor ticks «Compare» on listings of any section; the choice lives in the browser only (localStorage, no account,
 * no personal data) and opens as a table of facts at /directory/compare/. The link of a comparison carries the slugs
 * (`?e=a,b,c`), so it can be sent to a colleague.
 *
 * ONE SOURCE for the data file /directory/compare/data.json, the page script and the dir-compare guard of check-dist:
 * all three read buildCompare.
 *
 * RULES
 *   1. The table prints what the card prints and nothing else: every fact passes directoryModel.printable (confirmed by
 *      check:directory where the kind is gated, status yes, a printed code). The rows mirror the fact grid and the
 *      details block of DirectoryCard; a kind the card starts to print is added here in the same commit.
 *   2. Nothing is rated or ranked. No cell is marked as better or worse; columns stand in the order the visitor added
 *      them. An empty cell says only that the vendor's pages did not state it when we checked; the page says so.
 *   3. A fact given by the owner and not yet found on its page carries the same note as on the card (OWNER_FACT_NOTE).
 *   4. The link to the vendor is directoryModel.outboundLink — the same href and rel as on the card (nofollow for all,
 *      sponsored for the affiliate partner and for featured); its placement is `compare`.
 *   5. Only live listings can be compared. A slug the data file does not know is dropped by the page without a word.
 *   6. The page is a tool without text of its own: noindex, follow, and it is not in the sitemap.
 */
import {
  DIRECTORY_BASE, JURISDICTION_SHORT, accreditationText, buildCard, categoryBySlug, countryName, effectiveTier, entryHref,
  formatDate, jurisdictionsOf, outboundLink, ownerStated, printable, serviceScopeText,
  type CardModel, type DirectoryEntry, type DirectoryFact, type FactKind,
} from './directoryModel'

export const COMPARE_HREF = `${DIRECTORY_BASE}compare/`
export const COMPARE_DATA_HREF = `${COMPARE_HREF}data.json`
/** Four columns are what a desktop screen holds beside the row labels. */
export const COMPARE_MAX = 4
/** localStorage key of the shortlist: a JSON array of { s: slug, t: title }. */
export const COMPARE_STORAGE_KEY = 'ghsp_compare'
/** Query parameter of a shared comparison: slugs joined by commas. */
export const COMPARE_PARAM = 'e'
export const COMPARE_EMPTY_NOTE =
  '“—” means the vendor’s pages did not state it when we checked, not that the product or service lacks it.'
export const COMPARE_RULE_NOTE =
  'Columns stand in the order you added them. Nothing here is rated or ranked: every line is a fact from the vendor’s own pages, with its source.'

export interface CompareItem {
  /** Printed text. */
  t: string
  /** Source page of the fact: its index in ComparePayload.u (the same address stands behind many cells). */
  s?: number
  /** 1 = given by the owner and not yet confirmed on its page («stated by the vendor»). */
  o?: 1
}
export interface CompareRowDef { key: string; label: string }
export interface CompareEntry {
  /** Title, vendor, category slug and its short name, address of the entry page. */
  t: string
  v: string | null
  c: string
  cn: string
  h: string
  /** Tier as printed (effectiveTier) and, for a verified listing, the date the owner confirmed the facts. */
  x: 'listed' | 'claimed' | 'featured'
  d?: string
  /** 1 = affiliate partner (badge on the column, disclosure on the page). */
  a?: 1
  /** Link to the vendor: href and rel of outboundLink. */
  o: { href: string; rel: string } | null
  /** Cells by row key; a row the listing has nothing for is absent. */
  r: Record<string, CompareItem[]>
}
export interface ComparePayload {
  max: number
  rows: CompareRowDef[]
  /** Source addresses, each once; a cell names its source by index. */
  u: string[]
  entries: Record<string, CompareEntry>
}

/** Rows in the order of the table: the fact grid of the card first, then its details block. */
export const COMPARE_ROWS: readonly CompareRowDef[] = [
  { key: 'based', label: 'Based in' },
  { key: 'covers', label: 'Covers' },
  { key: 'languages', label: 'Languages' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'prices', label: 'Published prices' },
  { key: 'delivered', label: 'Delivered as' },
  { key: 'trial', label: 'Free trial or plan' },
  { key: 'also', label: 'Also' },
  { key: 'markets', label: 'Markets' },
  { key: 'turnaround', label: 'Turnaround' },
  { key: 'services', label: 'Services' },
  { key: 'billed', label: 'Billed' },
  { key: 'contract', label: 'Contract' },
  { key: 'sectors', label: 'Sectors' },
  { key: 'founded', label: 'Founded' },
  { key: 'regulations', label: 'Regulations named' },
  { key: 'formats', label: 'SDS formats' },
  { key: 'hosting', label: 'Data hosting' },
  { key: 'accreditations', label: 'Accreditations' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'integrations', label: 'Integrations' },
  { key: 'platforms', label: 'Platforms' },
  { key: 'terms', label: 'Terms quoted on the listing' },
]

/** What a free_trial code says is free — the same words as on the card (DirectoryCard TRIAL_TEXT). */
const TRIAL_TEXT: Record<string, string> = {
  demo_on_request: 'Demo on request', free_sample: 'Free sample document', free_tier: 'Free plan', trial_days: 'Free trial',
}
/** Captions of the quoted terms — the same as on the card (DirectoryCard respLabel). */
const RESP_LABEL: Record<string, string> = {
  customer_responsible: 'Customer responsibility',
  compliance_guarantee: 'Compliance and accuracy',
  liability_cap: 'Liability',
  insurance: 'Insurance',
  data_disclaimer: 'Data disclaimer',
}
/** Prices printed in a cell before «+ N more on the listing». */
const PRICES_IN_CELL = 3

/** A cell before its source is turned into an index: `src` is the address itself. */
interface DraftItem { t: string; src?: string; o?: 1 }

const item = (t: string, f?: Pick<DirectoryFact, 'source_url' | 'confirmed' | 'provided_by'> | null, withSource = true): DraftItem => {
  const out: DraftItem = { t }
  if (f && withSource && f.source_url) out.src = f.source_url
  if (f && ownerStated(f)) out.o = 1
  return out
}

/** Cells of one listing, by row key (rule 1). `source` turns an address into its index in the payload. */
export function compareCells(card: CardModel, source: (url: string) => number): Record<string, CompareItem[]> {
  const e = card.entry
  const f = card.facts
  const shown = (k: FactKind): DirectoryFact[] => (f[k] ?? []).filter(printable)
  const one = (k: FactKind): DirectoryFact | null => shown(k)[0] ?? null
  const r: Record<string, CompareItem[]> = {}
  const put = (key: string, items: DraftItem[]) => {
    if (items.length === 0) return
    r[key] = items.map((d) => {
      const c: CompareItem = { t: d.t }
      if (d.src) c.s = source(d.src)
      if (d.o) c.o = 1
      return c
    })
  }

  const country = countryName(e.hq_country)
  if (country) put('based', [e.hq_country_source ? { t: country, src: e.hq_country_source } : { t: country }])

  // Covers: the regime badges of the table (jurisdictionsOf), one source link — the first fact, as on the card.
  const jurisFacts = shown('jurisdiction')
  const juris = jurisdictionsOf({ ...card, facts: { ...f, jurisdiction: jurisFacts } } as CardModel)
  put('covers', juris.map((j, i) => item(JURISDICTION_SHORT[j] ?? j, jurisFacts[0], i === 0)))

  // Languages: the documents line of the card (v2 facts carry a role; old facts have none).
  const lang = shown('language').find((x) => !x.label || x.label === 'documents') ?? null
  if (lang) put('languages', [item(lang.value.replace(/\s*\(no count stated\)/i, ''), lang)])

  const model = one('pricing_model')
  if (model) put('pricing', [item(card.fromPrice ? `${model.value} · from ${card.fromPrice}` : model.value, model)])

  // Published prices: card.prices is already the printable set. Without prices — the vendor's own statement.
  if (card.prices.length > 0) {
    const cells = card.prices.slice(0, PRICES_IN_CELL).map((p, i) => item(p.label ? `${p.label}: ${p.value}` : p.value, p, i === 0))
    if (card.prices.length > PRICES_IN_CELL) cells.push({ t: `+ ${card.prices.length - PRICES_IN_CELL} more on the listing` })
    put('prices', cells)
  } else if (!card.pricesPending) {
    const statement = one('pricing_statement')
    if (statement) put('prices', [item('On request — no prices published', statement)])
  }

  const dep = one('deployment')
  if (dep) put('delivered', [item(dep.value, dep)])

  const trial = one('free_trial')
  if (trial) put('trial', [item((trial.label && TRIAL_TEXT[trial.label]) || 'Free trial or free account', trial)])

  const also: DraftItem[] = []
  const api = one('api'); if (api) also.push(item('API', api))
  const ufi = one('ufi_pcn'); if (ufi) also.push(item('UFI / poison centre notification', ufi))
  const iso = one('iso17100'); if (iso) also.push(item('ISO 17100 certified', iso))
  put('also', also)

  const market = one('market')
  if (market) put('markets', [item(market.value, market)])
  put('turnaround', shown('turnaround').map((x) => item(x.value, x)))
  put('services', shown('service_scope').map((x) => item(serviceScopeText(x), x)))
  put('billed', shown('billing_model').map((x) => item(x.value, x)))
  put('contract', shown('contract_term').map((x) => item(x.value, x)))
  put('sectors', shown('sector').map((x) => item(x.value, x)))
  put('founded', shown('founded').map((x) => item(x.value, x)))
  put('regulations', shown('regulation').map((x) => item(x.value, x)))
  put('formats', shown('format').map((x) => item(x.value, x)))
  put('hosting', shown('hosting').map((x) => item(x.value, x)))
  put('accreditations', shown('accreditation').map((x) => item(accreditationText(x), x)))
  put('certifications', shown('certification').map((x) => item(x.value, x)))
  const integrations = shown('integration')
  put('integrations', integrations.map((x, i) => item(x.value, x, i === 0)))
  const platforms = shown('platform')
  put('platforms', platforms.map((x, i) => item(x.value, x, i === 0)))

  // Terms: which clauses the listing quotes (card.responsibility is confirmed and from a legal document); the quote
  // itself stays on the listing — a cell is no place for a paragraph of terms.
  // Two quotes under one caption make one line here (the first source); the listing prints both.
  const terms: DraftItem[] = []
  for (const x of card.responsibility) {
    const caption = RESP_LABEL[x.label ?? ''] ?? x.value
    if (!terms.some((t) => t.t === caption)) terms.push(item(caption, x))
  }
  put('terms', terms)
  return r
}

type EntryRow = DirectoryEntry
type FactRow = DirectoryFact

/** The data file: every live listing with its cells. Entries stand by slug, so the file does not depend on the read order. */
export function buildCompare(entries: readonly EntryRow[], facts: readonly FactRow[]): ComparePayload {
  const byEntry = new Map<number, FactRow[]>()
  for (const f of facts) {
    const list = byEntry.get(f.entry_id)
    if (list) list.push(f); else byEntry.set(f.entry_id, [f])
  }
  const out: Record<string, CompareEntry> = {}
  const urls: string[] = []
  const urlIndex = new Map<string, number>()
  const source = (url: string): number => {
    let i = urlIndex.get(url)
    if (i === undefined) { i = urls.length; urls.push(url); urlIndex.set(url, i) }
    return i
  }
  const live = entries.filter((e) => e.state === 'live').slice().sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
  for (const e of live) {
    const card = buildCard(e, byEntry.get(e.id) ?? [])
    const tier = effectiveTier(e)
    const entry: CompareEntry = {
      t: e.title,
      v: e.vendor && e.vendor !== e.title ? e.vendor : null,
      c: e.category,
      cn: categoryBySlug(e.category)?.short ?? e.category,
      h: entryHref(e),
      x: tier,
      o: outboundLink(e),
      r: compareCells(card, source),
    }
    if (tier !== 'listed') entry.d = formatDate(e.owner_confirmed_on ?? e.claimed_on)
    if (e.affiliate) entry.a = 1
    out[e.slug] = entry
  }
  return { max: COMPARE_MAX, rows: [...COMPARE_ROWS], u: urls, entries: out }
}

/** Things that must never be true of the data file; the endpoint throws on any of them, the guard prints them. */
export function compareProblems(p: ComparePayload): string[] {
  const problems: string[] = []
  const keys = new Set(p.rows.map((x) => x.key))
  if (keys.size !== p.rows.length) problems.push('a row key is repeated')
  for (const [slug, e] of Object.entries(p.entries)) {
    if (!/^[a-z0-9-]+$/.test(slug)) problems.push(`slug «${slug}» would not survive a link`)
    if (!e.t) problems.push(`${slug}: no title`)
    if (e.o && !/\bnofollow\b/.test(e.o.rel)) problems.push(`${slug}: the vendor link is not nofollow`)
    if (e.a && e.o && !/\bsponsored\b/.test(e.o.rel)) problems.push(`${slug}: an affiliate link without sponsored`)
    for (const [key, cells] of Object.entries(e.r)) {
      if (!keys.has(key)) problems.push(`${slug}: unknown row «${key}»`)
      if (cells.length === 0 || cells.some((c) => !c.t)) problems.push(`${slug}: an empty cell in «${key}»`)
      if (cells.some((c) => c.s !== undefined && !/^https?:\/\//.test(p.u[c.s] ?? ''))) problems.push(`${slug}: a source in «${key}» is not a web address`)
    }
  }
  return problems
}
