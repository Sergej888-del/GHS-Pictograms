// src/lib/toolsCatalog.ts — единственный список инструментов сайта (s135).
//
// ⭐⭐⭐ ЗАЧЕМ. Число инструментов стояло руками в девяти местах (шапка для
// компьютера, меню для телефона, подвал, плитка и подзаголовок на главной, хаб
// инструментов, карточки раздела этикеток). После каждого нового инструмента
// часть мест забывали: 24.12.2026 сайт одновременно обещал 14, «Fourteen» и 15.
// Теперь список один, а все числа — это TOOL_COUNT. Добавил инструмент сюда —
// число поменялось везде.
//
// ⚠ Не пишите число инструментов текстом. Сторож `tools-counter` в
// scripts/check-dist.ts обходит все собранные страницы и ловит и цифры, и слова.

export interface FlagshipTool {
  name: string
  href: string
  badge: string
  acc: string
  line: string
  soft: string
  ink: string
  desc: string
  cta: string
}

export interface PictogramCalculator {
  code: string
  name: string
  desc: string
}

// Flagship interactive tools (own pages).
// v2 card accents (Фаза 3, session 12): per-tool colours kept — Sergej's call.
// acc = border/hover · line = resting border · soft = card fill top · ink = badge/CTA text.
export const FLAGSHIP_TOOLS: FlagshipTool[] = [
  {
    name: 'Chemical Storage Compatibility',
    href: '/tools/chemical-storage-compatibility/',
    badge: 'Segregation',
    acc: '#0d9488',
    line: '#99f6e4',
    soft: '#f0fdfa',
    ink: '#0f766e',
    desc: 'Check which chemicals can be stored together. Enter a substance or pick hazard classes to get GHS segregation verdicts — never-store, keep-separate and compatible — with ADR transport data and predicted reaction gases.',
    cta: 'Check Compatibility →',
  },
  {
    name: 'GHS Label Maker',
    href: '/ghs-label-maker/',
    badge: 'Most popular',
    acc: '#f97316',
    line: '#fed7aa',
    soft: '#fff7ed',
    ink: '#ea580c',
    desc: 'Build print-ready GHS labels sized to your actual container per CLP Annex I — auto-filled pictograms, signal word and H/P statements for 4,000+ substances, in one or two of the 24 official EU languages, your logo, PDF/SVG export. Free, no signup.',
    cta: 'Build a Label →',
  },
  {
    name: 'ATE Mixture Calculator',
    href: '/tools/ate-mixture-calculator/',
    badge: 'Acute toxicity',
    acc: '#14b8a6',
    line: '#99f6e4',
    soft: '#f0fdfa',
    ink: '#0f766e',
    desc: 'Classify a chemical mixture for acute toxicity under GHS/CLP. Auto-fills each ingredient ATE from harmonised Annex VI data (Table 3.1.2), runs the additivity formula across oral, dermal and inhalation routes, applies the 10% unknown rule and returns category, H-statements, pictogram and a printable report.',
    cta: 'Classify a Mixture →',
  },
  {
    // ⚠ Синяя лестница — это раздел `class` из sectionAccent.ts (классификация:
    // классы опасности, H/P-фразы, ATE, классификатор смесей). ⚠⚠ Тот же синий
    // стоит у карточки «UN Number Reference», хотя по карте разделов транспорт —
    // голубой `transport`: этот хаб раскрашивался в session 12, ДО появления
    // карты, и цвета здесь до сих пор выбраны «для разнообразия», а не по теме
    // (ATE — тоже раздел `class`, а карточка бирюзовая). Это расхождение хаба
    // с картой, а не ошибка этой строки; нормализовать все шесть карточек —
    // отдельное решение Сергея.
    name: 'CLP Mixture Classifier',
    href: '/tools/clp-mixture-classifier/',
    badge: 'Mixture classification',
    acc: '#1d4ed8',
    line: '#bfdbfe',
    soft: '#eff6ff',
    ink: '#1d4ed8',
    desc: 'Classify a whole mixture under EU CLP and get the hazard classes for SDS Section 2. Pulls each ingredient’s harmonised Annex VI classification, applies specific and generic concentration limits, and prints the rule behind every line — quoted from the regulation, with the contribution of each ingredient and an honest “not computed” for every class it has not evaluated.',
    cta: 'Open the classifier →',
  },
  {
    name: 'GHS Pictogram Selector',
    href: '/pictogram-selector/',
    badge: 'Jurisdiction-aware',
    acc: '#0ea5e9',
    line: '#bae6fd',
    soft: '#f0f9ff',
    ink: '#0284c7',
    desc: 'Pick hazard classes and categories to get the correct label pictograms, signal word and hazard statements for UN GHS, EU CLP, GB CLP and OSHA HazCom — with CLP Article 26 precedence applied and explained.',
    cta: 'Open the Selector →',
  },
  {
    // s135: инструмент жил на своей странице, но на хабе /tools/ его не было,
    // и ни один счётчик его не считал.
    name: 'P-Statement Selector',
    href: '/p-statements/selector/',
    badge: 'Precautionary statements',
    acc: '#0d9488',
    line: '#99f6e4',
    soft: '#f0fdfa',
    ink: '#0f766e',
    desc: 'Give it a classification and get the short set of precautionary statements for the label. Works from the CLP Annex IV conditions of use and the ECHA recommendations, applies the six-statement rule of Article 28(3), and shows the reason for every statement it keeps or drops.',
    cta: 'Open the selector →',
  },
  {
    name: 'UN Number Reference',
    href: '/un/',
    badge: 'Transport',
    acc: '#1d4ed8',
    line: '#bfdbfe',
    soft: '#eff6ff',
    ink: '#1d4ed8',
    desc: 'Every UN number in Table A of ADR 2025 with proper shipping name, class and packing group. 389 numbers carry a full page with the 49 CFR 172.101 entry beside the ADR one — never merged — plus the orange plate and the CLP label elements of the substances that ship under it.',
    cta: 'Open the reference →',
  },
]

// Classification calculators — each lives on its pictogram page
export const PICTOGRAM_CALCULATORS: PictogramCalculator[] = [
  { code: 'GHS01', name: 'Explosive screening (waiver check)', desc: 'The GHS screening step for explosives ahead of UN testing.' },
  { code: 'GHS02', name: 'Flash point → GHS category', desc: 'Classify a flammable liquid from its closed-cup flash point.' },
  { code: 'GHS03', name: 'Oxidizer screening (waiver check)', desc: 'The GHS screening step for oxidizers ahead of UN testing.' },
  { code: 'GHS04', name: 'Critical temperature → gas group', desc: 'Assign the gas-under-pressure group from critical temperature.' },
  { code: 'GHS05', name: 'pH → corrosion trigger', desc: 'Check whether extreme pH triggers skin/eye corrosion classification.' },
  { code: 'GHS06', name: 'LD50 / LC50 → acute toxicity category', desc: 'Assign the acute toxicity category from LD50 or LC50 values.' },
  { code: 'GHS07', name: 'LLNA EC3 → skin-sensitiser sub-category', desc: 'Assign skin-sensitisation sub-category 1A or 1B from LLNA EC3.' },
  { code: 'GHS08', name: 'Viscosity → aspiration hazard', desc: 'Check aspiration hazard for hydrocarbons from kinematic viscosity.' },
  { code: 'GHS09', name: 'Aquatic L(E)C50 → environmental class', desc: 'Classify aquatic hazard from the lowest acute L(E)C50 / EC50.' },
]

/** Сколько всего бесплатных инструментов на сайте. Единственный источник числа. */
export const TOOL_COUNT = FLAGSHIP_TOOLS.length + PICTOGRAM_CALCULATORS.length
