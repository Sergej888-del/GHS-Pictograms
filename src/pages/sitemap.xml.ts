import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { supabase } from '../lib/supabase';
import { hSlug } from '../lib/hStatementSlug';
// ⚠ Имя и адрес вещества берём из тех же функций, по которым getStaticPaths
// строит /substances/[slug]. Собрать адрес здесь второй раз — значит рано или
// поздно объявить в sitemap страницу, которой нет.
import { substanceNameFull, substanceTitleName, NAME_COLUMNS } from '../lib/substanceName';
import { substanceHref } from '../lib/substanceSlug';
import { substanceIndexable } from '../lib/substanceIndexGate';
// ⚠ Ветки и шаблоны раздела /ghs-label-maker/ перечисляются НЕ руками: список
// ведёт labelMakerHub.ts, и дублировать его здесь значит однажды объявить в
// sitemap страницу, которой нет, или потерять ту, которая есть.
import { BRANCHES, TEMPLATES } from '../lib/labelMakerHub';
// ⚠ s92 (№148): каталог. Категории индексируются с первого дня; запись — когда в ней есть что читать
// или её заявил владелец (правило 6, §18.2, пересмотрено s92). Условие НЕ переписывается здесь — та же
// `entryIndexable`, что ставит noindex на странице записи; сторож dir-sitemap сверяет обе стороны.
import { CATEGORIES, SUBCATEGORIES, categoryHref, entryHref, entryIndexable, subcategoryHref } from '../lib/directoryModel';
import { loadDirectory } from '../lib/directoryData';
import { INDUSTRIES_HREF, builtIndustries, industryHref } from '../lib/directoryIndustries';
import { MAP_HREF } from '../lib/directoryMap';
import { INDEPENDENTS_HREF } from '../lib/directoryIndependents';
import { IMPORTS_HREF, builtImports, importHref } from '../lib/directoryImport';
import { emergencyPageExists } from '../lib/emergencyData';
// s114: the report preview joins the sitemap only once it is public (same flag that drops its noindex) and built
// (a snapshot with section G exists) — the same loadAiGapView that decides getStaticPaths of /reports/[issue].
import { REPORT_PREVIEW_PATH, REPORT_PREVIEW_PUBLIC, loadAiGapView } from '../lib/reportData';

export const prerender = true;

const SITE_URL = 'https://ghspictograms.com';
const GHS_CODES = [
  'GHS01','GHS02','GHS03','GHS04',
  'GHS05','GHS06','GHS07','GHS08','GHS09'
];

/** Хабы и ключевые разделы (без отдельных статей блога — они из коллекции). */
const STATIC_PAGES = [
  { url: '/', changefreq: 'weekly', priority: '1.0' },
  // ⚠ session 23: /pictograms/ — хаб пиктограмм под головной запрос кластера,
  // /substances/ — переехавший браузер веществ. Раньше на первом стоял браузер,
  // и адрес отдавал 301 на ghssymbols: sitemap звал краулера на редирект.
  { url: '/pictograms/', changefreq: 'weekly', priority: '0.9' },
  // ⚠ session 29: /hazard-classes/ — верхний этаж иерархии (класс → категория →
  // пиктограмма/H/P). Волна 4 Semrush: `hazard classes` 1300, `ghs classification` 1300,
  // `how many hazard classes are there` 1000 при KD 26. Раздаёт вес на 225 страниц H/P-кодов.
  { url: '/hazard-classes/', changefreq: 'weekly', priority: '0.9' },
  { url: '/substances/', changefreq: 'weekly', priority: '0.8' },
  { url: '/faq/', changefreq: 'monthly', priority: '0.7' },
  { url: '/blog/', changefreq: 'weekly', priority: '0.8' },
  { url: '/tools/', changefreq: 'weekly', priority: '0.85' },
  { url: '/tools/ate-mixture-calculator/', changefreq: 'weekly', priority: '0.85' },
  // ⚠ session 81: классификатор смесей. Забыть эту строку было НЕ безобидно —
  // `check:seo` покраснел двумя проверками сразу (sitemap-both-ways и orphans),
  // и это правильное поведение: страница без записи в карте и без входящей
  // ссылки не существует для краулера, сколько бы её ни собрали.
  { url: '/tools/clp-mixture-classifier/', changefreq: 'weekly', priority: '0.85' },
  { url: '/ghs-label-maker/', changefreq: 'weekly', priority: '0.9' },
  { url: '/ghs-label-maker/templates/', changefreq: 'monthly', priority: '0.8' },
  { url: '/pictogram-selector/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/', changefreq: 'weekly', priority: '0.9' },
  // ⚠ session 32: юридические страницы отсутствовали в sitemap, хотя индексируются
  // и на них ведут ссылки из подвала. Нашла проверка sitemap-both-ways в check-seo.
  // ⚠ session 87 (№136): страница автора и компании — до неё сайт был анонимным,
  // а /about/ отдавал главную (soft-404, №145).
  { url: '/about/', changefreq: 'monthly', priority: '0.5' },
  // s147: home of the GHS Compliance Market Report; every page of the report PDF links here.
  { url: '/reports/', changefreq: 'monthly', priority: '0.7' },
  { url: '/find-a-consultant/', changefreq: 'monthly', priority: '0.8' },
  { url: '/for-consultants/', changefreq: 'monthly', priority: '0.7' },
  { url: '/for-consultants/profile/', changefreq: 'monthly', priority: '0.6' },
  { url: '/request-rules/', changefreq: 'monthly', priority: '0.4' },
  { url: '/changelog/', changefreq: 'weekly', priority: '0.4' },
  { url: '/mcp/', changefreq: 'monthly', priority: '0.7' },
  { url: '/privacy/', changefreq: 'yearly', priority: '0.3' },
  { url: '/terms/', changefreq: 'yearly', priority: '0.3' },
  { url: '/affiliate-disclosure/', changefreq: 'yearly', priority: '0.3' },
];

/**
 * Раздел конструктора этикеток: шесть веток и шесть страниц шаблонов размеров.
 * ⚠ session 43: сюда переехал `/label-constructor/` (301). Старая страница
 * удалена из src/pages — на Cloudflare Pages файл сильнее строки в _redirects.
 */
const LABEL_MAKER_PAGES = [
  ...BRANCHES.map((b) => ({
    url: `/ghs-label-maker/${b.slug}/`,
    changefreq: 'monthly',
    priority: '0.85',
  })),
  ...TEMPLATES.map((t) => ({
    url: `/ghs-label-maker/templates/${t.slug}/`,
    changefreq: 'monthly',
    priority: '0.75',
  })),
];

const GHS_PAGES = GHS_CODES.map(code => ({
  url: `/ghs/${code.toLowerCase()}/`,
  changefreq: 'monthly',
  priority: '0.8',
}));

/** Pillar landing pages для Compliance Hub — 4 штуки */
const COMPLIANCE_PILLAR_PAGES = [
  { url: '/compliance/un-ghs/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/osha-hcs/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/clp/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/sds/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/reach/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/svhc/', changefreq: 'weekly', priority: '0.85' },
  { url: '/compliance/ehs/', changefreq: 'weekly', priority: '0.85' },
  // ⚠⚠ Страница разбора появилась здесь ТОЛЬКО ПОСЛЕ отправки подачи в ECHA
  // 10 августа 2026 — таково было решение: не публиковать обвинение в адрес
  // официального текста раньше, чем оно уйдёт по официальному каналу. До этого
  // дня страница существовала, но была недостижима: ни в карте сайта, ни в
  // одной ссылке.
  { url: '/compliance/clp-translation-errors/', changefreq: 'monthly', priority: '0.8' },
];

/**
 * Storage-compatibility tool, hub and the 11 indexable category pages (P4 prose).
 * ⚠ A category page is indexable ONLY if src/content/storage-classes/<slug>.md exists —
 * the leaf template emits noindex without it. `bases` and `mineral-acids` are
 * deliberately absent: their membership is still being verified (session 61).
 */
const STORAGE_PAGES = [
  { url: '/tools/chemical-storage-compatibility/', changefreq: 'weekly', priority: '0.85' },
  { url: '/storage-compatibility/', changefreq: 'weekly', priority: '0.9' },
  { url: '/storage-compatibility/flammable-liquids/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/oxidizers/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/water-reactives/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/organic-peroxides/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/acute-toxics/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/compressed-gases/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/cyanides-and-sulfides/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/organic-acids/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/oxidizing-acids/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/flammable-solids/', changefreq: 'monthly', priority: '0.7' },
  { url: '/storage-compatibility/reactive-metals/', changefreq: 'monthly', priority: '0.7' },
];

/**
 * s135: у статьи есть своя дата — та же, что напечатана на странице («Updated …») и
 * стоит в разметке dateModified. Раньше карта сайта говорила у всех адресов день
 * сборки, то есть каждый день объявляла все статьи изменёнными.
 */
const articleDate = (data: { pubDate: Date; updatedDate?: Date }): string =>
  (data.updatedDate ?? data.pubDate).toISOString().split('T')[0]

async function fetchBlogSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string; lastmod: string }[]
> {
  const posts = await getCollection('blog', ({ data }) => !data.draft)
  return posts.map((post) => ({
    url: `/blog/${post.id}/`,
    changefreq: 'monthly',
    priority: '0.8',
    lastmod: articleDate(post.data),
  }))
}

async function fetchComplianceSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string; lastmod: string }[]
> {
  const articles = await getCollection('compliance', ({ data }) => !data.draft && data.type !== 'pillar');
  return articles.map((article) => ({
    url: `/compliance/${article.data.pillar}/${article.data.slug}/`,
    changefreq: 'monthly',
    priority: '0.85',
    lastmod: articleDate(article.data),
  }));
}

/** Дата каждой обзорной страницы раздела Compliance: её адрес → день правки. */
async function pillarDates(): Promise<Map<string, string>> {
  const pillars = await getCollection('compliance', ({ data }) => !data.draft && data.type === 'pillar')
  return new Map(pillars.map((p) => [`/compliance/${p.data.pillar}/`, articleDate(p.data)]))
}

/** SDS library: hub + every live page from the sds_pages registry (grows with no code change). */
async function fetchSdsSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  // ⚠ Падать громко на ошибке, деградировать тихо на пустоте (session 31).
  // Молча пустой ответ здесь означает sitemap без 109 URL и никакого следа в логе.
  const res = await supabase.from('sds_pages').select('slug').eq('status', 'live');
  if (res.error) throw new Error(`sitemap: sds_pages — ${res.error.message}`);
  const live = res.data ?? [];
  return [
    { url: '/sds/', changefreq: 'weekly', priority: '0.9' },
    ...live.map((p) => ({
      url: `/sds/${p.slug}/`,
      changefreq: 'monthly',
      priority: '0.85',
    })),
  ];
}

/**
 * SDS format: the /sds-sections/ hub + one page per section that has a prose
 * entry. Read from the collection, not from SDS_SECTIONS — the spine knows all
 * 16, but only an entry gives a section a URL, and the sitemap must never
 * announce a page the route does not build.
 */
async function fetchSdsSectionSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  const entries = await getCollection('sdsSections', ({ data }) => !data.draft);
  return [
    { url: '/sds-sections/', changefreq: 'weekly', priority: '0.9' },
    ...entries
      .sort((a, b) => a.data.n - b.data.n)
      .map((e) => ({
        url: `/sds-sections/${e.data.slug}/`,
        changefreq: 'monthly',
        priority: '0.85',
      })),
  ];
}

/** Precautionary statements: hub + every code in the registry (grows with no code change). */
async function fetchPStatementSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  const res = await supabase.from('p_statements').select('code');
  if (res.error) throw new Error(`sitemap: p_statements — ${res.error.message}`);
  const codes = res.data ?? [];
  return [
    { url: '/p-statements/', changefreq: 'weekly', priority: '0.9' },
    // ⭐ Инструмент отбора. Приоритет как у хаба: страница отвечает на вопрос
    // «какие из 117 нужны мне», который задают чаще, чем «что значит P280».
    { url: '/p-statements/selector/', changefreq: 'weekly', priority: '0.9' },
    ...codes.map((c: { code: string }) => ({
      url: `/p-statements/${c.code}/`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];
}

/** Hazard statements: hub + every code in the registry (grows with no code change). */
async function fetchHStatementSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  const res = await supabase.from('h_statements').select('code');
  if (res.error) throw new Error(`sitemap: h_statements — ${res.error.message}`);
  const codes = res.data ?? [];
  return [
    { url: '/h-statements/', changefreq: 'weekly', priority: '0.9' },
    ...codes.map((c: { code: string }) => ({
      url: `/h-statements/${hSlug(c.code)}/`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];
}

/**
 * Номера ООН: хаб + по странице на каждый номер из `un_page_index`.
 *
 * ⚠⚠ ОТБОР ОБЯЗАН СОВПАДАТЬ СО СТРАНИЦЕЙ. getStaticPaths в
 * src/pages/un/[number].astro строит пути ровно из этого представления, и второй
 * критерий здесь означал бы sitemap, зовущий краулера в 404. Представление само
 * решает, у какого номера есть страница: номер попадает в него, если связан
 * хотя бы с одним нашим веществом. Сверка в обе стороны — в check:dist.
 *
 * ⚠ Пагинация не нужна: строк 389, предел PostgREST — 1000. Если раздел
 * когда-нибудь перевалит за тысячу, здесь появится тот же цикл, что у веществ,
 * и check:dist поймает расхождение раньше, чем это заметит Google.
 */
async function fetchUnSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  const res = await supabase.from('un_page_index').select('un_number').order('un_number');
  // ⚠ Падать громко на ошибке, деградировать тихо на пустоте (session 31).
  if (res.error) throw new Error(`sitemap: un_page_index — ${res.error.message}`);
  const rows = res.data ?? [];
  return [
    { url: '/un/', changefreq: 'weekly', priority: '0.9' },
    ...rows.map((r: { un_number: string }) => ({
      url: `/un/${r.un_number}/`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];
}

/**
 * Справочник веществ: по странице на каждое вещество с пригодным CAS.
 *
 * ⚠ Хаб /substances/ сюда НЕ входит — он уже стоит в STATIC_PAGES,
 * и второй <loc> на тот же адрес — это дубль в sitemap.
 *
 * ⚠⚠ ОТБОР ОБЯЗАН СОВПАДАТЬ СО СТРАНИЦЕЙ.
 * getStaticPaths в src/pages/substances/[slug].astro берёт cas_number строгой
 * формы \d{2,7}-\d{2}-\d — ровно это же здесь. 156 записей несут многосоставный
 * CAS, обрезанный varchar(20) («110-45-2[1]35073-27-»), ещё 3 — склеенный или
 * пустой; страниц для них нет.
 * Сверка в обе стороны живёт в check:dist, проверка subs-sitemap.
 *
 * ⚠ Пагинация по 1000 с order('cas_number'): PostgREST отдаёт не больше 1000
 * строк за раз, а веществ 4 178. Без ORDER BY окна range() могут перекрыться
 * и разойтись с набором страниц.
 */
async function fetchSubstanceSitemapEntries(): Promise<
  { url: string; changefreq: string; priority: string }[]
> {
  type Row = {
    cas_number: string;
    common_name: string | null;
    display_name_short: string | null;
    iupac_name: string | null;
  };

  const PAGE = 1000;
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const res = await supabase
      .from('substances')
      .select(`cas_number, ${NAME_COLUMNS}`)
      .not('cas_number', 'is', null)
      .order('cas_number')
      .range(from, from + PAGE - 1);
    // ⚠ Падать громко на ошибке, деградировать тихо на пустоте (session 31).
    if (res.error) throw new Error(`sitemap: substances — ${res.error.message}`);
    const chunk = (res.data ?? []) as Row[];
    if (!chunk.length) break;
    rows.push(...chunk);
    if (chunk.length < PAGE) break;
  }

  // ⚠⚠ Отбор ОБЯЗАН совпадать с getStaticPaths в src/pages/substances/[slug].astro:
  // строгая форма CAS, а не просто отсутствие '['. Три записи (`-`,
  // `127087-87-09016-45-9`, `3811-73-215922-78-8`) скобки не содержат, но CAS не являются.
  const clean = rows.filter((r) => r.cas_number && /^\d{2,7}-\d{2}-\d$/.test(r.cas_number));

  // ⚠ Буквенные страницы указателя строятся из ТОГО ЖЕ набора, что и страницы
  // веществ, и по тому же правилу первой буквы, что в
  // src/pages/substances/browse/[letter].astro. Разъедься они — в sitemap попадёт
  // буква, для которой страницы нет.
  const letters = new Set<string>();
  for (const r of clean) {
    const c = substanceTitleName(substanceNameFull(r)).trim().charAt(0).toLowerCase();
    letters.add(c >= 'a' && c <= 'z' ? c : '0-9');
  }

  return [
    ...[...letters]
      .sort()
      .map((l) => ({ url: `/substances/browse/${l}/`, changefreq: 'weekly', priority: '0.5' })),
    // ⚠⚠ В sitemap идут ТОЛЬКО индексируемые вещества — те, что проходят
    // границу src/lib/substanceIndexGate.ts. Остальные собраны и стоят под
    // `noindex, follow`; звать на них краулера значит противоречить самим себе.
    // Буквенные страницы указателя выше строятся из ПОЛНОГО набора: они
    // ссылаются на все вещества, и страницы под noindex там нужны как узлы.
    ...clean
      .filter((r) => substanceIndexable(r.cas_number))
      .map((r) => ({
        url: substanceHref(substanceNameFull(r), r.cas_number),
        changefreq: 'monthly',
        priority: '0.7',
      })),
  ];
}

async function fetchDirectorySitemapEntries() {
  const { entries, facts } = await loadDirectory();
  // s111: one reference page, listed only while it is built (at least one emergency row is live)
  const emergencyBuilt = await emergencyPageExists();
  // s119: industry pages - the hub and every industry at or above the threshold (the same function the pages use)
  const industries = builtIndustries(entries, facts);
  return [
    { url: '/directory/', changefreq: 'weekly', priority: '0.8' },
    // s110: public listing terms — the conditions vendors ask about before claiming
    { url: '/directory/terms/', changefreq: 'yearly', priority: '0.4' },
    // s140: the consultants who do the work themselves
    { url: INDEPENDENTS_HREF, changefreq: 'weekly', priority: '0.75' },
    ...(emergencyBuilt ? [{ url: '/directory/emergency-numbers/', changefreq: 'monthly', priority: '0.6' }] : []),
    ...(industries.length ? [{ url: INDUSTRIES_HREF, changefreq: 'weekly', priority: '0.7' }] : []),
    ...industries.map((x) => ({ url: industryHref(x.industry.slug), changefreq: 'weekly', priority: '0.7' })),
    // s124: the market map stands on the industry pages, so it is listed while at least one of them is built
    ...(industries.length ? [{ url: MAP_HREF, changefreq: 'weekly', priority: '0.7' }] : []),
    // s131: import pages - every market at or above the threshold (the same function the page uses); s139: all of them side by side
    ...(builtImports(entries, facts).length ? [{ url: IMPORTS_HREF, changefreq: 'weekly', priority: '0.75' }] : []),
    ...builtImports(entries, facts).map((x) => ({ url: importHref(x.page.slug), changefreq: 'weekly', priority: '0.7' })),
    ...CATEGORIES.map((c) => ({ url: categoryHref(c.slug), changefreq: 'weekly', priority: '0.75' })),
    // s96: четыре подраздела услуг — свои страницы под «sds translation services», «sds authoring services»
    ...SUBCATEGORIES.map((s) => ({ url: subcategoryHref(s.slug), changefreq: 'weekly', priority: '0.7' })),
    ...entries
      .filter((e) => entryIndexable(e, facts))
      .map((e) => ({ url: entryHref(e), changefreq: 'monthly', priority: '0.5' })),
  ];
}

export const GET: APIRoute = async () => {
  const [
    blogPages,
    compliancePages,
    sdsPages,
    sdsSectionPages,
    pStatementPages,
    hStatementPages,
    unPages,
    substancePages,
    directoryPages,
  ] = await Promise.all([
    fetchBlogSitemapEntries(),
    fetchComplianceSitemapEntries(),
    fetchSdsSitemapEntries(),
    fetchSdsSectionSitemapEntries(),
    fetchPStatementSitemapEntries(),
    fetchHStatementSitemapEntries(),
    fetchUnSitemapEntries(),
    fetchSubstanceSitemapEntries(),
    fetchDirectorySitemapEntries(),
  ]);

  const reportPages = REPORT_PREVIEW_PUBLIC && (await loadAiGapView())
    ? [{ url: REPORT_PREVIEW_PATH, changefreq: 'monthly', priority: '0.7' }]
    : [];

  const allPages = [
    ...STATIC_PAGES,
    ...reportPages,
    ...LABEL_MAKER_PAGES,
    ...GHS_PAGES,
    ...COMPLIANCE_PILLAR_PAGES,
    ...STORAGE_PAGES,
    ...directoryPages,
    ...sdsPages,
    ...sdsSectionPages,
    ...pStatementPages,
    ...hStatementPages,
    ...unPages,
    ...substancePages,
    ...compliancePages,
    ...blogPages,
  ];

  const today = new Date().toISOString().split('T')[0];
  const pillarDay = await pillarDates();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(page => `  <url>
    <loc>${SITE_URL}${page.url}</loc>
    <lastmod>${'lastmod' in page ? page.lastmod : pillarDay.get(page.url) ?? today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
