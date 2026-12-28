/**
 * scripts/check-directory.ts — живость и перепроверка фактов каталога /directory/ (№148, s92, §18.3).
 *
 * Запуск из корня ghspictograms, на машине Сергея (нужна сеть к сайтам вендоров; из облака Claude и
 * из VM моста эти адреса закрыты):
 *   npm run check:directory
 *   npm run check:directory -- --only 24,1        (только эти записи)
 *
 * Что делает:
 *   1. Читает directory_entries и directory_facts на anon-ключе (только чтение, как check:dist).
 *   2. Скачивает каждый адрес, который каталог печатает (сайт записи и все source_url), по 8 сразу.
 *   3. Для каждого факта с `evidence` ищет его на странице-источнике:
 *        price          — число тарифа (разделители тысяч игнорируются: 1,499 = 1499 = 1 499);
 *        responsibility — начало дословной цитаты (регистр, кавычки и пунктуация игнорируются);
 *        прочие         — слово-маркер (CLP, OSHA, WHMIS, 17100, UFI…).
 *   4. Пишет отчёт `directory-check-<дата>.json` в корень репозитория и печатает сводку.
 *   5. s93: предупреждает о цитатах об ответственности, у которых источник — не юридический документ
 *      (`source_kind` не terms/legal_notice/policy: такие в базе остаются, но не печатаются), и о цитатах,
 *      начатых со строчной буквы без «…» (обрывок фразы, напечатанный как целая, — урок Avery #621).
 *      ⚠ «Найдено на странице» подтверждает ДОСЛОВНОСТЬ, не то, что документ — об этом продукте: тип
 *      документа и его предмет проверяет человек, глазами, и записывает в source_kind.
 *
 * ⚠⚠ СКРИПТ НИЧЕГО НЕ ПИШЕТ В БАЗУ. Подтверждения (`confirmed = true`) по отчёту ставит Claude
 * MCP-запросом — check-скрипты в этом репозитории только читают (как check:dist). Пока факт не
 * подтверждён, цены и цитаты на страницах НЕ печатаются (directoryModel.printable).
 * ⚠ s103: SQL подтверждений (scripts/sql/NNN-directory-check-<дата>.sql) КОНЧАЕТСЯ строкой
 *   `select * from directory_snapshot('<дата проверки>');` — подтверждения и снятия попадают в историю
 *   каталога (directory_fact_history; 103-directory-numbers-history.sql). Без неё история узнает о
 *   проверке только при следующей заливке, и дата сдвинется.
 * ⚠ s145 (rule of Sergej, 2026-12-28): earlier checks stay for history and analysis. The SQL of every reading also writes
 *   its pass into directory_fact_checks (165b-directory-fact-checks.sql): one row per fact read, the fact as the pass left
 *   it and the verdict (same / changed / gone / cannot_tell). The insert goes after the confirmations; rows are only added.
 *   Pattern: scripts/sql/166b-directory-fact-checks-2026-12-28.sql.
 * ⚠ s104: виды regulation / market / turnaround / founded / hosting / format проверяются как «прочие» —
 *   по слову-маркеру (номер акта «2020/878», «1910.1200», страна, «working days», год). Они не гейтятся
 *   (PHASE_C_KINDS в GATED_KINDS: неподтверждённые не печатаются, как цены) — отчёт и карточка считают только confirmed.
 *
 * ⚠⚠ s143, rule of Sergej: the script may CONFIRM a fact and may point to a page worth reading. It never takes a fact
 *   away: «not found» means «this script did not see it» (text drawn by script, shop closed to robots, other words,
 *   other page). Reading is done by a person or an agent on the whole site of the vendor, and only that unconfirms.
 *
 * ⚠ Как читать «мёртвый». DNS-ошибка, отказ соединения, 404 и 410 — мёртвый адрес. 401/403/429 и
 * страница-заглушка Cloudflare — «закрыт от скриптов»: сайт жив, проверить его можно только глазами
 * в браузере. Мёртвый адрес записи → кандидат в `closed` (правило 5), решает человек, не скрипт.
 * ⚠ Страница, которая рисует текст скриптом (меньше 600 знаков текста), тоже не мёртвая —
 * evidence на ней искать бесполезно; такие факты остаются неподтверждёнными до ручной проверки.
 *
 *   6. s96: профиль владельца — ссылки pricing_url / terms_url / contact_url проверяются на живость вместе с
 *      источниками; owner_description — ≤ 60 слов, без превосходных степеней и ссылок (SUPERLATIVE_RE из
 *      directoryModel); у каждой дополнительной категории (`also_in`) — факт-основание (`basis_for`), и он
 *      должен быть подтверждён (иначе категория не печатается — alsoInCategories).
 *
 * Код возврата: 1, если у живой записи мёртв её собственный адрес или брак в профиле владельца; иначе 0.
 */
import { config } from 'dotenv'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { ownerDescriptionProblems } from '../src/lib/directoryModel'

config({ path: resolve(process.cwd(), '.env.local') })
config()

type Entry = {
  id: number; title: string; state: string; tier: string; url: string | null; description_source: string | null
  hq_country_source: string | null; closed_source: string | null; reason_source: string | null
  // s96 — профиль владельца: его ссылки проверяются на живость так же, как источники, описание — на превосходные степени
  owner_description: string | null; pricing_url: string | null; terms_url: string | null; contact_url: string | null; also_in: string[]
}
type Fact = { id: number; entry_id: number; kind: string; value: string; quote: string | null; evidence: string | null; source_url: string; confirmed: boolean | null; source_kind: string | null; basis_for: string | null }
type Page = { url: string; status: number | null; finalUrl: string | null; error: string | null; text: string; textLength: number; verdict: 'ok' | 'dead' | 'blocked' | 'script-only' | 'error' }

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
const TIMEOUT = 25_000
const CONCURRENCY = 8
const onlyArg = process.argv.indexOf('--only')
const ONLY = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',').map((s) => Number(s.trim()))) : null

function die(msg: string): never {
  console.error(`\n✗ ${msg}\n`)
  process.exit(1)
}

/** Текст страницы: без скриптов, стилей и тегов, с раскрытыми сущностями. */
function pageText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#8217;|&rsquo;/gi, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim()
}

/** Та же нормализация, что у evidence цитат в seed: нижний регистр, только буквы и цифры. */
function normWords(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‘’“”"'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Числа без разделителей тысяч: «1,499» / «1 499» / «1.499,00» → «1499».
 * s128: a space-like separator joins digit groups only when the digits before it are not a decimal part. In a price
 * table read as text («100–450 $6.50 500–950») the old rule glued «6.50» to the next range into «6.50500», so USD 6.50
 * (Data Sheet Solutions #370, fact 8077) was never found from October to December.
 */
function normNumbers(s: string): string {
  return s.replace(/(\d)(?:,|(?<![.,]\d+)[\u00a0\u202f '])(?=\d{3}(?!\d))/g, '$1')
}

function priceFound(evidence: string, text: string): boolean {
  // s97: у диапазона («0.09 to $0.19», «597–7,197») на странице обязано найтись КАЖДОЕ число признака, не только первое —
  // иначе «USD 0.09–0.19» подтвердился бы страницей, где стоит «$0.09 to $0.25» (GTS, 07.10).
  const nums = evidence.match(/\d[\d,.\u00a0 ']*/g)
  if (!nums) return new RegExp(`\\b${evidence.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)
  const page = normNumbers(text)
  return nums.every((raw) => {
    let n = normNumbers(raw.trim().replace(/[.,]$/, ''))
    n = n.replace(/[.,]00$/, '')
    if (!n) return true
    const esc = n.replace(/[.]/g, '[.,]')
    return new RegExp(`(?<![\\d.,])${esc}(?:[.,]0{1,2})?(?![\\d])`).test(page)
  })
}

function evidenceFound(f: Fact, text: string): boolean {
  if (!f.evidence) return false
  if (f.kind === 'price') return priceFound(f.evidence, text)
  // Цитата с пропусками хранит куски через « ||| » — на странице обязан найтись КАЖДЫЙ.
  if (f.kind === 'responsibility') {
    const page = normWords(text)
    return f.evidence.split(' ||| ').every((part) => page.includes(normWords(part)))
  }
  return phraseRe(plainQuotes(f.evidence)).test(plainQuotes(text))
}

/** s143: a page prints «agency’s» or «agency's», the seed keeps one of them; the kind of quotation mark proves nothing. */
function plainQuotes(s: string): string {
  return s.replace(/[‘’ʼ′]/g, "'").replace(/[“”„«»]/g, '"')
}

/**
 * Whole-phrase match. The edge of the quote decides the guard on that side (s121):
 * - ASCII word character → `\b`, as before;
 * - other letter or digit (ä, ę, ā …) → no letter or digit may touch it on the page;
 * - punctuation («(CPSR)», «products.», «+1 800») → no guard: `\b` there demanded a word character
 *   right after the bracket or the full stop, so a quote ending a sentence was never found.
 */
function phraseRe(evidence: string): RegExp {
  const esc = evidence.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const guard = (ch: string, before: boolean): string => {
    if (/\w/.test(ch)) return '\\b'
    if (/[\p{L}\p{N}]/u.test(ch)) return before ? '(?<![\\p{L}\\p{N}])' : '(?![\\p{L}\\p{N}])'
    return ''
  }
  const chars = [...evidence]
  return new RegExp(guard(chars[0] ?? '', true) + esc + guard(chars[chars.length - 1] ?? '', false), 'iu')
}

async function fetchPage(url: string): Promise<Page> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), TIMEOUT)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en' },
    })
    const ctype = res.headers.get('content-type') ?? ''
    const body = /text|html|xml|json/i.test(ctype) || !ctype ? await res.text() : ''
    const text = pageText(body)
    const cfChallenge = /cf-chl|challenge-platform|Just a moment\.\.\./i.test(body)
    let verdict: Page['verdict'] = 'ok'
    if (res.status === 404 || res.status === 410) verdict = 'dead'
    else if ([401, 403, 429].includes(res.status) || cfChallenge) verdict = 'blocked'
    else if (res.status >= 500) verdict = 'error'
    else if (text.length < 600 && !/pdf/i.test(ctype)) verdict = 'script-only'
    return { url, status: res.status, finalUrl: res.url, error: null, text, textLength: text.length, verdict }
  } catch (e) {
    const msg = String((e as any)?.cause?.code ?? (e as Error)?.message ?? e)
    const dead = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|CERT_HAS_EXPIRED/i.test(msg)
    return { url, status: null, finalUrl: null, error: msg, text: '', textLength: 0, verdict: dead ? 'dead' : 'error' }
  } finally {
    clearTimeout(t)
  }
}

async function pool<T, R>(items: T[], n: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length)
  let next = 0
  let done = 0
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      for (;;) {
        const i = next++
        if (i >= items.length) return
        out[i] = await fn(items[i], i)
        done++
        if (done % 25 === 0 || done === items.length) process.stdout.write(`\r  страниц: ${done}/${items.length}`)
      }
    }),
  )
  process.stdout.write('\n')
  return out
}

async function main() {
  const url = process.env.PUBLIC_SUPABASE_URL
  const key = process.env.PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) die('нужны PUBLIC_SUPABASE_URL и PUBLIC_SUPABASE_ANON_KEY в .env.local')
  const db = createClient(url, key, { auth: { persistSession: false } })

  const { data: entriesRaw, error: e1 } = await db
    .from('directory_entries')
    .select('id, title, state, tier, url, description_source, hq_country_source, closed_source, reason_source, owner_description, pricing_url, terms_url, contact_url, also_in')
    .order('id')
  if (e1) die(`directory_entries: ${e1.message}`)
  const facts: Fact[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from('directory_facts')
      .select('id, entry_id, kind, value, quote, evidence, source_url, confirmed, source_kind, basis_for')
      .order('id')
      .range(from, from + 999)
    if (error) die(`directory_facts: ${error.message}`)
    facts.push(...((data ?? []) as Fact[]))
    if (!data || data.length < 1000) break
  }
  const entries = ((entriesRaw ?? []) as Entry[]).filter((e) => !ONLY || ONLY.has(e.id))
  const scopedFacts = facts.filter((f) => !ONLY || ONLY.has(f.entry_id))
  if (entries.length === 0) die('каталог пуст — сначала npm run import:directory')

  const urls = new Set<string>()
  for (const e of entries) {
    for (const u of [e.url, e.description_source, e.hq_country_source, e.closed_source, e.reason_source, e.pricing_url, e.terms_url]) if (u) urls.add(u)
    if (e.contact_url && /^https?:/.test(e.contact_url)) urls.add(e.contact_url)
  }
  for (const f of scopedFacts) urls.add(f.source_url)
  const list = [...urls].sort()
  console.log(`Каталог: ${entries.length} записей, ${scopedFacts.length} фактов, ${list.length} адресов`)
  const pages = await pool(list, CONCURRENCY, (u) => fetchPage(u))
  const byUrl = new Map(pages.map((p) => [p.url, p]))

  const factResults = scopedFacts
    .filter((f) => f.evidence)
    .map((f) => {
      const p = byUrl.get(f.source_url)!
      const usable = p.verdict === 'ok'
      const found = usable && evidenceFound(f, p.text)
      return {
        id: f.id,
        entry_id: f.entry_id,
        kind: f.kind,
        evidence: f.evidence,
        source_url: f.source_url,
        page: p.verdict,
        found,
        was: f.confirmed,
      }
    })

  const deadOwn = entries
    .filter((e) => e.state === 'live' && e.url && byUrl.get(e.url)?.verdict === 'dead')
    .map((e) => ({ id: e.id, title: e.title, url: e.url, error: byUrl.get(e.url!)?.error ?? byUrl.get(e.url!)?.status }))

  // s96: профиль владельца — ссылки Pricing/Terms/Contact мёртвые? описание с превосходными степенями?
  // дополнительная категория без подтверждённого основания?
  const ownerProblems: string[] = []
  for (const e of entries) {
    for (const [k, u] of [['pricing_url', e.pricing_url], ['terms_url', e.terms_url], ['contact_url', e.contact_url]] as const) {
      if (u && byUrl.get(u)?.verdict === 'dead') ownerProblems.push(`#${e.id} ${e.title}: ${k} мёртв — ${u}`)
    }
    for (const p of ownerDescriptionProblems(e.owner_description)) ownerProblems.push(`#${e.id} ${e.title}: owner_description — ${p}`)
    for (const c of e.also_in ?? []) {
      const basis = scopedFacts.filter((f) => f.entry_id === e.id && f.kind === 'feature' && f.basis_for === c)
      if (!basis.length) ownerProblems.push(`#${e.id} ${e.title}: also_in «${c}» без факта-основания`)
      else if (!basis.some((f) => f.confirmed === true || factResults.find((r) => r.id === f.id)?.found))
        ownerProblems.push(`#${e.id} ${e.title}: основание для «${c}» не подтверждено — категория не печатается`)
    }
  }

  const date = new Date().toISOString().slice(0, 10)
  const report = {
    date,
    pages: pages.map(({ text, ...p }) => p),
    facts: factResults,
    confirm: factResults.filter((r) => r.found).map((r) => r.id),
    unconfirm: factResults.filter((r) => !r.found && r.was === true && r.page === 'ok').map((r) => r.id),
    deadOwnUrl: deadOwn,
    ownerProfile: ownerProblems,
  }
  const out = resolve(process.cwd(), `directory-check-${date}.json`)
  writeFileSync(out, JSON.stringify(report, null, 1))

  // ── сводка ──
  const verdicts = new Map<string, number>()
  for (const p of pages) verdicts.set(p.verdict, (verdicts.get(p.verdict) ?? 0) + 1)
  console.log(`Страницы: ${[...verdicts].map(([k, v]) => `${k} ${v}`).join(' · ')}`)
  const kinds = new Map<string, { found: number; total: number }>()
  for (const r of factResults) {
    const k = kinds.get(r.kind) ?? { found: 0, total: 0 }
    k.total++
    if (r.found) k.found++
    kinds.set(r.kind, k)
  }
  console.log('Факты с evidence (найдено / всего):')
  for (const [k, v] of [...kinds].sort()) console.log(`  ${k.padEnd(16)} ${v.found} / ${v.total}`)
  // s143 (Sergej's rule): this list is a reading list, never a reason to take a fact off a card. The script sees one page
  // and only the same words; a fact loses its confirmation only after somebody has read the vendor's site.
  if (report.unconfirm.length) console.log(`Подтверждённые факты, которых скрипт не увидел: ${report.unconfirm.length} — это список страниц для чтения, подтверждение по нему не снимается`)
  if (deadOwn.length) {
    console.log(`\n✗ Мёртвый адрес у живой записи (${deadOwn.length}) — кандидаты в closed, решает человек:`)
    for (const d of deadOwn) console.log(`  #${d.id} ${d.title} — ${d.url} (${d.error})`)
  }
  // s93: цитаты, которые не печатаются по типу источника, и обрывки фраз без «…».
  const LEGAL = new Set(['terms', 'legal_notice', 'policy'])
  const resp = scopedFacts.filter((f) => f.kind === 'responsibility')
  const nonLegal = resp.filter((f) => !f.source_kind || !LEGAL.has(f.source_kind))
  const fragments = resp.filter((f) => /^[a-z]/.test(f.quote ?? ''))
  if (nonLegal.length) {
    console.log(`\nЦитат об ответственности не из юридических документов (не печатаются): ${nonLegal.length} из ${resp.length}`)
    const byKind = new Map<string, number>()
    for (const f of nonLegal) byKind.set(f.source_kind ?? 'null', (byKind.get(f.source_kind ?? 'null') ?? 0) + 1)
    console.log(`  ${[...byKind].map(([k, v]) => `${k} ${v}`).join(' · ')}`)
  }
  if (fragments.length) console.log(`⚠ Цитата со строчной буквы без «…» (обрывок фразы?): ${fragments.map((f) => `#${f.id}`).join(', ')}`)
  if (ownerProblems.length) {
    console.log(`\n✗ Профиль владельца / дополнительные категории (${ownerProblems.length}):`)
    for (const p of ownerProblems) console.log(`  ${p}`)
  }
  const blocked = pages.filter((p) => p.verdict === 'blocked' || p.verdict === 'script-only').length
  if (blocked) console.log(`\n${blocked} страниц закрыты от скриптов или рисуются скриптом — их факты остаются неподтверждёнными.`)
  console.log(`\nОтчёт: ${out}`)
  // Красный: мёртвый адрес живой записи или брак в профиле владельца (superlatives, мёртвые Pricing/Terms, also_in без основания).
  process.exit(deadOwn.length || ownerProblems.length ? 1 : 0)
}

main().catch((e) => die(String(e)))
