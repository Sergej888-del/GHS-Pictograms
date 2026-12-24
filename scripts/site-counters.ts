// scripts/site-counters.ts — разбор напечатанных счётчиков для check:dist (s135).
//
// ⭐⭐⭐ ЗАЧЕМ ОТДЕЛЬНЫЙ ФАЙЛ. Прежний сторож `tools-counter` смотрел две страницы и
// искал только «N tools» цифрами. 24.12.2026 на сайте одновременно стояло:
// «All 15 free tools» в меню для компьютера, «Tools — 14 free» в меню для
// телефона (на каждой странице), плитка «14 / Free tools» на главной, «Fourteen
// tools» в разделе этикеток и «15 tools» на хабе — и сторож был зелёным.
//
// Отсюда три правила этого файла:
//   1. обходятся ВСЕ собранные страницы, а не названные заранее;
//   2. читается ТЕКСТ страницы без разметки — число и слово могут лежать в
//      соседних тегах («<p>14</p><p>Free tools</p>»);
//   3. числа словами («Fourteen») считаются числами.
//
// Функции чистые: им дают страницы, они отдают найденное. Поэтому их можно
// прогнать на старой сборке и убедиться, что известные ошибки они видят.

export interface Page { rel: string; html: string }
export interface CounterHit { rel: string; n: string; context: string }

const WORDS: Record<string, string> = {
  five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', thirteen: '13',
  fourteen: '14', fifteen: '15', sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20',
}
const NUM = `(\\d[\\d,]*|${Object.keys(WORDS).join('|')})`
const toNum = (raw: string): string => WORDS[raw.toLowerCase()] ?? raw

const ENTITIES: Record<string, string> = { '&amp;': '&', '&nbsp;': ' ', '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' }

/** Текст страницы плюс meta description: счётчик в описании выдачи тоже виден людям. */
export function pageText(html: string): string {
  const meta = [...html.matchAll(/<meta\s+(?:name|property)="(?:og:|twitter:)?description"\s+content="([^"]*)"/g)].map((m) => m[1]).join(' | ')
  const body = html
    .replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
  return `${meta} | ${body}`.replace(/&(?:amp|nbsp|#39|quot|lt|gt);/g, (e) => ENTITIES[e]).replace(/\s+/g, ' ')
}

/**
 * Какие страницы обходить. Карточки каталога и отчёты пропускаются: там чужие
 * числа («14 free calculators» — это у вендора) и снимки с прошлой датой.
 * Программные разделы (вещества, номера ООН, коды) собраны одним шаблоном,
 * поэтому из каждого берутся первые три страницы.
 */
export function counterPages(pages: Page[]): { rel: string; text: string }[] {
  const PROGRAM = /^(substances|un|sds|h-statements|p-statements)\/(?!selector\/|index\.html)[^/]+\//
  const taken = new Map<string, number>()
  const out: { rel: string; text: string }[] = []
  for (const p of pages) {
    if (/^directory\/(?!index\.html)/.test(p.rel) || /^reports\//.test(p.rel)) continue
    const m = PROGRAM.exec(p.rel)
    if (m) {
      const k = taken.get(m[1]) ?? 0
      if (k >= 3) continue
      taken.set(m[1], k + 1)
    }
    out.push({ rel: p.rel, text: pageText(p.html) })
  }
  return out
}

function collect(pages: { rel: string; text: string }[], res: RegExp[], keep: (n: number, m: RegExpExecArray, text: string) => boolean = () => true): CounterHit[] {
  const hits: CounterHit[] = []
  for (const p of pages) {
    for (const src of res) {
      // Экземпляр на страницу: у /g есть lastIndex, общий терял бы совпадения.
      const re = new RegExp(src.source, 'gi')
      let m: RegExpExecArray | null
      while ((m = re.exec(p.text))) {
        const n = toNum(m[1])
        if (!keep(Number(n.replace(/,/g, '')), m, p.text)) continue
        hits.push({ rel: p.rel, n, context: p.text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 25).trim() })
      }
    }
  }
  return hits
}

/** «16 tools», «16 free online GHS compliance tools», «All 16 free tools», «Tools — 16 free», «Sixteen tools». */
export function toolCounters(pages: { rel: string; text: string }[]): CounterHit[] {
  return collect(
    pages,
    [new RegExp(`\\b${NUM}\\s+(?:free\\s+)?(?:online\\s+)?(?:GHS\\s+compliance\\s+)?tools\\b`), /\bTools\s*—\s*(\d+)\s+free\b/],
    // «Section 13 Tools for…» — номер раздела статьи, «355 Tools & services» — каталог.
    (_n, m, text) => !/section\s*$/i.test(text.slice(Math.max(0, m.index - 12), m.index)) && !/^\s*&/.test(text.slice(m.index + m[0].length)),
  )
}

export interface CounterFact {
  id: string
  label: string
  /** Допустимые значения: первое — главное, остальные — законные соседи. */
  allowed: string[]
  hits: CounterHit[]
}

export interface CounterTruth {
  entries: string
  withCas: string
  hCodes: string
  hCombined: string
  pCodes: string
  pCombined: string
  ghsClasses: string
  clpClasses: string
  clpCategories: string
  unNumbers: string
  unPages: string
  sds: string
}

const chip = (html: string, re: RegExp): string => {
  const m = re.exec(pageText(html))
  if (!m) throw new Error(`site-counters: на справочной странице не нашлась своя сумма (${re.source}) — изменилась формулировка чипа?`)
  return m[1]
}

/** Правда — это то, что справочные страницы сами посчитали из базы при сборке. */
export function counterTruth(read: (rel: string) => string): CounterTruth {
  const subs = read('substances/index.html')
  const h = read('h-statements/index.html')
  const p = read('p-statements/index.html')
  const hc = read('hazard-classes/index.html')
  const un = read('un/index.html')
  const ghs = chip(hc, /(\d+) GHS classes ·/)
  const eu = chip(hc, /(\d+) EU-only classes/)
  return {
    entries: chip(subs, /([\d,]+) Annex VI entries/),
    withCas: chip(subs, /([\d,]+) with their own page/),
    hCodes: chip(h, /(\d+) codes · \d+ jurisdictions/),
    hCombined: chip(h, /(\d+) combined codes/),
    pCodes: chip(p, /(\d+) codes · \d+ jurisdictions/),
    pCombined: chip(p, /(\d+) combined codes/),
    ghsClasses: ghs,
    clpClasses: String(Number(ghs) + Number(eu)),
    clpCategories: chip(hc, /· (\d+) CLP categories/),
    unNumbers: chip(un, /([\d,]+) UN numbers/),
    unPages: chip(un, /([\d,]+) full pages/),
    sds: chip(read('sds/index.html'), /(\d+) substances CLP Annex VI/),
  }
}

export function siteCounters(pages: { rel: string; text: string }[], t: CounterTruth): CounterFact[] {
  // Маленькие числа («7 hazard statements» на странице пиктограммы) — это про
  // одну пиктограмму или раздел, а не про весь справочник.
  const big = (n: number) => n >= 50
  const huge = (n: number) => n >= 3000
  const own = (dir: string) => pages.filter((p) => !p.rel.startsWith(dir))
  return [
    {
      id: 'entries', label: 'записей CLP Annex VI', allowed: [t.entries],
      hits: collect(pages, [
        /Substance database — ([\d,]+) entries/, /([\d,]+) (?:harmonised )?(?:CLP )?Annex VI entries/,
        /([\d,]+) substances with (?:a )?harmonised/, /([\d,]+) Substances, CLP Annex VI/, /([\d,]+) harmonised (?:CLP|entries)/,
      ], huge),
    },
    {
      id: 'with-cas', label: 'веществ со своей страницей', allowed: [t.withCas],
      hits: collect(pages, [/([\d,]+) with their own page/, /storage classes ([\d,]+) substances/, /([\d,]+) substances \d+ storage classes/, /hazard statements for ([\d,]+) substances/], huge),
    },
    {
      id: 'h-codes', label: 'H-кодов', allowed: [t.hCodes],
      hits: collect(pages, [/\b(\d+) (?:H-codes|hazard statements|H and EUH statements|H and EUH codes)/], big),
    },
    {
      id: 'p-codes', label: 'P-кодов', allowed: [t.pCodes, String(Number(t.pCodes) + Number(t.pCombined))],
      hits: collect(pages, [/\b(\d+) (?:P-codes|precautionary statements|P statements)/], big),
    },
    {
      id: 'combined', label: 'сложных фраз (H или P)', allowed: [t.pCombined, t.hCombined],
      hits: collect(pages, [/(?:all|the) (\d+) (?:official )?(?:combined codes|combined statements|combinations)/]),
    },
    {
      id: 'classes', label: 'классов опасности (GHS или CLP целиком)', allowed: [t.ghsClasses, t.clpClasses],
      hits: collect(pages, [/Hazard classes — all (\d+)/, /(\d+) (?:GHS )?hazard classes/], (n) => n >= 25 && n <= 60),
    },
    {
      id: 'categories', label: 'категорий CLP', allowed: [t.clpCategories],
      hits: collect(pages, [/(\d+) (?:CLP|registry) categories/, /(\d+) categories of CLP/, /(\d+) categories recognised by EU CLP/]),
    },
    {
      id: 'un-numbers', label: 'номеров ООН', allowed: [t.unNumbers],
      hits: collect(own('un/'), [/([\d,]+) UN numbers/, /Table A of ADR 2025 — ([\d,]+) of them/], big),
    },
    {
      id: 'un-pages', label: 'номеров ООН со своей страницей', allowed: [t.unPages],
      hits: collect(pages, [/(\d+) full pages/, /(\d+) (?:numbers carry|have|of them have|with) a full page/]),
    },
    {
      id: 'sds', label: 'листов в SDS Library', allowed: [t.sds],
      hits: collect(pages, [/SDS Library — (\d+) substances/, /(\d+) SDS (?:substance )?reports/, /Browse (\d+) SDS/]),
    },
  ]
}
