/**
 * src/lib/directoryImport.ts — import pages of the directory: /directory/import-eu/ (s131), /directory/import-gb/ (s132),
 * /directory/import-tr/ (s133), /directory/import-us/ and /directory/import-ca/ (s134), /directory/import-cn/ (s135),
 * /directory/import-jp/ (s136), /directory/import-au/ (s137), /directory/import-kr/ (s138).
 *
 * The reader is a company OUTSIDE the market (or its first importer inside it): "I make a chemical in Türkiye, India or
 * the United States - who can act for me in the EU, and what does the law ask for". One page per MARKET, not one per
 * country of origin: the same providers serve every origin, so country pages would repeat one list.
 *
 * ONE SOURCE for the page, the navigation, the sitemap and the dir-import guard of check-dist: all of them call the
 * functions below with the same rows. One template prints every market: src/components/DirectoryImportPage.astro.
 * /directory/import/ (s139) lays the built markets side by side: directoryImportCompare.ts.
 *
 * A NEW MARKET takes three things: an entry in IMPORT_PAGES, an entry in IMPORT_RULES with every statement read in its
 * primary source, and a two-line page src/pages/directory/<slug>/index.astro. Then quoteFits() has to know its regime.
 * Since s139 also a row in IMPORT_COMPARE (directoryImportCompare.ts): the build stops without it.
 *
 * RULES
 *   1. A provider stands on a page ONLY because its own website states a service for the REACH regime of that market: a
 *      `service_scope` fact that directoryModel.printable lets through (confirmed by check:directory), with one of
 *      IMPORT_SERVICES as value and the regime of the page among its regime codes (`detail`).
 *   2. A page is built only when at least IMPORT_MIN_ENTRIES live entries qualify (the threshold of the industry pages).
 *   3. "Acts as Only Representative" and "supports the appointment of one" are different facts and are never merged:
 *      a provider that only advises on the appointment is not counted as a representative.
 *   4. Facts reach the page with `value` already turned into its printed label (directoryData -> displayValue) and reach
 *      check-dist as stored codes. serviceIs() knows both spellings, the same way directoryIndustries.sectorKeys does.
 *   5. A quoted line that names only ANOTHER regime ("UK REACH registration" under a fact that covers three regimes) is
 *      true, but would mislead on this page: quoteFits() then drops the words and keeps the service and the source link.
 *   6. The country of the head office is printed as a fact. Outside the market it does not mean that the provider
 *      cannot act there: a group may act through another company. The page says so, and nothing is rated. Where the
 *      provider's own website states an office inside the market (an `offices` fact), marketOffice() prints that too.
 *   7. The requirements live in directoryImportRules.ts: each statement was read in its primary source.
 *   8. MARKETS WITHOUT A REPRESENTATIVE (s134: the United States, Canada; s135: China; s136: Japan; s137: Australia). Their law has no Only Representative, so there
 *      is nothing to select by rule 1. A page with `law` lists the providers whose own websites (a) sell one of
 *      DOCUMENT_SERVICES or a registration for the regime of the page, and (b) name the law of the market: a confirmed
 *      `regulation` fact, or a confirmed `jurisdiction` fact with the country in its codes. Both are facts about the
 *      vendor's words. The page never says that such a provider represents anybody, and `acts` is false for all of them.
 *   9. A MARKET WITH A REPRESENTATIVE THAT FEW VENDORS STATE (s138: South Korea). K-REACH, Article 38, lets a manufacturer
 *      abroad appoint a person in Korea, but only two listed vendors state that service for K-REACH. `law.representative`
 *      joins the two selections: the vendors of rule 1 (a stated service for the regime) and those of rule 8 (paperwork, and
 *      a line that names the market or its law). `acts` is true for the first kind only, and the page counts the two apart.
 */
import { DIRECTORY_BASE, printable, type DirectoryEntry, type DirectoryFact } from './directoryModel'
import { EEA_EXTRA, EU_MEMBERS } from './directoryGeo'
import { codeLabel } from './directoryVocab'

/** Rule 8. What a vendor's website has to name to stand on the page of a market without an Only Representative. */
export interface ImportLaw {
  /** Country code in `detail` of a jurisdiction fact. */
  country: string
  /** The law on classification, labels and data sheets at work: values of `regulation` facts, and the words by which a
   *  quoted line names it. A line that names only the country gets the chip `market` and not the name of the law. */
  workplace: { name: string; regulation: RegExp; words: RegExp }
  /** «Names the US»: the chip of a line that names the country and no law. */
  market: string
  /** The law on chemicals, matched in `regulation` and in `jurisdiction` values; `code` = its code in `label` of a
   *  `regulation` fact. Null where no vendor names it. */
  chemicals: { name: string; code: string; value: RegExp } | null
  /** Jurisdiction values that name the country for another law, such as consumer product labels. */
  otherLaw: RegExp | null
  /** Rule 9: the law on chemicals knows a representative, so the services of rule 1 for `regime` count too. */
  representative?: true
}

export interface ImportPage {
  slug: string
  /** Regime code of directoryNumbers.SERVICE_REGIMES: it makes the page, or counts registrations on a page with `law`.
   *  Null where the vocabulary has no regime for the market. */
  regime: string | null
  /** Set for a market whose law has no Only Representative (rule 8), or one that few vendors state (rule 9). */
  law?: ImportLaw
  /** The subsection of services that links to the page. */
  sub: 'registration-or-pcn' | 'sds-authoring-north-america' | 'sds-translation'
  /** With `law`: whom the closing link to `sub` leads to. */
  subWho?: string
  /** The regime, the place and the authority as the text names them. */
  regimeName: string
  place: string
  authority: string
  /** What stands in front of an amount of the authority's fees: «EUR 2,078», «£2,222». */
  currency: string
  /** Printed under a head office that is not in the market. */
  outsideLabel: string
  /** Name in breadcrumbs, menus and links. */
  short: string
  h1: string
  /** Complete <title>. */
  title: string
  description: string
  /** ISO codes of the countries where the regime applies: the head office counts of the page read it. */
  market: readonly string[]
  /** Services that the rest of the import work needs in this market: the "Also states" column (codes of ALSO_SHORT). */
  also: readonly string[]
  /** The card on the directory home and the line on the subsection. `n` = providers, `acts` = representatives. */
  hubText: string
  subAsk: string
  subText: (acts: number, n: number) => string
}

export const IMPORT_MIN_ENTRIES = 8
export const importHref = (slug: string) => `${DIRECTORY_BASE}${slug}/`
/** The page that lays the markets side by side (s139): src/pages/directory/import/index.astro, data in directoryImportCompare.ts. */
export const IMPORTS_HREF = `${DIRECTORY_BASE}import/`
/** «EU», «Great Britain», «United States»: the name of a market in menus, chips and tables. */
export const marketName = (page: Pick<ImportPage, 'place'>) => page.place.replace(/^the /, '')
/** One spelling of an amount for the page and for the guard. */
export const importMoney = (page: Pick<ImportPage, 'currency'>, v: number) =>
  `${page.currency}${v.toLocaleString('en-US', Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const IMPORT_PAGES: readonly ImportPage[] = [
  {
    slug: 'import-eu',
    regime: 'eu_reach',
    sub: 'registration-or-pcn',
    regimeName: 'EU REACH',
    place: 'the EU',
    authority: 'ECHA',
    currency: 'EUR ',
    outsideLabel: 'outside the EEA',
    short: 'Importing into the EU',
    h1: 'Importing chemicals into the EU: the rules, and who can act for you',
    title: 'Importing Chemicals to the EU: Only Representatives & Rules',
    description:
      'What REACH and CLP ask for before a chemical enters the EU, who carries each duty, what ECHA charges, and the providers that act as Only Representative.',
    market: [...EU_MEMBERS, ...EEA_EXTRA],
    also: ['classification', 'sds_authoring', 'sds_translation', 'label_artwork', 'cl_inventory_notification', 'pcn_notification', 'ufi_generation', 'scip_notification'],
    hubText: 'Who carries which duty under REACH and CLP, the supplier in the EU that the label has to name, what ECHA charges, and the dates fixed in law.',
    subAsk: 'Selling into the EU from outside?',
    subText: (acts) => `Who carries which duty, what ECHA charges, and all ${acts} providers that act as Only Representative`,
  },
  {
    // s132. Great Britain, not the United Kingdom: Northern Ireland applies the EU acts. The title says "UK" because
    // that is the word people type; the page says at once what it covers.
    slug: 'import-gb',
    regime: 'uk_reach',
    sub: 'registration-or-pcn',
    regimeName: 'UK REACH',
    place: 'Great Britain',
    authority: 'HSE',
    currency: '£',
    outsideLabel: 'outside Great Britain',
    short: 'Importing into Great Britain',
    h1: 'Importing chemicals into Great Britain: the rules, and who can act for you',
    title: 'Importing Chemicals into the UK: UK REACH & Representatives',
    description:
      'What UK REACH and GB CLP ask for before a chemical enters Great Britain, who carries each duty, what HSE charges, and who acts as Only Representative.',
    market: ['GB'],
    // No C&L, PCN, UFI or SCIP: Great Britain has no such duty, and the vendors state those services for the EU.
    also: ['classification', 'sds_authoring', 'sds_review', 'label_artwork', 'esds_exposure_scenarios', 'regulatory_monitoring'],
    hubText: 'For suppliers in the EU too: what UK REACH and GB CLP ask for since the split, what HSE charges, and the transitional deadlines of 2029 to 2031.',
    subAsk: 'Selling into Great Britain?',
    subText: (acts) => `Who carries which duty, what HSE charges, and all ${acts} providers that act as Only Representative there`,
  },
  {
    // s133. The text says Türkiye, the title says Turkey: that is the word people type, and the one of the country lists.
    slug: 'import-tr',
    regime: 'tr_kkdik',
    sub: 'registration-or-pcn',
    regimeName: 'KKDIK',
    place: 'Türkiye',
    authority: 'Ministry',
    currency: 'TRY ',
    outsideLabel: 'outside Türkiye',
    short: 'Importing into Türkiye',
    h1: 'Importing chemicals into Türkiye (Turkey): the rules, and who can act for you',
    title: 'Importing Chemicals into Turkey: KKDIK & Representatives',
    description:
      'What the Turkish REACH (KKDIK) and CLP (SEA) ask for before a chemical enters Turkey: duties, deadlines, fees, and who acts as Only Representative.',
    market: ['TR'],
    also: ['classification', 'sds_authoring', 'sds_translation', 'sds_review', 'label_artwork', 'cl_inventory_notification', 'pcn_notification', 'esds_exposure_scenarios'],
    hubText: 'The Turkish REACH and CLP: who registers with the Ministry, the deadlines of 2026 to 2030, what the Ministry charges, and the data sheet that only a certified expert may prepare.',
    subAsk: 'Selling into Türkiye?',
    subText: (acts) => `Who carries which duty, what the Ministry charges, and all ${acts} providers that act as Only Representative there`,
  },
  {
    // s134. No Only Representative in either act: see rule 8. The importer carries the duties.
    slug: 'import-us',
    regime: 'us_tsca',
    law: {
      country: 'US',
      workplace: { name: 'HazCom', regulation: /^(?:29 CFR 1910\.1200|OSHA HCS \d{4})$/, words: /OSHA|Haz ?Com|\bHCS\b|Hazard Commun|1910\.1200/i },
      market: 'the US',
      chemicals: { name: 'TSCA', code: 'us_tsca', value: /\bTSCA\b/ },
      otherLaw: /\bFHSA\b/,
    },
    sub: 'sds-authoring-north-america',
    subWho: 'Providers of data sheets whose home market is North America',
    regimeName: 'HazCom and TSCA',
    place: 'the United States',
    authority: 'EPA',
    currency: '$',
    outsideLabel: 'outside the US',
    short: 'Importing into the United States',
    h1: 'Importing chemicals into the United States: TSCA, HazCom, and who prepares the papers',
    title: 'Importing Chemicals into the US: TSCA, HazCom & SDS Help',
    description:
      'What TSCA and OSHA HazCom ask for before a chemical enters the US: import certification, new substances, US address, SDS, EPA fees, and who can help.',
    market: ['US'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'us_pesticide_registration', 'regulatory_monitoring'],
    hubText: 'No Only Representative here: the importer signs the TSCA certification and stands on the label with a US address. The rules, the EPA fees, the HazCom dates to 2028, and who writes the data sheet.',
    subAsk: 'Selling into the United States?',
    subText: (_acts, n) => `Who carries which duty, what EPA charges, and ${n} providers for the papers, in their own words`,
  },
  {
    // s134. WHMIS (HPA and HPR) and the new substances rules of CEPA. No vendor names CEPA with a confirmed fact yet.
    slug: 'import-ca',
    regime: null,
    law: {
      country: 'CA',
      workplace: { name: 'WHMIS', regulation: /^(?:WHMIS \d{4}|Hazardous Products Regulations)$/, words: /WHMIS|WHIMIS|Hazardous Products|\bHPR/i },
      market: 'Canada',
      chemicals: null,
      otherLaw: /\bCEPA\b/,
    },
    sub: 'sds-authoring-north-america',
    subWho: 'Providers of data sheets whose home market is North America',
    regimeName: 'WHMIS',
    place: 'Canada',
    authority: 'Government',
    currency: 'CAD ',
    outsideLabel: 'outside Canada',
    short: 'Importing into Canada',
    h1: 'Importing chemicals into Canada: WHMIS, new substances, and who prepares the papers',
    title: 'Importing Chemicals into Canada: WHMIS, NSNR & SDS Help',
    description:
      'What WHMIS and the new substances rules ask for before a chemical enters Canada: bilingual SDS and label, Canadian supplier, notification, fees, help.',
    market: ['CA'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'regulatory_monitoring'],
    hubText: 'A data sheet and a label in English and French before the goods cross the border, a Canadian name on both, and a notification for every substance that is new to Canada.',
    subAsk: 'Selling into Canada?',
    subText: (_acts, n) => `Who carries which duty, what a notification costs, and ${n} providers for the papers, in their own words`,
  },
  {
    // s135. Until August 2026 a company abroad could register a new substance through an agent in China. Order 40 ended
    // that: only a company registered in China that makes or imports the substance applies. So: rule 8, no representative.
    // s136: five providers got a line of their own on China (SQL 152); GTS and CIRS name the GB standards in it.
    slug: 'import-cn',
    regime: null,
    law: {
      country: 'CN',
      workplace: { name: 'the GB standards', regulation: /^GB(?:\/T)? ?\d/, words: /\bGB(?:\/T)? ?\d{4,5}/ },
      market: 'China',
      chemicals: null,
      otherLaw: null,
    },
    sub: 'sds-translation',
    subWho: 'Providers whose main business is the translation of data sheets',
    regimeName: 'China’s rules',
    place: 'China',
    authority: 'Ministry',
    currency: 'CNY ',
    outsideLabel: 'outside China',
    short: 'Importing into China',
    h1: 'Importing chemicals into China: the law of 2026, registration, and who prepares the papers',
    title: 'Importing Chemicals into China: SDS, Label, Registration',
    description:
      'What China asks for before a chemical comes in: SDS and label in Chinese, registration of hazardous chemicals and new substances, fines, and who can help.',
    market: ['CN'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'regulatory_monitoring'],
    hubText: 'Since August 2026 only a company in China can register a new substance. The sheet and the label in Chinese, the registration before the first import, the fines, and who prepares the papers.',
    subAsk: 'Selling into China?',
    subText: (_acts, n) => `Who carries which duty, what the new law fines, and ${n} providers for the papers, in their own words`,
  },
  {
    // s136. No Only Representative, but one door is open: Article 7 of the CSCL lets a manufacturer abroad notify a new
    // substance itself. Nobody acts for it by law, so rule 8 holds. Since SQL 153 (s137) GTS and CIRS name the JIS
    // standards in a confirmed line of their own.
    slug: 'import-jp',
    regime: null,
    law: {
      country: 'JP',
      workplace: { name: 'the JIS standards', regulation: /^JIS Z ?\d/, words: /\bJIS Z ?\d{4}/ },
      market: 'Japan',
      chemicals: null,
      otherLaw: null,
    },
    sub: 'sds-translation',
    subWho: 'Providers whose main business is the translation of data sheets',
    regimeName: 'Japan’s rules',
    place: 'Japan',
    authority: 'Ministry',
    currency: 'JPY ',
    outsideLabel: 'outside Japan',
    short: 'Importing into Japan',
    h1: 'Importing chemicals into Japan: CSCL, ISHL, and who prepares the papers',
    title: 'Importing Chemicals into Japan: CSCL, ISHL & Japanese SDS',
    description:
      'What Japan asks for before a chemical comes in: a CSCL number or notification, a Japanese SDS and label under the importer’s name, fines, and who can help.',
    market: ['JP'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'regulatory_monitoring'],
    hubText: 'A manufacturer abroad may notify a new substance itself. The rest falls to the importer: the number at customs, the sheet and the label in Japanese under its own name, and the list that grew to about 2,900 substances.',
    subAsk: 'Selling into Japan?',
    subText: (_acts, n) => `Who carries which duty, what the three acts fine, and ${n} providers for the papers, in their own words`,
  },
  {
    // s137. The importer registers with AICIS, and a company abroad that sells straight to Australian customers may be that
    // importer itself (with a registered number from ASIC). The data sheet and the label ask for an Australian address all
    // the same. So: rule 8, no representative. AICIS is a regime of the vocabulary, so a registration service counts.
    slug: 'import-au',
    regime: 'au_aicis',
    law: {
      country: 'AU',
      workplace: { name: 'the WHS rules', regulation: /^(?:Model )?(?:WHS|Work Health and Safety)\b/, words: /\bWHS\b|Work Health and Safety/ },
      market: 'Australia',
      chemicals: { name: 'AICIS', code: 'au_aicis', value: /\bAICIS\b/ },
      otherLaw: null,
    },
    sub: 'registration-or-pcn',
    subWho: 'Providers whose main business is the registration of chemicals',
    regimeName: 'Australia’s rules',
    place: 'Australia',
    authority: 'AICIS',
    currency: 'A$',
    outsideLabel: 'outside Australia',
    short: 'Importing into Australia',
    h1: 'Importing chemicals into Australia: AICIS, WHS, and who prepares the papers',
    title: 'Importing Chemicals into Australia: AICIS, SDS & Labels',
    description:
      'What Australia asks for before a chemical comes in: AICIS registration, a category for each chemical, an SDS with an Australian address, fees, who can help.',
    market: ['AU'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'regulatory_monitoring'],
    hubText: 'Every importer registers with AICIS, from the first gram, and a company abroad may do it itself. The category of each chemical, the fees, the Australian address and telephone on the data sheet, and the dates to 2027.',
    subAsk: 'Selling into Australia?',
    subText: (_acts, n) => `Who registers with AICIS, what it charges, and ${n} providers for the papers, in their own words`,
  },
  {
    // s138. Four acts let a manufacturer abroad appoint a person in Korea (K-REACH 38, OSHA 113, CCA 48-4, K-BPR 54-2). Two
    // listed vendors state that service for K-REACH, nine more name Korea and prepare the papers: rule 9.
    slug: 'import-kr',
    regime: 'kr_kreach',
    law: {
      country: 'KR',
      workplace: { name: 'the Korean MSDS rules', regulation: /^(?:K-?OSHA|KOSHA|MoEL)\b/i, words: /\b(?:K-?OSHA|GHS-MOEL|MoEL)\b/i },
      market: 'Korea',
      chemicals: { name: 'K-REACH', code: 'kr_kreach', value: /\bK(?:orean?)?-REACH\b/i },
      otherLaw: null,
      representative: true,
    },
    sub: 'registration-or-pcn',
    subWho: 'Providers whose main business is the registration of chemicals',
    regimeName: 'K-REACH',
    place: 'South Korea',
    authority: 'Ministry',
    currency: 'KRW ',
    outsideLabel: 'outside South Korea',
    short: 'Importing into South Korea',
    h1: 'Importing chemicals into South Korea: K-REACH, MSDS, and who can act for you',
    title: 'Importing Chemicals into South Korea: K-REACH & MSDS Rules',
    description:
      'What South Korea asks for before a chemical comes in: K-REACH registration, the MSDS sent to KOSHA, deadlines to 2030, and who acts as Only Representative.',
    market: ['KR'],
    also: ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork', 'dg_classification', 'emergency_telephone', 'toxicology_assessment', 'regulatory_monitoring'],
    hubText: 'A manufacturer abroad may appoint one person in Korea for K-REACH, the data sheet and more. What stays with the importer, the registration deadlines of 2027 and 2030, the fees, and the MSDS that goes to KOSHA before the import.',
    subAsk: 'Selling into South Korea?',
    subText: (acts, n) => `Who carries which duty, the deadlines of 2027 and 2030, and ${n} providers, ${acts} of which act as Only Representative there`,
  },
]

/** The services that put a provider on an import page, in the order the page prints them. */
export const IMPORT_SERVICES = ['only_representative', 'or_appointment_support', 'registration_dossiers'] as const
/** Rule 8 (a): work on the papers of the import. One of them, or a registration for the regime, is needed. */
export const DOCUMENT_SERVICES = ['sds_authoring', 'sds_review', 'sds_translation', 'classification', 'label_artwork'] as const
/** What a line of a row states: a service for the regime, or a law that the vendor's website names (rule 8). */
export type ImportService = (typeof IMPORT_SERVICES)[number] | 'law_workplace' | 'law_market' | 'law_chemicals'
const LINE_ORDER: readonly ImportService[] = [...IMPORT_SERVICES, 'law_workplace', 'law_market', 'law_chemicals']

/** Short names of the "Also states" column; the full label of the vocabulary is the title of the chip. */
export const ALSO_SHORT: Readonly<Record<string, string>> = {
  classification: 'Classification',
  sds_authoring: 'SDS',
  sds_review: 'SDS review',
  sds_translation: 'SDS translation',
  esds_exposure_scenarios: 'Exposure scenarios',
  label_artwork: 'Labels',
  cl_inventory_notification: 'C&L',
  pcn_notification: 'PCN',
  ufi_generation: 'UFI',
  scip_notification: 'SCIP',
  regulatory_monitoring: 'Monitoring',
  dg_classification: 'Dangerous goods',
  emergency_telephone: 'Emergency phone',
  toxicology_assessment: 'Toxicology',
  us_pesticide_registration: 'FIFRA',
}

type EntryRow = Pick<DirectoryEntry, 'id' | 'state'>
type FactRow = Pick<DirectoryFact, 'id' | 'entry_id' | 'kind' | 'value' | 'detail' | 'confirmed' | 'source_kind'> & {
  status?: DirectoryFact['status']; provided_by?: 'editor' | 'owner'; label?: string | null; evidence?: string | null
}

/** Rule 4: the stored code or the printed label. */
export const serviceIs = (value: string, code: string): boolean => value === code || value === codeLabel('service_scope', code)
export const regimesOf = (f: Pick<DirectoryFact, 'detail'>): string[] => (f.detail ?? '').split(',').map((c) => c.trim()).filter(Boolean)

const serviceOf = (value: string): (typeof IMPORT_SERVICES)[number] | null => IMPORT_SERVICES.find((c) => serviceIs(value, c)) ?? null

/** Rule 5. `other` names a different regime; `own` names this one, its place or its authority, or a bare "REACH". */
const QUOTE_RULES: Readonly<Record<string, { other: RegExp; own: RegExp }>> = {
  eu_reach: {
    other: /\b(?:UK|GB|K|Korea|Turkish|Turkey|Swiss|Ukraine)[ -]?REACH\b|\b(?:KKDIK|KKD[İI]K|AICIS|TSCA)\b/gi,
    own: /\bREACH\b|\bEU\b|\bECHA\b|\bAB\b/i,
  },
  uk_reach: {
    other: /\b(?:EU|K|Korea|Turkish|Turkey|Swiss|Ukraine)[ -]?REACH\b|\b(?:KKDIK|KKD[İI]K|AICIS|TSCA|ECHA)\b/gi,
    own: /\bREACH\b|\bUK\b|\bGB\b|\bHSE\b|\bBritain\b/i,
  },
  // A bare "REACH" is not Turkish: the regulation has its own name, or the words say Turkish REACH.
  tr_kkdik: {
    other: /\b(?:EU|UK|GB|K|Korea|Swiss|Ukraine)[ -]?REACH\b|\b(?:AICIS|TSCA|ECHA|HSE)\b/gi,
    own: /\bKKD[Iİ]K\b|\bSEA\b|\bKKS\b|\bMBDF\b|\bT[uü]rk|\bTurchia\b/i,
  },
}
/** Rule 8: the words are printed only if they name the market or its law, and say more than the chip in front of them. */
const LAW_WORDS: Readonly<Record<string, RegExp>> = {
  US: /\b(?:US|USA|U\.S\.A?\.?|United States|Verenigde Staten|North America|OSHA|Haz ?Com|HCS|Hazard Commun|TSCA|Toxic Substances|1910\.1200)/i,
  CA: /\b(?:Canad|Kanada|North America|WHMIS|WHIMIS|Hazardous Products|HPR)/i,
  CN: /\b(?:Chin(?:a|ese|esisch)|PRC\b|GB(?:\/T)? ?\d{4})/i,
  JP: /\b(?:Japan|Japon|JIS Z\b|ISHL\b|CSCL\b)/i,
  AU: /\b(?:Austral|WHS\b|Work Health and Safety|AICIS\b)/i,
  KR: /\b(?:Korea|Südkorea|K-?REACH\b|K-?OSHA\b|GHS-MOEL\b)/i,
}
const BARE_NAME = /^\W*(?:OSHA|WHMIS|TSCA|HCS|US|USA|Canada|China|Japan|Australia|AICIS|WHS|(?:South )?Korea|K-?REACH|K-?OSHA|(?:29 CFR )?1910\.1200)\W*$/i

/** False when the quoted words name only another regime. A page whose regime has no rule here does not build. */
export function quoteFits(page: Pick<ImportPage, 'regime' | 'law'>, evidence: string | null | undefined): boolean {
  if (!evidence) return false
  if (page.law) {
    const words = LAW_WORDS[page.law.country]
    if (!words) throw new Error(`directoryImport: no words of the law for ${page.law.country}`)
    return words.test(evidence) && !BARE_NAME.test(evidence)
  }
  const rule = QUOTE_RULES[page.regime ?? '']
  if (!rule) throw new Error(`directoryImport: no quote rule for the regime ${page.regime}`)
  const rest = evidence.replace(rule.other, '')
  return rest === evidence || rule.own.test(rest)
}

/**
 * Rule 6. The countries of the market where the provider's own website states an office, with the page it was read on.
 * `detail` of an `offices` fact is the list of country codes. Only for a head office outside the market.
 * ⚠ `offices` is one of UNPRINTED_KINDS (the card does not show it yet), so printable() refuses it. The gate here is the
 *   same confirmation, applied to this one kind: a line that check:directory has not confirmed is never printed.
 */
export function marketOffice<F extends FactRow>(page: ImportPage, hq: string | null, facts: readonly F[]): { countries: string[]; fact: F } | null {
  if (!hq || page.market.includes(hq)) return null
  for (const fact of facts) {
    if (fact.kind !== 'offices' || fact.confirmed !== true || (fact.status != null && fact.status !== 'yes')) continue
    const countries = regimesOf(fact).filter((c) => page.market.includes(c))
    if (countries.length) return { countries: [...new Set(countries)], fact }
  }
  return null
}

export interface ImportRow<E, F> {
  entry: E
  /** The facts that put the provider on the page, in the order of LINE_ORDER. */
  said: { fact: F; service: ImportService }[]
  /** States that it acts as Only Representative for the regime. */
  acts: boolean
  /** States registration dossiers for the regime. */
  registers: boolean
}

/**
 * Rule 8. One line on work for the market and one on the law on chemicals. Of several facts the line takes the one that
 * names the law of the workplace, then the one whose words can be printed and say most, then the lowest id.
 * A `regulation` fact «TSCA» is a sector act of vocabulary v2.2. It prints since 2026-12-24 (s136, PRINTED_CODES); the other
 * sector acts do not, and printable() refuses them here too.
 */
function lawLines<F extends FactRow>(page: ImportPage, law: ImportLaw, facts: readonly F[]): Map<number, { fact: F; service: ImportService }[]> {
  const sells = new Set<number>()
  const best = new Map<string, { entry: number; fact: F; service: ImportService }>()
  const better = (a: F, b: F) => {
    const score = (f: F) =>
      (law.workplace.words.test(f.evidence ?? '') ? 10000 : 0) + (quoteFits(page, f.evidence) ? 1000 + Math.min((f.evidence ?? '').length, 900) : 0)
    return score(a) - score(b) || b.id - a.id
  }
  const take = (fact: F, service: ImportService) => {
    const key = `${fact.entry_id}|${service}`
    const had = best.get(key)
    if (!had || better(fact, had.fact) > 0) best.set(key, { entry: fact.entry_id, fact, service })
  }
  for (const fact of facts) {
    // `jurisdiction` prints on a card without the check; here only a confirmed line counts, whatever its kind.
    if (fact.confirmed !== true || !printable(fact)) continue
    if (fact.kind === 'service_scope') {
      if (DOCUMENT_SERVICES.some((c) => serviceIs(fact.value, c))) sells.add(fact.entry_id)
      if (page.regime && serviceIs(fact.value, 'registration_dossiers') && regimesOf(fact).includes(page.regime)) {
        sells.add(fact.entry_id)
        take(fact, 'registration_dossiers')
      }
      // Rule 9. Acting as a representative and supporting its appointment stay two different services (rule 3).
      const role = serviceOf(fact.value)
      if (law.representative && page.regime && role && role !== 'registration_dossiers' && regimesOf(fact).includes(page.regime)) {
        sells.add(fact.entry_id)
        take(fact, role)
      }
    } else if (fact.kind === 'regulation') {
      if (law.workplace.regulation.test(fact.value)) take(fact, 'law_workplace')
      else if (law.chemicals?.value.test(fact.value)) take(fact, 'law_chemicals')
    } else if (fact.kind === 'jurisdiction' && regimesOf(fact).includes(law.country)) {
      if (law.chemicals?.value.test(fact.value)) take(fact, 'law_chemicals')
      else if (!law.otherLaw?.test(fact.value)) take(fact, 'law_workplace')
    }
  }
  const out = new Map<number, { fact: F; service: ImportService }[]>()
  for (const { entry, fact, service: kept } of best.values()) {
    if (!sells.has(entry)) continue
    // A service under the law on chemicals names that law already.
    if (kept === 'law_chemicals' && IMPORT_SERVICES.some((c) => best.has(`${entry}|${c}`))) continue
    const service = kept === 'law_workplace' && !law.workplace.words.test(fact.evidence ?? '') ? 'law_market' : kept
    const list = out.get(entry)
    if (list) list.push({ fact, service })
    else out.set(entry, [{ fact, service }])
  }
  return out
}

/** Live entries that state one of the services for the regime of the page (or, with `law`, rule 8), in the order given. */
export function importRows<E extends EntryRow, F extends FactRow>(page: ImportPage, entries: readonly E[], facts: readonly F[]): ImportRow<E, F>[] {
  const byEntry = page.law ? lawLines(page, page.law, facts) : new Map<number, { fact: F; service: ImportService }[]>()
  for (const fact of page.law || !page.regime ? [] : facts) {
    if (fact.kind !== 'service_scope' || !printable(fact) || !regimesOf(fact).includes(page.regime!)) continue
    const service = serviceOf(fact.value)
    if (!service) continue
    const list = byEntry.get(fact.entry_id)
    if (list) list.push({ fact, service })
    else byEntry.set(fact.entry_id, [{ fact, service }])
  }
  const rank = (s: ImportService) => LINE_ORDER.indexOf(s)
  const rows: ImportRow<E, F>[] = []
  for (const entry of entries) {
    if (entry.state !== 'live') continue
    const said = byEntry.get(entry.id)
    if (!said) continue
    said.sort((a, b) => rank(a.service) - rank(b.service) || a.fact.id - b.fact.id)
    rows.push({
      entry, said,
      acts: said.some((x) => x.service === 'only_representative'),
      registers: said.some((x) => x.service === 'registration_dossiers'),
    })
  }
  return rows
}

/** The pages that are built: markets at or above the threshold. */
export function builtImports<E extends EntryRow, F extends FactRow>(entries: readonly E[], facts: readonly F[]): { page: ImportPage; rows: ImportRow<E, F>[] }[] {
  return IMPORT_PAGES.map((page) => ({ page, rows: importRows(page, entries, facts) })).filter((x) => x.rows.length >= IMPORT_MIN_ENTRIES)
}
