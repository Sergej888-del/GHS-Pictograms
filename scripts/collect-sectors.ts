/**
 * scripts/collect-sectors.ts - page texts for the industry block of the directory (s118, vocabulary v2.2 proposal).
 *
 * Run from the ghspictograms root on Sergej's machine (vendor sites are not reachable from Claude's cloud or the bridge VM):
 *   npm run collect:sectors                         (all live entries)
 *   npm run collect:sectors -- --category sds-authoring-software,sds-management
 *   npm run collect:sectors -- --only 24,1
 *
 * What it does, per entry:
 *   1. Downloads the entry URL and the home page of the same site (the entry URL is often a product page without the menu).
 *   2. Finds same-site pages that look like "Industries / Branchen / Sectors / Who we serve" (up to 4) and
 *      "Customers / References / Case studies" (up to 2) - in the links of both pages and in /sitemap.xml - and downloads them.
 *   3. Saves the visible text of every page to `sector-recon-<date>/<id>-<slug>.json` and an index to
 *      `sector-recon-<date>/_index.json`.
 *
 * --services (npm run collect:services, s121): the same reader pointed at SERVICE pages instead of industry pages.
 *   Only entries of the services section (the `service_scope` kind exists there alone). Per entry: the entry page, the
 *   home page, then up to 8 pages whose link or address names a sector (cosmetics, biocides, plant protection,
 *   detergents, food contact ...), up to 4 regulatory service pages (notification, authorisation, registration, OR,
 *   PCN ...) and up to 2 general "Services" pages.
 *   Output: `service-recon-<date>/`. The first pass read industry pages only, so sector services were found for few
 *   vendors (9 name a cosmetics responsible person, 4 a plant protection registration).
 *
 * THE SCRIPT WRITES NOTHING TO THE DATABASE AND CREATES NO FACTS. The saved texts are read afterwards (vocabulary summary,
 * then coding of `sector` and related facts); kept facts go to scripts/data/directory-v3.json and through check:directory.
 * The output folder is listed in .gitignore.
 */
import { config } from 'dotenv'
import { resolve } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

config({ path: resolve(process.cwd(), '.env.local') })
config()

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
const TIMEOUT = 25_000
const CONCURRENCY = 8
const MAX_INDUSTRY_PAGES = 4
const MAX_CUSTOMER_PAGES = 2
const MAX_TEXT = 60_000

const INDUSTRY_RE = /industr|branche|sectors?\b|sectores|secteur|settor|sektor|bran[zż]|who-?we-?(?:serve|help)|who we (?:serve|help)|markets?\b|m[äa]rkte|solutions-?(?:for|by)|anwendungsbereiche|zielgruppen/i
// --services: three tiers of pages, read in this order. Sector pages first: on a consultancy site almost every link
// says REACH or SDS, and those would crowd out the cosmetics and biocides pages the pass is run for.
const SERVICE_SECTOR_RE = /cosmet|kosmet|cpnp|cpsr|responsible[- ]?person|biocid|biozid|\bbpr\b|plant[- ]?protection|pflanzenschutz|phyto|fitosanit|agro|pesticid|fifra|\bepa\b|detergent|waschmittel|reinigungsmittel|food[- ]?contact|lebensmittelkontakt|medical[- ]?device|medizinprodukt|pharma|toxicolog|fertili[sz]|d[üu]nge/i
const SERVICE_REGULATORY_RE = /notifi|registration|registrierung|zulassung|authori[sz]ation|autorisation|autorizaci|autorizzazion|only[- ]?representative|alleinvertreter|\bufi\b|\bpcn\b|poison|giftinformation|reach|\bclp\b|\bsds\b|sicherheitsdatenbl|safety[- ]?data|label|etikett|classif|einstufung/i
const SERVICE_GENERAL_RE = /services?\b|leistungen|dienstleistung|servicios|servizi|us[łl]ugi|prestations|what-?we-?do|solutions|l[öo]sungen|regulatory|compliance|consult/i
const MAX_SERVICE_SECTOR_PAGES = 8
const MAX_SERVICE_REGULATORY_PAGES = 4
const MAX_SERVICE_OVERVIEW_PAGES = 2
const SERVICES_SECTION = 'authoring-services-consultants'
const CUSTOMER_RE = /customers?\b|kunden|clients?\b|clienti|clientes|klienci|referen[czt]|case-?stud|success-?stor|testimonial|anwenderbericht/i

type Entry = { id: number; slug: string; category: string; title: string; url: string | null; state: string }
type Kind = 'entry' | 'home' | 'industry' | 'customers' | 'service' | 'service-regulatory' | 'services-overview'
type PageOut = { url: string; finalUrl: string | null; status: number | null; verdict: string; kind: Kind; linkText?: string; from?: string; textLength: number; text: string }

const args = process.argv.slice(2)
const arg = (name: string): string | null => {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : null
}
const die = (m: string): never => { console.error(m); process.exit(2) }
const SERVICES_MODE = args.includes('--services')

function decode(s: string): string {
  return s
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#0?39;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ndash;|&mdash;/gi, '-').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([aouAOU])uml;/g, (_, c) => ({ a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' } as Record<string, string>)[c])
    .replace(/&szlig;/g, 'ß').replace(/&eacute;/g, 'é').replace(/&egrave;/g, 'è')
}

/** HTML -> visible text, one block per line (block tags become line breaks). */
function pageText(html: string): string {
  const body = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(p|div|li|ul|ol|h[1-6]|br|tr|td|th|section|article|header|footer|nav|a|option|button|dt|dd|figcaption|blockquote)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
  const lines = decode(body).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 1)
  return lines.join('\n').slice(0, MAX_TEXT)
}

const host = (u: string) => new URL(u).hostname.replace(/^www\./, '')
function sameSite(a: string, b: string): boolean {
  try { return host(a) === host(b) } catch { return false }
}
const norm = (u: string) => u.replace(/[#?].*$/, '').replace(/\/$/, '')

/** Same-site links of a page whose text or path matches `re`; overview pages (short paths) first. */
function linksMatching(html: string, base: string, re: RegExp): { url: string; text: string }[] {
  const out = new Map<string, string>()
  const a = /<a\b[^>]*href\s*=\s*["']([^"'#]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi
  let m: RegExpExecArray | null
  while ((m = a.exec(html))) {
    const text = decode(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    let url: string
    try { url = new URL(m[1], base).toString() } catch { continue }
    if (!/^https?:/.test(url) || !sameSite(url, base)) continue
    if (/\.(pdf|jpe?g|png|gif|webp|zip|docx?|xlsx?)(\?|$)/i.test(url)) continue
    if (!re.test(text) && !re.test(new URL(url).pathname)) continue
    if (!out.has(norm(url))) out.set(norm(url), text.slice(0, 80))
  }
  return [...out.entries()].map(([url, text]) => ({ url, text })).sort((x, y) => new URL(x.url).pathname.length - new URL(y.url).pathname.length)
}

async function get(url: string): Promise<{ status: number | null; finalUrl: string | null; html: string; verdict: string }> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), TIMEOUT)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en' },
    })
    const ctype = res.headers.get('content-type') ?? ''
    const html = /text|html|xml/i.test(ctype) || !ctype ? await res.text() : ''
    let verdict = 'ok'
    if (res.status === 404 || res.status === 410) verdict = 'dead'
    else if ([401, 403, 429].includes(res.status) || /cf-chl|challenge-platform|Just a moment\.\.\./i.test(html)) verdict = 'blocked'
    else if (res.status >= 500) verdict = 'error'
    return { status: res.status, finalUrl: res.url, html, verdict }
  } catch (e) {
    return { status: null, finalUrl: null, html: '', verdict: `error: ${String((e as any)?.cause?.code ?? (e as Error)?.message ?? e)}` }
  } finally {
    clearTimeout(t)
  }
}

/** Addresses listed in /sitemap.xml of the site whose path matches `re` (one level, no sitemap indexes). */
async function sitemapLinks(origin: string, re: RegExp = INDUSTRY_RE): Promise<{ url: string; text: string }[]> {
  const r = await get(`${origin}/sitemap.xml`)
  if (r.verdict !== 'ok' || !r.html) return []
  const locs = [...r.html.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1]))
  return locs
    .filter((u) => { try { return sameSite(u, origin) && !/\.xml(\?|$)/i.test(u) && re.test(new URL(u).pathname) } catch { return false } })
    .map((u) => ({ url: norm(u), text: 'sitemap' }))
    .sort((x, y) => new URL(x.url).pathname.length - new URL(y.url).pathname.length)
}

function toPage(url: string, r: Awaited<ReturnType<typeof get>>, kind: Kind, extra: Partial<PageOut> = {}): PageOut {
  const text = pageText(r.html)
  return { url, finalUrl: r.finalUrl, status: r.status, kind, textLength: text.length, verdict: r.verdict === 'ok' && text.length < 600 ? 'script-only' : r.verdict, ...extra, text }
}

async function readEntry(e: Entry) {
  const pages: PageOut[] = []
  const base = { id: e.id, slug: e.slug, category: e.category, title: e.title, url: e.url }
  if (!e.url) return { ...base, pages }
  const first = await get(e.url)
  pages.push(toPage(e.url, first, 'entry'))
  const origin = new URL(first.finalUrl ?? e.url).origin
  const seen = new Set<string>([norm(e.url), norm(first.finalUrl ?? e.url)])

  let homeHtml = ''
  if (!seen.has(norm(origin))) {
    const home = await get(`${origin}/`)
    seen.add(norm(origin)); seen.add(norm(home.finalUrl ?? origin))
    pages.push(toPage(`${origin}/`, home, 'home'))
    homeHtml = home.html
  }

  const sources: [string, string][] = [[first.html, first.finalUrl ?? e.url], [homeHtml, `${origin}/`]]
  const pick = (re: RegExp) => sources.flatMap(([html, b]) => (html ? linksMatching(html, b, re).map((l) => ({ ...l, from: 'link' })) : []))
  type Link = { url: string; text: string; from: string }
  let plan: [Link[], Kind, number][]
  let found: number
  if (SERVICES_MODE) {
    const matches = (l: Link, re: RegExp) => re.test(l.text) || re.test(new URL(l.url).pathname)
    const sector: Link[] = [...pick(SERVICE_SECTOR_RE), ...(await sitemapLinks(origin, SERVICE_SECTOR_RE)).map((l) => ({ ...l, from: 'sitemap' }))]
    const regulatory: Link[] = pick(SERVICE_REGULATORY_RE).filter((l) => !matches(l, SERVICE_SECTOR_RE))
    const general: Link[] = pick(SERVICE_GENERAL_RE).filter((l) => !matches(l, SERVICE_SECTOR_RE) && !matches(l, SERVICE_REGULATORY_RE))
    plan = [[sector, 'service', MAX_SERVICE_SECTOR_PAGES], [regulatory, 'service-regulatory', MAX_SERVICE_REGULATORY_PAGES], [general, 'services-overview', MAX_SERVICE_OVERVIEW_PAGES]]
    found = sector.length
  } else {
    const industry: Link[] = [...pick(INDUSTRY_RE), ...(await sitemapLinks(origin)).map((l) => ({ ...l, from: 'sitemap' }))]
    const customers: Link[] = pick(CUSTOMER_RE).filter((l) => !INDUSTRY_RE.test(l.text) && !INDUSTRY_RE.test(new URL(l.url).pathname))
    plan = [[industry, 'industry', MAX_INDUSTRY_PAGES], [customers, 'customers', MAX_CUSTOMER_PAGES]]
    found = industry.length
  }

  for (const [list, kind, max] of plan) {
    let n = 0
    for (const link of list) {
      if (n >= max) break
      if (seen.has(norm(link.url))) continue
      seen.add(norm(link.url))
      const p = await get(link.url)
      if (p.finalUrl && norm(p.finalUrl) !== norm(link.url)) {
        if (seen.has(norm(p.finalUrl))) continue
        seen.add(norm(p.finalUrl))
      }
      pages.push(toPage(link.url, p, kind, { linkText: link.text, from: link.from }))
      n++
    }
  }
  return { ...base, industryLinksFound: found, pages }
}

async function pool<T, R>(items: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length)
  let next = 0
  let done = 0
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      for (;;) {
        const i = next++
        if (i >= items.length) return
        out[i] = await fn(items[i])
        done++
        if (done % 10 === 0 || done === items.length) process.stdout.write(`\r  entries: ${done}/${items.length}`)
      }
    }),
  )
  process.stdout.write('\n')
  return out
}

async function main(): Promise<void> {
  const url = process.env.PUBLIC_SUPABASE_URL
  const key = process.env.PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) die('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY are required in .env.local')
  const db = createClient(url!, key!, { auth: { persistSession: false } })

  const { data: entries, error } = await db.from('directory_entries').select('id, slug, category, title, url, state').eq('state', 'live').order('id')
  if (error) die(`directory_entries: ${error.message}`)

  const only = arg('--only')?.split(',').map(Number)
  const cats = arg('--category')?.split(',')
  let list = (entries ?? []) as Entry[]
  if (only) list = list.filter((e) => only.includes(e.id))
  else if (cats) list = list.filter((e) => cats.includes(e.category))
  else if (SERVICES_MODE) list = list.filter((e) => e.category === SERVICES_SECTION)
  console.log(
    SERVICES_MODE
      ? `collect:services - ${list.length} entries (${CONCURRENCY} at a time; entry page, home page, up to ${MAX_SERVICE_SECTOR_PAGES} sector, ${MAX_SERVICE_REGULATORY_PAGES} regulatory and ${MAX_SERVICE_OVERVIEW_PAGES} general service pages each)`
      : `collect:sectors - ${list.length} entries (${CONCURRENCY} at a time; entry page, home page, up to ${MAX_INDUSTRY_PAGES} industry and ${MAX_CUSTOMER_PAGES} customer pages each)`,
  )

  const date = new Date().toISOString().slice(0, 10)
  const dir = `${SERVICES_MODE ? 'service' : 'sector'}-recon-${date}`
  mkdirSync(resolve(process.cwd(), dir), { recursive: true })

  const results = await pool(list, CONCURRENCY, async (e) => {
    const r = await readEntry(e)
    writeFileSync(resolve(process.cwd(), dir, `${e.id}-${e.slug}.json`), JSON.stringify(r, null, 1) + '\n', 'utf8')
    return r
  })

  const index = results.map((r) => ({
    id: r.id, slug: r.slug, category: r.category, title: r.title, url: r.url,
    pages: r.pages.map((p) => ({ url: p.url, kind: p.kind, status: p.status, verdict: p.verdict.replace(/^error:.*/, 'error'), textLength: p.textLength })),
  }))
  writeFileSync(resolve(process.cwd(), dir, '_index.json'), JSON.stringify({ date, entries: index }, null, 1) + '\n', 'utf8')

  const verdicts = new Map<string, number>()
  for (const r of index) {
    const v = r.pages[0]?.verdict ?? 'no url'
    verdicts.set(v, (verdicts.get(v) ?? 0) + 1)
  }
  const readable = index.filter((r) => r.pages.some((p) => p.verdict === 'ok')).length
  const withIndustry = index.filter((r) => r.pages.some((p) => (p.kind === 'industry' || p.kind === 'service') && p.verdict === 'ok')).length
  const pagesTotal = index.reduce((n, r) => n + r.pages.length, 0)
  console.log(`  entry pages: ${[...verdicts.entries()].map(([k, v]) => `${k} ${v}`).join(' · ')}`)
  console.log(`  entries with at least one readable page: ${readable}`)
  console.log(`  entries with ${SERVICES_MODE ? 'a sector-service' : 'an industries'} page read: ${withIndustry}`)
  console.log(`  pages saved: ${pagesTotal}`)
  console.log(`  written: ${dir}/ (${results.length} files + _index.json)`)
}

// Explicit exit: sockets of slow vendor sites can keep Node alive after the summary is printed.
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(2) })
