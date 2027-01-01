/**
 * src/lib/directoryCompareClient.ts — browser side of the comparison shortlist (s125). Rules: src/lib/directoryCompare.ts.
 *
 * Two entry points, both safe to call on a page that has nothing for them:
 *   initCompareBar()  — listing pages: the «Compare» boxes and buttons (`[data-dir-compare]`) and the bar at the bottom
 *                       of the screen (`[data-dir-compare-bar]`, components/DirectoryCompareBar.astro);
 *   initComparePage() — /directory/compare/: the table drawn from /directory/compare/data.json.
 *
 * ⚠ No imports: this file goes to the browser, and the directory model must not follow it there. Everything it needs
 *   to know (storage key, limit, addresses) comes in data-cmp-* attributes written from directoryCompare.ts.
 *   One exception since s149: directoryDemandClient.ts, which imports nothing itself. Through it the set a visitor settles
 *   on goes to /api/directory-signal (functions/api/directory-signal.ts says what is stored and what is not).
 * ⚠ The shortlist is a JSON array of { s: slug, t: title } in localStorage. Storage may be missing or throw (private
 *   mode): then the shortlist lives in memory for the page, and the link of the comparison still works.
 * ⚠ Text from the data file goes to the page through textContent only.
 * Events (GA4 + Umami): directory_compare_add (vendor, placement, n), directory_compare_open (n, source),
 *   directory_compare_copy (n). Clicks to a vendor from the table are ordinary `a[data-dir-out]` links with
 *   placement `compare` — the listener in GoogleAnalytics.astro counts them like every other one.
 */

import { settledSender } from './directoryDemandClient'

interface Chosen { s: string; t: string }
interface Config { href: string; max: number; key: string; param: string }
interface Item { t: string; s?: number; o?: 1 }
interface Entry {
  t: string; v: string | null; c: string; cn: string; h: string; x: string; d?: string; a?: 1
  o: { href: string; rel: string } | null
  r: Record<string, Item[]>
}
interface Payload { max: number; rows: { key: string; label: string }[]; u: string[]; entries: Record<string, Entry> }

const SLUG_RE = /^[a-z0-9-]+$/
const FROM_KEY = 'ghsp_compare_from'
let memory: Chosen[] = []

function configOf(el: HTMLElement): Config {
  return {
    href: el.dataset.cmpHref || '/directory/compare/',
    max: Number(el.dataset.cmpMax) || 4,
    key: el.dataset.cmpKey || 'ghsp_compare',
    param: el.dataset.cmpParam || 'e',
  }
}

function readPicks(cfg: Config): Chosen[] {
  try {
    const raw = window.localStorage.getItem(cfg.key)
    if (raw == null) return memory.slice()
    const list: unknown = JSON.parse(raw)
    if (!Array.isArray(list)) return []
    const out: Chosen[] = []
    for (const x of list) {
      const s = x && typeof x.s === 'string' ? x.s : ''
      const t = x && typeof x.t === 'string' ? x.t : ''
      if (SLUG_RE.test(s) && t && !out.some((p) => p.s === s)) out.push({ s, t: t.slice(0, 120) })
    }
    return out.slice(0, cfg.max)
  } catch {
    return memory.slice()
  }
}

function writePicks(cfg: Config, picks: Chosen[]): void {
  memory = picks.slice()
  try { window.localStorage.setItem(cfg.key, JSON.stringify(picks)) } catch { /* memory only */ }
}

function track(name: string, data: Record<string, string | number>): void {
  try {
    const w = window as unknown as { gtag?: (...a: unknown[]) => void; umami?: { track?: (n: string, d: unknown) => void } }
    if (typeof w.gtag === 'function') w.gtag('event', name, data)
    if (w.umami && typeof w.umami.track === 'function') w.umami.track(name, data)
  } catch { /* statistics never break the page */ }
}

const linkOf = (cfg: Config, picks: Chosen[]): string =>
  picks.length ? `${cfg.href}?${cfg.param}=${picks.map((p) => p.s).join(',')}` : cfg.href

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text != null) node.textContent = text
  return node
}

// ───────────────────────────── listing pages: boxes, buttons and the bar ─────────────────────────────

export function initCompareBar(): void {
  const bar = document.querySelector<HTMLElement>('[data-dir-compare-bar]')
  if (!bar || bar.dataset.cmpReady) return
  bar.dataset.cmpReady = '1'
  const cfg = configOf(bar)
  const count = bar.querySelector<HTMLElement>('[data-cmp-count]')
  const chips = bar.querySelector<HTMLElement>('[data-cmp-chips]')
  const open = bar.querySelector<HTMLAnchorElement>('[data-cmp-open]')
  const clear = bar.querySelector<HTMLButtonElement>('[data-cmp-clear]')
  const note = bar.querySelector<HTMLElement>('[data-cmp-note]')
  const controls = () => Array.from(document.querySelectorAll<HTMLElement>('[data-dir-compare]'))

  function render(): void {
    const picks = readPicks(cfg)
    const full = picks.length >= cfg.max
    for (const c of controls()) {
      const on = picks.some((p) => p.s === c.dataset.dirCompare)
      if (c instanceof HTMLInputElement) {
        c.checked = on
        c.disabled = full && !on
      } else {
        c.setAttribute('aria-pressed', on ? 'true' : 'false')
        if (c instanceof HTMLButtonElement) c.disabled = full && !on
        const label = c.querySelector<HTMLElement>('[data-cmp-label]')
        if (label) label.textContent = on ? (c.dataset.cmpOn || 'In comparison') : (c.dataset.cmpOff || 'Compare')
      }
      c.title = full && !on ? `The comparison holds ${cfg.max} listings. Remove one to add another.` : ''
    }
    bar!.hidden = picks.length === 0
    document.documentElement.classList.toggle('dir-cmp-open', picks.length > 0)
    if (count) count.textContent = `${picks.length} of ${cfg.max} to compare`
    if (chips) {
      chips.textContent = ''
      for (const p of picks) {
        const chip = el('button', 'dir-cmp-chip')
        chip.type = 'button'
        chip.dataset.cmpRemove = p.s
        chip.setAttribute('aria-label', `Remove ${p.t} from the comparison`)
        chip.append(el('span', undefined, p.t), el('span', 'x', '×'))
        chips.append(chip)
      }
    }
    if (open) {
      open.href = linkOf(cfg, picks)
      open.textContent = picks.length < 2 ? 'Add one more to compare' : `Compare ${picks.length} side by side`
      open.classList.toggle('is-waiting', picks.length < 2)
    }
    if (note) note.textContent = full ? `That is the limit: ${cfg.max} listings.` : ''
  }

  function toggle(slug: string, title: string, place: string, want: boolean): void {
    let picks = readPicks(cfg)
    const has = picks.some((p) => p.s === slug)
    if (want && !has) {
      if (picks.length >= cfg.max) { render(); return }
      picks.push({ s: slug, t: title })
      track('directory_compare_add', { vendor: slug, placement: place, n: picks.length })
    } else if (!want && has) {
      picks = picks.filter((p) => p.s !== slug)
    }
    writePicks(cfg, picks)
    render()
  }

  document.addEventListener('change', (ev) => {
    const t = ev.target
    if (!(t instanceof HTMLInputElement) || !t.dataset.dirCompare) return
    toggle(t.dataset.dirCompare, t.dataset.dirCompareTitle || t.dataset.dirCompare, t.dataset.dirComparePlace || 'table', t.checked)
  })
  document.addEventListener('click', (ev) => {
    const t = ev.target instanceof Element ? ev.target : null
    if (!t) return
    const btn = t.closest<HTMLElement>('button[data-dir-compare]')
    if (btn && btn.dataset.dirCompare) {
      toggle(btn.dataset.dirCompare, btn.dataset.dirCompareTitle || btn.dataset.dirCompare, btn.dataset.dirComparePlace || 'card', btn.getAttribute('aria-pressed') !== 'true')
      return
    }
    const chip = t.closest<HTMLElement>('[data-cmp-remove]')
    if (chip && bar.contains(chip) && chip.dataset.cmpRemove) { toggle(chip.dataset.cmpRemove, '', 'bar', false); return }
    if (clear && t.closest('[data-cmp-clear]') === clear) { writePicks(cfg, []); render(); return }
    if (open && t.closest('[data-cmp-open]') === open) {
      try { window.sessionStorage.setItem(FROM_KEY, 'bar') } catch { /* optional */ }
    }
  })
  // The cookie banner (GoogleAnalytics.astro, #cookie-consent-banner) is fixed to the same edge and lies above
  // everything until the visitor answers it: the bar stands on top of it, not under it. The banner is a direct child
  // of <body>, added and removed by script, so a childList observer on <body> is enough.
  // The banner changes height after it is added (its text re-wraps when fonts load or the width changes), so its size
  // is watched while it is on the page: measured once, the bar ended 9 px under it on production (s125c).
  let watched: HTMLElement | null = null
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => lift()) : null
  function lift(): void {
    const banner = document.getElementById('cookie-consent-banner')
    if (banner !== watched) {
      if (sizes && watched) sizes.unobserve(watched)
      if (sizes && banner) sizes.observe(banner)
      watched = banner
    }
    bar!.style.bottom = banner ? `${Math.ceil(banner.getBoundingClientRect().height)}px` : ''
  }
  try { new MutationObserver(lift).observe(document.body, { childList: true }) } catch { /* the bar still works */ }
  window.addEventListener('resize', lift)
  // Another tab changed the shortlist, or the visitor came back with the Back button.
  window.addEventListener('storage', (ev) => { if (ev.key === cfg.key) render() })
  window.addEventListener('pageshow', () => { render(); lift() })
  render()
  lift()
}

// ───────────────────────────── /directory/compare/: the table ─────────────────────────────

export function initComparePage(): void {
  const root = document.querySelector<HTMLElement>('[data-dir-compare-page]')
  if (!root || root.dataset.cmpReady) return
  root.dataset.cmpReady = '1'
  const cfg = configOf(root)
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)
  const heading = q('[data-cmp-heading]')
  const wrap = q('[data-cmp-wrap]')
  const table = q<HTMLTableElement>('[data-cmp-table]')
  const empty = q('[data-cmp-empty]')
  const status = q('[data-cmp-status]')
  const copy = q<HTMLButtonElement>('[data-cmp-copy]')
  const clear = q<HTMLButtonElement>('[data-cmp-clear]')
  const linkBox = q<HTMLInputElement>('[data-cmp-link]')
  const add = q<HTMLInputElement>('[data-cmp-add]')
  const names = q<HTMLDataListElement>('[data-cmp-names]')
  const statedNote = root.dataset.cmpStated || 'stated by the vendor'
  if (!table || !wrap) return

  let data: Payload | null = null
  let picks: Chosen[] = []
  // s149: the set the visitor settled on goes to /api/directory-signal; `cameFrom` is bar | link | saved.
  let cameFrom = 'saved'
  const reportSet = settledSender(() => picks.length >= 2
    ? { kind: 'compare', entries: picks.map((p) => p.s), filters: { source: cameFrom }, n: picks.length }
    : null)
  const say = (text: string) => { if (status) status.textContent = text }

  function setUrl(): void {
    try { window.history.replaceState(null, '', linkOf(cfg, picks)) } catch { /* the page works without it */ }
  }

  function cell(items: Item[] | undefined): HTMLTableCellElement {
    const td = el('td')
    if (!items || items.length === 0) { td.append(el('span', 'no', '—')); return td }
    for (const it of items) {
      const line = el('span', 'dir-cmp-item')
      line.append(el('span', undefined, it.t))
      if (it.o) line.append(el('span', 'dir-stated', statedNote))
      const src = it.s !== undefined && data ? data.u[it.s] : undefined
      if (src && /^https?:\/\//.test(src)) {
        const a = el('a', 'dir-src', 'source')
        a.href = src
        a.rel = 'nofollow noopener'
        a.target = '_blank'
        line.append(a)
      }
      td.append(line)
    }
    return td
  }

  function render(): void {
    if (!data || !table || !wrap) return
    const chosen = picks.map((p) => ({ slug: p.s, e: data!.entries[p.s] })).filter((x) => !!x.e)
    const n = chosen.length
    if (heading) heading.textContent = n === 0 ? 'Nothing chosen yet' : n === 1 ? 'One listing — add another to compare' : `${n} listings side by side`
    wrap.hidden = n === 0
    if (empty) empty.hidden = n > 0
    if (copy) copy.hidden = n === 0
    if (clear) clear.hidden = n === 0
    if (linkBox) { linkBox.hidden = true; linkBox.value = n ? window.location.origin + linkOf(cfg, picks) : '' }
    if (add) add.disabled = n >= cfg.max
    table.textContent = ''
    table.dataset.cmpCols = String(n)
    if (n === 0) return

    const thead = el('thead')
    const hr = el('tr')
    hr.append(el('th', 'c-row'))
    for (const { slug, e } of chosen) {
      const th = el('th', e.x !== 'listed' ? 'c-col is-verified' : 'c-col')
      th.scope = 'col'
      th.dataset.cmpCol = slug
      const name = el('a', 'dir-cmp-name', e.t)
      name.href = e.h
      th.append(name)
      if (e.v) th.append(el('span', 'v', e.v))
      th.append(el('span', 'dir-cmp-sect', e.cn))
      if (e.x !== 'listed') th.append(el('span', 'dir-badge claimed', e.d ? `Verified by owner · ${e.d}` : 'Verified by owner'))
      if (e.a) th.append(el('span', 'dir-badge aff', 'Affiliate partner'))
      const rm = el('button', 'dir-cmp-remove', 'Remove')
      rm.type = 'button'
      rm.dataset.cmpRemove = slug
      rm.setAttribute('aria-label', `Remove ${e.t} from the comparison`)
      th.append(rm)
      hr.append(th)
    }
    thead.append(hr)

    const tbody = el('tbody')
    for (const row of data.rows) {
      if (!chosen.some(({ e }) => (e.r[row.key] ?? []).length > 0)) continue
      const tr = el('tr')
      tr.dataset.cmpRow = row.key
      const th = el('th', 'c-row', row.label)
      th.scope = 'row'
      tr.append(th)
      for (const { e } of chosen) tr.append(cell(e.r[row.key]))
      tbody.append(tr)
    }
    const last = el('tr', 'dir-cmp-links')
    const lth = el('th', 'c-row', 'Website')
    lth.scope = 'row'
    last.append(lth)
    for (const { slug, e } of chosen) {
      const td = el('td')
      if (e.o) {
        const a = el('a', 'dir-out-mini', 'Visit ↗')
        a.href = e.o.href
        a.rel = e.o.rel
        a.target = '_blank'
        a.title = `Open the ${e.t} website`
        a.dataset.dirOut = slug
        a.dataset.dirCat = e.c
        a.dataset.dirTier = e.x
        a.dataset.dirPlace = 'compare'
        td.append(a)
      }
      const full = el('a', 'dir-cmp-full', 'Full listing')
      full.href = e.h
      td.append(full)
      last.append(td)
    }
    tbody.append(last)
    table.append(thead, tbody)
  }

  function commit(next: Chosen[], message?: string): void {
    picks = next.slice(0, cfg.max)
    writePicks(cfg, picks)
    setUrl()
    render()
    say(message ?? '')
    reportSet()
  }

  root.addEventListener('click', (ev) => {
    const t = ev.target instanceof Element ? ev.target : null
    if (!t) return
    const rm = t.closest<HTMLElement>('[data-cmp-remove]')
    if (rm && rm.dataset.cmpRemove) { commit(picks.filter((p) => p.s !== rm.dataset.cmpRemove)); return }
    if (clear && t.closest('[data-cmp-clear]') === clear) { commit([], 'Comparison cleared.'); return }
    if (copy && t.closest('[data-cmp-copy]') === copy) {
      const url = window.location.origin + linkOf(cfg, picks)
      const fallback = () => {
        if (!linkBox) return
        linkBox.hidden = false
        linkBox.value = url
        linkBox.focus()
        linkBox.select()
        say('Copy the link from the box below.')
      }
      track('directory_compare_copy', { n: picks.length })
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(url).then(() => say('Link copied. Anyone who opens it sees the same listings.'), fallback)
      } else fallback()
    }
  })

  function addByName(): void {
    if (!data || !add) return
    const want = add.value.trim().toLowerCase()
    if (!want) return
    const hit = Object.entries(data.entries).find(([, e]) => e.t.toLowerCase() === want)
    if (!hit) { say('No listing with that name. Chosen one from the suggestions.'); return }
    const [slug, e] = hit
    add.value = ''
    if (picks.some((p) => p.s === slug)) { say(`${e.t} is already in the comparison.`); return }
    if (picks.length >= cfg.max) { say(`The comparison holds ${cfg.max} listings. Remove one to add another.`); return }
    track('directory_compare_add', { vendor: slug, placement: 'page', n: picks.length + 1 })
    commit([...picks, { s: slug, t: e.t }], `${e.t} added.`)
  }
  if (add) {
    add.addEventListener('change', addByName)
    add.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); addByName() } })
  }

  const dataHref = root.dataset.cmpData || '/directory/compare/data.json'
  say('Loading the listings…')
  fetch(dataHref)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Payload> })
    .then((payload) => {
      data = payload
      if (names) {
        names.textContent = ''
        const sorted = Object.values(payload.entries).slice().sort((a, b) => a.t.localeCompare(b.t))
        for (const e of sorted) {
          const o = el('option')
          o.value = e.t
          if (e.v) o.label = `${e.t} — ${e.v}`
          names.append(o)
        }
      }
      // The link wins over the saved shortlist: someone sent it to be seen as it is.
      let source = 'saved'
      let wanted: string[] = []
      try {
        const fromLink = new URLSearchParams(window.location.search).get(cfg.param)
        if (fromLink) { wanted = fromLink.split(',').map((s) => s.trim()).filter((s) => SLUG_RE.test(s)); source = 'link' }
      } catch { /* no link */ }
      if (source === 'saved') wanted = readPicks(cfg).map((p) => p.s)
      try {
        if (window.sessionStorage.getItem(FROM_KEY) === 'bar') { source = 'bar'; window.sessionStorage.removeItem(FROM_KEY) }
      } catch { /* optional */ }
      const seen = new Set<string>()
      const next: Chosen[] = []
      for (const s of wanted) {
        const e = payload.entries[s]
        if (!e || seen.has(s)) continue
        seen.add(s)
        next.push({ s, t: e.t })
      }
      cameFrom = source
      commit(next)
      if (picks.length >= 2) track('directory_compare_open', { n: picks.length, source })
    })
    .catch(() => say('The listings could not be loaded. Reload the page to try again.'))
}
