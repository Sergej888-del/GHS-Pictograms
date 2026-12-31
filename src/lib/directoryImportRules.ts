/**
 * src/lib/directoryImportRules.ts — what the law asks for at import (s131, s132), for the import pages of
 * directoryImport.ts: the requirements of each market and the sentences of its page that name that law.
 *
 * The rules of directoryIndustryRules.ts apply unchanged: every statement was read in its primary source on
 * `checked` of its page and prints that source; the text says what the law says and does not advise; `service` is a
 * service_scope code, and the page counts the providers on it that state that service.
 *
 * READ ON 2026-12-23, EUR-Lex, English text:
 *   REACH, consolidated 22.06.2026 · CLP, consolidated 01.05.2026, plus the changes that apply from 01.07.2026,
 *   01.01.2027 and 01.01.2028 in Regulation (EU) 2024/2865, consolidated 23.12.2025 · Fee Regulation (EC) No 340/2008,
 *   (READ ON 2026-12-31: Regulation (EU) 2026/2655, OJ L of 29.12.2026. It moves 01.01.2028 to 19.07.2028, replaces
 *   Articles 48 and 48a of CLP and adds the digital contact on the label from 19.01.2030. Only those statements changed.)
 *   consolidated 05.11.2025 and 05.02.2027 · Regulation (EU) 2020/1435 · Delegated Regulation (EU) 2023/707 ·
 *   Regulation (EU) 2023/988, consolidated 29.05.2026 · Regulation (EU) No 649/2012, consolidated 01.10.2026.
 *   Also ECHA, "REACH and CLP for non-EU companies", and HSENI, "Chemicals".
 * READ ON 2026-12-23, legislation.gov.uk, latest version, and hse.gov.uk (import-gb):
 *   UK REACH (EUR 2006/1907), with the changes of S.I. 2026/849 · GB CLP (EUR 2008/1272), with the changes of
 *   S.I. 2026/484 · the UK REACH fee regulation (EUR 2008/340), as set by S.I. 2025/299 · the General Product Safety
 *   Regulations 2005 · GB PIC (EUR 2012/649) · HSE: fees table, duties of a GB-based importer, new registrants,
 *   downstream user import notification, recognising EU REACH registrations, changes to the GB CLP Regulation.
 *
 * ⚠ The Only Representative is a role of REACH (Article 8), not of CLP. CLP places its duties on manufacturers,
 *   importers, downstream users and distributors, and since 1 July 2026 it also wants a supplier established in the EU on
 *   the label (Article 4(11)). Any text on this site that says a representative takes over CLP duties is wrong.
 * READ ON 2026-12-24 (import-tr). The texts are in Turkish; the wording of the page is ours:
 *   KKDIK, the regulation of 23 June 2017 (Official Gazette 30105 bis) with the changes of 23 December 2023 (32408), as
 *   consolidated on mevzuat.gov.tr · SEA, the regulation of 11 December 2013 (28848 bis) with the changes of 10 December
 *   2020 (31330 bis), both in the Official Gazette, resmigazete.gov.tr · the Ministry's Procedures and Principles of
 *   5 August 2025, webdosya.csb.gov.tr (a scan).
 *   ⚠ kimyasallar.csb.gov.tr, the site of the Ministry's chemicals help desk, did not open from here. Its announcements of
 *   5 October and 3 December 2026 were read in reprints, and the page names the reprint. Read the originals when possible.
 *   ⚠ The fee list is set anew every January, and the requests for more time end with December 2026.
 * READ ON 2026-12-24 (import-us):
 *   ecfr.gov, the text in force on 11 to 22 December 2026: 19 CFR 12.118 to 12.127, 141.17 and 141.18 · 29 CFR 1910.1200 ·
 *   40 CFR 700.43 and 700.45, 705, 707.20, 711, 720, 721.5 to 721.25, 723.50, 723.250, part 751 · 49 CFR 171.22 and 172.604.
 *   Appendix D of 1910.1200 and the letters of 2016 and 2018 on osha.gov · the fees table and the import page on epa.gov.
 *   ⚠ The law of these two markets has no Only Representative (rule 8 of directoryImport.ts). Never write that a provider
 *   represents anybody there. ⚠ EPA fees: the cycle that began on 1 October 2026 may bring new amounts, and the authority to
 *   collect them ran until 19 March 2027 with an extension awaiting signature. Look again in January 2027.
 * READ ON 2026-12-24 (import-ca):
 *   Health Canada, guidance on the WHMIS supplier requirements (page of 31 March 2026), which quotes the HPA and the HPR
 *   section by section · Health Canada on the amended HPR · Environment and Climate Change Canada, guidance document for the
 *   NSNR (16 January 2023), fees table 2026-2027, overview of the prohibitions of 2025 · CBSA · Transport Canada.
 *   ⚠ laws-lois.justice.gc.ca lets no automatic reader in, so the acts themselves were NOT opened; the page says so. The
 *   fees change every 1 April.
 * READ ON 2026-12-24 (import-cn). The texts are in Chinese; the wording of the page is ours:
 *   Hazardous Chemicals Safety Law of 27 December 2025, full text as released by Xinhua, Articles 3, 7, 31, 32, 53 to 58,
 *   82, 85 to 89, 100, 101, 122, 124, 127 · Order 40 of the Ministry of Ecology and Environment of 24 October 2026, whole,
 *   on mee.gov.cn, and the ministry's questions and answers · Order 53 of 2012 on registration, a reprint by CIRS · customs
 *   Announcement 129 of 2020 and Announcement 32 of 2023, on the site of the Ministry of Commerce · the national standards
 *   register, std.samr.gov.cn, for the state of every GB number.
 *   ⚠ Order 53 rests on the regulations that were repealed in November 2026, and Article 86 of the law asks for new
 *   measures. The licence for trade was in consultation until 22 October 2026, GB 15258 is under revision. Look again in
 *   spring 2027. ⚠ Many websites, some of providers too, still describe the agent of Order 12: that ended in August 2026.
 * READ ON 2026-12-24 (import-jp). The texts are in Japanese; the wording of the page is ours:
 *   e-Gov, laws.e-gov.go.jp, the versions in force and, for the ISHL and its ordinance, those of 1 April 2027, 2028 and 2030:
 *   CSCL (Law 117 of 1973), Articles 3 to 9, 14, 16, 18, 22, 24, 28 to 30, 41, 55, 57 to 63, and its Cabinet Order, whole ·
 *   ISHL (Law 57 of 1972), Articles 55 to 57-5, 117, 119, 120, 122, Cabinet Order Articles 16 to 18-5, Ordinance Articles
 *   24-14, 24-15, 30 to 34-11 and Annex 2 · PDSCL (Law 303 of 1950), Articles 2 to 14, 22, 24, 26, Cabinet Order 40-9,
 *   Ordinance 11-5, 11-6, 13-10 to 13-12 · PRTR law (Law 86 of 1999), Articles 2, 14 to 16, its Cabinet Order and the
 *   ordinance on SDS · Customs Act, Articles 70 and 95 · the ministry's questions and answers on labels and SDS (state of
 *   28 February 2024) and its papers on the list · NITE and METI pages on new chemicals and on the JIS standards.
 *   ⚠ METI's notice on import clearance has an edition of 2 October 2026 as a PDF that did not open from here. It was read in
 *   the edition of 8 January 2025, a reprint by the Japan Tariff Association; the page says so. Compare when possible.
 *   ⚠ The JIS standards themselves were not read. The last day of the 2019 editions comes from a reprint of the Gazette.
 *   ⚠ The number of entries in Annex 2 (2,276, 2,427, 2,463) was counted in the e-Gov versions, two deleted ones included.
 * READ ON 2026-12-24 (import-au):
 *   legislation.gov.au: Industrial Chemicals Act 2019 (compilation of 14 October 2024), sections 10 to 39, 82, 83, 96A to 104,
 *   130, 159 to 164 · Work Health and Safety Regulations 2011 of the Commonwealth, in force since 1 December 2026, regulations 5,
 *   328 to 346 and Schedules 6 to 10 · Work Health and Safety Act 2011, section 24 and Schedule 4 · Customs (Prohibited
 *   Imports) Regulations 1956 (30 November 2026) · Regulatory Powers Act 2014, section 82 · IChEMS Register (19 June 2026).
 *   AICIS pages on foreign companies, registration, fees, certificates, records and the annual declaration · DCCEEW, the IChEMS
 *   Online Register and its guidance · Safe Work Australia on GHS 7 and on data sheets.
 *   ⚠ The workplace text is the one of the Commonwealth. States adopt the model with changes, Victoria has its own regulations:
 *   none of these was read; the page says so. ⚠ The Industrial Chemicals (General) Rules were not read either, only AICIS on them.
 *   ⚠ A new edition of the IChEMS Register (long-chain PFCAs and others) follows the one of 16 December 2026: look again in
 *   January 2027. AICIS sets its fees anew every 1 September. The page of the Border Force came through a search, not whole.
 * READ ON 2026-12-24 (import-kr). The texts are in Korean; the wording of the page is ours:
 *   law.go.kr, the versions in force: K-REACH (Act 21132, in force 12 May 2026), whole, its Decree, Articles 10 to 11 and 21,
 *   and its Rule, Articles 6 to 6-3, 35, 36, 49 and Annex 11 (fees) · Occupational Safety and Health Act (in force 8 December
 *   2026), Articles 108 to 118 and 175, its Decree, Articles 85 to 87, its Rule, Articles 147 to 171 and the supplementary
 *   Article 9 · Notice 2026-26 of the labour ministry on classification, labels and MSDS, with Annexes 1, 3 and 4 · Chemical
 *   Substances Control Act (in force 8 October 2026), Articles 2, 9, 16 to 20, 48-4 and 57 to 64, its Rule, Articles 2, 12, 17
 *   and 52-3 · Regulation 2026-17 of the National Institute of Chemical Safety on classification and labels · Consumer Chemical Products
 *   and Biocides Safety Act (in force 1 July 2026), Articles 3, 10, 12, 18, 20 and 54-2, and Annex 1 of its Decree · the
 *   customs list of goods checked at import (Notice 2026-46), Annex 2.
 *   ⚠ The Ministry of Environment is the Ministry of Climate, Energy and Environment since 1 October 2025.
 *   ⚠ Not read: the lists of hazardous substances themselves, the list of consumer products that need a safety check, the
 *   Dangerous Substances Act (fire service). ⚠ The labour ministry's notice names no revision of the GHS. Annex 1 has 16
 *   physical hazards and no desensitised explosives, the class that came with Revision 6: never write "Revision 7" for Korea.
 *   ⚠ A draft of late 2026 adds 65 classifications with labels due by 1 January 2028: look for the notice in spring 2027.
 * ⚠ GB CLP is not EU CLP with other names. It has no Article 4(11), no poison centre annex (Annex VIII was revoked on
 *   1 January 2024), no notification of the classification (removed on 21 May 2026) and none of the EU hazard classes of
 *   2023. Do not copy a CLP statement of the EU page to the page of Great Britain without reading the GB text.
 */
import {
  CLP, CLP_NEW_CLASSES, CLP_REVISION, CLP_SIMPLIFICATION, GPSR, REACH, lex,
  type Rule, type RuleDate, type RuleFaq, type RuleSource,
} from './directoryIndustryRules'
import { industryHref } from './directoryIndustries'


const FEES = lex('02008R0340-20251105')
const FEES_2027 = lex('02008R0340-20270205')
const REG_UPDATES = lex('32020R1435')
const PIC = lex('02012R0649-20261001')
const ECHA_NON_EU = 'https://echa.europa.eu/support/getting-started/enquiry-on-reach-and-clp'
const HSENI = 'https://www.hseni.gov.uk/topics/chemicals'
const gov = (path: string) => `https://www.legislation.gov.uk/${path}`
const ukReach = (part: string) => gov(`eur/2006/1907/${part}`)
const gbClp = (part: string) => gov(`eur/2008/1272/${part}`)
const hse = (path: string) => `https://www.hse.gov.uk/${path}`

/** One way for a product to enter the market: who then holds the importer's duties. */
export interface ImportRoute { title: string; text: string; src: RuleSource; service?: string }
/** One duty and who carries it, without and with an Only Representative; in a market without one, when the customer
 *  imports and when the supplier's own company there does. `moves: null` = this market has no such duty. */
export interface ImportDuty { duty: string; without: string; withOr: string; moves: boolean | null; src: RuleSource }
export interface ImportRuleGroup { tag: string; regime: string; rules: readonly Rule[] }
/** A row of the fee table: what it depends on, and one amount for each further column of `columns`. */
export interface ImportFeeRow { band: string; amounts: readonly number[] }
export interface ImportFees {
  /** Name of the section in the menu, where it is not «<authority> fees» (s135: China charges none, the law fines). */
  menu?: string
  heading: string
  sub: string
  columns: readonly string[]
  /** True where the rows are tonnage bands: the build then checks that the fee rises and that a joint one is lower. */
  byTonnage: boolean
  /** True where the columns are classes of company size, smallest first: the build then checks that a row rises. */
  bySize?: boolean
  rows: readonly ImportFeeRow[]
  /** Words in front of the source of the table. */
  srcNote: string
  src: RuleSource
  notes: readonly { text: string; src: RuleSource }[]
}
/** An internal link: address with a closing slash, and the words. */
export interface ImportLink { href: string; name: string }
export interface ImportRules {
  slug: string
  /** The day on which every source of this page was read. */
  checked: string
  lead: (n: number, acts: number) => string
  routesHeading: string
  routesIntro: string
  routes: readonly ImportRoute[]
  duties: readonly ImportDuty[]
  dutiesNote: string
  /** Words of the table of duties in a market without an Only Representative (s134). */
  dutyWords?: { heading: string; without: string; withOr: string; moves: string; stays: string }
  /** Figures of the provider block after "providers" and "representatives": a service code and its words. */
  numbers: readonly { service: string; label: string }[]
  /** Words of the figure on head offices in the market; `countries` counts countries, `providers` counts providers. */
  hqNumber: { count: 'countries' | 'providers'; label: string }
  alsoNote: string
  /** The end of the note on head offices outside the market. */
  outsideNote: string
  rulesHeading: string
  intro: string
  groups: readonly ImportRuleGroup[]
  sdsHeading: string
  sdsIntro: string
  sds: readonly Rule[]
  fees: ImportFees
  datesIntro: string
  dates: readonly RuleDate[]
  faq: readonly RuleFaq[]
  faqNote: string
  faqSources: readonly RuleSource[]
  /** Industry pages with further duties for this market. Empty where they state none: the sentence is then left out. */
  industries: readonly ImportLink[]
  tools: readonly ImportLink[]
  /** False where the CLP mixture classifier of the site (EU classes) is not the classification of this market. */
  classifierFits: boolean
  reading: readonly ImportLink[]
  /** The other regimes that the subsection of representatives covers. */
  otherRegimes: string
}

const SRC_OR: RuleSource = { cite: 'REACH, Article 8', url: REACH }
const SRC_EU_SUPPLIER: RuleSource = { cite: 'CLP, Article 4(11), added by Regulation (EU) 2024/2865, Article 1(3)(b)', url: CLP_REVISION }
const SRC_DISTRIBUTORS: RuleSource = { cite: 'CLP, Article 45(1c), added by Regulation (EU) 2024/2865, Article 1(24)(b)', url: CLP_REVISION }
const SRC_DISTANCE: RuleSource = { cite: 'CLP, Articles 48 and 48a, as replaced by Regulation (EU) 2026/2655, Article 1(7) and (8) (read on 31 December 2026)', url: CLP_SIMPLIFICATION }
const SRC_SIMPLIFICATION: RuleSource = { cite: 'Regulation (EU) 2026/2655, Articles 4 and 6 (read on 31 December 2026)', url: CLP_SIMPLIFICATION }
const SRC_DIGITAL_CONTACT: RuleSource = { cite: 'CLP, Article 17(1), points (a) and (aa), as amended by Regulation (EU) 2026/2655, Article 1(2) (read on 31 December 2026)', url: CLP_SIMPLIFICATION }
const SRC_SME: RuleSource = { cite: 'Regulation (EC) No 340/2008, Article 13 (consolidated 5 February 2027)', url: FEES_2027 }

const GB_OR: RuleSource = { cite: 'UK REACH, Article 8', url: ukReach('article/8') }
const GB_DUIN: RuleSource = { cite: 'HSE, notification of downstream user status', url: hse('reach/duin.htm') }
const GB_DEADLINES: RuleSource = { cite: 'UK REACH, Article 127P(4B), as amended by S.I. 2026/849', url: ukReach('article/127P') }
const GB_NOTIFICATION_ENDED: RuleSource = { cite: 'S.I. 2026/484, Schedule, paragraph 1(11); HSE, changes to the GB CLP Regulation', url: hse('chemical-classification/legal/changes-gb-clp-regulation.htm') }
const GB_NPIS: RuleSource = { cite: 'GB CLP, Article 45(3); HSE, duties of a GB-based importer', url: hse('chemical-classification/what-to-do/import-chemicals.htm') }

const cfr = (title: number, section: string) => `https://www.ecfr.gov/current/title-${title}/section-${section}`
const HAZCOM = cfr(29, '1910.1200')
const OSHA_2018 = 'https://www.osha.gov/laws-regs/standardinterpretations/2018-09-18'
const ECCC = 'https://www.canada.ca/en/environment-climate-change/services/'
const WHMIS_PAGES = 'https://www.canada.ca/en/health-canada/services/environmental-workplace-health/occupational-health-safety/workplace-hazardous-materials-information-system/'
const WHMIS_GUIDE = `${WHMIS_PAGES}supplier-hazard-communication-requirements-whmis/guidance.html`
const CA_AMENDED = `${WHMIS_PAGES}amendments-hazardous-products-regulations.html`
const NSN_GUIDE = `${ECCC}managing-pollution/evaluating-new-substances/chemicals-polymers/guidance.html`
const NSN_FEES = `${ECCC}managing-pollution/evaluating-new-substances/notifications/new-substances-notification-fees.html`
const NSN_FEES_TABLE = `${ECCC}managing-pollution/evaluating-new-substances/notifications/new-substances-notification-fees/new-substances-notification-fees-table.html`
const CA_PROHIBITION = `${ECCC}management-toxic-substances/prohibition-certain-toxic-substances-regulations-2025.html`

const KKDIK = 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.23694.htm'
const SEA = 'https://www.resmigazete.gov.tr/eskiler/2013/12/20131211M1-1.htm'
const SEA_2020 = 'https://www.resmigazete.gov.tr/eskiler/2020/12/20201210M1-1.htm'
const TR_PROCEDURES = 'https://webdosya.csb.gov.tr/db/cygm/icerikler//kkdik-usul-esas-20250812134325.pdf'
const TR_LETTER = 'https://www.iso.org.tr/duyurular/genel-duyurular/kkdik-yonetmeligi-kapsaminda-kimyasal-maddelerin-kayitlari-hakkinda/'
const TR_OCTOBER = 'https://pimgrup.com/kimyasallarin-kaydi-degerlendirilmesi-izni-ve-kisitlanmasi-hakkinda-yonetmelik-kkdik-kapsaminda-kayit-surecine-iliskin-duyuru-yayimlandi/'
const TR_FEES_VAT = 'https://doruksistem.com.tr/en/blog-en-doruksistem/updated-2026-kkdik-fees/'
const TR_DECEMBER = 'https://doruksistem.com.tr/blog-tr-doruksistem/kkdik-ek-sure-talebi-kks/'
const TR_FEES = 'https://storage.acerapps.io/app-1256/KKDIK%20Kay%C4%B1t%20%C3%9Ccretleri%202026%20-%20TKSD.pdf'
const kkdik = (part: string): RuleSource => ({ cite: `KKDIK, ${part}`, url: KKDIK })
const TR_OR = kkdik('Article 9')
const TR_DEADLINES = kkdik('Transitional Article 2(1), as amended on 23 December 2023')
const TR_STILL_OPEN: RuleSource = { cite: 'Ministry, announcement of 5 October 2026 (reprint by PİM Grup)', url: TR_OCTOBER }
const TR_MORE_TIME: RuleSource = { cite: 'Ministry, Procedures and Principles, Article 11(2) to (5); notice of 3 December 2026 (described by Doruksistem)', url: TR_DECEMBER }
const TR_POISON: RuleSource = { cite: 'SEA, Article 44/A, added on 10 December 2020', url: SEA_2020 }

const CN_LAW = 'https://www.news.cn/politics/20251227/1e3cfc8d6d154189b26aed6faab23e6c/c.html'
const CN_NEW = 'https://www.mee.gov.cn/gzk/gz/202610/t20261027_1184709.shtml'
const CN_NEW_QA = 'https://www.thepaper.cn/newsDetail_forward_34388653'
const CN_NOTICE = 'https://policy.mofcom.gov.cn/claw/clawContent.shtml?id=106558'
const CN_REGISTRATION = 'https://www.cirs-group.com/cn/chemicals/8y1rqzxxb-wxhxpdjglbf'
const CN_CUSTOMS = 'https://www.mofcom.gov.cn/zcfb/zgdwjjmywg/art/2021/art_eff2c81ac9a04d0b98be093e4a53e492.html'
const CN_TOXIC = 'https://policy.mofcom.gov.cn/claw/clawContent.shtml?id=98071'
const CN_REPEAL = 'https://www.cirs-group.com/en/chemicals/china-repeals-hazardous-chemicals-safety-management-regulations-sds-update-takes-more-than-a-name-change'
const CN_REPEAL_DATE = 'https://chemical.chemlinked.com/news/chemical-news/china-passes-hazardous-chemicals-safety-law-to-strengthen-lifecycle-management'
const cnLaw = (part: string): RuleSource => ({ cite: `Hazardous Chemicals Safety Law, ${part}`, url: CN_LAW })
const cnNew = (part: string): RuleSource => ({ cite: `Order 40, ${part}`, url: CN_NEW })
const cnReg = (part: string): RuleSource => ({ cite: `Order 53, ${part}`, url: CN_REGISTRATION })
const cnStd = (id: string) => `https://std.samr.gov.cn/gb/search/gbDetailed?id=${id}`

const egov = (id: string, version = '') => `https://laws.e-gov.go.jp/law/${id}${version && `/${version}`}`
const CSCL = egov('348AC0000000117')
const CSCL_ORDER = egov('349CO0000000202')
const ISHL = egov('347AC0000000057')
const ISHL_2030 = egov('347AC0000000057', '20300401_507AC0000000033')
const ISHL_ORDER = egov('347CO0000000318')
const ISHL_ORDINANCE = egov('347M50002000032')
const ISHL_ORDINANCE_2027 = egov('347M50002000032', '20270401_508M60000100112')
const ISHL_ORDINANCE_2028 = egov('347M50002000032', '20280401_508M60000100068')
const ISHL_ORDINANCE_2030 = egov('347M50002000032', '20300401_508M60000100158')
const PDSCL = egov('325AC0000000303')
const PDSCL_ORDINANCE = egov('326M50000100004')
const PRTR_LAW = egov('411AC0000000086')
const PRTR_ORDINANCE = egov('412M50000400401')
const JP_CUSTOMS_ACT = egov('329AC0000000061')
const JP_QA = 'https://www.mhlw.go.jp/stf/newpage_11237.html'
const JP_LAW_2025 = 'https://www.mhlw.go.jp/content/11300000/001497667.pdf'
const JP_LIST = 'https://www.mhlw.go.jp/content/11201250/001661208.pdf'
const JP_CLASS1 = 'https://www.mhlw.go.jp/stf/newpage_72960.html'
const JP_NITE = 'https://www.nite.go.jp/chem/kasinn/basic_information.html'
const JP_METI_QA = 'https://www.meti.go.jp/policy/chemical_management/english/cscl/QA.html'
const JP_JIS = 'https://www.meti.go.jp/policy/chemical_management/int/ghs_auto_classification_tool.html'
const JP_JIS_END = 'https://phio.panasonic.co.jp/kagaku/kouhou-katsudou/pdf/2026/2026_2.pdf'
const JP_ACP = 'https://www.customs.go.jp/english/c-answer_e/sonota/9601_e.htm'
const JP_CLEARANCE: RuleSource = {
  cite: 'METI, import clearance under the CSCL (the notice was read in the edition of January 2025)',
  url: 'https://www.meti.go.jp/policy/chemical_management/kasinhou/todoke/import.html',
}
const jpCscl = (part: string): RuleSource => ({ cite: `CSCL, ${part}`, url: CSCL })
const jpIshl = (part: string): RuleSource => ({ cite: `ISHL, ${part}`, url: ISHL })
const jpPoison = (part: string): RuleSource => ({ cite: `PDSCL, ${part}`, url: PDSCL })

const IC_ACT = 'https://www.legislation.gov.au/C2019A00012/latest/text'
const WHS_REGS = 'https://www.legislation.gov.au/F2011L02664/latest/text'
const WHS_ACT = 'https://www.legislation.gov.au/C2011A00137/latest/text'
const AU_PROHIBITED = 'https://www.legislation.gov.au/F1996B03651/latest/text'
const AU_PENALTY = 'https://www.asic.gov.au/about-asic/asic-investigations-and-enforcement/fines-and-penalties'
const aicis = (path: string) => `https://www.industrialchemicals.gov.au/${path}`
const AU_FEES = aicis('fees')
const AU_FEES_NEWS = aicis('news-and-notices/fees-and-charges-2026-27')
const AU_REGISTER = aicis('business/getting-started-registration-importing-and-manufacturing/what-registration-and-who-must-register')
const AU_RECORDS = aicis('business/reporting-and-record-keeping-obligations/record-keeping-obligations-inventory-listed-chemicals')
const AU_DECLARATION = aicis('business/reporting-and-record-keeping-obligations/annual-declaration-all-introducers')
const AU_BANNED = aicis('chemical-information/banned-or-restricted-chemicals')
const AU_ABF = 'https://www.abf.gov.au/importing-exporting-and-manufacturing/importing/how-to-import/import-declaration'
const ICHEMS_BASE = 'https://www.dcceew.gov.au/environment/protection/chemicals-management/national-standard/'
const ICHEMS = `${ICHEMS_BASE}ichems-online-register`
const ICHEMS_GUIDE = `${ICHEMS_BASE}compliance`
const ICHEMS_PFOA = `${ICHEMS_BASE}perfluorooctanoic-acid-pfoa-and-related-substances`
const SWA_WEL = 'https://www.safeworkaustralia.gov.au/media-centre/news/new-hazardous-chemical-information-system-hcis-now-available'
const SWA_GHS7 = 'https://www.safeworkaustralia.gov.au/safety-topic/hazards/chemicals/classifying-chemicals/transition-ghs7'
const AU_FOREIGN: RuleSource = { cite: 'AICIS, foreign companies and chemical data providers', url: aicis('business/foreign-companies-and-chemical-data-providers') }
const AU_CERTIFICATE_URL = aicis('business/apply-assessment-certificate')
const icAct = (part: string): RuleSource => ({ cite: `Industrial Chemicals Act 2019, ${part}`, url: IC_ACT })
const whs = (part: string): RuleSource => ({ cite: `WHS Regulations, ${part}`, url: WHS_REGS })

const krLaw = (name: string, kind = '법령') => encodeURI(`https://www.law.go.kr/${kind}/${name}`)
const K_REACH = krLaw('화학물질의등록및평가등에관한법률')
const K_REACH_DECREE = krLaw('화학물질의등록및평가등에관한법률시행령')
const K_REACH_RULE = krLaw('화학물질의등록및평가등에관한법률시행규칙')
const KR_OSHA = krLaw('산업안전보건법')
const KR_OSHA_DECREE = krLaw('산업안전보건법시행령')
const KR_OSHA_RULE = krLaw('산업안전보건법시행규칙')
const KR_MSDS_NOTICE = krLaw('화학물질의분류ㆍ표시및물질안전보건자료에관한기준', '행정규칙')
const KR_CCA = krLaw('화학물질관리법')
const KR_CCA_RULE = krLaw('화학물질관리법시행규칙')
const KR_CCA_LABELS = krLaw('화학물질의분류및표시등에관한규정', '행정규칙')
const K_BPR = krLaw('생활화학제품및살생물제의안전관리에관한법률')
const K_BPR_DECREE = krLaw('생활화학제품및살생물제의안전관리에관한법률시행령')
const KR_CUSTOMS = krLaw('관세법제226조에따른세관장확인물품및확인방법지정고시', '행정규칙')
const kReach = (part: string): RuleSource => ({ cite: `K-REACH, ${part}`, url: K_REACH })
const krOsha = (part: string): RuleSource => ({ cite: `Occupational Safety and Health Act, ${part}`, url: KR_OSHA })
const krCca = (part: string): RuleSource => ({ cite: `CCA, ${part}`, url: KR_CCA })
const krNotice = (part: string): RuleSource => ({ cite: `Labour ministry, Notice 2026-26, ${part}`, url: KR_MSDS_NOTICE })

export const IMPORT_RULES: readonly ImportRules[] = [
  {
    slug: 'import-eu',
    checked: '2026-12-23',
    lead: (n, acts) =>
      `EU chemicals law puts its duties on the company established in the EU that brings the goods in, not on the manufacturer abroad. This page sets out who carries which duty, what REACH and CLP ask for, what ECHA charges, and the ${n} providers whose own websites state an EU REACH service. ${acts} of them say that they act as Only Representative.`,
    routesHeading: 'Three ways to bring a chemical into the EU',
    routesIntro:
      'EU chemicals law does not address the foreign manufacturer. It addresses whoever is established in the EU and responsible for the import. So the first question is not “what do I file” but “who in the EU will be the importer, or act in its place”.',
    routes: [
      {
        title: 'Each customer imports and registers',
        text: 'The buyer established in the EU is the importer. It registers every substance that it brings in at one tonne a year or more, on its own or in a mixture. A second customer that imports the same product is an importer too, with the same duty.',
        src: { cite: 'REACH, Articles 3(11) and 6(1)', url: REACH },
        service: 'registration_dossiers',
      },
      {
        title: 'You appoint an Only Representative',
        text: 'A manufacturer, formulator or producer of articles outside the EU agrees with a person established in the EU that this person fulfils the importers’ duties under REACH. The importers in that supply chain then count as downstream users.',
        src: SRC_OR,
        service: 'only_representative',
      },
      {
        title: 'Your own company in the EU imports',
        text: 'An importer is any natural or legal person established in the EU who is responsible for the import. A subsidiary that takes this role carries the importer’s duties itself, under REACH and under CLP.',
        src: { cite: 'REACH, Article 3(11); CLP, Article 2(17)', url: REACH },
      },
    ],
    duties: [
      { duty: 'Registration of a substance from one tonne a year', without: 'Each importer', withOr: 'The representative', moves: true, src: { cite: 'REACH, Articles 6(1) and 8(1)', url: REACH } },
      { duty: 'Records of quantities imported and customers supplied', without: 'Each importer', withOr: 'The representative', moves: true, src: { cite: 'REACH, Articles 8(2) and 36(1)', url: REACH } },
      { duty: 'Restrictions and authorisation at import', without: 'Each importer', withOr: 'The representative, as “all other obligations of importers” under REACH', moves: true, src: { cite: 'REACH, Articles 8(2), 56(1) and 67(1)', url: REACH } },
      { duty: 'Classification before placing on the market', without: 'Each importer', withOr: 'Still the importer', moves: false, src: { cite: 'CLP, Article 4(1)', url: CLP } },
      { duty: 'Hazard label that names a supplier established in the EU', without: 'The importer or another EU supplier', withOr: 'Still the importer or another EU supplier', moves: false, src: SRC_EU_SUPPLIER },
      { duty: 'Notification to the C&L Inventory', without: 'Each importer, within one month', withOr: 'Not repeated where the registration already holds the same information; otherwise the importer', moves: false, src: { cite: 'CLP, Article 40(1) and (3)', url: CLP } },
      { duty: 'Poison centre information and UFI for hazardous mixtures', without: 'Each importer', withOr: 'Still the importer', moves: false, src: { cite: 'CLP, Annex VIII, Part A, sections 2.1, 3.1 and 5.1', url: CLP } },
    ],
    dutiesNote:
      'The Only Representative is a role of REACH. The duties of CLP stay with the companies that CLP names, whatever has been agreed for REACH; a representative may still do that work as a service.',
    numbers: [
      { service: 'sds_authoring', label: 'also state SDS authoring' },
      { service: 'pcn_notification', label: 'also state poison centre notification' },
      { service: 'label_artwork', label: 'also state label content or artwork' },
    ],
    hqNumber: { count: 'countries', label: 'EU and EEA countries of head office' },
    alsoNote:
      '“Also states” shows services that other steps of the import need, each stated on the vendor’s own website: classification, safety data sheets (SDS), labels, notification to the C&L Inventory, poison centre notification (PCN), the UFI code and SCIP.',
    outsideNote:
      'A representative has to be established inside it, so there the appointment cannot be made with the head office itself: ask which company of the provider takes it, and in which country.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'Two regulations do most of the work. REACH decides whether the substance may enter at all; CLP decides how it has to be classified, labelled and notified. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'REACH',
        regime: 'Registration, evaluation, authorisation and restriction: Regulation (EC) No 1907/2006',
        rules: [
          { title: 'Import counts as placing on the market', text: 'Import is the physical introduction into the customs territory of the EU, and it is deemed to be placing on the market. The duties start at the border, not at the first sale inside the EU.', src: { cite: 'REACH, Article 3(10) and (12)', url: REACH } },
          { title: 'No registration, no import', text: 'Any importer of a substance, on its own or in a mixture, in quantities of one tonne or more per year submits a registration to ECHA. Without it the substance may not be placed on the market where registration is required.', src: { cite: 'REACH, Articles 5 and 6(1)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Who may appoint an Only Representative', text: 'A person established outside the EU who manufactures a substance, formulates a mixture or produces an article that is imported into the EU. The appointment is by mutual agreement, and the representative has to be established in the EU.', src: { cite: 'REACH, Article 8(1)', url: REACH }, service: 'only_representative' },
          { title: 'What the representative has to be able to do', text: 'It needs a sufficient background in the practical handling of substances, and keeps available and up to date the quantities imported, the customers sold to, and the supply of the latest update of the safety data sheet.', src: { cite: 'REACH, Article 8(2)', url: REACH }, service: 'only_representative' },
          { title: 'Telling the importers', text: 'The manufacturer outside the EU informs the importers in the same supply chain of the appointment. For the purposes of REACH they are then regarded as downstream users.', src: { cite: 'REACH, Article 8(3)', url: REACH } },
          { title: 'An inquiry comes before the dossier', text: 'A potential registrant first asks ECHA whether the same substance has already been registered. Where it was registered less than 12 years earlier, ECHA names the previous registrants, and studies on vertebrate animals are not repeated.', src: { cite: 'REACH, Article 26(1) and (3)', url: REACH }, service: 'registration_dossiers' },
          { title: 'One substance, one joint submission', text: 'Registrants of the same substance submit the core data together: one lead registrant files it for the others, and each of them then files its own part.', src: { cite: 'REACH, Article 11(1)', url: REACH }, service: 'registration_dossiers' },
          { title: 'The data grow with the tonnage', text: 'The information required steps up at 1, 10, 100 and 1,000 tonnes a year. From 10 tonnes a year per registrant a chemical safety report is part of the work.', src: { cite: 'REACH, Articles 12(1) and 14(1)', url: REACH }, service: 'esds_exposure_scenarios' },
          { title: 'When the import may start', text: 'A registrant may start the import if ECHA gives no indication to the contrary within three weeks after the submission date.', src: { cite: 'REACH, Article 21(1)', url: REACH } },
          { title: 'Polymers', text: 'Polymers themselves are not registered. The importer of a polymer registers the monomers and other substances in it that nobody up the supply chain has registered, if they make up 2 % by weight or more of the polymer and one tonne or more per year.', src: { cite: 'REACH, Articles 2(9) and 6(3)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Articles', text: 'The importer of articles registers a substance in them if it is intended to be released and exceeds one tonne a year. It notifies ECHA of a Candidate List substance above 0.1 % by weight and one tonne a year, unless exposure can be excluded, and passes information for safe use to the recipient.', src: { cite: 'REACH, Articles 7(1) to (3) and 33(1)', url: REACH }, service: 'scip_notification' },
          { title: 'What needs no registration', text: 'Among others: the substances listed in Annex IV, the cases covered by Annex V, and a registered substance that was exported and is re-imported in the same supply chain, if it is the same substance and the safety information came with it.', src: { cite: 'REACH, Article 2(7)', url: REACH } },
          { title: 'Restricted and authorised substances', text: 'A substance with an entry in Annex XVII may be placed on the market only if it complies with the conditions of that entry. A substance in Annex XIV may be placed on the market for a use only if that use is authorised or one of the exceptions of the article applies.', src: { cite: 'REACH, Articles 56(1) and 67(1)', url: REACH }, service: 'compliance_audit' },
          { title: 'Goods in transit', text: 'REACH does not apply to substances under customs supervision that are in temporary storage, in a free zone or free warehouse with a view to re-exportation, or in transit, provided that they undergo no treatment or processing.', src: { cite: 'REACH, Article 2(1)(b)', url: REACH } },
          { title: 'Keeping the registration current', text: 'A change of the registrant’s identity, of the composition of the substance or of the tonnage band is filed with ECHA, as a rule within three months. Where a higher band needs new tests, the three months run from the final test reports.', src: { cite: 'Regulation (EU) 2020/1435, Articles 1 to 3', url: REG_UPDATES }, service: 'regulatory_monitoring' },
        ],
      },
      {
        tag: 'CLP',
        regime: 'Classification, labelling and packaging: Regulation (EC) No 1272/2008',
        rules: [
          { title: 'The importer classifies', text: 'Manufacturers, importers and downstream users classify a substance or mixture before placing it on the market. A substance with a harmonised classification in Annex VI is classified as that entry says.', src: { cite: 'CLP, Article 4(1) and (3)', url: CLP }, service: 'classification' },
          { title: 'A supplier established in the EU, on the label', text: 'Since 1 July 2026 a substance or mixture may not be placed on the market unless a supplier established in the EU, identified on the label, fulfils the requirements of CLP for it in the course of an industrial or professional activity.', src: SRC_EU_SUPPLIER, service: 'label_artwork' },
          { title: 'The representative is a REACH role', text: 'ECHA states that the responsibility for the requirements of REACH and CLP lies with the importers established in the EU, and names the Only Representative for the obligations of REACH only.', src: { cite: 'ECHA, REACH and CLP for non-EU companies', url: ECHA_NON_EU } },
          { title: 'C&L Inventory within one month', text: 'The importer of a substance that is subject to registration, or that is hazardous and placed on the market on its own or in a mixture it makes hazardous, notifies its classification and labelling to ECHA within one month. No separate notification is made where a registration already holds the information.', src: { cite: 'CLP, Articles 39 and 40', url: CLP }, service: 'cl_inventory_notification' },
          { title: 'Poison centre information before the first sale', text: 'Before placing a mixture that is hazardous for its health or physical effects on the market, the importer submits its composition and hazards to the appointed body of each Member State where it is sold, in the language of that Member State unless it provides otherwise.', src: { cite: 'CLP, Annex VIII, Part A, sections 3.1 and 3.3', url: CLP }, service: 'pcn_notification' },
          { title: 'The UFI code', text: 'The submitter creates a unique formula identifier that links the product to the submission. It stands on the label or, next to the other label elements, on the inner packaging. For packaged mixtures used at an industrial site it may be given in the safety data sheet instead.', src: { cite: 'CLP, Annex VIII, Part A, section 5', url: CLP }, service: 'ufi_generation' },
          { title: 'Distributors who move or rebrand goods', text: 'From 1 January 2027 a distributor that passes a hazardous mixture on into other Member States, or rebrands or relabels it, submits the poison centre information too, unless it can show that the appointed bodies already have it.', src: SRC_DISTRIBUTORS, service: 'pcn_notification' },
          { title: 'Offers on the internet', text: 'From 19 July 2028 an offer by distance sale to the general public clearly and visibly shows the label elements, and an advertisement to the general public for a hazardous product carries the sentence “Always read the label and product information before use.” and its hazard pictograms or signal word.', src: SRC_DISTANCE, service: 'label_artwork' },
        ],
      },
      {
        tag: 'Other acts',
        regime: 'Other rules that name the importer',
        rules: [
          { title: 'Consumer products', text: 'A product covered by the General Product Safety Regulation needs an economic operator established in the EU that is responsible for it. Its name and postal and electronic address stand on the product, its packaging, the parcel or an accompanying document.', src: { cite: 'Regulation (EU) 2023/988, Article 16(1) and (3)', url: GPSR } },
          { title: 'Chemicals on the PIC list', text: 'An importer of chemicals listed in Annex I to the PIC Regulation reports the quantities it brought into the EU in the preceding year to its national authority, in the first quarter of each year.', src: { cite: 'Regulation (EU) No 649/2012, Article 10(1)', url: PIC } },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label at import',
    sdsIntro:
      'A sheet and a label made for the home market rarely fit as they are. The structure of the EU sheet, the language, the supplier it names and the classification behind it are all set by EU law.',
    sds: [
      { title: 'An EU safety data sheet by the first delivery', text: 'The supplier gives the recipient a safety data sheet compiled in accordance with Annex II to REACH when the product is classified as hazardous. It is free of charge and is provided no later than the date of the first supply. The article makes no exception for a sheet written for another jurisdiction.', src: { cite: 'REACH, Article 31(1) and (8)', url: REACH }, service: 'sds_authoring' },
      { title: 'Whose name stands in section 1.3', text: 'The supplier of the sheet is identified with full address and telephone number, whether it is the importer, the Only Representative, a downstream user or a distributor. Where a representative has been appointed, the manufacturer outside the EU may be named as well.', src: { cite: 'REACH, Annex II, Part A, section 1.3', url: REACH }, service: 'sds_review' },
      { title: 'The emergency number in section 1.4', text: 'The sheet refers to an emergency information service. Where the Member State has an official advisory body, its number is given and can be enough; limits of hours or of information are stated.', src: { cite: 'REACH, Annex II, Part A, section 1.4', url: REACH }, service: 'emergency_telephone' },
      { title: 'Language of the sheet', text: 'The sheet is supplied in an official language of each Member State where the product is placed on the market, unless that Member State provides otherwise.', src: { cite: 'REACH, Article 31(5)', url: REACH }, service: 'sds_translation' },
      { title: 'Language and content of the label', text: 'The label is written in the official language or languages of the Member State. It carries the supplier’s name, address and telephone number, the product identifiers and, where they apply, pictograms, signal word, hazard and precautionary statements and supplemental information.', src: { cite: 'CLP, Article 17', url: CLP }, service: 'label_artwork' },
      { title: 'When something changes', text: 'New information on hazards or on risk management, an authorisation or a restriction means a new version without delay. It goes free of charge to everyone supplied in the preceding 12 months.', src: { cite: 'REACH, Article 31(9)', url: REACH }, service: 'sds_review' },
    ],
    fees: {
      heading: 'What ECHA charges for one registration',
      sub: 'The fee is paid per registration, by the tonnage band. It is only the part that goes to ECHA: the provider’s own fee, the access to test data and any new tests come on top, and the law sets no price for them.',
      columns: ['Tonnage band', 'Individual submission', 'Joint submission'],
      byTonnage: true,
      rows: [
        { band: '1 to 10 tonnes a year', amounts: [2078, 1558] },
        { band: '10 to 100 tonnes a year', amounts: [5585, 4190] },
        { band: '100 to 1,000 tonnes a year', amounts: [14939, 11204] },
        { band: 'Above 1,000 tonnes a year', amounts: [40270, 30202] },
      ],
      srcNote: 'Standard fees.',
      src: { cite: 'Regulation (EC) No 340/2008, Annex I, Table 1 (consolidated 5 November 2025)', url: FEES },
      notes: [
        {
          text: 'Small and medium-sized companies pay less: from EUR 65 for a micro enterprise in a joint submission of 1 to 10 tonnes to EUR 21,904 for a medium-sized one that registers alone above 1,000 tonnes.',
          src: { cite: 'Regulation (EC) No 340/2008, Annex I, Table 2', url: FEES },
        },
        { text: 'With an Only Representative, the size that counts is that of the manufacturer outside the EU, with its linked and partner companies, not the size of the representative.', src: { cite: 'Regulation (EC) No 340/2008, Article 12', url: FEES } },
        { text: 'No fee is charged for 1 to 10 tonnes a year when the registration contains all the information of Annex VII to REACH.', src: { cite: 'Regulation (EC) No 340/2008, Article 3(1)', url: FEES } },
        { text: 'The text that applies from 5 February 2027 makes a company apply to ECHA for recognition as an SME at least two months before the submission. The decision is valid for three years.', src: SRC_SME },
      ],
    },
    datesIntro: 'Dates that the acts above set themselves, oldest first. Registration has no date of its own: it comes before the import.',
    dates: [
      { date: '2026-05-01', region: 'EU', text: 'New mixtures are classified for endocrine disruption for human health; those already on the market follow by 1 May 2028.', src: { cite: 'Delegated Regulation (EU) 2023/707, Annex, section 3.11.3.4', url: CLP_NEW_CLASSES } },
      { date: '2026-07-01', region: 'EU', text: 'A supplier established in the EU has to be identified on the label.', src: SRC_EU_SUPPLIER },
      { date: '2026-11-01', region: 'EU', text: 'Substances placed on the market before 1 May 2025 are classified for endocrine disruption for human health.', src: { cite: 'Delegated Regulation (EU) 2023/707, Annex, section 3.11.2.4', url: CLP_NEW_CLASSES } },
      { date: '2026-12-29', region: 'EU', text: 'Regulation (EU) 2026/2655 is published in the Official Journal and enters into force on 18 January 2027. It moves the CLP rules on label format, label updates, advertising and distance-sale offers from 1 January 2028 to 19 July 2028 and rewrites them.', src: SRC_SIMPLIFICATION },
      { date: '2027-01-01', region: 'EU', text: 'Distributors that move hazardous mixtures into other Member States, rebrand or relabel them submit poison centre information.', src: SRC_DISTRIBUTORS },
      { date: '2027-02-05', region: 'EU', text: 'SME status for reduced ECHA fees is applied for at least two months before the submission.', src: SRC_SME },
      { date: '2028-05-01', region: 'EU', text: 'Mixtures placed on the market before 1 May 2026 are classified for endocrine disruption for human health.', src: { cite: 'Delegated Regulation (EU) 2023/707, Annex, section 3.11.3.4', url: CLP_NEW_CLASSES } },
      { date: '2028-07-19', region: 'EU', text: 'The rewritten CLP rules apply: offers by distance sale and advertisements to the general public show hazard information, label text meets the new legibility rules, and a label is updated within 15 months of a more severe classification.', src: SRC_SIMPLIFICATION },
      { date: '2030-01-19', region: 'EU', text: 'The label names a digital contact of the supplier, such as an e-mail address. The telephone number may be left off the label when it is directly available through that contact.', src: SRC_DIGITAL_CONTACT },
    ],
    faq: [
      { q: 'Can a company outside the EU register under REACH itself?', a: 'No. The registration is filed by a manufacturer or importer, and REACH defines both as persons established in the EU (Articles 3(9), 3(11) and 6(1)). A manufacturer outside the EU can leave registration to its importers, or appoint an Only Representative established in the EU under Article 8.' },
      { q: 'Is an Only Representative mandatory?', a: 'No. Article 8(1) says that a manufacturer outside the EU may appoint one by mutual agreement. Without a representative each importer carries the importer’s duties itself.' },
      { q: 'Can a trading company outside the EU appoint an Only Representative?', a: 'Article 8(1) names three kinds of company: one that manufactures a substance, one that formulates a mixture and one that produces an article. A company that only buys and resells is not among them.' },
      { q: 'Does the Only Representative also take care of the label and the poison centre notification?', a: 'Not by virtue of the role. The representative takes over the importer’s duties under REACH (Article 8). Classification, the label and the poison centre information are duties under CLP, which addresses manufacturers, importers, downstream users and distributors. Many representatives offer that work as a separate service: the “Also states” column shows who says so.' },
      { q: 'What applies below one tonne a year?', a: 'No registration under Article 6(1) of REACH. The tonnage does not matter for the rest: classification and labelling (CLP, Article 4), the notification to the C&L Inventory (CLP, Article 40), poison centre information (CLP, Annex VIII) and the safety data sheet (REACH, Article 31) have no lower limit of one tonne.' },
      { q: 'Which countries does this page cover?', a: 'REACH and CLP apply in the EU and in Iceland, Liechtenstein and Norway, and ECHA accepts a representative established in any of them. Great Britain has its own regimes, UK REACH and GB CLP. In Northern Ireland the EU rules apply, and chemicals moved there from Great Britain are treated as imports into the EU (HSENI).' },
    ],
    faqNote: 'For the last answer:',
    faqSources: [
      { cite: 'ECHA, REACH and CLP for non-EU companies', url: ECHA_NON_EU },
      { cite: 'HSENI, Chemicals', url: HSENI },
    ],
    industries: [
      { href: industryHref('cosmetics'), name: 'cosmetics' },
      { href: industryHref('biocides'), name: 'biocides' },
      { href: industryHref('cleaning-products-detergents'), name: 'detergents' },
      { href: industryHref('agrochemicals'), name: 'pesticides and fertilisers' },
      { href: industryHref('electronics-batteries'), name: 'batteries' },
    ],
    classifierFits: true,
    tools: [
      { href: '/tools/clp-mixture-classifier/', name: 'CLP mixture classifier' },
      { href: '/ghs-label-maker/clp-eu/', name: 'EU CLP label maker' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/reach/reach-registration-step-by-step/', name: 'REACH registration step by step' },
      { href: '/compliance/clp/', name: 'CLP' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: 'UK REACH, KKDIK in Türkiye and K-REACH in Korea',
  },
  {
    slug: 'import-gb',
    checked: '2026-12-23',
    lead: (n, acts) =>
      `Great Britain has had its own REACH and its own CLP since 2021, and goods that arrive from the EU are imports like any other. The duties fall on the company established in Great Britain that brings the goods in. This page sets out who carries which duty, what UK REACH and GB CLP ask for, what HSE charges, and the ${n} providers whose own websites state a UK REACH service. ${acts} of them say that they act as Only Representative.`,
    routesHeading: 'Four ways to bring a chemical into Great Britain',
    routesIntro:
      'An EU registration, an EU importer and a representative in the EU do not cover England, Scotland and Wales. The law looks for a company established in Great Britain that is responsible for the import, or for someone established there who acts in its place.',
    routes: [
      {
        title: 'Each customer imports and registers',
        text: 'The buyer established in Great Britain is the importer, also when the supplier is in the EU. It registers with HSE every substance that it brings in at one tonne a year or more, on its own or in a mixture.',
        src: { cite: 'UK REACH, Articles 3(11) and 6(1)', url: ukReach('article/6') },
        service: 'registration_dossiers',
      },
      {
        title: 'You appoint an Only Representative',
        text: 'A manufacturer, formulator or producer of articles outside Great Britain agrees with a person established in Great Britain that this person fulfils the importers’ duties under UK REACH. The importers in that supply chain then count as downstream users.',
        src: GB_OR,
        service: 'only_representative',
      },
      {
        title: 'Your customer relies on the transition',
        text: 'A company in Great Britain that was a downstream user or distributor under EU REACH in the two years before 1 January 2021 can go on importing a substance registered under EU REACH without registering it itself, until 27 October 2029, 2030 or 2031. HSE has to be notified.',
        src: { cite: 'UK REACH, Article 127E; HSE, notification of downstream user status', url: hse('reach/duin.htm') },
      },
      {
        title: 'Your own company in Great Britain imports',
        text: 'An importer is any natural or legal person established in Great Britain who is responsible for the import. A subsidiary that takes this role carries the importer’s duties itself, under UK REACH and under GB CLP.',
        src: { cite: 'UK REACH, Article 3(11); GB CLP, Article 2(17)', url: ukReach('article/3') },
      },
    ],
    duties: [
      { duty: 'Registration of a substance from one tonne a year', without: 'Each importer', withOr: 'The representative', moves: true, src: { cite: 'UK REACH, Articles 6(1) and 8(1)', url: ukReach('article/8') } },
      { duty: 'Transitional notification for substances registered under EU REACH', without: 'Each customer that was a downstream user or distributor before 2021', withOr: 'The representative', moves: true, src: { cite: 'UK REACH, Articles 127E and 127EA', url: ukReach('article/127EA') } },
      { duty: 'Records of quantities imported and customers supplied', without: 'Each importer', withOr: 'The representative', moves: true, src: { cite: 'UK REACH, Articles 8(2) and 36(1)', url: ukReach('article/8') } },
      { duty: 'Restrictions and authorisation at import', without: 'Each importer', withOr: 'The representative, as “all other obligations of importers” under UK REACH', moves: true, src: { cite: 'UK REACH, Articles 8(2), 56(1) and 67(1)', url: ukReach('article/8') } },
      { duty: 'Classification before placing on the market', without: 'Each importer', withOr: 'Still the importer', moves: false, src: { cite: 'GB CLP, Article 4(1)', url: gbClp('article/4') } },
      { duty: 'Hazard label in English and packaging', without: 'The importer, as the supplier', withOr: 'Still the importer, as the supplier', moves: false, src: { cite: 'GB CLP, Articles 4(4) and 17', url: gbClp('article/17') } },
      { duty: 'Notification of the classification to HSE', without: 'Nobody since 21 May 2026', withOr: 'Nobody since 21 May 2026', moves: null, src: GB_NOTIFICATION_ENDED },
      { duty: 'Poison centre information and UFI for hazardous mixtures', without: 'Voluntary: HSE asks importers to send the safety data sheet information', withOr: 'Voluntary, in the same way', moves: null, src: GB_NPIS },
    ],
    dutiesNote:
      'The Only Representative is a role of UK REACH. The duties of GB CLP stay with the companies that GB CLP names, whatever has been agreed for UK REACH; a representative may still do that work as a service.',
    numbers: [
      { service: 'registration_dossiers', label: 'state UK REACH registration dossiers' },
      { service: 'sds_authoring', label: 'also state SDS authoring' },
      { service: 'classification', label: 'also state classification' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in the United Kingdom' },
    alsoNote:
      '“Also states” shows services that other steps of the import need, each stated on the vendor’s own website: classification, safety data sheets (SDS) and their review, labels, exposure scenarios and the monitoring of changes in the law. A service may be stated for the EU or in general: ask for the edition for Great Britain.',
    outsideNote:
      'A representative under UK REACH has to be established in Great Britain, so there the appointment cannot be made with the head office itself: ask which company of the provider takes it, and where it is registered.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'Two regulations do most of the work. Both began as EU law and have moved apart since 2021: UK REACH decides whether the substance may enter, GB CLP how it has to be classified and labelled. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'UK REACH',
        regime: 'Registration, evaluation, authorisation and restriction: Regulation (EC) No 1907/2006 as it applies in Great Britain',
        rules: [
          { title: 'Import counts as placing on the market', text: 'Import is the physical introduction into Great Britain, and it is deemed to be placing on the market. The duties start at the border, not at the first sale, and the text makes no exception for goods from the EU.', src: { cite: 'UK REACH, Article 3(10) and (12)', url: ukReach('article/3') } },
          { title: 'No registration, no import', text: 'Any importer of a substance, on its own or in a mixture, in quantities of one tonne or more per year submits a registration to HSE. Without it the substance may not be placed on the market where registration is required.', src: { cite: 'UK REACH, Articles 5 and 6(1)', url: ukReach('article/6') }, service: 'registration_dossiers' },
          { title: 'An EU registration does not count', text: 'HSE states that a company based in the EU cannot have its EU registration recognised under UK REACH. Only holders in Great Britain could carry theirs over, without a fee, and they still have to give HSE the initial information about it.', src: { cite: 'HSE, recognising EU REACH registrations under UK REACH', url: hse('reach/grandfathering-registrations.htm') }, service: 'registration_dossiers' },
          { title: 'Per substance and per company', text: 'A registration belongs to one substance and one legal entity. Mixtures are not registered, but the quantities of a substance in all imported mixtures are added up, and the sum decides whether one tonne is reached.', src: { cite: 'HSE, guidance for new registrants', url: hse('reach/new-registration.htm') }, service: 'registration_dossiers' },
          { title: 'Who may appoint an Only Representative', text: 'A person established outside Great Britain who manufactures a substance, formulates a mixture or produces an article that is imported into Great Britain. The appointment is by mutual agreement, and the representative has to be established in Great Britain.', src: { cite: 'UK REACH, Article 8(1)', url: ukReach('article/8') }, service: 'only_representative' },
          { title: 'What the representative has to be able to do', text: 'It needs a sufficient background in the practical handling of substances, and keeps available and up to date the quantities imported, the customers sold to, and the supply of the latest update of the safety data sheet.', src: { cite: 'UK REACH, Article 8(2)', url: ukReach('article/8') }, service: 'only_representative' },
          { title: 'Telling the importers', text: 'The manufacturer informs the importers in the same supply chain of the appointment. For the purposes of UK REACH they are then regarded as downstream users.', src: { cite: 'UK REACH, Article 8(3)', url: ukReach('article/8') } },
          { title: 'An inquiry comes before the dossier', text: 'A potential registrant first asks HSE whether the same substance has already been registered. Once the inquiry is accepted, HSE passes the inquirer’s contact details to the registrants of the substance and to the other inquirers, so that data can be shared. Studies on vertebrate animals are not repeated.', src: { cite: 'UK REACH, Article 26; HSE, guidance for new registrants', url: ukReach('article/26') }, service: 'registration_dossiers' },
          { title: 'One substance, one joint submission', text: 'Registrants of the same substance submit the core data together: one lead registrant files it for the others, and each of them then files its own part.', src: { cite: 'UK REACH, Article 11(1)', url: ukReach('article/11') }, service: 'registration_dossiers' },
          { title: 'The data grow with the tonnage', text: 'The information required steps up at 1, 10, 100 and 1,000 tonnes a year. From 10 tonnes a year per registrant a chemical safety report is part of the work.', src: { cite: 'UK REACH, Articles 12(1) and 14(1)', url: ukReach('article/12') }, service: 'esds_exposure_scenarios' },
          { title: 'When the import may start', text: 'A registrant may start the import if HSE gives no indication to the contrary within three weeks after the submission date.', src: { cite: 'UK REACH, Article 21(1)', url: ukReach('article/21') } },
          { title: 'The transition for EU supply chains', text: 'The import needs no registration of its own while the substance is covered under EU REACH: the supplier is a registrant or downstream user there, or an Only Representative of the manufacturer holds the registration. The supplier may change. The period ends on 27 October 2029, 2030 or 2031, by hazard and by tonnage.', src: { cite: 'UK REACH, Articles 127E(2) to (5) and 127P(4B)', url: ukReach('article/127E') }, service: 'registration_dossiers' },
          { title: 'Goods from Northern Ireland', text: 'The importer of qualifying Northern Ireland goods that were made there and are covered under EU REACH counts as a downstream user. From one tonne a year it notifies HSE before the import and supplies information about the substance.', src: { cite: 'UK REACH, Article 139A', url: ukReach('article/139A') } },
          { title: 'Polymers', text: 'Polymers themselves are not registered. The importer of a polymer registers the monomers and other substances in it that nobody up the supply chain has registered, if they make up 2 % by weight or more of the polymer and one tonne or more per year.', src: { cite: 'UK REACH, Articles 2(9) and 6(3)', url: ukReach('article/6') }, service: 'registration_dossiers' },
          { title: 'Articles', text: 'The importer of articles registers a substance in them if it is intended to be released and exceeds one tonne a year. It notifies HSE of a substance on the UK Candidate List above 0.1 % by weight and one tonne a year, unless exposure can be excluded, and passes information for safe use to the recipient.', src: { cite: 'UK REACH, Articles 7(1) to (3) and 33(1)', url: ukReach('article/7') } },
          { title: 'What needs no registration', text: 'Among others: the substances listed in Annex IV, the cases covered by Annex V, and a registered substance that was exported from Great Britain and is re-imported in the same supply chain, if it is the same substance and the safety information came with it.', src: { cite: 'UK REACH, Article 2(7)', url: ukReach('article/2') } },
          { title: 'Restricted and authorised substances', text: 'A substance with an entry in Annex XVII may be placed on the market only if it complies with the conditions of that entry. A substance in Annex XIV may be placed on the market for a use only if that use is authorised or one of the exceptions of the article applies. Both lists are those of UK REACH, not of the EU.', src: { cite: 'UK REACH, Articles 56(1) and 67(1)', url: ukReach('article/67') }, service: 'compliance_audit' },
          { title: 'Goods in transit', text: 'UK REACH does not apply to substances under customs supervision that are in temporary storage, in a free zone or free warehouse with a view to re-exportation, or in transit, provided that they undergo no treatment or processing.', src: { cite: 'UK REACH, Article 2(1)(b)', url: ukReach('article/2') } },
          { title: 'Keeping the registration current', text: 'A change of the registrant’s identity, of the composition, of the tonnage band or of the classification is filed with HSE without undue delay, and so is new knowledge about the risks of the substance.', src: { cite: 'UK REACH, Article 22(1)', url: ukReach('article/22') }, service: 'regulatory_monitoring' },
        ],
      },
      {
        tag: 'GB CLP',
        regime: 'Classification, labelling and packaging: Regulation (EC) No 1272/2008 as it applies in Great Britain',
        rules: [
          { title: 'The importer classifies', text: 'Manufacturers, importers and downstream users classify a substance or mixture before placing it on the market. A substance on the GB mandatory classification and labelling list is classified as that list says, not as Annex VI of the EU says.', src: { cite: 'GB CLP, Article 4(1) and (3)', url: gbClp('article/4') }, service: 'classification' },
          { title: 'No notification to HSE any more', text: 'The duty to notify HSE of the classification and labelling of a substance was removed on 21 May 2026, together with the GB notification database. The duty to classify and to label stays as it was.', src: GB_NOTIFICATION_ENDED },
          { title: 'Poison centre information is voluntary', text: 'The annex on poison centre notification and the UFI was revoked on 1 January 2024. HSE says that importers should send safety data sheet information to the National Poisons Information Service, and calls this a voluntary arrangement.', src: GB_NPIS },
          { title: 'The new EU hazard classes are not here', text: 'Annex I to GB CLP has no class for endocrine disruption, PBT, vPvB, PMT or vPvM properties. The health hazards end at section 3.10 and the environmental ones at 4.1, so a classification made for the EU is not automatically the one for Great Britain.', src: { cite: 'GB CLP, Annex I, Parts 3 and 4', url: gbClp('annex/I') }, service: 'classification' },
          { title: 'Following new information', text: 'The importer takes all reasonable steps to learn of new scientific information that affects the classification, evaluates it and updates the label. The information used for classification is kept for at least 10 years after the last supply.', src: { cite: 'HSE, duties of a GB-based importer; GB CLP, Article 49(1)', url: hse('chemical-classification/what-to-do/import-chemicals.htm') }, service: 'regulatory_monitoring' },
          { title: 'Advertising and offers', text: 'An advertisement for a hazardous substance mentions its hazard classes or categories. Where a member of the public can buy a hazardous mixture without first seeing the label, the advertisement mentions the types of hazard shown on it.', src: { cite: 'GB CLP, Article 48', url: gbClp('article/48') }, service: 'label_artwork' },
        ],
      },
      {
        tag: 'Other acts',
        regime: 'Other rules that name the importer, and the way on to Northern Ireland',
        rules: [
          { title: 'Consumer products', text: 'Where the manufacturer is not established in the United Kingdom and has no representative there, the person established there who places the product on the market is its producer: the product has to be safe, and carries the producer’s name and address unless that is not reasonable.', src: { cite: 'General Product Safety Regulations 2005, regulations 2, 5 and 7', url: gov('uksi/2005/1803/regulation/7') } },
          { title: 'Chemicals on the PIC list', text: 'An importer of chemicals on the GB PIC list reports the quantities it brought into Great Britain in the preceding year to the Designated National Authority, in the first quarter of each year.', src: { cite: 'GB PIC, Regulation (EU) No 649/2012, Article 10(1)', url: gov('eur/2012/649/article/10') } },
          { title: 'Goods that go on to Northern Ireland', text: 'Northern Ireland applies the EU rules. Chemicals moved there from Great Britain are treated as imports into the EU, with the registration, notification and label that EU law asks for.', src: { cite: 'HSENI, Chemicals', url: HSENI } },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label at import',
    sdsIntro:
      'A sheet and a label made for the EU come close, but they are not the documents that the law of Great Britain describes. The subheadings of the sheet, the supplier it names, the language and the classification behind it are set here.',
    sds: [
      { title: 'A safety data sheet by the first delivery', text: 'The supplier gives the recipient a safety data sheet compiled in accordance with Annex II to UK REACH when the product is classified as hazardous. It is free of charge and is provided no later than the date of the first supply.', src: { cite: 'UK REACH, Article 31(1) and (8)', url: ukReach('article/31') }, service: 'sds_authoring' },
      { title: 'The subheadings are not those of the EU sheet', text: 'Annex II to UK REACH keeps the earlier list: section 11 has only subsection 11.1, and “Other adverse effects” is 12.6. The EU list has 11.2 for other hazards, 12.6 for endocrine disrupting properties and 12.7 for other adverse effects.', src: { cite: 'UK REACH, Annex II, Part B, next to REACH, Annex II, Part B', url: ukReach('annex/II') }, service: 'sds_review' },
      { title: 'Whose name stands in section 1.3', text: 'The supplier of the sheet is identified with full address, telephone number and an e-mail address, whether it is the importer, the Only Representative, a downstream user or a distributor. Where a representative has been appointed, the manufacturer outside Great Britain may be named as well.', src: { cite: 'UK REACH, Annex II, Part A, section 1.3', url: ukReach('annex/II') }, service: 'sds_review' },
      { title: 'The emergency number in section 1.4', text: 'The sheet refers to an emergency information service. Where an official advisory body exists, its number is given and can be enough; limits of hours or of information are stated.', src: { cite: 'UK REACH, Annex II, Part A, section 1.4', url: ukReach('annex/II') }, service: 'emergency_telephone' },
      { title: 'The sheet is in English', text: 'The safety data sheet is supplied in English. It may also be supplied in other languages.', src: { cite: 'UK REACH, Article 31(5)', url: ukReach('article/31') }, service: 'sds_translation' },
      { title: 'Language and content of the label', text: 'The label is written in English; other languages may be added if the same details appear in all of them. It carries the supplier’s name, address and telephone number, the product identifiers and, where they apply, pictograms, signal word, hazard and precautionary statements and supplemental information.', src: { cite: 'GB CLP, Article 17', url: gbClp('article/17') }, service: 'label_artwork' },
      { title: 'When something changes', text: 'New information on hazards or on risk management, an authorisation or a restriction means a new version without delay. It goes free of charge to everyone supplied in the preceding 12 months.', src: { cite: 'UK REACH, Article 31(9)', url: ukReach('article/31') }, service: 'sds_review' },
    ],
    fees: {
      heading: 'What HSE charges for one registration',
      sub: 'The fee is paid per registration. It does not depend on the tonnage band, and a joint submission costs the same as an individual one: only the size of the company changes it. The provider’s own fee, the access to test data and any new tests come on top, and the law sets no price for them.',
      columns: ['Size of the company', 'Registration, any tonnage band', 'Update to a higher tonnage band'],
      byTonnage: false,
      rows: [
        { band: 'Standard fee', amounts: [2222, 2222] },
        { band: 'Medium enterprise', amounts: [740, 1249] },
        { band: 'Small enterprise', amounts: [399, 672] },
        { band: 'Micro enterprise', amounts: [57, 96] },
      ],
      srcNote: 'Fees from 1 April 2025, set by S.I. 2025/299.',
      src: { cite: 'HSE, UK REACH fees and charges', url: hse('reach/fees-and-charges-table.htm') },
      notes: [
        { text: 'With an Only Representative, the size that counts is that of the manufacturer outside Great Britain, with its linked and partner companies, not the size of the representative.', src: { cite: 'Regulation (EC) No 340/2008 as it applies in Great Britain, Article 12', url: gov('eur/2008/340/article/12') } },
        { text: 'No fee is charged for 1 to 10 tonnes a year when the registration contains all the information of Annex VII to UK REACH.', src: { cite: 'Regulation (EC) No 340/2008 as it applies in Great Britain, Article 3(1)', url: gov('eur/2008/340/article/3') } },
        { text: 'HSE works out the fee after the dossier has passed its first check, and sends the invoice to the e-mail address of the account in the service “Comply with UK REACH”.', src: { cite: 'HSE, UK REACH fees and charges', url: hse('reach/fees-and-charges-table.htm') } },
      ],
    },
    datesIntro: 'Dates that the acts above set themselves, oldest first. A new import has no date of its own: the registration comes before it. The dates of 2029 to 2031 are for imports under the transition only.',
    dates: [
      { date: '2024-01-01', region: 'UK', text: 'The annex on poison centre notification and the UFI is revoked.', src: { cite: 'GB CLP, Annex VIII (revoked)', url: gbClp('annex/VIII') } },
      { date: '2025-04-01', region: 'UK', text: 'The registration fee is £2,222 for every tonnage band, with lower fees for small and medium-sized companies.', src: { cite: 'S.I. 2025/299; HSE, UK REACH fees and charges', url: hse('reach/fees-and-charges-table.htm') } },
      { date: '2026-05-21', region: 'UK', text: 'The notification of classification and labelling to HSE ends.', src: GB_NOTIFICATION_ENDED },
      { date: '2026-08-06', region: 'UK', text: 'The transitional deadlines move to 2029, 2030 and 2031.', src: { cite: 'S.I. 2026/849, regulations 1 and 4', url: gov('uksi/2026/849/made') } },
      { date: '2029-10-27', region: 'UK', text: 'The transition ends for substances from 1,000 tonnes a year; for those classified as very toxic to aquatic life (acute or chronic category 1) from 100 tonnes; for carcinogenic, mutagenic and reprotoxic substances of category 1A or 1B from one tonne; and for substances on the Candidate List by 27 October 2027.', src: GB_DEADLINES },
      { date: '2030-10-27', region: 'UK', text: 'The transition ends for substances from 100 tonnes a year, and for those added to the Candidate List between 28 October 2027 and 27 October 2028.', src: GB_DEADLINES },
      { date: '2031-10-27', region: 'UK', text: 'The transition ends for substances from one tonne a year.', src: GB_DEADLINES },
    ],
    faq: [
      { q: 'Does an EU REACH registration cover Great Britain?', a: 'No. UK REACH asks for a registration with HSE (Article 6(1)), and HSE states that companies based in the EU cannot have their EU registrations recognised. What an EU registration can do is support a transitional import by a customer that was a downstream user or distributor before 2021 (Article 127E).' },
      { q: 'Can the Only Representative that we have in the EU act for Great Britain?', a: 'Not from the EU. Article 8(1) of UK REACH asks for a person established in Great Britain. A provider may act in both markets through different companies: the appointment for Great Britain is then made with the one established there.' },
      { q: 'Is an Only Representative mandatory?', a: 'No. Article 8(1) says that a manufacturer outside Great Britain may appoint one by mutual agreement. Without a representative each importer carries the importer’s duties itself.' },
      { q: 'Do we still notify HSE of the classification of a substance?', a: 'No. The duty ended on 21 May 2026 with S.I. 2026/484. For substances placed on the market in Northern Ireland the notification goes to the C&L Inventory of ECHA, as in the EU.' },
      { q: 'Does a product for Great Britain need a UFI?', a: 'Not under GB CLP: Annex VIII was revoked on 1 January 2024. Sending information to the National Poisons Information Service is voluntary. A product that is also sold in Northern Ireland or in the EU needs the UFI and the notification there.' },
      { q: 'We start selling to a new customer in Great Britain. Can it use the transition?', a: 'Only if that customer itself was a downstream user or distributor of the substance under EU REACH in the two years before 1 January 2021. HSE says that others need a registration before their import reaches one tonne a year.' },
      { q: 'What applies below one tonne a year?', a: 'No registration under Article 6(1) of UK REACH. The tonnage does not matter for the rest: classification and labelling (GB CLP, Article 4) and the safety data sheet (UK REACH, Article 31) have no lower limit of one tonne.' },
      { q: 'Which territory does this page cover?', a: 'England, Scotland and Wales. Northern Ireland applies EU REACH and EU CLP, so chemicals moved there from Great Britain are treated as imports into the EU (HSENI). Our page on imports into the EU covers those rules.' },
    ],
    faqNote: 'For the answers that name HSE and HSENI:',
    faqSources: [
      { cite: 'HSE, recognising EU REACH registrations', url: hse('reach/grandfathering-registrations.htm') },
      GB_DUIN,
      { cite: 'HSE, changes to the GB CLP Regulation', url: hse('chemical-classification/legal/changes-gb-clp-regulation.htm') },
      { cite: 'HSENI, Chemicals', url: HSENI },
    ],
    industries: [
      { href: industryHref('cosmetics'), name: 'cosmetics' },
      { href: industryHref('biocides'), name: 'biocides' },
      { href: industryHref('agrochemicals'), name: 'pesticides' },
      { href: industryHref('toys-consumer-articles'), name: 'toys' },
      { href: industryHref('electronics-batteries'), name: 'electrical equipment' },
    ],
    classifierFits: false,
    tools: [
      { href: '/ghs-label-maker/gb-clp-uk/', name: 'GB CLP label maker' },
      { href: '/pictogram-selector/', name: 'pictogram selector with GB CLP' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/reach/', name: 'REACH, with a section on UK REACH' },
      { href: '/compliance/sds/sds-authoring-software/', name: 'why the GB sheet is not the EU sheet' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: 'EU REACH, KKDIK in Türkiye and K-REACH in Korea',
  },
  {
    slug: 'import-tr',
    checked: '2026-12-24',
    lead: (n, acts) =>
      `Türkiye has its own REACH, called KKDIK, and its own CLP, called SEA. The registration goes to the Ministry of Environment, Urbanisation and Climate Change, the papers are in Turkish, and the duties fall on the company established in Türkiye that brings the goods in. This page sets out who carries which duty, what the two regulations ask for, the deadlines up to 2030, what the Ministry charges, and the ${n} providers whose own websites state a KKDIK service. ${acts} of them say that they act as Only Representative.`,
    routesHeading: 'Three ways to bring a chemical into Türkiye',
    routesIntro:
      'KKDIK does not address the manufacturer abroad. It addresses whoever is established in Türkiye and responsible for the import, or the representative that the manufacturer appoints there. A registration with ECHA does not take the place of the Turkish one.',
    routes: [
      {
        title: 'Each customer imports and registers',
        text: 'The buyer established in Türkiye is the importer. It applies to the Ministry for a registration of every substance that it brings in at one tonne a year or more, on its own or in a mixture, through the Chemical Registration System (KKS).',
        src: kkdik('Articles 4(1)(s) and 7(1)'),
        service: 'registration_dossiers',
      },
      {
        title: 'You appoint an Only Representative',
        text: 'A manufacturer, formulator or producer of articles outside Türkiye agrees with a person established in Türkiye that this person fulfils the importers’ duties under KKDIK. The importers in that supply chain then count as downstream users.',
        src: TR_OR,
        service: 'only_representative',
      },
      {
        title: 'Your own company in Türkiye imports',
        text: 'An importer is any natural or legal person established in Türkiye who is responsible for the import. A subsidiary that takes this role carries the importer’s duties itself, under KKDIK and under SEA.',
        src: { cite: 'KKDIK, Article 4(1)(s); SEA, Article 4(1)(ş)', url: KKDIK },
      },
    ],
    duties: [
      { duty: 'Registration of a substance from one tonne a year', without: 'Each importer', withOr: 'The representative', moves: true, src: kkdik('Articles 7(1) and 9(1)') },
      { duty: 'Records of quantities imported and customers supplied', without: 'Each importer', withOr: 'The representative', moves: true, src: kkdik('Articles 9(2) and 32(1)') },
      { duty: 'Restrictions at import', without: 'Each importer', withOr: 'The representative, as part of the importer’s duties under KKDIK', moves: true, src: kkdik('Articles 9(1) and 57(1)') },
      { duty: 'Safety data sheet in Turkish', without: 'The importer, as the supplier', withOr: 'Still the importer, as a supplier; the representative keeps track of who has the latest version', moves: false, src: kkdik('Articles 9(2) and 27(1)') },
      { duty: 'Classification, and a label in Turkish', without: 'Each importer', withOr: 'Still the importer', moves: false, src: { cite: 'SEA, Articles 6(1)(a) and (ç) and 19(2)', url: SEA } },
      { duty: 'Notification of the classification to the Ministry', without: 'Each importer, unless the substance is registered under KKDIK', withOr: 'Still the importer; a representative in Türkiye may file it for the importer', moves: false, src: { cite: 'SEA, Article 41(3) to (5)', url: SEA } },
      { duty: 'Information for the National Poison Centre on hazardous mixtures', without: 'Each importer', withOr: 'Still the importer', moves: false, src: TR_POISON },
    ],
    dutiesNote:
      'The Only Representative is a role of KKDIK. SEA has its own rule: the company abroad may name a representative in Türkiye by contract to file the notification of the classification, but the duty itself stays with the importer.',
    numbers: [
      { service: 'registration_dossiers', label: 'state KKDIK registration dossiers' },
      { service: 'sds_authoring', label: 'also state SDS authoring' },
      { service: 'classification', label: 'also state classification' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in Türkiye' },
    alsoNote:
      '“Also states” shows services that other steps of the import need, each stated on the vendor’s own website: classification, safety data sheets (SDS), their translation and review, labels, notification of the classification (C&L), poison centre notification (PCN) and exposure scenarios. A service may be stated for the EU or in general: ask for the Turkish one.',
    outsideNote:
      'A representative under KKDIK has to be established in Türkiye, so there the appointment cannot be made with the head office itself: ask which company of the provider takes it, and where it is registered.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'KKDIK decides whether the substance may enter, SEA how it has to be classified and labelled. The Ministry’s Procedures and Principles of August 2025 say how the registration is done. The sources are in Turkish, and the wording here is ours. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'KKDIK',
        regime: 'Registration, evaluation, authorisation and restriction of chemicals: regulation of 23 June 2017, Official Gazette 30105',
        rules: [
          { title: 'Import counts as placing on the market', text: 'Import is the physical entry into the customs territory of Türkiye, and placing on the market covers import. The duties start at the border, not at the first sale.', src: kkdik('Article 4(1)(r) and (ğğ)') },
          { title: 'No registration, no import', text: 'A substance that has to be registered may not be placed on the market without a registration. The ban takes effect in steps: on 31 December 2026, 2028 or 2030, by tonnage and by hazard.', src: kkdik('Articles 6(1) and 66(1)(a)'), service: 'registration_dossiers' },
          { title: 'The application goes to the Ministry', text: 'The importer applies through the Chemical Registration System on the Ministry’s website. KKDIK was drawn up after the EU REACH Regulation, but it has no provision that accepts a registration made in the EU in place of its own.', src: kkdik('Articles 7(1) and 65(1)'), service: 'registration_dossiers' },
          { title: 'The provisional registration of 2026', text: 'Whoever could not file the full dossier had to file a provisional registration with a smaller set of data. Leaders had until 31 March 2026, members of a joint registration until 30 September. In March the Ministry let companies file alone until 30 September, with a stated reason.', src: { cite: 'Ministry, Procedures and Principles, Article 10; letter of March 2026 (Istanbul Chamber of Industry)', url: TR_LETTER }, service: 'registration_dossiers' },
          { title: 'The system stays open', text: 'After 30 September 2026 the Ministry announced that its system stays open for new substances, for updates and for applications held up by technical problems. Until the registration number is issued, the application number can be used. The fee is due within 15 days of the application.', src: TR_STILL_OPEN },
          { title: 'Two more years for the first deadline', text: 'Where the deadline is 31 December 2026 and the substance has a provisional registration, more time can be requested in the system during December 2026, with reasons. If the Ministry accepts, the full registration is due on 31 December 2028. Two years is the most that the procedures allow.', src: TR_MORE_TIME, service: 'registration_dossiers' },
          { title: 'A substance that is new to Türkiye', text: 'For a substance imported for the first time after 31 October 2025, the pre-registration for the data-sharing forum (ön-MBDF) is sent within 30 days of placing on the market. The leader of the joint registration is chosen within six months.', src: { cite: 'Ministry, Procedures and Principles, Articles 5(2), 6(2) and 8(1)', url: TR_PROCEDURES } },
          { title: 'Who may appoint an Only Representative', text: 'A person outside Türkiye who manufactures a substance, formulates a mixture or produces an article that is imported into Türkiye. The appointment is by mutual agreement, and the representative has to be established in Türkiye. It is then responsible for the importer’s duties under KKDIK.', src: kkdik('Article 9(1)'), service: 'only_representative' },
          { title: 'What the representative has to be able to do', text: 'It needs sufficient knowledge of the substance and its use, and keeps up-to-date information on the quantities imported, the customers sold to, and the supply of the latest update of the safety data sheet.', src: kkdik('Article 9(2)'), service: 'only_representative' },
          { title: 'Telling the importers', text: 'The manufacturer informs the importers in the same supply chain of the appointment. Under KKDIK they are then regarded as downstream users.', src: kkdik('Article 9(3)') },
          { title: 'One substance, one joint submission', text: 'A lead registrant files the core data for all, and each registrant then files its own part. A registrant may file separately if the joint way is disproportionately costly, would disclose confidential business information, or if it disagrees with the leader on the choice of data. It gives its reasons.', src: kkdik('Article 12(1), (3) and (4)'), service: 'registration_dossiers' },
          { title: 'The data grow with the tonnage', text: 'The information required steps up at 1, 10, 100 and 1,000 tonnes a year. From 10 tonnes a year per registrant a chemical safety report is part of the work.', src: kkdik('Articles 13(1) and 15(1)'), service: 'esds_exposure_scenarios' },
          { title: 'When the import may start', text: 'A registrant may start or continue the import if the Ministry gives no indication to the contrary within three weeks after the application date.', src: kkdik('Article 21(1)') },
          { title: 'Polymers', text: 'Polymers themselves are not registered. The importer of a polymer registers the monomers and other substances in it that nobody up the supply chain has registered, if they make up 2 % by weight or more of the polymer and one tonne or more per year.', src: kkdik('Articles 2(7) and 7(3)'), service: 'registration_dossiers' },
          { title: 'Articles', text: 'The importer of articles registers a substance in them if it is intended to be released and exceeds one tonne a year. The duty to notify listed substances of very high concern above 0.1 % by weight, and to pass on their names, depends on a Turkish list whose articles apply from 31 December 2026.', src: kkdik('Articles 8(1), (2) and (7), 29 and 66(1)(b)') },
          { title: 'What needs no registration', text: 'Among others: the substances listed in Annex 4, the cases covered by Annex 5, substances for use in medicines, food and feed, and a registered substance that was exported from Türkiye and is re-imported in the same supply chain with its safety information.', src: kkdik('Article 2(3) and (5)') },
          { title: 'Restricted and authorised substances', text: 'A substance with an entry in Annex 17 may be placed on the market or used only under the conditions of that entry. The authorisation of the substances in Annex 14 starts to apply on 31 December 2028.', src: kkdik('Articles 46(1), 57(1) and 66(1)(b)'), service: 'compliance_audit' },
          { title: 'Goods in transit', text: 'KKDIK does not cover substances under customs supervision that are in temporary storage, in a free zone or in a warehouse with a view to re-export, or in transit, provided that they undergo no treatment or processing.', src: kkdik('Article 2(2)(b)') },
          { title: 'Keeping the registration current', text: 'A change of the registrant’s identity, of the composition, of the tonnage band or of the classification is filed with the Ministry, and so is new knowledge about the risks. The procedures give three months from the day the need arises.', src: { cite: 'KKDIK, Article 22(1); Ministry, Procedures and Principles, Article 15(1)', url: TR_PROCEDURES }, service: 'regulatory_monitoring' },
          { title: 'Ten years of records', text: 'Each importer, downstream user and distributor keeps the information that it needs for its duties available for at least 10 years after it last imported, supplied or used the substance or mixture.', src: kkdik('Article 32(1)') },
          { title: 'Inspections and penalties', text: 'The Ministry inspects under the Environment Law No. 2872 and the product safety legislation. A breach leads to the administrative and criminal penalties of the laws that the regulation names.', src: kkdik('Articles 62(1) and 63(1)') },
        ],
      },
      {
        tag: 'SEA',
        regime: 'Classification, labelling and packaging of substances and mixtures: regulation of 11 December 2013, Official Gazette 28848',
        rules: [
          { title: 'The importer classifies', text: 'Manufacturers, importers and downstream users classify a substance or mixture before placing it on the market. A substance with an entry in Part 3 of Annex 6 to the Turkish regulation is classified as that entry says.', src: { cite: 'SEA, Article 6(1)(a) and (c), as amended on 10 December 2020', url: SEA_2020 }, service: 'classification' },
          { title: 'Notification within one month', text: 'The importer notifies the classification and labelling to the Ministry, through the Chemical Registration System, within one month of placing the substance on the market. This covers substances that have to be registered under KKDIK and hazardous ones. A substance already registered under KKDIK is not notified again.', src: { cite: 'SEA, Articles 40 and 41(1), (3) and (5), as amended on 10 December 2020', url: SEA_2020 }, service: 'cl_inventory_notification' },
          { title: 'Information for the National Poison Centre', text: 'Since 1 January 2025 the importer gives the National Poison Centre of the Ministry of Health detailed information on the composition and the hazards of a mixture that is classified for its health or physical effects, before placing it on the market. The Ministry of Health sets the format.', src: TR_POISON, service: 'pcn_notification' },
          { title: 'Advertising and offers', text: 'An advertisement for a hazardous substance states its hazard classes or categories. Where the public can buy a hazardous mixture without knowing what the label says, the advertisement mentions the hazards shown on it.', src: { cite: 'SEA, Article 48', url: SEA }, service: 'label_artwork' },
          { title: 'Keeping the basis of the classification', text: 'The supplier keeps all the information used for classification and labelling available for at least 10 years after it last supplied the substance or mixture. The Ministry may ask for it.', src: { cite: 'SEA, Article 49(1) and (3)', url: SEA }, service: 'classification' },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label at import',
    sdsIntro:
      'A Turkish translation of the EU sheet is not yet a Turkish safety data sheet. KKDIK also says who may prepare it, what stands in section 16 and where a copy goes.',
    sds: [
      { title: 'Prepared by a certified expert', text: 'The supplier gives the recipient a safety data sheet that follows Annex 2 to KKDIK and was prepared by a chemical assessment expert (KDU) certified under Annex 18, when the product is classified as hazardous. The sheet carries the classification under SEA.', src: kkdik('Article 27(1) and (11)'), service: 'sds_authoring' },
      { title: 'In Turkish, and free of charge', text: 'The sheet is supplied in Turkish. It is free of charge and provided in writing or electronically.', src: kkdik('Article 27(5) and (8)'), service: 'sds_translation' },
      { title: 'Section 16 names the expert', text: 'Section 16 gives the contact details of the expert who prepared the sheet, and the date and number of the certificate.', src: { cite: 'Ministry, Procedures and Principles, Article 16(2)', url: TR_PROCEDURES }, service: 'sds_review' },
      { title: 'A copy goes to the Ministry', text: 'The supplier uploads the safety data sheet to the Ministry’s own program for safety data sheets.', src: { cite: 'Ministry, Procedures and Principles, Article 16(1)', url: TR_PROCEDURES } },
      { title: 'The label is in Turkish', text: 'The label of a hazardous substance or mixture is prepared in Turkish; other languages may be added if the same details appear in all of them. It carries the supplier’s name, address and telephone number, the product identifiers and, where they apply, pictograms, signal word, hazard and precautionary statements.', src: { cite: 'SEA, Article 19', url: SEA }, service: 'label_artwork' },
      { title: 'When something changes', text: 'New information on hazards or on risk management, an authorisation or a restriction means a new version of the sheet without delay, free of charge to everyone supplied in the preceding 12 months. A label is updated without delay when the new hazard is more severe, otherwise within 18 months.', src: { cite: 'KKDIK, Article 27(9) and (10); SEA, Article 32', url: KKDIK }, service: 'sds_review' },
    ],
    fees: {
      heading: 'What the Ministry charges for one registration',
      sub: 'The fee is paid per registration, by the tonnage band, and the same rules apply to a provisional registration. It is only the part that goes to the Ministry: the provider’s own fee, the access to test data and any new tests come on top, and the law sets no price for them.',
      columns: ['Tonnage band', 'Individual submission', 'Joint submission'],
      byTonnage: true,
      rows: [
        { band: '1 to 10 tonnes a year', amounts: [6412, 4881] },
        { band: '10 to 100 tonnes a year', amounts: [16075, 11294] },
        { band: '100 to 1,000 tonnes a year', amounts: [45151, 32514] },
        { band: 'Above 1,000 tonnes a year', amounts: [96990, 77665] },
      ],
      srcNote: 'Standard fees of 2026 in Turkish lira.',
      src: { cite: 'Ministry, unit price list 2026 (table of the Turkish Chemical Manufacturers Association, TKSD)', url: TR_FEES },
      notes: [
        { text: 'The amounts include VAT of 20 percent: TRY 6,412 is a fee of TRY 5,343.33 and TRY 1,068.67 of VAT.', src: { cite: 'Doruksistem, breakdown of the fees of 2026', url: TR_FEES_VAT } },
        { text: 'The Ministry publishes a new list every year, so the amounts of 2026 end with the year.', src: kkdik('Article 59(2)') },
        { text: 'Small and medium-sized companies pay less: from TRY 326 for a micro enterprise in a joint submission of 1 to 10 tonnes to TRY 65,016 for a medium-sized one that registers alone above 1,000 tonnes.', src: { cite: 'Ministry, unit price list 2026 (TKSD), Table 2', url: TR_FEES } },
        { text: 'No fee is charged for 1 to 10 tonnes a year when the registration contains all the information of Annex 7 to KKDIK.', src: kkdik('Article 59(3)') },
        { text: 'The registration fees apply to a provisional registration as well.', src: { cite: 'Ministry, Procedures and Principles, Article 10(4)', url: TR_PROCEDURES } },
      ],
    },
    datesIntro: 'Dates that the acts above and the Ministry set, oldest first. The deadlines of 2026, 2028 and 2030 are for the full registration.',
    dates: [
      { date: '2025-01-01', region: 'TR', text: 'Information on hazardous mixtures goes to the National Poison Centre before they are placed on the market.', src: { cite: 'SEA, Article 44/A; amending regulation of 10 December 2020, Article 31', url: SEA_2020 } },
      { date: '2025-08-05', region: 'TR', text: 'The Ministry’s Procedures and Principles for the registration apply.', src: { cite: 'Ministry, Procedures and Principles, Article 18', url: TR_PROCEDURES } },
      { date: '2026-09-30', region: 'TR', text: 'Last day for the provisional registration, in a joint submission or alone.', src: { cite: 'Ministry, letter of March 2026 (Istanbul Chamber of Industry)', url: TR_LETTER } },
      { date: '2026-12-31', region: 'TR', text: 'Full registration for substances from 1,000 tonnes a year; for those classified as very toxic to aquatic life (acute or chronic category 1) from 100 tonnes; and for carcinogenic, mutagenic and reprotoxic substances of category 1A or 1B from one tonne. The month is also the last for a request for more time.', src: TR_DEADLINES },
      { date: '2028-12-31', region: 'TR', text: 'Full registration for substances from 100 tonnes a year, and for those of the first group where the Ministry has given more time. The rules on authorisation start to apply.', src: kkdik('Transitional Article 2(1)(b) and Article 66(1)(b)') },
      { date: '2030-12-31', region: 'TR', text: 'Full registration for substances from one tonne a year.', src: TR_DEADLINES },
    ],
    faq: [
      { q: 'Does an EU REACH registration cover Türkiye?', a: 'No. The application goes to the Turkish Ministry through its own system (KKDIK, Article 7(1)), and the regulation has no provision that accepts an EU registration in its place.' },
      { q: 'Can the Only Representative that we have in the EU act for Türkiye?', a: 'Not from the EU. Article 9(1) of KKDIK asks for a person established in Türkiye. A provider may act in both markets through different companies: the appointment for Türkiye is then made with the one established there.' },
      { q: 'Is an Only Representative mandatory?', a: 'No. Article 9(1) says that a manufacturer outside Türkiye may appoint one by mutual agreement. Without a representative each importer registers for itself.' },
      { q: 'We missed 30 September 2026. Is the market closed?', a: 'The Ministry announced on 5 October 2026 that its system stays open for the registration of new substances and for applications held up by technical problems. It also said that inspections of manufacturers and importers are being prepared. Whether a particular substance can still be filed, and how, is a question for the Ministry’s chemicals help desk or for a representative.' },
      { q: 'Can the deadline of 31 December 2026 be moved?', a: 'For a substance that already has a provisional registration, a request can be filed in the Ministry’s system during December 2026. If it is accepted, the full registration is due on 31 December 2028 (Procedures and Principles, Article 11). Without a provisional registration the request is not possible.' },
      { q: 'Is a Turkish translation of our safety data sheet enough?', a: 'Not by itself. KKDIK asks for a sheet that follows its own Annex 2, carries the classification under the Turkish regulation and was prepared by a certified chemical assessment expert (Article 27(1) and (11)). The name and the certificate number of that expert stand in section 16.' },
      { q: 'Does a product for Türkiye need a UFI?', a: 'The Turkish regulation does not mention one. Article 44/A of SEA asks for detailed information on the composition and the hazards of the mixture, given to the National Poison Centre in the format that the Ministry of Health sets.' },
      { q: 'What applies below one tonne a year?', a: 'No registration under Article 7(1) of KKDIK. The tonnage does not matter for the rest: classification and labelling (SEA, Article 6), the notification to the Ministry for hazardous substances (SEA, Articles 40 and 41) and the safety data sheet (KKDIK, Article 27) have no lower limit of one tonne.' },
    ],
    faqNote: 'For the answers on 2026:',
    faqSources: [
      { cite: 'Ministry, Procedures and Principles of 5 August 2025', url: TR_PROCEDURES },
      TR_STILL_OPEN,
      TR_MORE_TIME,
    ],
    industries: [],
    tools: [
      { href: '/ghs-label-maker/', name: 'GHS label maker' },
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    classifierFits: false,
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with Türkiye' },
      { href: '/compliance/reach/', name: 'REACH' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: 'EU REACH, UK REACH and K-REACH in Korea',
  },
  {
    slug: 'import-us',
    checked: '2026-12-24',
    lead: (n) =>
      `The United States has no Only Representative. Two federal acts meet a chemical at the border, and both address the importer: TSCA asks for a signed certification with every shipment and for a notice before a new substance arrives, and OSHA’s Hazard Communication Standard (HazCom) asks for a classification, a label and a safety data sheet in English with a US address. This page sets out who carries which duty, what the rules ask for with their sections, what EPA charges, the dates to 2028, and lists ${n} providers that prepare these papers, in their own words.`,
    routesHeading: 'Three ways to bring a chemical into the United States',
    routesIntro:
      'Under TSCA, to import is to manufacture. Under HazCom, the importer is the first business with employees in the United States that receives the goods. Neither act lets a manufacturer abroad name somebody else who takes these duties over, so the question is who the importer is.',
    routes: [
      {
        title: 'Your customer imports',
        text: 'The buyer in the United States certifies the shipment under TSCA, classifies the product, and puts its own name, US address and US telephone number on the label and the data sheet. It may use your data sheet if that sheet meets HazCom. This holds for a company that uses the product only in its own plant as well.',
        src: { cite: 'OSHA, letter of interpretation of 18 September 2018, questions 2 to 6', url: OSHA_2018 },
        service: 'sds_authoring',
      },
      {
        title: 'Your own company in the United States imports',
        text: 'A subsidiary with employees in the country becomes the importer under both acts. Its name and US address stand on the label, it signs the certification, and only a company that is incorporated, licensed or doing business in the United States can file the notice for a new substance.',
        src: { cite: '40 CFR 720.3, principal importer; 29 CFR 1910.1200(c), importer', url: cfr(40, '720.3') },
        service: 'law_chemicals',
      },
      {
        title: 'You enter the goods from abroad',
        text: 'A corporation without a seat in the United States may make the customs entry itself if it has a resident agent in the state of the port and a customs bond with a US surety. That settles the entry. It does not settle HazCom, where the importer has to have employees in the country, nor the notice for a new substance.',
        src: { cite: '19 CFR 141.18', url: cfr(19, '141.18') },
      },
    ],
    dutyWords: {
      heading: 'Who does what, when your customer imports and when your own US company does',
      without: 'Your customer imports',
      withOr: 'Your own US company imports',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'TSCA certification of the shipment', without: 'The customer, or its authorised agent', withOr: 'Your US company, or its authorised agent', moves: true, src: { cite: '19 CFR 12.121(a)', url: cfr(19, '12.121') } },
      { duty: 'Notice for a substance that is not on the TSCA Inventory', without: 'The customer, as the principal importer; you can send EPA the confidential identity yourself', withOr: 'Your US company', moves: true, src: { cite: '40 CFR 720.22(b) and 720.40(e)', url: cfr(40, '720.22') } },
      { duty: 'Report on imported volumes every four years', without: 'The customer, from 25,000 lb a year at one site', withOr: 'Your US company, from the same volume', moves: true, src: { cite: '40 CFR 711.8 and 711.20', url: cfr(40, '711.8') } },
      { duty: 'Classification, and a safety data sheet in English', without: 'The customer, who may take over a sheet of yours that meets HazCom', withOr: 'Your US company', moves: true, src: { cite: '29 CFR 1910.1200(d)(1) and (g)(1)', url: HAZCOM } },
      { duty: 'Name, US address and US telephone number on the label', without: 'The customer’s', withOr: 'Those of your US company', moves: true, src: { cite: '29 CFR 1910.1200(f)(1)(vi)', url: HAZCOM } },
      { duty: 'Hazard communication program, access to the sheets and training of the workers', without: 'The customer, as the employer', withOr: 'Still the customer, as the employer', moves: false, src: { cite: '29 CFR 1910.1200(e)(1), (g)(8) and (h)', url: HAZCOM } },
    ],
    dutiesNote:
      'A service company can prepare all of these papers and can be named as a contact for more information. OSHA’s answer to the question whether it can be the responsible party in the importer’s place is no (letter of 18 September 2018, questions 8 and 9). Under TSCA an agent may help with the notice, but the importer signs it (40 CFR 720.40(e)(1)).',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'label_artwork', label: 'state label content or artwork' },
      { service: 'sds_translation', label: 'state SDS translation' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in the United States' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology, EPA pesticide registration (FIFRA) and regulatory monitoring. A service may be stated for other markets too, so ask for the United States when you write.',
    outsideNote:
      'The acts do not say where a data sheet has to be written. They say whose name and US address stand on it.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'TSCA is applied by EPA, with Customs and Border Protection at the port. HazCom is applied by OSHA and covers chemicals that workers are exposed to. The transport rules of the Department of Transportation come on top. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'TSCA',
        regime: 'Toxic Substances Control Act: 19 CFR part 12 at the border, 40 CFR chapter I, subchapter R for the rest',
        rules: [
          { title: 'To import is to manufacture', text: 'The act counts import into the customs territory of the United States as manufacture. EPA therefore holds the importer responsible for compliance in the same way as a manufacturer in the country.', src: { cite: '40 CFR 707.20(b)(1)', url: cfr(40, '707.20') } },
          { title: 'A signed certification with every shipment', text: 'For a chemical in bulk or in a mixture the importer, or its authorised agent, certifies that all chemical substances in the shipment comply with the rules and orders under TSCA. The wording is fixed in the regulation.', src: { cite: '19 CFR 12.121(a)(1)', url: cfr(19, '12.121') }, service: 'law_chemicals' },
          { title: 'Products outside TSCA', text: 'Pesticides, food, food additives, drugs, cosmetics and medical devices made for that use are not chemical substances under TSCA. If the shipment is not clearly identified as such a product, the importer certifies that it is not subject to TSCA.', src: { cite: '19 CFR 12.121(a)(2); 40 CFR 720.3', url: cfr(19, '12.121') } },
          { title: 'How the certification is filed', text: 'In writing or electronically, in the customs system ACE, before the shipment is released. It carries the name, the telephone number and the email address of the person who certifies.', src: { cite: '19 CFR 12.121(a)(3)', url: cfr(19, '12.121') } },
          { title: 'Articles', text: 'A chemical that arrives as part of an article needs a certification only where a rule or an order under TSCA says so.', src: { cite: '19 CFR 12.121(b)', url: cfr(19, '12.121') } },
          { title: 'When you do not disclose the composition', text: 'EPA expects the importer to certify from its own knowledge. If the supplier keeps the composition of a mixture to itself, the importer should ask, and the supplier may at least state that the substances comply with TSCA. The importer’s documented efforts can reduce a penalty.', src: { cite: '40 CFR 707.20(c)(1)(iii)', url: cfr(40, '707.20') } },
          { title: 'Without a certification the goods are held', text: 'The port detains the shipment at the importer’s risk and expense. The importer brings it into compliance or exports it within 90 days of the notice of detention, or within 30 days of a demand for redelivery if that ends first.', src: { cite: '19 CFR 12.122(b) and 12.124(a)', url: cfr(19, '12.122') } },
          { title: 'Is the substance on the Inventory', text: 'A substance that is not on the TSCA Inventory is new. Part of the Inventory is confidential: whoever shows a genuine intent to import can ask EPA whether a substance stands there, and EPA answers within 30 days of a complete request.', src: { cite: '40 CFR 720.25(a) and (b)', url: cfr(40, '720.25') }, service: 'law_chemicals' },
          { title: 'A new substance: notice 90 days before', text: 'The premanufacture notice (PMN) reaches EPA at least 90 days before the import begins. Where several companies take part in the transaction, the principal importer files it, and only a company that is incorporated, licensed or doing business in the United States can be one.', src: { cite: '40 CFR 720.22(b), 720.40(b) and 720.3', url: cfr(40, '720.40') }, service: 'law_chemicals' },
          { title: 'Your formula can stay with you', text: 'If the identity of the substance is confidential, the manufacturer abroad sends it to EPA directly, in a letter of support that refers to the importer’s notice. The importer then does not see it.', src: { cite: '40 CFR 720.40(e)(2)', url: cfr(40, '720.40') } },
          { title: 'After the first import', text: 'A notice of commencement follows no later than 30 days after the new substance first clears customs.', src: { cite: '40 CFR 720.102(b) and (c)', url: cfr(40, '720.102') } },
          { title: 'Small volumes, and some polymers', text: 'Up to 10,000 kg a year, an exemption notice 30 days before the import can take the place of the PMN; the import waits until EPA says that the substance meets the terms. Polymers that meet the criteria of their own exemption are imported without a PMN and reported by 31 January of the following year.', src: { cite: '40 CFR 723.50(c), (e) and (g); 723.250(f)', url: cfr(40, '723.50') } },
          { title: 'Significant new uses', text: 'For the substances named in part 721, subpart E, a use that EPA has designated as a significant new use needs a notice at least 90 days before the import for that use.', src: { cite: '40 CFR 721.5 and 721.25(a)', url: cfr(40, '721.25') } },
          { title: 'Substances that may not come in', text: 'Part 751 restricts or bans named substances, among them methylene chloride, trichloroethylene, perchloroethylene, carbon tetrachloride, chrysotile asbestos and five persistent, bioaccumulative and toxic chemicals. Import counts as manufacture here too, and some uses remain allowed.', src: { cite: '40 CFR part 751', url: 'https://www.ecfr.gov/current/title-40/part-751' }, service: 'regulatory_monitoring' },
          { title: 'Volumes reported every four years', text: 'Whoever imports 25,000 lb (11,340 kg) or more of a substance on the Inventory to one site in a calendar year reports it. For substances under certain TSCA rules and orders the threshold is 2,500 lb. The next period runs from 1 June to 30 September 2028.', src: { cite: '40 CFR 711.8 and 711.20', url: cfr(40, '711.8') } },
          { title: 'PFAS imported since 2011', text: 'Importers of PFAS, also in mixtures and articles, report once on what they brought in from 2011 on. The six months for the report begin on 31 January 2027, or earlier if EPA publishes its revised rule in time; small importers who report on articles only have twelve.', src: { cite: '40 CFR 705.5, 705.10 and 705.20', url: cfr(40, '705.20') } },
        ],
      },
      {
        tag: 'HazCom',
        regime: 'Hazard Communication Standard, 29 CFR 1910.1200, as revised in 2024',
        rules: [
          { title: 'The importer classifies', text: 'Importers evaluate the chemicals they bring in and classify their hazards by Appendices A and B. No tests are required: the full range of available literature and other evidence is considered. For a mixture they may rely on the current data sheets of the ingredients, unless they know or should know that a sheet is wrong.', src: { cite: '29 CFR 1910.1200(d)', url: HAZCOM }, service: 'classification' },
          { title: 'A US address on the label', text: 'The label of every shipped container carries the name, the US address and the US telephone number of the manufacturer, the importer or another responsible party. The words “US” were added in 2024; OSHA had read the standard in this way before.', src: { cite: '29 CFR 1910.1200(f)(1)(vi); OSHA, letter of 20 June 2016', url: HAZCOM }, service: 'label_artwork' },
          { title: 'Your own address may be added', text: 'A foreign address does not take the place of the US one. It may stand next to it in section 1 of the data sheet if this does not confuse the reader, or in section 16.', src: { cite: 'OSHA, letter of interpretation of 18 September 2018, question 1', url: OSHA_2018 } },
          { title: 'A service company as the contact', text: 'A contracted company may be named as the contact for more information or for an emergency. The importer remains the responsible party for the content of the label and the sheet.', src: { cite: 'OSHA, letter of interpretation of 18 September 2018, questions 8 and 9', url: OSHA_2018 } },
          { title: 'An emergency number in the United States', text: 'Section 1 of the data sheet also gives an emergency telephone number. OSHA answered that it has to be a US number.', src: { cite: 'OSHA, letter of interpretation of 18 September 2018, question 11', url: OSHA_2018 }, service: 'emergency_telephone' },
          { title: 'What HazCom leaves to other laws', text: 'It asks for no HazCom label on pesticides, food, drugs, cosmetics, and consumer products while the labelling rules of their own acts apply to them.', src: { cite: '29 CFR 1910.1200(b)(5)', url: HAZCOM } },
        ],
      },
      {
        tag: 'Transport',
        regime: 'Hazardous Materials Regulations, 49 CFR parts 171 and 172',
        rules: [
          { title: 'The importer tells the shipper abroad', text: 'Whoever imports a hazardous material gives the shipper, and the forwarding agent at the place of entry, timely and complete written information on the US rules that apply to the shipment. Shipments from Canada under the Canadian rules are excepted.', src: { cite: '49 CFR 171.22(f)(1)', url: cfr(49, '171.22') }, service: 'dg_classification' },
          { title: 'A telephone number that is answered at all times', text: 'The shipping paper carries an emergency number that is monitored for as long as the goods are in transport, by a person who knows the material or can reach one who does. An answering service that calls back is not enough. A number outside the United States is possible with its access and country codes.', src: { cite: '49 CFR 172.604(a)', url: cfr(49, '172.604') }, service: 'emergency_telephone' },
          { title: 'Papers and marks in English', text: 'The information on the shipping paper and the marks on the package are in English. A second language may stand next to it.', src: { cite: '49 CFR 171.22(f)(3)', url: cfr(49, '171.22') } },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label for the United States',
    sdsIntro:
      'A sheet written for the EU does not become a US sheet by translation: the hazard classes, the address and the content of section 2 follow HazCom. One sheet can serve several countries if it meets HazCom in full and nothing in it contradicts what HazCom requires (OSHA, letter of 18 September 2018, question 12).',
    sds: [
      { title: 'One sheet for every hazardous chemical, in English', text: 'The importer obtains or develops a safety data sheet for each hazardous chemical that it imports. The sheet is in English; copies in other languages may be kept next to it.', src: { cite: '29 CFR 1910.1200(g)(1) and (2)', url: HAZCOM }, service: 'sds_authoring' },
      { title: 'Sixteen sections, of which OSHA enforces twelve', text: 'The order and the headings of the 16 sections are fixed. OSHA does not enforce the content of sections 12 to 15, on ecology, disposal, transport and other regulations, because these fields are outside its jurisdiction.', src: { cite: '29 CFR 1910.1200(g)(2), notes 1 and 2', url: HAZCOM }, service: 'sds_review' },
      { title: 'With the first shipment, and after every update', text: 'Distributors and employers get the sheet with or before their first shipment, again with the first shipment after an update, and on request.', src: { cite: '29 CFR 1910.1200(g)(6)', url: HAZCOM } },
      { title: 'Three months for the sheet, six for the label', text: 'Significant new information on the hazards goes into the data sheet within three months, and onto the labels within six.', src: { cite: '29 CFR 1910.1200(g)(5) and (f)(11)(i)', url: HAZCOM }, service: 'sds_review' },
      { title: 'Six elements on the label', text: 'Product identifier, signal word, hazard statements, pictograms, precautionary statements, and the name with the US address and telephone number. In English; other languages may be added.', src: { cite: '29 CFR 1910.1200(f)(1) and (2)', url: HAZCOM }, service: 'label_artwork' },
      { title: 'A composition kept as a trade secret', text: 'The identity or the percentage of an ingredient may be withheld from section 3 if the claim can be supported and the sheet says so. A percentage is then given as one of 13 prescribed ranges, the narrowest that fits.', src: { cite: '29 CFR 1910.1200(i)(1)', url: HAZCOM }, service: 'sds_authoring' },
    ],
    fees: {
      heading: 'What EPA charges for a notice',
      sub: 'A fee is due when something is filed with EPA for a new substance or a significant new use. The certification at the border is a statement to customs and stands in none of these rows. The provider’s own fee and any new tests come on top.',
      columns: ['Filed with EPA', 'Fee', 'Small business'],
      byTonnage: false,
      rows: [
        { band: 'Premanufacture notice (PMN) for a new substance', amounts: [37000, 6480] },
        { band: 'Significant new use notice (SNUN)', amounts: [37000, 6480] },
        { band: 'Low volume exemption (LVE), up to 10,000 kg a year', amounts: [10870, 2180] },
        { band: 'Low releases and low exposures exemption (LoREX)', amounts: [10870, 2180] },
      ],
      srcNote: 'Amounts on EPA’s page on 24 December 2026; the page was last updated on 10 November 2026.',
      src: { cite: 'EPA, TSCA Fees Table', url: 'https://www.epa.gov/tsca-fees/tsca-fees-table' },
      notes: [
        { text: 'The regulation sets these amounts for the fiscal years 2024 to 2026 and then adjusts them for prices every three years, for the first time on 1 October 2026. EPA’s table still showed the old amounts, so ask EPA before you pay.', src: { cite: '40 CFR 700.45(c) and (d)', url: cfr(40, '700.45') } },
        { text: 'Whether a company is a small business depends on the number of its employees, counted together with its parent companies and the companies it owns; the limit differs by industry.', src: { cite: '40 CFR 700.43', url: cfr(40, '700.43') } },
        { text: 'EPA may collect the fees until 19 March 2027. In December 2026 Congress passed a bill that moves this date to 31 December 2028; it was with the President for signature.', src: { cite: 'Chemical Processing, December 2026', url: 'https://www.chemicalprocessing.com/industrynews/news/55425364/congress-approves-two-year-extension-of-epas-tsca-fee-authority' } },
      ],
    },
    datesIntro: 'Dates that the sections above set, oldest first. The HazCom dates are those of January 2026, when OSHA moved each of them by four months.',
    dates: [
      { date: '2024-07-19', region: 'US', text: 'The revised HazCom takes effect. Until the dates below, a company may follow the text of 2012, the new one, or both.', src: { cite: '29 CFR 1910.1200(j)(1) and (4)', url: HAZCOM } },
      { date: '2026-05-19', region: 'US', text: 'Manufacturers, importers and distributors follow the revised HazCom for substances.', src: { cite: '29 CFR 1910.1200(j)(2)(i)', url: HAZCOM } },
      { date: '2026-11-20', region: 'US', text: 'Employers have brought workplace labels, the hazard communication program and training up to date for substances.', src: { cite: '29 CFR 1910.1200(j)(2)(ii)', url: HAZCOM } },
      { date: '2027-01-31', region: 'US', text: 'The period for the one-time report on PFAS imported since 2011 opens on this day at the latest, and lasts six months.', src: { cite: '40 CFR 705.20(a)', url: cfr(40, '705.20') } },
      { date: '2027-11-19', region: 'US', text: 'Manufacturers, importers and distributors follow the revised HazCom for mixtures.', src: { cite: '29 CFR 1910.1200(j)(3)(i)', url: HAZCOM } },
      { date: '2028-05-19', region: 'US', text: 'Employers have brought labels, program and training up to date for mixtures.', src: { cite: '29 CFR 1910.1200(j)(3)(ii)', url: HAZCOM } },
      { date: '2028-06-01', region: 'US', text: 'The next report on imported and manufactured volumes opens; it closes on 30 September 2028.', src: { cite: '40 CFR 711.20', url: cfr(40, '711.20') } },
    ],
    faq: [
      { q: 'Does the United States have an Only Representative, as REACH does?', a: 'No provision of TSCA or HazCom that we read lets a manufacturer abroad appoint one. OSHA says that whoever imports is the responsible party, and that a contracted company cannot take this place. Under TSCA an agent may help with a notice, but the importer signs it.' },
      { q: 'Can a foreign company import into the United States in its own name?', a: 'Yes, as far as customs goes: 19 CFR 141.18 asks for a resident agent in the state of the port and for a bond with a US surety. HazCom still looks at the first business with employees in the country, and the notice for a new substance needs a company that is incorporated, licensed or doing business there.' },
      { q: 'Do I have to register my chemical before I export it to the United States?', a: 'Not if the substance is on the TSCA Inventory and no rule restricts it: the importer then certifies the shipment. A substance that is not on the Inventory needs a premanufacture notice at least 90 days before the import, or an exemption.' },
      { q: 'What does the TSCA certification say?', a: 'That all chemical substances in the shipment comply with all applicable rules or orders under TSCA, and that no substance is offered for entry in violation of it. For products outside TSCA that are not clearly identified, the certification says that the shipment is not subject to TSCA. Both texts stand in 19 CFR 12.121.' },
      { q: 'Can I use my EU safety data sheet in the United States?', a: 'Only if it meets HazCom: English, the classification by Appendices A and B, the content of Appendix D, and the name, US address and US telephone number of the responsible party. The importer answers for the content even if the supplier abroad wrote it.' },
      { q: 'Whose address goes on the label?', a: 'That of the manufacturer, the importer or another responsible party, with a US address and a US telephone number. For imported goods OSHA names the importer.' },
      { q: 'Which version of HazCom applies today?', a: 'For substances the revised standard of 2024, since 19 May 2026. For mixtures either version until 19 November 2027.' },
      { q: 'What happens if the TSCA certification is missing?', a: 'The port holds the goods at the importer’s expense. There are 90 days from the notice of detention, or 30 days from a demand for redelivery if that is earlier, to bring the shipment into compliance or to export it.' },
    ],
    faqNote: 'For the answers on imported data sheets:',
    faqSources: [
      { cite: 'OSHA, letter of 18 September 2018', url: OSHA_2018 },
      { cite: 'OSHA, letter of 20 June 2016', url: 'https://www.osha.gov/laws-regs/standardinterpretations/2016-06-20' },
      { cite: 'EPA, TSCA requirements for importing chemicals', url: 'https://www.epa.gov/tsca-import-export-requirements/tsca-requirements-importing-chemicals' },
    ],
    industries: [
      { href: industryHref('cosmetics'), name: 'cosmetics' },
      { href: industryHref('biocides'), name: 'biocides' },
      { href: industryHref('agrochemicals'), name: 'pesticides' },
      { href: industryHref('food-flavourings'), name: 'food ingredients' },
      { href: industryHref('toys-consumer-articles'), name: 'consumer products' },
    ],
    classifierFits: false,
    tools: [
      { href: '/ghs-label-maker/osha/', name: 'OSHA label maker' },
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/osha-hcs/', name: 'the Hazard Communication Standard' },
      { href: '/compliance/osha-hcs/osha-hcs-2024-changes/', name: 'what changed in 2024' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: '',
  },
  {
    slug: 'import-ca',
    checked: '2026-12-24',
    lead: (n) =>
      `Canada has no Only Representative for the data sheet and the label. WHMIS, the system for hazardous products at work, addresses the importer in Canada: the safety data sheet has to be there in English and French on or before the day the goods come in, with the name of a Canadian supplier on it. The Canadian Environmental Protection Act (CEPA) adds a notification for every substance that is new to the country. This page sets out who carries which duty, what the rules ask for, what a notification costs, and lists ${n} providers that prepare these papers, in their own words.`,
    routesHeading: 'Three ways to bring a chemical into Canada',
    routesIntro:
      'The Hazardous Products Act has no duty for a supplier abroad: Health Canada holds the importer in Canada responsible for the sheet and the label. The rules for new substances address the importer as well, but there a company abroad may be the notifier if it names a Canadian Agent.',
    routes: [
      {
        title: 'Your customer imports',
        text: 'If you sell and ship directly to a customer in Canada, this customer is the importer and the regulated party. If your sheet does not meet the Canadian rules, the customer has to prepare one that does, on or before the import.',
        src: { cite: 'Hazardous Products Act, section 14, with Health Canada’s discussion', url: WHMIS_GUIDE },
        service: 'sds_authoring',
      },
      {
        title: 'Your own company in Canada imports',
        text: 'A company that operates in Canada is the initial supplier: its name, address and telephone number go on the label and the sheet. It keeps the papers in Canada and notifies the new substances that it brings in.',
        src: { cite: 'Hazardous Products Regulations, section 1(1), initial supplier identifier', url: WHMIS_GUIDE },
        service: 'label_artwork',
      },
      {
        title: 'You import from abroad, as a non-resident importer',
        text: 'Customs accepts a non-resident importer that has a business number from the Canada Revenue Agency. For a new substance it names a Canadian Agent. For WHMIS this way does not work on its own: the details of a non-resident importer cannot stand as the initial supplier on the label and the sheet.',
        src: { cite: 'CBSA, set up your business to import; Health Canada’s guidance on section 1(1)', url: 'https://www.cbsa-asfc.gc.ca/import/guide-4-eng.html' },
      },
    ],
    dutyWords: {
      heading: 'Who does what, when your customer imports and when your own Canadian company does',
      without: 'Your customer imports',
      withOr: 'Your own Canadian company imports',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'Safety data sheet in English and French, on or before the import', without: 'The customer, who may take over a sheet of yours that meets the rules', withOr: 'Your Canadian company', moves: true, src: { cite: 'HPA, section 14(a); HPR, section 6.2(1)', url: WHMIS_GUIDE } },
      { duty: 'Label in English and French', without: 'The customer', withOr: 'Your Canadian company', moves: true, src: { cite: 'HPA, section 14(b); HPR, section 6.2(1)', url: WHMIS_GUIDE } },
      { duty: 'Name, address and telephone number of the initial supplier', without: 'The customer’s; yours may stay if the customer uses the product only in its own workplace', withOr: 'Those of your Canadian company', moves: true, src: { cite: 'HPR, sections 3(1)(b), 4(1)(b) and 5.9', url: WHMIS_GUIDE } },
      { duty: 'Copies of labels, sheets and purchase records for six years', without: 'The customer', withOr: 'Your Canadian company', moves: true, src: { cite: 'HPA, section 14.3', url: WHMIS_GUIDE } },
      { duty: 'Notification of a substance that is new to Canada', without: 'The customer; you can send confidential data yourself', withOr: 'Your Canadian company', moves: true, src: { cite: 'Guidance for the NSNR, sections 1.4 and 6.2.5', url: NSN_GUIDE } },
      { duty: 'Training of the workers', without: 'The customer, as the employer', withOr: 'Still the customer, as the employer', moves: false, src: { cite: 'Health Canada’s guidance, WHMIS overview', url: WHMIS_GUIDE } },
    ],
    dutiesNote:
      'HPA is the Hazardous Products Act, HPR the Hazardous Products Regulations, NSNR the New Substances Notification Regulations (Chemicals and Polymers). A service company can prepare the papers; the acts place the duty on the importer.',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'sds_translation', label: 'state SDS translation' },
      { service: 'label_artwork', label: 'state label content or artwork' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in Canada' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology and regulatory monitoring. A service may be stated for other markets too, so ask for Canada, and for French, when you write.',
    outsideNote:
      'The rules do not say where a data sheet has to be written. They say whose Canadian address stands on it, and in which two languages it is.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'WHMIS stands on the Hazardous Products Act and its regulations. We read their sections as Health Canada quotes and explains them in its guidance for suppliers, and the rules for new substances in the guidance document of Environment and Climate Change Canada. The acts themselves are on the Justice Laws website. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'WHMIS',
        regime: 'Hazardous Products Act (HPA) and Hazardous Products Regulations (HPR), for products used, handled or stored in a workplace',
        rules: [
          { title: 'No sheet and no label, no import', text: 'A supplier may not import a hazardous product for a workplace in Canada unless it has a data sheet that meets the regulations on or before the import, and the product carries a label that meets them.', src: { cite: 'HPA, section 14', url: WHMIS_GUIDE }, service: 'sds_authoring' },
          { title: 'The importer answers, not the supplier abroad', text: 'The act has no duty for a foreign supplier to provide a sheet or a label. The Canadian customer who receives the shipment is the importer and answers for both.', src: { cite: 'Health Canada’s guidance on HPA, section 14', url: WHMIS_GUIDE } },
          { title: 'No registration under this act', text: 'Hazardous products are not registered or approved before they are sold. The one application under WHMIS is the claim to keep an ingredient confidential.', src: { cite: 'Health Canada’s guidance, WHMIS overview', url: WHMIS_GUIDE } },
          { title: 'A Canadian name on the label and the sheet', text: 'The initial supplier identifier is the name, address and telephone number of the Canadian manufacturer, or of the importer who operates in Canada. A foreign address may stand next to it. A Canadian distributor may put its own details in its place.', src: { cite: 'HPR, sections 1(1), 3(1)(b), 4(1)(b) and 5.8', url: WHMIS_GUIDE }, service: 'label_artwork' },
          { title: 'A non-resident importer is not enough', text: 'Health Canada says that the details of a foreign-based or non-resident importer cannot be used as the initial supplier identifier.', src: { cite: 'Health Canada’s guidance on HPR, section 1(1)', url: WHMIS_GUIDE } },
          { title: 'Import for the customer’s own use', text: 'A customer who imports for its own workplace only and got the sheet from you may leave your name and address on the sheet and the label. The exemption ends when the customer resells the product or writes the sheet itself.', src: { cite: 'HPR, section 5.9', url: WHMIS_GUIDE } },
          { title: 'Labelling after arrival', text: 'Goods without a Canadian label may come in if they are imported in order to be labelled before they are used or sold. An inspector may ask for proof. There is no such exemption for the data sheet.', src: { cite: 'HPR, section 5.15', url: WHMIS_GUIDE }, service: 'label_artwork' },
          { title: 'Six years of papers, kept in Canada', text: 'Suppliers keep a true copy of the label and the sheet, the name of the source with quantity, month and year, and the sales by month. They keep them for six years after the end of the year concerned, at their place of business in Canada.', src: { cite: 'HPA, section 14.3', url: WHMIS_GUIDE } },
          { title: 'Products outside WHMIS', text: 'Pest control products, explosives, cosmetics, medical devices, drugs, food, and consumer products have acts of their own and are left out. So are manufactured articles, tobacco products and hazardous waste.', src: { cite: 'HPA, section 12 and Schedule 1', url: WHMIS_GUIDE } },
          { title: 'An ingredient kept confidential', text: 'The chemical name, the CAS number or the concentration of an ingredient can be left off the sheet after a claim to Health Canada, which charges a fee for it and decides whether the claim is valid.', src: { cite: 'Hazardous Materials Information Review Act, section 11; guidance, Appendix A', url: WHMIS_GUIDE }, service: 'sds_review' },
        ],
      },
      {
        tag: 'CEPA',
        regime: 'New Substances Notification Regulations (Chemicals and Polymers), and the prohibitions under the Canadian Environmental Protection Act, 1999',
        rules: [
          { title: 'The Domestic Substances List decides', text: 'A substance that is not on the Domestic Substances List (DSL) is new to Canada, whatever other lists it stands on. A substance on the list needs no notification, unless a flag next to it names a significant new activity.', src: { cite: 'Guidance for the NSNR, sections 2.1.1 and 2.1.4.1', url: NSN_GUIDE } },
          { title: 'New substance: from 100 kg a year', text: 'The importer notifies at least 5 days before it passes 100 kg in a calendar year, 60 days before 1,000 kg, and 75 days before 10,000 kg. Each step asks for more data.', src: { cite: 'Guidance for the NSNR, Table 1-1 and section 4.5', url: NSN_GUIDE }, service: 'toxicology_assessment' },
          { title: 'Known abroad: from 1,000 kg a year', text: 'The Non-domestic Substances List (NDSL) names substances that are in commerce elsewhere; it is updated every year from the public part of the US TSCA Inventory. For them the steps are 1,000 kg, with 30 days, and 10,000 kg, with 60 days, and fewer data are asked for.', src: { cite: 'Guidance for the NSNR, sections 2.2 and 4.4', url: NSN_GUIDE } },
          { title: 'Polymers', text: 'A polymer that is not on the DSL is notified at least 30 days before 1,000 kg a year. If it does not meet the criteria for reduced requirements, a second notification follows 60 days before 10,000 kg.', src: { cite: 'Guidance for the NSNR, sections 4.8 and 4.9', url: NSN_GUIDE } },
          { title: 'The substance counts, not the mixture', text: 'A mixture itself is not notified, but each new substance in it is. The quantity is that of the substance: 10,000 kg of a product with 13 % of it are 1,300 kg.', src: { cite: 'Guidance for the NSNR, sections 3.2.1 and 4.1.1', url: NSN_GUIDE } },
          { title: 'The Canadian Agent', text: 'A notifier who is not resident in Canada names a resident who acts on its behalf. The agent receives the letters of the programme, answers for complete and accurate information, and keeps it for five years. The agent cannot be the importer of the substance.', src: { cite: 'Guidance for the NSNR, section 1.4.2', url: NSN_GUIDE } },
          { title: 'Your data can go to the government directly', text: 'If the technical data are confidential, the supplier abroad can provide them as a third party. The importer files the notification without seeing them.', src: { cite: 'Guidance for the NSNR, section 6.2.5', url: NSN_GUIDE } },
          { title: 'Articles', text: 'A manufactured item whose use depends on its shape is not a substance and is not notified. A new substance that the item is meant to release, such as an ink or a fragrance, is.', src: { cite: 'Guidance for the NSNR, section 3.2.2 and Table 3-1', url: NSN_GUIDE } },
          { title: 'Prohibited substances', text: 'Since 30 June 2026 new regulations ban the import of certain toxic substances and of products that contain them, with a few exemptions. The list includes PFOS, PFOA, long-chain PFCAs, HBCD, PBDEs, DBDPE, Dechlorane Plus and short-chain chlorinated alkanes.', src: { cite: 'Prohibition of Certain Toxic Substances Regulations, 2025: overview', url: CA_PROHIBITION }, service: 'regulatory_monitoring' },
        ],
      },
      {
        tag: 'Transport',
        regime: 'Transportation of Dangerous Goods Regulations, Part 3',
        rules: [
          { title: 'The importer on the shipping document', text: 'For dangerous goods that are imported, the shipping document carries the name and address of the importer in place of a consignor in Canada.', src: { cite: 'Transport Canada, shipping document', url: 'https://tc.canada.ca/en/dangerous-goods/publications/shipping-document' }, service: 'dg_classification' },
          { title: 'A 24-hour number', text: 'The document names a telephone number where technical information on the goods is available at once while they are in transport. It may be the number of an organisation that holds current and accurate information on them. The number of CANUTEC may be used only with its permission in writing.', src: { cite: 'TDG Regulations, section 3.5(1)(f) and (2)', url: 'https://tc.canada.ca/en/dangerous-goods/part-3' }, service: 'emergency_telephone' },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label for Canada',
    sdsIntro:
      'The Canadian and the US rules are close: Health Canada says that a single label and a single sheet can usually meet both. What Canada adds is French, a Canadian supplier, and some differences in classification and in the data that the sheet shows.',
    sds: [
      { title: 'Always in both languages', text: 'The information on the sheet and on the label is in English and French. The sheet is one bilingual document, or two parts, one in each language, that are always supplied together.', src: { cite: 'HPR, section 6.2(1) and (2)', url: WHMIS_GUIDE }, service: 'sds_translation' },
      { title: 'The same identifiers on both', text: 'The product identifier and the supplier’s details on the sheet are identical to those on the label.', src: { cite: 'HPR, section 4.2', url: WHMIS_GUIDE }, service: 'label_artwork' },
      { title: 'The sheet goes with the sale', text: 'Whoever sells a hazardous product to a workplace gives the buyer the sheet at the sale, on paper or in electronic form.', src: { cite: 'HPA, section 13(1)(a.1); guidance on Part 4 of the HPR', url: WHMIS_GUIDE } },
      { title: 'Correct for the shipment at hand', text: 'The sheet has to be right on the day of the sale or the import. Significant new data may first go out as a separate written note: for up to 90 days with the sheet, and for up to 180 days with the label.', src: { cite: 'HPR, section 5.12; guidance, WHMIS overview', url: WHMIS_GUIDE }, service: 'sds_review' },
      { title: 'An emergency number, which need not be Canadian', text: 'Section 1 of the sheet gives an emergency telephone number, with its hours, or says that there is none. If it is answered in neither English nor French, the sheet says that too. The number of CANUTEC may not be used here.', src: { cite: 'HPR, Schedule 1, item 1(e), with Health Canada’s discussion', url: WHMIS_GUIDE }, service: 'emergency_telephone' },
      { title: 'Not misleading', text: 'It is prohibited to import a hazardous product with a label or a sheet that is false, misleading or likely to create a wrong impression.', src: { cite: 'HPA, section 14.2', url: WHMIS_GUIDE }, service: 'classification' },
    ],
    fees: {
      heading: 'What the government charges for a notification',
      sub: 'The fee depends on the schedule of the notification and on the notifier’s annual sales in Canada. A data sheet and a label are not filed, so WHMIS has no fee, except for a claim to keep an ingredient confidential. The provider’s own fee and any new tests come on top.',
      columns: ['Notification, and the quantity a year', 'Sales up to CAD 13 million', '13 to 26 million', '26 to 40 million', 'Over 40 million'],
      byTonnage: false,
      bySize: true,
      rows: [
        { band: 'Schedule 4: over 100 kg, or 1,000 kg if on the NDSL', amounts: [51, 102, 187.75, 250.5] },
        { band: 'Schedule 5: over 1,000 kg, or 10,000 kg if on the NDSL', amounts: [626, 1252, 1879, 2505] },
        { band: 'Schedule 6: over 10,000 kg', amounts: [1096, 2192, 3288, 4384] },
        { band: 'Schedule 9: polymers over 1,000 kg', amounts: [127.75, 313, 469.75, 626] },
        { band: 'Schedules 10 and 11: other polymers over 10,000 kg', amounts: [1096, 2192, 3288, 4384] },
      ],
      srcNote: 'Fees from 1 April 2026 to 31 March 2027, in Canadian dollars.',
      src: { cite: 'Environment and Climate Change Canada, fees table 2026-2027', url: NSN_FEES_TABLE },
      notes: [
        { text: 'The amounts follow the consumer price index and change every year on 1 April.', src: { cite: 'New substances notification fees', url: NSN_FEES } },
        { text: 'Other services cost extra: a search of the confidential parts of the DSL and NDSL from CAD 63.75 to CAD 313, a masked name from CAD 187.75 to CAD 751.', src: { cite: 'Fees table 2026-2027', url: NSN_FEES_TABLE } },
        { text: 'No fee is due for biochemicals, biopolymers and substances for research and development.', src: { cite: 'Guidance for the NSNR, section 1.5.3', url: NSN_GUIDE } },
      ],
    },
    datesIntro: 'Dates that the sources above set, oldest first.',
    dates: [
      { date: '2022-12-15', region: 'CA', text: 'The amended Hazardous Products Regulations come into force, with a transition of three years.', src: { cite: 'Health Canada, amended HPR', url: CA_AMENDED } },
      { date: '2025-12-14', region: 'CA', text: 'The transition ends. Classifications, sheets and labels follow the amended regulations.', src: { cite: 'Health Canada, amended HPR', url: CA_AMENDED } },
      { date: '2026-06-30', region: 'CA', text: 'The Prohibition of Certain Toxic Substances Regulations, 2025 replace those of 2012.', src: { cite: 'Government of Canada, overview of the regulations', url: CA_PROHIBITION } },
      { date: '2027-04-01', region: 'CA', text: 'New fees for the notification of new substances apply.', src: { cite: 'New substances notification fees', url: NSN_FEES } },
      { date: '2027-11-19', region: 'CA', text: 'Until this day Health Canada puts the weight on helping suppliers to comply with the amended regulations; after it, the usual risk-based enforcement applies. It may act at any time before. The day is the US deadline for mixtures.', src: { cite: 'Health Canada, compliance and enforcement approach', url: CA_AMENDED } },
    ],
    faq: [
      { q: 'Does Canada have an Only Representative?', a: 'Not for WHMIS: the act addresses the importer in Canada, and the supplier abroad has no duty under it. For a new substance a company abroad may be the notifier through a Canadian Agent, who has to be resident in Canada and cannot be the importer.' },
      { q: 'Does the safety data sheet have to be in French?', a: 'Yes, in English and in French. Section 6.2 of the Hazardous Products Regulations asks for both languages on the sheet and on the label.' },
      { q: 'Can I use my US safety data sheet in Canada?', a: 'It is a good start, because the two systems are aligned. It still needs French, the name, address and telephone number of the Canadian supplier, and a check of the differences in classification and content.' },
      { q: 'Can my address abroad stand on the label?', a: 'Next to the Canadian one, yes. Alone only if the customer imports the product for its own workplace and keeps your sheet, or if the goods are labelled in Canada before they are used or sold.' },
      { q: 'Is a substance on the US TSCA Inventory allowed in Canada?', a: 'That is not enough. The Domestic Substances List decides. A substance from the public part of the TSCA Inventory may stand on the Non-domestic Substances List, and then the notification starts at 1,000 kg a year in place of 100 kg.' },
      { q: 'What applies below 100 kg a year?', a: 'No notification of a new substance under the NSNR. The data sheet and the label of a hazardous product do not depend on this quantity, and neither do the prohibitions.' },
      { q: 'Is Health Canada enforcing the new rules already?', a: 'They are in force without a transition since 15 December 2025. Until 19 November 2027 Health Canada says that it focuses on promoting compliance, and keeps the right to act at any time.' },
      { q: 'Can a foreign company be the importer of record?', a: 'Yes. It gets a business number from the Canada Revenue Agency and registers with customs (CBSA). It still needs a Canadian Agent for new substances, and a Canadian supplier on the label and the data sheet.' },
    ],
    faqNote: 'For the answers:',
    faqSources: [
      { cite: 'Health Canada, guidance on the WHMIS supplier requirements', url: WHMIS_GUIDE },
      { cite: 'Guidance document for the New Substances Notification Regulations', url: NSN_GUIDE },
      { cite: 'CBSA, set up your business to import', url: 'https://www.cbsa-asfc.gc.ca/import/guide-4-eng.html' },
    ],
    industries: [],
    classifierFits: false,
    tools: [
      { href: '/ghs-label-maker/whmis-canada/', name: 'WHMIS label maker' },
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with Canada' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
      { href: '/compliance/osha-hcs/', name: 'the US standard next door' },
    ],
    otherRegimes: '',
  },
  {
    slug: 'import-cn',
    checked: '2026-12-24',
    lead: (n) =>
      `China rewrote these rules in 2026. The Hazardous Chemicals Safety Law has applied since 1 May: the importer in China provides the safety data sheet and the label in Chinese and registers a hazardous chemical before its first import. Since 15 August a company abroad can no longer register a new substance, not even through an agent: the applicant is a company in China that makes or imports it. This page sets out who carries which duty, what the rules ask for and what the law fines, and lists ${n} providers that prepare the papers, in their own words.`,
    routesHeading: 'Two ways to bring a chemical into China, and one that is closed',
    routesIntro:
      'Chinese law addresses the importer. For hazardous chemicals that is not new. For new substances a company abroad could apply through an agent in China until August 2026; since then the applicant has to be a company in China.',
    routes: [
      {
        title: 'Your customer in China imports',
        text: 'The customer registers a hazardous chemical before the first import, provides the sheet and the label in Chinese, and applies for the registration of a new substance in its own name. It depends on you for the composition, the test data and the hazards.',
        src: { cite: 'Hazardous Chemicals Safety Law, Articles 31 and 86; Order 40, Article 11', url: CN_LAW },
        service: 'sds_authoring',
      },
      {
        title: 'Your own company in China imports',
        text: 'A company registered in China that answers for itself in law can be the importer and the applicant. The registrations are then yours: they do not end when a customer or a distributor changes.',
        src: { cite: 'Order 40, Article 11', url: CN_NEW },
        service: 'label_artwork',
      },
      {
        title: 'Closed: filing from abroad through an agent',
        text: 'Order 12 of 2020 let a producer or trader abroad apply through an agent in China. Order 40 leaves that out. Certificates that were granted before stay valid, but when something on the certificate of a company abroad changes, an applicant in China has to file it.',
        src: { cite: 'Ministry of Ecology and Environment, questions and answers on Order 40', url: CN_NEW_QA },
      },
    ],
    dutyWords: {
      heading: 'Who does what, when your customer imports and when your own Chinese company does',
      without: 'Your customer imports',
      withOr: 'Your own Chinese company imports',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'Safety data sheet in Chinese that matches the goods', without: 'The customer, as the importer', withOr: 'Your Chinese company', moves: true, src: cnLaw('Article 31') },
      { duty: 'Label in Chinese on the package, the outer package included', without: 'The customer, as the importer', withOr: 'Your Chinese company', moves: true, src: cnLaw('Article 31') },
      { duty: 'Registration of a hazardous chemical before the first import', without: 'The customer', withOr: 'Your Chinese company', moves: true, src: { cite: 'Safety Law, Article 86; Order 53, Article 10', url: CN_REGISTRATION } },
      { duty: 'A 24-hour emergency number in China, on the label', without: 'The customer, or its import agent or the registration body for it', withOr: 'Your Chinese company, or one of the two for it', moves: true, src: cnReg('Article 22') },
      { duty: 'Registration of a new substance', without: 'The customer, in its own name', withOr: 'Your Chinese company, in its own name', moves: true, src: cnNew('Articles 4 and 11') },
      { duty: 'Declaration to customs with the papers for hazardous chemicals', without: 'The consignee, who is the customer, or its agent', withOr: 'Your Chinese company or its agent', moves: true, src: { cite: 'Customs Announcement 129 of 2020, item 2', url: CN_CUSTOMS } },
      { duty: 'Giving the sheet and the label to the workers, and training them', without: 'The customer, as the user', withOr: 'Still the customer, as the user', moves: false, src: cnLaw('Article 51') },
    ],
    dutiesNote:
      'Order 53 is the regulation on the registration of hazardous chemicals (2012), Order 40 the one on the registration of new chemical substances (2026). They come from two ministries, and one product may need both registrations. A service company can prepare the papers; the law places the duty on the importer.',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'sds_translation', label: 'state SDS translation' },
      { service: 'label_artwork', label: 'state label content or artwork' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in China' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology and regulatory monitoring. A service may be stated for other markets too, so ask for China, and for the current GB standards, when you write.',
    outsideNote:
      'The law does not say where a sheet has to be written. It says that the importer in China provides it, in Chinese and to the national standard, and that the emergency number is answered in China.',
    rulesHeading: 'What the law asks for before the goods arrive',
    intro:
      'Three sets of rules meet at the border: the safety law for hazardous chemicals, the registration of new substances, and the inspection by customs. The texts are in Chinese; the wording here is ours. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'Hazardous chemicals',
        regime: 'Hazardous Chemicals Safety Law, in force since 1 May 2026, and the registration rules of the Ministry of Emergency Management',
        rules: [
          { title: 'The catalogue decides', text: 'The Ministry of Emergency Management publishes the Hazardous Chemicals Catalogue together with other authorities, customs among them, and adjusts it. The registration and the customs inspection below apply to the chemicals in it.', src: { cite: 'Safety Law, Article 3; Order 53, Article 2', url: CN_LAW } },
          { title: 'Registered before the first import', text: 'An importer registers each hazardous chemical with the registration body of the ministry before it imports it for the first time.', src: { cite: 'Safety Law, Article 86; Order 53, Article 10', url: CN_REGISTRATION } },
          { title: 'What the registration holds', text: 'Classification and label data, physical and chemical properties, main uses, hazards, safety requirements for storage, use and transport, and what to do in an emergency. When any of it changes, the importer reports the change.', src: cnLaw('Article 86'), service: 'classification' },
          { title: 'One product, one registration', text: 'Repeated imports of the same product from the same manufacturer need one registration. If another manufacturer supplies the same product, it is still one, with the information on the other manufacturer added.', src: cnReg('Article 11') },
          { title: 'Valid for three years', text: 'The certificate runs for three years. The importer applies for the renewal three months before it ends.', src: cnReg('Article 16'), service: 'regulatory_monitoring' },
          { title: 'An emergency number answered in China', text: 'A fixed telephone line in China, staffed around the clock by people who know the product. The importer runs it itself or gives the task to its import agent or to the registration body, and the number stands on the label.', src: cnReg('Article 22'), service: 'emergency_telephone' },
          { title: 'A licence to trade', text: 'Trading in hazardous chemicals, storage for trade included, needs a licence. Nobody may do it without one, so a distributor in China has to hold it.', src: cnLaw('Article 53') },
          { title: 'A new hazard', text: 'An importer who learns of a new hazard of its product announces it at once and revises the sheet and the label.', src: cnLaw('Article 31'), service: 'sds_review' },
          { title: 'Hazards not yet known', text: 'A chemical whose hazards have not been determined may not be produced, stored, used, traded or transported in China until they have been.', src: cnLaw('Article 124'), service: 'classification' },
          { title: 'Small quantities for research', text: 'The law frees chemicals in research and trial sales from registration where quantity, release and exposure are low. The ministries still have to write the conditions, so there is no exemption to rely on yet.', src: { cite: 'Safety Law, Article 87; CIRS on the state of the rules, November 2026', url: CN_REPEAL } },
        ],
      },
      {
        tag: 'New substances',
        regime: 'Measures on the environmental registration of new chemical substances, Order 40 of the Ministry of Ecology and Environment, in force since 24 October 2026',
        rules: [
          { title: 'The Chinese inventory decides', text: 'A substance that is not in the Inventory of Existing Chemical Substances in China (IECSC) is new, whatever other lists it stands on. A listed substance may still need a registration for a use that the inventory does not allow.', src: cnNew('Article 3') },
          { title: 'Certificate first, import after', text: 'The producer or importer holds the registration certificate before it produces or imports the substance.', src: cnNew('Article 4') },
          { title: 'Three kinds of registration', text: 'Regular registration from 10 tonnes a year, simplified registration from 1 tonne to less than 10, and formal registration below 1 tonne and for certain polymers. The record filing that covered small quantities ended on 15 August 2026.', src: cnNew('Article 10') },
          { title: 'Only a company in China applies', text: 'The applicant is registered in China, answers for itself in law, and produces or imports the substance.', src: cnNew('Article 11') },
          { title: 'Some tests with organisms from China', text: 'For the regular and the simplified registration the ecotoxicity data include tests with test organisms of China. A laboratory abroad follows the international rules of good laboratory practice.', src: cnNew('Articles 14 to 16'), service: 'toxicology_assessment' },
          { title: 'How long it takes', text: 'The technical review takes up to 60 days for a regular registration and up to 30 for the other two. The decision comes on top, and the time that the applicant needs for more data does not count.', src: cnNew('Article 28') },
          { title: 'Alike substances, joint applications', text: 'One applicant may put similar substances with similar uses and data into one application. Several applicants for the same substance may apply together. The quantities are added up.', src: cnNew('Article 18') },
          { title: 'After the first import', text: 'The holder reports the first transfer of the imported substance to a user within 60 days. It passes the certificate number, the registered use, the hazards and the control measures on to its customers.', src: cnNew('Articles 39 and 42') },
          { title: 'On the inventory after five years', text: 'A substance with a regular registration goes into the inventory five years after the first registration. One with a simplified or formal registration does not, so it stays new for every other importer.', src: cnNew('Article 45') },
          { title: 'What these rules leave out', text: 'Medicines, cosmetics, food and feed and their additives, and fertilisers are outside, but the raw materials and intermediates for them are not. Pesticides follow their own rules in the same way. An article that is meant to release a new substance is covered for that substance.', src: cnNew('Article 2') },
        ],
      },
      {
        tag: 'Customs',
        regime: 'Inspection at the border, and the list of severely restricted toxic chemicals',
        rules: [
          { title: 'Hazardous chemicals are inspected', text: 'Customs inspects the chemicals in the catalogue: composition, properties and hazard class, and whether the label and the sheet in Chinese are there and correct.', src: { cite: 'Customs Announcement 129 of 2020, items 1 and 5', url: CN_CUSTOMS } },
          { title: 'The papers with the declaration', text: 'The declaration gives the hazard class, the packing group, the UN number and the UN mark of the packaging. With it go the importer’s declaration of conformity, the name and quantity of any inhibitor or stabiliser, and samples of the Chinese label and sheet. Bulk goods need no label and no packing data.', src: { cite: 'Customs Announcement 129 of 2020, item 2', url: CN_CUSTOMS }, service: 'dg_classification' },
          { title: 'The packaging too', text: 'Customs checks the type, marks, packing group, size, unit weight and condition of the packaging.', src: { cite: 'Customs Announcement 129 of 2020, item 6', url: CN_CUSTOMS } },
          { title: 'Severely restricted toxic chemicals', text: 'For a chemical on this list the importer first applies to the Ministry of Ecology and Environment for a clearance notice, and shows it to customs.', src: { cite: 'Announcement 32 of 2023 of the Ministry of Ecology and Environment, the Ministry of Commerce and customs', url: CN_TOXIC }, service: 'regulatory_monitoring' },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label for China',
    sdsIntro:
      'The sheet has the 16 sections that you know. What differs is the language, the national standards that both papers have to meet, the classification behind them and the telephone number.',
    sds: [
      { title: 'Always in Chinese', text: 'The importer provides a sheet in Chinese that matches the product, and fixes, prints or ties a label in Chinese on the package and on the outer package.', src: cnLaw('Article 31'), service: 'sds_translation' },
      { title: 'To the national standards', text: 'Both papers have to meet the national standards. For the sheet these are GB/T 16483-2008 and GB/T 17519-2013, for the label GB 15258-2009. The national register showed all three in force on the day we checked.', src: { cite: 'Safety Law, Article 31; national standards register, GB 15258-2009', url: cnStd('71F772D7CDEBD3A7E05397BE0A0AB82A') }, service: 'label_artwork' },
      { title: 'Classified by GB 30000', text: 'The general rules, GB 30000.1-2024, have applied since 1 August 2025. The parts on the single hazard classes are still those of 2013, except the new part on desensitised explosives. So a classification for the EU or the US has to be checked, not copied.', src: { cite: 'National standards register, GB 30000.1-2024', url: cnStd('1E0A96CB22304BB4E06397BE0A0AA9ED') }, service: 'classification' },
      { title: 'The sheet goes with the sale', text: 'Whoever sells a hazardous chemical gives the buyer the sheet. It may not trade a product without a sheet or a label, and may not change either of them on its own.', src: cnLaw('Article 57'), service: 'sds_authoring' },
      { title: 'The papers for the carrier', text: 'Whoever hands hazardous chemicals to a carrier gives a list of the goods with their quantity and hazards and the sheet, and makes sure that the label is on the package.', src: cnLaw('Article 82'), service: 'dg_classification' },
    ],
    fees: {
      menu: 'Fines',
      heading: 'What a missing paper costs',
      sub: 'We found no charge for the two registrations: neither the measures on new substances nor those on hazardous chemicals name one. What the safety law does name are the fines for an importer without the papers. The provider’s own fee and the tests come on top.',
      columns: ['Breach by the importer', 'First, up to', 'Not corrected in time, up to'],
      byTonnage: false,
      bySize: true,
      rows: [
        { band: 'No sheet or no label in Chinese', amounts: [100000, 200000] },
        { band: 'A sheet or label that does not match the goods or the national standard', amounts: [100000, 200000] },
        { band: 'A new hazard not announced, or the papers not revised', amounts: [100000, 200000] },
        { band: 'A hazardous chemical not registered, or a change not reported', amounts: [100000, 200000] },
      ],
      srcNote: 'Amounts in yuan (CNY).',
      src: cnLaw('Article 101(1), (2), (3) and (17)'),
      notes: [
        { text: 'The first fine may be imposed together with the order to correct the breach. If it is not corrected in time, the fine is at least CNY 100,000, the people responsible pay CNY 20,000 to CNY 50,000 themselves, and in serious cases the business is suspended.', src: cnLaw('Article 101') },
        { text: 'Trading in hazardous chemicals without a licence costs CNY 100,000 to CNY 500,000, and the goods and the income from them are confiscated.', src: cnLaw('Article 100') },
      ],
    },
    datesIntro: 'Dates that the sources above set, oldest first. The registration rules of 2012 (Order 53) are to be replaced under the new law; we found no date for that.',
    dates: [
      { date: '2025-08-01', region: 'CN', text: 'GB 30000.1-2024, the general rules on classification and labelling, replaces GB 13690-2009.', src: { cite: 'National standards register, GB 30000.1-2024', url: cnStd('1E0A96CB22304BB4E06397BE0A0AA9ED') } },
      { date: '2026-05-01', region: 'CN', text: 'The Hazardous Chemicals Safety Law comes into force.', src: cnLaw('Article 127') },
      { date: '2026-07-01', region: 'CN', text: 'GB 30000.30-2025 adds desensitised explosives as a hazard class.', src: { cite: 'National standards register, GB 30000.30-2025', url: cnStd('38D6CCC0655037FDE06397BE0A0AF5ED') } },
      { date: '2026-08-15', region: 'CN', text: 'The Ecological and Environmental Code applies. The record filing of small quantities of new substances ends.', src: { cite: 'Ministry of Ecology and Environment, notice 301 of 2026', url: CN_NOTICE } },
      { date: '2026-10-24', region: 'CN', text: 'Order 40 replaces Order 12 of 2020 on new chemical substances.', src: cnNew('Article 48') },
      { date: '2026-11-05', region: 'CN', text: 'The State Council announces the end of the old regulations on hazardous chemicals (Decree 591). There is no new transition period.', src: { cite: 'ChemLinked, 6 November 2026', url: CN_REPEAL_DATE } },
      { date: '2027-02-01', region: 'CN', text: 'GB/T 48469-2026, a recommended standard for safety data sheets as XML data, takes effect.', src: { cite: 'National standards register, GB/T 48469-2026', url: cnStd('5F6AFB193DC67748E06397BE0A0A0B47') } },
    ],
    faq: [
      { q: 'Does China have an Only Representative?', a: 'No. Until August 2026 a company abroad could apply for the registration of a new substance through an agent in China. Order 40 keeps only companies in China that produce or import the substance as applicants. For hazardous chemicals the duty lies with the importer.' },
      { q: 'What happens to a certificate that a company abroad already holds?', a: 'It stays valid if it was granted before Order 40. When something on the certificate changes, an applicant in China that meets Order 40 has to file the change. Filings of small quantities made before 15 August 2026 stay valid too.' },
      { q: 'Does the safety data sheet have to be in Chinese?', a: 'Yes, and the label as well. Article 31 of the Hazardous Chemicals Safety Law asks the importer for both, and both have to meet the national standards.' },
      { q: 'Is a translation of my EU or US sheet enough?', a: 'Usually not. The classification has to follow GB 30000, the content the Chinese standards for sheets, and the sheet and the label need an emergency number that is answered in China around the clock.' },
      { q: 'Can my emergency number abroad stand on the label?', a: 'Not as the number that the rules ask for. That one is a fixed line in China, staffed 24 hours a day. The importer may use its import agent or the registration body for it.' },
      { q: 'Is there a free quantity for a new substance?', a: 'No. Below one tonne a year the substance still needs a formal registration before it is imported. Before 15 August 2026 a record filing was enough.' },
      { q: 'How do I know whether my substance is new?', a: 'Look for it in the Inventory of Existing Chemical Substances in China. It holds the substances that were on the market in China before 15 October 2003 and those added later after a registration. A substance that is not there is new.' },
      { q: 'Which GHS revision does China use?', a: 'The general rules of 2024 follow Revision 8. The parts on the single hazard classes date from 2013 and are being revised one by one.' },
    ],
    faqNote: 'For the answers:',
    faqSources: [
      { cite: 'Hazardous Chemicals Safety Law, full text (Xinhua)', url: CN_LAW },
      { cite: 'Order 40 on new chemical substances', url: CN_NEW },
      { cite: 'Order 53 on the registration of hazardous chemicals (reprint by CIRS)', url: CN_REGISTRATION },
      { cite: 'REACH24H on GB 30000.1-2024 and GHS Revision 8', url: 'https://www.reach24h.com/chemical/industry-news/classification-labelling-norms' },
    ],
    industries: [],
    classifierFits: false,
    tools: [
      { href: '/un/', name: 'UN number reference' },
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with China' },
      { href: '/compliance/un-ghs/', name: 'the UN GHS' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: '',
  },
  {
    slug: 'import-jp',
    checked: '2026-12-24',
    lead: (n) =>
      `Japan has no Only Representative, but it leaves one door open: a manufacturer abroad may notify a new substance itself. The rest falls to a company in Japan. The importer needs a number or a clearance for every substance before the goods arrive, and whoever first passes the product on in Japan provides the label and the safety data sheet in Japanese, under its own name. This page sets out who carries which duty, what the rules ask for, what a missing paper costs and the dates to 2030, and lists ${n} providers that prepare the papers, in their own words.`,
    routesHeading: 'Two ways to bring a chemical into Japan, and one filing you can make yourself',
    routesIntro:
      'Japanese law speaks to the company that imports and to the company that passes a product on. Both can be the same one. The question is whose name stands on the label, and who holds the clearance for the substance.',
    routes: [
      {
        title: 'Your customer in Japan imports',
        text: 'The customer clears each substance and declares the goods. If it uses the product only in its own plant, the law asks for no label and no sheet in Japanese. As soon as it passes the product on, it has to provide both, translated, with its own name and address.',
        src: { cite: 'Ministry of Health, Labour and Welfare, questions 9-3, 10-3 and 10-4 on labels and SDS', url: JP_QA },
        service: 'sds_translation',
      },
      {
        title: 'Your own company in Japan imports',
        text: 'The clearances and the yearly reports are then yours, and they do not end when a customer or a distributor changes. Your Japanese company is the supplier on the label and the sheet from the first delivery on.',
        src: jpCscl('Articles 3 and 8'),
        service: 'label_artwork',
      },
      {
        title: 'You notify the new substance from abroad',
        text: 'Whoever makes a new substance abroad for export to Japan, or exports it there, may notify it to the three ministries itself. After a positive result anybody can import it from you without a notification of its own. The confirmations for small quantities and for polymers are not open to you: they need a company registered in Japan.',
        src: { cite: 'CSCL, Articles 3(1)(i) and 7; NITE, basic information on new chemicals', url: JP_NITE },
        service: 'toxicology_assessment',
      },
    ],
    dutyWords: {
      heading: 'Who does what, when your customer imports and when your own Japanese company does',
      without: 'Your customer imports',
      withOr: 'Your own Japanese company imports',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'Notification of a new substance before the import (CSCL)', without: 'The customer, unless you have notified it from abroad', withOr: 'Your Japanese company, unless you have notified it from abroad', moves: true, src: jpCscl('Articles 3(1) and 7') },
      { duty: 'Study and notification of a new substance for the workers (ISHL)', without: 'The customer', withOr: 'Your Japanese company', moves: true, src: jpIshl('Article 57-4(1)') },
      { duty: 'Report on the yearly quantity, from 1 tonne of a substance', without: 'The customer', withOr: 'Your Japanese company', moves: true, src: { cite: 'CSCL, Articles 8 and 9; Cabinet Order, Articles 5 and 6', url: CSCL_ORDER } },
      { duty: 'Label and safety data sheet in Japanese', without: 'The customer, once it passes the product on', withOr: 'Your Japanese company, with the first delivery', moves: true, src: { cite: 'ISHL, Articles 57 and 57-2; the ministry’s questions 10-3 and 10-4', url: JP_QA } },
      { duty: 'Registration as an importer of poisonous or deleterious substances', without: 'The customer, if it imports them to sell them or give them away', withOr: 'Your Japanese company', moves: true, src: jpPoison('Articles 3(2) and 4') },
      { duty: 'Proof to customs that the permits and clearances are there', without: 'The customer', withOr: 'Your Japanese company', moves: true, src: { cite: 'Customs Act, Article 70', url: JP_CUSTOMS_ACT } },
      { duty: 'Risk assessment at the workplace, and the protection of the workers', without: 'The customer, as the employer', withOr: 'Still the customer, as the employer', moves: false, src: jpIshl('Article 57-3') },
    ],
    dutiesNote:
      'CSCL is the Chemical Substances Control Law, ISHL the Industrial Safety and Health Law. One new substance may need both notifications: they go to different ministries, ask for different tests and start at different quantities. A service company can prepare the papers; the duty stays with the importer.',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'sds_translation', label: 'state SDS translation' },
      { service: 'label_artwork', label: 'state label content or artwork' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in Japan' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology and regulatory monitoring. A service may be stated for other markets too, so ask for Japan, and for the 2025 editions of the JIS standards, when you write.',
    outsideNote:
      'The law does not say where a sheet has to be written. It says that the company that passes the product on in Japan provides it, in Japanese and with its own name, address and telephone number.',
    rulesHeading: 'What the rules ask for before the goods arrive',
    intro:
      'Four acts look at the same chemical, each with its own list: one for new and persistent substances, one for the workplace, one for poisons and one for releases to the environment. Customs then asks for the proof. The texts are in Japanese; the wording here is ours. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'Substances',
        regime: 'Chemical Substances Control Law (CSCL), three ministries: health, economy and environment',
        rules: [
          { title: 'The Japanese number decides', text: 'A substance without a CSCL number is new in Japan, whatever other inventories list it. NITE, the national evaluation institute, keeps a free database, CHRIP, where the numbers can be looked up. The ministry does not search for you.', src: { cite: 'METI, questions and answers on the CSCL', url: JP_METI_QA } },
          { title: 'Notify first, import after the result', text: 'Whoever wants to import a new substance notifies it to the three ministries beforehand, and may import it only after the notice that it can be placed on the market.', src: jpCscl('Articles 3(1) and 6') },
          { title: 'Three months, or four from abroad', text: 'The ministries answer within three months of the notification, or four if a company abroad has filed it. If the data do not allow a decision, they ask for tests and decide on the results.', src: jpCscl('Articles 4 and 7(2)') },
          { title: 'The tests behind a full notification', text: 'Degradation, accumulation in organisms, toxicity to people and toxicity in water, by OECD methods and in laboratories that follow good laboratory practice.', src: { cite: 'NITE, basic information on new chemicals', url: JP_NITE }, service: 'toxicology_assessment' },
          { title: 'Up to 1 tonne a year', text: 'No test data. The ministries confirm the quantity for one fiscal year at a time, and they refuse once the releases of all companies together pass 1 tonne. The applicant is registered in Japan.', src: { cite: 'CSCL, Article 3(1)(v) and (2); Cabinet Order, Article 3(2) and (3)', url: CSCL_ORDER } },
          { title: 'Up to 10 tonnes a year', text: 'Data on degradation and accumulation are enough. The quantity is again confirmed year by year, and the limit counts for the whole country.', src: { cite: 'CSCL, Article 5; Cabinet Order, Article 4', url: CSCL_ORDER } },
          { title: 'Cases without a notification', text: 'Research and reagents are free. Intermediates, closed systems, goods for re-export and polymers of low concern need a confirmation by the ministries instead.', src: { cite: 'CSCL, Article 3(1)(ii) to (vi); Cabinet Order, Article 3(1)', url: CSCL_ORDER } },
          { title: 'A report every year', text: 'An importer reports the quantity of the past fiscal year for each listed substance from 1 tonne on. This also holds for a substance that was notified from abroad.', src: { cite: 'CSCL, Articles 8 and 9; Cabinet Order, Articles 5 and 6', url: CSCL_ORDER }, service: 'regulatory_monitoring' },
          { title: 'Class I: practically closed', text: 'Class I specified substances need a permission by the ministry, and listed products that contain them may not be imported at all. Long-chain PFCAs, chlorpyrifos and medium-chain chlorinated paraffins joined the list on 22 November 2026.', src: jpCscl('Articles 22 and 24; Cabinet Order, as amended on 22 May 2026') },
          { title: 'What this law leaves out', text: 'Food and its additives, pesticides, ordinary fertilisers, feed, medicines and cosmetics follow laws of their own.', src: jpCscl('Article 55') },
        ],
      },
      {
        tag: 'Workplace',
        regime: 'Industrial Safety and Health Law (ISHL), Ministry of Health, Labour and Welfare',
        rules: [
          { title: 'About 2,900 substances with a label and a sheet', text: 'Whoever passes on a listed substance, or a mixture above the limit for it, labels the package and gives the safety data sheet. Products made for private consumers are exempt.', src: { cite: 'ISHL, Articles 57 and 57-2; the ministry on the state of 1 April 2026', url: JP_LAW_2025 }, service: 'sds_authoring' },
          { title: 'The list follows the state’s own classification', text: 'Japan classifies substances every year and adds the hazardous ones to the list by name. For a hazardous chemical outside the list, label and sheet are something the supplier is to strive for.', src: { cite: 'ISHL Cabinet Order, Articles 18 and 18-2; ISHL Ordinance, Articles 24-14 and 24-15', url: ISHL_ORDINANCE }, service: 'classification' },
          { title: 'A new substance, a second time', text: 'The ISHL has its own list of existing substances. An employer that imports a new one first has a study made of its effect on workers, as a rule a mutagenicity test, and notifies the ministry.', src: { cite: 'ISHL, Article 57-4; ISHL Ordinance, Articles 34-3 and 34-4', url: ISHL }, service: 'toxicology_assessment' },
          { title: 'Up to 100 kg a year', text: 'No study is needed for up to 100 kg a year at one workplace, if the ministry confirms it. The application goes in 30 days before the first import, and the confirmation holds for two years.', src: { cite: 'ISHL Cabinet Order, Article 18-4; ISHL Ordinance, Articles 34-10 and 34-11', url: ISHL_ORDINANCE } },
          { title: 'Not allowed in', text: 'Asbestos, benzidine, beta-naphthylamine, yellow phosphorus matches and a few others may not be imported, except for research with a permission.', src: { cite: 'ISHL, Article 55; ISHL Cabinet Order, Article 16', url: ISHL_ORDER } },
        ],
      },
      {
        tag: 'Poisons',
        regime: 'Poisonous and Deleterious Substances Control Law (PDSCL)',
        rules: [
          { title: 'Registered to import', text: 'Whoever imports a poisonous or deleterious substance to sell it or give it away is registered as an importer, for each sales office, with the prefecture. The registration runs for five years. A further substance is added to it before the first import.', src: jpPoison('Articles 3(2), 4 and 9') },
          { title: 'A responsible person', text: 'Each office that handles the substances has a responsible person of its own, and reports the name to the prefecture within 30 days.', src: jpPoison('Article 7') },
          { title: 'Fixed words on the container', text: 'The label says in Japanese “not for medicinal use”, with “poison” in white on red or “deleterious substance” in red on white, and gives the name, the components and their content, and the importer.', src: { cite: 'PDSCL, Article 12; PDSCL Ordinance, Article 11-6', url: PDSCL }, service: 'label_artwork' },
          { title: 'Information in Japanese with the sale', text: 'The buyer gets the data on properties and handling by the time of the sale, in Japanese. A safety data sheet carries them.', src: { cite: 'PDSCL Cabinet Order, Article 40-9; PDSCL Ordinance, Article 13-11', url: PDSCL_ORDINANCE }, service: 'sds_translation' },
        ],
      },
      {
        tag: 'Environment',
        regime: 'Law on releases of chemicals and their management (PRTR law), Ministry of Economy, Trade and Industry',
        rules: [
          { title: 'A sheet for 649 substances', text: 'Whoever supplies one of the 515 Class I or 134 Class II substances of this law, or a product with 1 % of it, gives the safety data sheet to the business that buys it. For the most dangerous of them the limit is 0.1 %.', src: { cite: 'PRTR law, Article 14; Cabinet Order, Articles 5 and 6; METI, seminar of 6 February 2026', url: PRTR_LAW }, service: 'sds_authoring' },
          { title: 'In Japanese here too', text: 'The information is given in Japanese, and the supplier is to strive for the form of JIS Z 7253.', src: { cite: 'PRTR Ordinance on SDS, Article 4', url: PRTR_ORDINANCE }, service: 'sds_translation' },
        ],
      },
      {
        tag: 'Customs',
        regime: 'Customs Act, and the notice of METI on import clearance under the CSCL',
        rules: [
          { title: 'No proof, no release', text: 'Where another law asks for a permission or a confirmation, the importer proves it with the declaration. Without the proof customs does not release the goods.', src: { cite: 'Customs Act, Article 70', url: JP_CUSTOMS_ACT } },
          { title: 'The number on the invoice', text: 'The reference number of each listed substance stands on the import declaration or on the invoice. So give your customer the numbers together with the offer.', src: JP_CLEARANCE },
          { title: 'A new substance comes with its paper', text: 'With the declaration goes a copy of the result, or of the confirmation. If the name in the paper cannot be matched with the invoice, the import may be refused. A sample for research or a reagent goes with a declaration on a form of the ministry.', src: JP_CLEARANCE },
          { title: 'An importer without an office in Japan', text: 'A company abroad that makes the import declaration itself names a customs procedure agent with a seat in Japan and reports it to customs beforehand. Only a licensed customs broker may file declarations as a business.', src: { cite: 'Customs Act, Article 95; Japan Customs, answer 9601', url: JP_ACP } },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label for Japan',
    sdsIntro:
      'The sheet has the 16 sections that you know, and one sheet can serve the three laws that ask for it. What differs is the language, the name of the supplier, the national standards and, from 2030, the content.',
    sds: [
      { title: 'In Japanese', text: 'Whoever first passes an imported product on in Japan translates the label and the sheet. An English set is not enough, because the workers have to be able to read it.', src: { cite: 'Ministry of Health, Labour and Welfare, question 10-3', url: JP_QA }, service: 'sds_translation' },
      { title: 'The importer’s name instead of yours', text: 'The supplier on the label and the sheet is the company that supplies in Japan, with name, address and telephone number. For imported goods that is the importer and not the manufacturer abroad.', src: { cite: 'Ministry of Health, Labour and Welfare, question 9-3; ISHL Ordinance, Articles 33 and 34-2-4', url: JP_QA }, service: 'label_artwork' },
      { title: 'JIS Z 7252 and JIS Z 7253', text: 'The first is the standard for classification, the second the one for labels and sheets. Both were revised on 25 December 2025 and follow Revision 9 of the GHS. The editions of 2019, which follow Revision 6, may be used until 24 December 2030.', src: { cite: 'METI, tools for GHS classification; the last day stands with its source under Dates', url: JP_JIS }, service: 'classification' },
      { title: 'The content of each component', text: 'The sheet gives the content of listed components in per cent by weight. Where that would give a trade secret away, a range of ten points may stand there, with a remark. For the most strictly regulated substances the exact figure stays.', src: { cite: 'ISHL Ordinance, Article 34-2-6', url: ISHL_ORDINANCE }, service: 'sds_authoring' },
      { title: 'Trade secrets since April 2026', text: 'For components of lower hazard the supplier may give a substitute name, if it says so and keeps a record. A doctor who needs the real name for a treatment gets it.', src: jpIshl('Article 57-2(3) to (5)'), service: 'sds_review' },
      { title: 'A look at it every five years', text: 'The supplier checks at least every five years whether the section on health effects is still right, corrects it within a year if not, and tells its customers.', src: { cite: 'ISHL Ordinance, Article 34-2-5(2) and (3)', url: ISHL_ORDINANCE }, service: 'sds_review' },
      { title: 'More content from April 2030', text: 'The sheet will name the identification number of each component, the right respirator, glove materials that do not hold, and the regulated groups that a component belongs to. The ordinance was published on 24 November 2026.', src: { cite: 'ISHL Ordinance, Article 34-2-4 in the version of 1 April 2030', url: ISHL_ORDINANCE_2030 }, service: 'regulatory_monitoring' },
    ],
    fees: {
      menu: 'Fines',
      heading: 'What a missing paper costs',
      sub: 'METI takes nothing for a notification or a confirmation under the CSCL; the tests, the translation and the provider’s own fee are what you pay for. These are the highest fines of the three acts for an importer.',
      columns: ['Breach', 'For the person, up to', 'For the company, up to'],
      byTonnage: false,
      rows: [
        { band: 'New substance imported without a notification, or before the result (CSCL)', amounts: [500000, 50000000] },
        { band: 'Class I substance without a permission, or a product that may not come in (CSCL)', amounts: [1000000, 100000000] },
        { band: 'No label, or a false one, on a listed substance (ISHL)', amounts: [500000, 500000] },
        { band: 'New substance without the study and the notification for the workers (ISHL)', amounts: [500000, 500000] },
        { band: 'Poisonous or deleterious substance imported for sale without registration, or sold without the fixed words (PDSCL)', amounts: [2000000, 2000000] },
      ],
      srcNote: 'Amounts in yen (JPY).',
      src: { cite: 'CSCL, Articles 57, 58 and 61; ISHL, Articles 119, 120 and 122; PDSCL, Articles 24 and 26', url: CSCL },
      notes: [
        { text: 'Prison is possible as well: up to one year for a new substance and three years for a Class I substance under the CSCL, six months for a missing label under the ISHL, three years under the PDSCL.', src: { cite: 'CSCL, Articles 57 and 58; ISHL, Article 119; PDSCL, Article 24', url: ISHL } },
        { text: 'A safety data sheet that was not given carries no fine yet. From 1 April 2030 it costs as much as a missing label.', src: { cite: 'ISHL, Article 119(iv) in the version of 1 April 2030', url: ISHL_2030 } },
        { text: 'A yearly report that is missing or false costs up to JPY 200,000, and up to JPY 300,000 for a priority assessment substance.', src: jpCscl('Articles 60(ii) and 62(i)') },
        { text: 'The one filing with a charge is the permission for a Class I substance: JPY 46,700 on paper, JPY 39,900 online.', src: { cite: 'CSCL Cabinet Order, Article 10', url: CSCL_ORDER } },
      ],
    },
    datesIntro: 'Dates that the sources above set, oldest first. The ministry adds hazardous substances to its list every year; the next addition after 2028 was in consultation in October 2026.',
    dates: [
      { date: '2025-12-25', region: 'JP', text: 'JIS Z 7252:2025 and JIS Z 7253:2025 replace the editions of 2019 and follow Revision 9 of the GHS.', src: { cite: 'METI, tools for GHS classification', url: JP_JIS } },
      { date: '2026-04-01', region: 'JP', text: '779 more substances need a label and a safety data sheet, about 2,900 in all. A substitute name may protect a trade secret.', src: { cite: 'Ministry of Health, Labour and Welfare, council paper on the list', url: JP_LIST } },
      { date: '2026-11-22', region: 'JP', text: 'Long-chain PFCAs and related substances, chlorpyrifos and medium-chain chlorinated paraffins become Class I substances.', src: { cite: 'Ministry of Health, Labour and Welfare, 19 May 2026', url: JP_CLASS1 } },
      { date: '2027-04-01', region: 'JP', text: 'The list in the ordinance grows from 2,276 to 2,427 entries. The year of grace for the label ends for packages of the 779 substances that existed on 1 April 2026.', src: { cite: 'ISHL Ordinance, Annex 2 in the version of 1 April 2027; Cabinet Order 265 of 2023, Article 2(3) of the supplement', url: ISHL_ORDINANCE_2027 } },
      { date: '2028-04-01', region: 'JP', text: '36 more entries on the list.', src: { cite: 'ISHL Ordinance, Annex 2 in the version of 1 April 2028', url: ISHL_ORDINANCE_2028 } },
      { date: '2030-04-01', region: 'JP', text: 'A missing safety data sheet carries a fine, a change has to be passed on to the customers, and the sheet needs more content.', src: { cite: 'ISHL, Articles 57-2(2) and 119(iv) in the version of 1 April 2030', url: ISHL_2030 } },
      { date: '2030-12-24', region: 'JP', text: 'Last day on which the JIS editions of 2019 may be used.', src: { cite: 'Panasonic health insurance organisation, on the Official Gazette of 25 December 2025', url: JP_JIS_END } },
    ],
    faq: [
      { q: 'Does Japan have an Only Representative?', a: 'No. A manufacturer abroad may notify a new substance under the CSCL itself, and its customers can then import it without a notification of their own. The duties on the workplace label, the data sheet and poisons stay with the companies in Japan.' },
      { q: 'My substance is on the TSCA Inventory or in EINECS. Is it new in Japan?', a: 'That does not count. What counts is the CSCL number, and for the workplace the separate list under the ISHL. NITE lets you look up both in its CHRIP database.' },
      { q: 'Does the safety data sheet have to be in Japanese?', a: 'Yes, as soon as the product is passed on in Japan. The company that supplies it there first translates the sheet and the label. For goods that the importer uses in its own plant the law does not ask for either.' },
      { q: 'Can my company abroad stand as the supplier on the sheet?', a: 'No. The ministry says that the details of the importer belong there and not those of the manufacturer abroad, because the importer is the one who passes the product on.' },
      { q: 'Is a translation of my EU or US sheet enough?', a: 'Usually not. The classification follows JIS Z 7252, the regulatory section names the Japanese laws, and the supplier changes. Since April 2026 far more components have to be named as well.' },
      { q: 'How much of a new substance is free?', a: 'Research quantities and reagents need no notification under the CSCL, only a declaration at customs. For anything else there is no free quantity: up to 1 tonne a year needs a confirmation by the ministries, and up to 100 kg a year one under the ISHL.' },
      { q: 'What does a notification cost?', a: 'The ministries charge nothing. A full notification needs a set of studies, and those cost money and time.' },
      { q: 'Can a foreign company be the importer?', a: 'Before customs, yes, with a customs procedure agent in Japan. The confirmations for small quantities under the CSCL are open only to a company registered in Japan, so check first which clearance your substance needs.' },
    ],
    faqNote: 'For the answers:',
    faqSources: [
      { cite: 'Chemical Substances Control Law (e-Gov)', url: CSCL },
      { cite: 'Ministry of Health, Labour and Welfare, questions and answers on labels and SDS', url: JP_QA },
      { cite: 'NITE, basic information on new chemicals', url: JP_NITE },
      { cite: 'METI, questions and answers on the CSCL', url: JP_METI_QA },
      { cite: 'Japan Customs, answer 9601', url: JP_ACP },
    ],
    industries: [],
    classifierFits: false,
    tools: [
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/tools/ate-mixture-calculator/', name: 'ATE mixture calculator' },
    ],
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with Japan' },
      { href: '/compliance/un-ghs/', name: 'the UN GHS' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: '',
  },
  {
    slug: 'import-au',
    checked: '2026-12-24',
    lead: (n) =>
      `Australia has no Only Representative. Whoever imports an industrial chemical, or a product that releases one, registers with AICIS before the goods arrive, and there is no free quantity. A company abroad that sells straight to Australian customers may register itself. The safety data sheet and the label are another matter: they name an importer or manufacturer with an Australian address and telephone. This page sets out who carries which duty, what the rules ask for, what AICIS charges and the dates to 2027, and lists ${n} providers that prepare the papers, in their own words.`,
    routesHeading: 'Three ways to bring a chemical into Australia',
    routesIntro:
      'Australian law calls the importer the introducer. The introducer registers, sorts each chemical into a category and answers for it. The question is who that is, and whose Australian address stands on the label.',
    routes: [
      {
        title: 'Your customer or distributor imports',
        text: 'The Australian company is the introducer. It registers with AICIS, pays the fee and answers for the category of every chemical in your product. It needs their names from you, or you give them to AICIS directly so that your customer does not see them.',
        src: AU_FOREIGN,
        service: 'sds_authoring',
      },
      {
        title: 'Your own company in Australia imports',
        text: 'The registration is then yours, and it does not end when a distributor changes. Your Australian company also stands on the safety data sheet and the label with its address and telephone.',
        src: { cite: 'Industrial Chemicals Act 2019, section 13; WHS Regulations, Schedule 7, clause 1', url: IC_ACT },
        service: 'label_artwork',
      },
      {
        title: 'You sell from abroad straight to the customer',
        text: 'You may be the introducer yourself. AICIS then wants an Australian Registered Body Number (ARBN) from the companies regulator ASIC, and your registration before the first shipment. Without that number you need an Australian agent or distributor. This settles AICIS; the data sheet and the label still need an Australian address.',
        src: AU_FOREIGN,
        service: 'registration_dossiers',
      },
    ],
    dutyWords: {
      heading: 'Who does what, when your customer imports and when your own Australian company does',
      without: 'Your customer imports',
      withOr: 'Your own Australian company imports',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'Registration with AICIS, new every year from 1 September', without: 'The customer', withOr: 'Your Australian company', moves: true, src: icAct('sections 13 and 16') },
      { duty: 'A category for each chemical in the product, with records for five years', without: 'The customer, with the names from you', withOr: 'Your Australian company', moves: true, src: icAct('sections 24 and 104') },
      { duty: 'Assessment certificate for a chemical that needs one', without: 'The customer, or you: a company abroad can apply', withOr: 'Your Australian company, or you', moves: true, src: { cite: 'AICIS, apply for an assessment certificate', url: AU_CERTIFICATE_URL } },
      { duty: 'Annual declaration by 30 November', without: 'The customer', withOr: 'Your Australian company', moves: true, src: icAct('section 99') },
      { duty: 'Classification, and a safety data sheet in English', without: 'The customer, as the importer', withOr: 'Your Australian company', moves: true, src: whs('regulations 329 and 330') },
      { duty: 'Name, Australian address and telephone on the label and the sheet', without: 'The customer’s', withOr: 'Those of your Australian company', moves: true, src: whs('Schedule 7, clause 1, and Schedule 9, clause 3') },
      { duty: 'Register of hazardous chemicals, and sheets that the workers can reach', without: 'The customer, as the user', withOr: 'Still the customer, as the user', moves: false, src: whs('regulations 344 and 346') },
    ],
    dutiesNote:
      'AICIS is the Australian Industrial Chemicals Introduction Scheme; its rules apply in the whole country. The WHS Regulations quoted here are those of the Commonwealth, in the text in force since 1 December 2026. States and territories have their own regulations on the same model. Victoria has kept regulations of its own (2017), which place classification and label on the importing supplier too.',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'label_artwork', label: 'state label content or artwork' },
      { service: 'classification', label: 'state classification' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in Australia' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology and regulatory monitoring. A service may be stated for other markets too, so ask for Australia, and for the exposure limits of December 2026, when you write.',
    outsideNote:
      'The law does not say where a sheet has to be written. It says that the sheet is in English and names an importer or manufacturer with an Australian address, and an Australian telephone number for an emergency.',
    rulesHeading: 'What the rules ask for before the goods arrive',
    intro:
      'Four sets of rules meet at the border: the registration of the importer and its chemicals, the rules for the workplace, a register of chemicals that harm the environment, and customs. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'Industrial chemicals',
        regime: 'Industrial Chemicals Act 2019, administered by AICIS',
        rules: [
          { title: 'Registered from the first gram', text: 'Whoever imports industrial chemicals for a business registers first. There is no threshold, and it makes no difference that somebody else imports the same chemical already. The registration year runs from 1 September to 31 August.', src: { cite: 'Industrial Chemicals Act 2019, section 13; AICIS, who must register', url: AU_REGISTER }, service: 'registration_dossiers' },
          { title: 'Finished products count', text: 'Paint, glue, engine oil, cleaning products and cosmetics release industrial chemicals, so their importer registers as well. The company is registered, and the product is not.', src: { cite: 'AICIS, who must register', url: AU_REGISTER } },
          { title: 'A category for every chemical', text: 'Each ingredient of a mixture is sorted on its own: listed, exempted, reported, assessed, or in for a commercial trial. A chemical outside these categories may not come in.', src: icAct('section 24') },
          { title: 'Listed: the Australian Inventory decides', text: 'A chemical on the Australian Inventory of Industrial Chemicals may be imported within the terms of its entry, which can limit the use, the place or the concentration. Other countries’ inventories do not count.', src: icAct('section 25') },
          { title: 'Low risk: a report, or not even that', text: 'An introduction of very low risk is exempted; some kinds need one declaration afterwards. One of low risk is reported to AICIS before the first import. Both cost nothing.', src: icAct('sections 26, 27, 96A and 97') },
          { title: 'Medium to high risk: a certificate first', text: 'AICIS assesses the chemical and decides, as a rule, within 70 working days, not counting the time it waits for an answer. A company abroad can apply and later have its Australian importer added to the certificate.', src: { cite: 'Industrial Chemicals Act 2019, sections 28, 31 and 32; AICIS, assessment certificates', url: AU_CERTIFICATE_URL }, service: 'toxicology_assessment' },
          { title: 'On the Inventory after five years', text: 'Five years after its certificate a chemical goes onto the Inventory, and then any registered importer may bring it in. The holder can ask for that earlier.', src: icAct('sections 82 and 83') },
          { title: 'The importer has to know the names', text: 'It keeps the CAS number and name of each listed chemical. If it does not know them, it keeps proof from you that the chemical is on the Inventory, and the name of the person who would tell AICIS.', src: { cite: 'AICIS, records for listed chemicals', url: AU_RECORDS } },
          { title: 'Every year a declaration', text: 'After each registration year the importer declares by 30 November that its imports were authorised. It keeps the records for five years and hands them over within 20 working days if AICIS asks.', src: icAct('sections 99 and 104'), service: 'regulatory_monitoring' },
          { title: 'What this law leaves out', text: 'It covers industrial use only. Pesticides and veterinary products go to the APVMA, medicines to the TGA, food has its own code.', src: { cite: 'AICIS, banned or restricted chemicals; Industrial Chemicals Act 2019, section 10', url: AU_BANNED } },
        ],
      },
      {
        tag: 'Workplace',
        regime: 'Work Health and Safety Regulations, Part 7.1',
        rules: [
          { title: 'Classified before the first supply', text: 'The importer finds out whether the product is a hazardous chemical and classifies it by Revision 7 of the GHS, with Australian tables for mixtures.', src: whs('regulations 5 and 329, Schedules 6 and 9'), service: 'classification' },
          { title: 'Hazards that do not count here', text: 'A product that is dangerous only to water or to the ozone layer is not a hazardous chemical at the workplace. The same goes for acute toxicity in category 5 and skin irritation in category 3.', src: whs('regulation 5'), service: 'classification' },
          { title: 'The sheet before the import', text: 'The importer has the safety data sheet ready before it first imports the chemical, or, where that is not practicable, before it first supplies it to a workplace.', src: whs('regulation 330(1)'), service: 'sds_authoring' },
          { title: 'The label as soon as possible', text: 'The importer labels the product as soon as practicable after the import. A supplier may not pass it on to a workplace while it knows that the label is wrong.', src: whs('regulations 335 and 338'), service: 'label_artwork' },
          { title: 'With the first delivery', text: 'The sheet goes to a workplace with the first delivery, with the first one after a change, and again if there was none for five years.', src: whs('regulation 339') },
          { title: 'Prohibited carcinogens', text: 'Benzidine, 2-naphthylamine and seven others may be supplied only for research or analysis, to a customer that the regulator has authorised.', src: whs('regulation 340 and Schedule 10, table 10.1') },
        ],
      },
      {
        tag: 'Environment',
        regime: 'Industrial Chemicals Environmental Management Standard (IChEMS), Department of Climate Change, Energy, the Environment and Water',
        rules: [
          { title: 'A register with seven schedules', text: 'It sets a standard for each listed chemical. Under the strictest two, import, manufacture and use are prohibited apart from the exceptions in the entry. PFOS, PFOA and PFHxS have been there with effect from 1 July 2025, in products as well.', src: { cite: 'IChEMS Register, Schedules 6 and 7', url: ICHEMS } },
          { title: 'The standard is ahead of the penalties', text: 'The government expects importers to comply. When we checked, its guidance still said that the Commonwealth was looking for the way to enforce the prohibitions, and that there were no penalties until new laws are made.', src: { cite: 'IChEMS, guidance for industry, 23 July 2025', url: ICHEMS_GUIDE }, service: 'regulatory_monitoring' },
        ],
      },
      {
        tag: 'Customs',
        regime: 'Australian Border Force, and the Customs (Prohibited Imports) Regulations 1956',
        rules: [
          { title: 'An import declaration', text: 'Goods worth more than A$1,000 need an import declaration by their owner or by a licensed customs broker.', src: { cite: 'Australian Border Force, import declarations', url: AU_ABF } },
          { title: 'Goods that need a permission', text: 'Asbestos, polychlorinated biphenyls, certain organochlorine pesticides, precursors of chemical weapons, and mercury from a country outside the Minamata Convention are stopped unless a permission is shown.', src: { cite: 'Customs (Prohibited Imports) Regulations 1956, regulations 4AB, 4AC, 4C, 5I and 5J', url: AU_PROHIBITED } },
          { title: 'Chemicals of the Rotterdam Convention', text: 'For an industrial chemical on that list the importer applies to AICIS for an authorisation each year. The application costs A$5,095.', src: { cite: 'AICIS, fees and charges, and import authorisation', url: AU_FEES } },
        ],
      },
    ],
    sdsHeading: 'The safety data sheet and the label for Australia',
    sdsIntro:
      'The sheet has the 16 sections that you know, in English. What a European or American sheet lacks are the Australian contacts, the Australian exposure limits, and sometimes an ingredient.',
    sds: [
      { title: 'An Australian name, address and telephone', text: 'The sheet and the label name the importer or the manufacturer with an Australian address and a business telephone number. A manufacturer abroad has none, so the importer stands there.', src: whs('Schedule 7, clause 1(1)(c), and Schedule 9, clause 3(1)(b)'), service: 'label_artwork' },
      { title: 'An emergency number in Australia', text: 'The sheet states an Australian business telephone number that gives information about the chemical in an emergency.', src: whs('Schedule 7, clause 1(1)(d)'), service: 'emergency_telephone' },
      { title: 'Form and date', text: 'Sixteen fixed headings in their order, in English, with Australian legal units, and with the date of the last review.', src: whs('Schedule 7, clause 1'), service: 'sds_authoring' },
      { title: 'Which ingredients are named', text: 'Each ingredient behind one of the listed health hazards stands on the sheet and the label with its share. If the exact share is confidential, a range does: below 10 %, 10 to 30 %, 30 to 60 %, above 60 %. A generic name is allowed for five milder hazards only.', src: whs('Schedule 8'), service: 'sds_review' },
      { title: 'New exposure limits since December 2026', text: 'On 1 December 2026 the workplace exposure limits replaced the old exposure standards. Section 8 of the sheet needs a look, and an ingredient that has a limit may not hide behind a generic name.', src: { cite: 'WHS Regulations, regulation 5 and Schedule 8, clause 3; Safe Work Australia, 4 August 2026', url: SWA_WEL }, service: 'sds_review' },
      { title: 'A review every five years', text: 'The importer reviews the sheet at least every five years and corrects it whenever that is necessary.', src: whs('regulation 330(3)'), service: 'regulatory_monitoring' },
      { title: 'Household products', text: 'A consumer product with a label under the Poisons Standard needs no second label for the workplace, as long as it is used there the way a household would.', src: whs('regulation 335(3)'), service: 'label_artwork' },
    ],
    fees: {
      heading: 'What the registration costs',
      sub: 'The registration is a flat fee plus a levy that grows with the value of the industrial chemicals imported and made in the past financial year, July to June. For 2026–27 the levy was cut once; from 2027–28 it goes back to the old level, with indexation. The provider’s own fee comes on top.',
      columns: ['Value in the past financial year', '2026–27', '2025–26'],
      byTonnage: false,
      rows: [
        { band: 'Up to A$49,999', amounts: [85, 80] },
        { band: 'A$50,000 to A$99,999', amounts: [95, 145] },
        { band: 'A$100,000 to A$249,999', amounts: [105, 260] },
        { band: 'A$250,000 to A$499,999', amounts: [120, 430] },
        { band: 'A$500,000 to A$2,999,999', amounts: [295, 2180] },
        { band: 'A$3,000,000 to A$4,999,999', amounts: [460, 3830] },
        { band: 'A$5,000,000 to A$14,999,999', amounts: [2535, 24580] },
        { band: 'A$15,000,000 and more', amounts: [3585, 35080] },
      ],
      srcNote: 'Fee and levy together, per registration year. A first registration without imports in the past year falls into the first row.',
      src: { cite: 'AICIS, fees and charges, from 1 September 2026', url: AU_FEES },
      notes: [
        { text: 'An assessment certificate costs A$40,740 with a focus on health and environment, A$34,760 with a focus on one of them, and A$20,385 where AICIS can build on a comparable assessment from abroad.', src: { cite: 'AICIS, fees and charges, from 1 September 2026', url: AU_FEES } },
        { text: 'Importing without a registration, or a chemical outside the categories: a civil penalty of up to 500 penalty units, which is A$182,000, and up to five times that for a company. A missing declaration or missing records: up to 300 units.', src: { cite: 'Industrial Chemicals Act 2019, sections 13, 24, 99 and 104; Regulatory Powers Act 2014, section 82(5); ASIC on the penalty unit of A$364', url: AU_PENALTY } },
        { text: 'A missing data sheet or label under the Commonwealth WHS Regulations: up to A$42,000 for a company and A$8,400 for a person, before indexation. The states set their own amounts.', src: { cite: 'Work Health and Safety Act 2011, Schedule 4, clause 2 (tier E)', url: WHS_ACT } },
      ],
    },
    datesIntro: 'Dates that the sources above set, oldest first. The government consulted on ten further groups of chemicals for the IChEMS Register in September 2026.',
    dates: [
      { date: '2023-01-01', region: 'AU', text: 'Classification, label and data sheet of an imported chemical follow Revision 7 of the GHS only.', src: { cite: 'Safe Work Australia, adoption of GHS 7', url: SWA_GHS7 } },
      { date: '2025-07-01', region: 'AU', text: 'The IChEMS standards for PFOS, PFOA and PFHxS take effect.', src: { cite: 'IChEMS Register, PFOA', url: ICHEMS_PFOA } },
      { date: '2026-12-01', region: 'AU', text: 'Workplace exposure limits replace the exposure standards.', src: whs('as amended by F2026L01508') },
      { date: '2027-01-01', region: 'AU', text: 'IChEMS standards for the flame retardant DBDPE and for further PFAS (PFHpS, PFNS and PFDS) take effect.', src: { cite: 'IChEMS Register, DBDPE and PFHpS', url: ICHEMS } },
      { date: '2027-07-01', region: 'AU', text: 'IChEMS standards for shorter-chain PFAS, such as PFBS and PFHxA, take effect. Firefighting foams that contain them need an authorisation at import.', src: { cite: 'IChEMS Register, PFBS and PFHxA', url: ICHEMS } },
      { date: '2027-09-01', region: 'AU', text: 'The registration year 2027–28 begins, and the levy returns to its old level.', src: { cite: 'AICIS, fees and charges for 2026–27', url: AU_FEES_NEWS } },
      { date: '2027-11-30', region: 'AU', text: 'Last day for the annual declaration on the year 2026–27.', src: { cite: 'AICIS, annual declaration', url: AU_DECLARATION } },
    ],
    faq: [
      { q: 'Does Australia have an Only Representative?', a: 'No. The importer registers in its own name. A company abroad that sells straight to Australian customers may be that importer: it needs an ARBN from ASIC and then registers with AICIS like anybody else.' },
      { q: 'Is there a small quantity that needs no registration?', a: 'No. AICIS says that every commercial importer registers, whatever the quantity. Small quantities make other things easier, such as the records for up to 10 kg a year.' },
      { q: 'My substance is on the TSCA Inventory or in EINECS. Is that enough?', a: 'No. The Australian Inventory of Industrial Chemicals decides, and its entry may carry conditions. A chemical that is not there can still be exempted, reported or assessed.' },
      { q: 'Can I keep my formula from the customer?', a: 'For AICIS, yes: you give the names to AICIS directly and your customer does not see them. The data sheet still has to name the ingredients behind the listed health hazards, with a range in place of the exact share.' },
      { q: 'Can I use my European or American data sheet?', a: 'As a start. It needs the Australian importer with address and telephone, an Australian emergency number, the Australian exposure limits and a check of the classification against Revision 7.' },
      { q: 'Does my name abroad help on the label?', a: 'It may stand there as further information. The name that the rules ask for is that of an importer or manufacturer with an Australian address.' },
      { q: 'Do the same rules apply in every state?', a: 'AICIS and customs, yes. The rules for the workplace are made by each state and territory on one national model; Victoria has regulations of its own. The text quoted here is the one of the Commonwealth.' },
      { q: 'What about the environmental hazards on my sheet?', a: 'They do not make a product a hazardous chemical at the workplace. They matter for the category at AICIS, and section 12 of the sheet describes them.' },
    ],
    faqNote: 'For the answers:',
    faqSources: [
      { cite: 'AICIS, foreign companies', url: 'https://www.industrialchemicals.gov.au/business/foreign-companies-and-chemical-data-providers' },
      { cite: 'Industrial Chemicals Act 2019', url: IC_ACT },
      { cite: 'Work Health and Safety Regulations 2011', url: WHS_REGS },
      { cite: 'Safe Work Australia, safety data sheets', url: 'https://www.safeworkaustralia.gov.au/safety-topic/hazards/chemicals/safety-data-sheets/preparing-safety-data-sheets' },
    ],
    industries: [],
    classifierFits: false,
    tools: [
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/un/', name: 'UN number reference' },
    ],
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with Australia' },
      { href: '/compliance/un-ghs/', name: 'the UN GHS' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: '',
  },
  {
    slug: 'import-kr',
    checked: '2026-12-24',
    lead: (n, acts) =>
      `South Korea lets a manufacturer abroad appoint one person in the country who files in place of the importers: the registration under K-REACH, the safety data sheet (MSDS) and, since August 2025, the chemical confirmation. Other duties stay with the importer, such as the declaration of a hazardous substance. This page sets out who carries which duty, what the acts ask for, the deadlines to 2030 and the fees, and lists ${n} providers: ${acts} say that they act as Only Representative, the others prepare the papers.`,
    routesHeading: 'Three ways to bring a chemical into South Korea',
    routesIntro:
      'The duties fall on the company in Korea that brings the goods in. The acts let the manufacturer abroad appoint somebody in Korea for most of the filings.',
    routes: [
      {
        title: 'Each customer imports and files',
        text: 'Every importer registers its own substances from one tonne a year, sends in a data sheet for each product and confirms what is in it. For that it needs your full composition, or documents from you that stand in for it.',
        src: { cite: 'K-REACH, Article 10; Occupational Safety and Health Act, Article 110; CCA, Article 9', url: K_REACH },
        service: 'sds_authoring',
      },
      {
        title: 'You appoint an Only Representative',
        text: 'A person in Korea registers in place of your importers, sends in the data sheets and applies for trade secrets. The representative reports its appointment to the authorities and tells the importers what it has filed.',
        src: { cite: 'K-REACH, Article 38; Occupational Safety and Health Act, Article 113', url: K_REACH },
        service: 'only_representative',
      },
      {
        title: 'Your own company in Korea imports',
        text: 'It is then the importer and files in its own name. The registrations depend neither on a distributor nor on an appointed person, and it can also do what no representative may take over.',
        src: kReach('Article 10'),
        service: 'label_artwork',
      },
    ],
    dutyWords: {
      heading: 'What the representative takes over, and what stays with the importer',
      without: 'Without a representative',
      withOr: 'With an Only Representative',
      moves: 'Moves',
      stays: 'Stays',
    },
    duties: [
      { duty: 'Registration from one tonne a year, and notification of a new substance below that', without: 'Each importer', withOr: 'The representative, in place of the importers', moves: true, src: kReach('Articles 10 and 38(1)') },
      { duty: 'Notification of an existing substance that is registered later', without: 'Each importer', withOr: 'The representative', moves: true, src: kReach('Articles 10(3) and 38(1)') },
      { duty: 'MSDS sent to KOSHA before the import', without: 'Each importer', withOr: 'The representative, which gives the sheet to the importers', moves: true, src: krOsha('Articles 110 and 113') },
      { duty: 'Approval to keep an ingredient secret', without: 'Each importer', withOr: 'The representative', moves: true, src: krOsha('Articles 112 and 113(1)') },
      { duty: 'Chemical confirmation: which official lists name an ingredient', without: 'Each importer', withOr: 'The representative, possible since 7 August 2025', moves: true, src: krCca('Articles 9 and 48-4') },
      { duty: 'Hazard report on a new substance from 100 kg a year', without: 'Each importer', withOr: 'Still the importer, unless the substance is registered under K-REACH', moves: false, src: { cite: 'Occupational Safety and Health Act, Articles 108 and 113; its Rule, Article 147', url: KR_OSHA_RULE } },
      { duty: 'Import declaration for a hazardous substance', without: 'The importer', withOr: 'Still the importer', moves: false, src: krCca('Articles 20(2) and 48-4') },
      { duty: 'Label in Korean on the container', without: 'Whoever passes the product on', withOr: 'Still whoever passes the product on', moves: false, src: { cite: 'Occupational Safety and Health Act, Article 115; CCA, Article 16', url: KR_OSHA } },
    ],
    dutiesNote:
      'The acts do not say Only Representative. They speak of a person appointed by the manufacturer abroad. KOSHA is the Korea Occupational Safety and Health Agency, CCA the Chemical Substances Control Act. The appointment is reported under each act on its own: under K-REACH to the Korea Environment Corporation, for the data sheet to the local labour office. The Ministry of Environment has been the Ministry of Climate, Energy and Environment since 1 October 2025.',
    numbers: [
      { service: 'sds_authoring', label: 'state SDS authoring' },
      { service: 'sds_translation', label: 'state SDS translation' },
      { service: 'label_artwork', label: 'state label content or artwork' },
    ],
    hqNumber: { count: 'providers', label: 'have their head office in South Korea' },
    alsoNote:
      '“What it offers” shows services that the import needs, each stated on the vendor’s own website: safety data sheets (SDS), their review and translation, classification, labels, dangerous goods, an emergency telephone, toxicology and regulatory monitoring. A service may be stated for other markets too, so ask for Korea, and for the MSDS form in use since July 2026, when you write.',
    outsideNote:
      'The representative has to be a Korean national, or a person or company with an address in Korea. So ask which company would sign there. A data sheet may be written anywhere, but it is in Korean and names a supplier in Korea.',
    rulesHeading: 'What the rules ask for before the goods arrive',
    intro:
      'Four acts and customs meet at the border: the registration of substances, the data sheet for the workplace, the control of hazardous chemicals, and the rules for consumer products and biocides. Where a statement names a service, the card shows how many providers of the list above state it.',
    groups: [
      {
        tag: 'Registration',
        regime: 'Act on Registration and Evaluation of Chemicals (K-REACH), Ministry of Climate, Energy and Environment',
        rules: [
          { title: 'Registered from one tonne a year', text: 'New and existing substances are registered before the import, each importer for its own quantity. An unregistered substance may not be imported, used or sold.', src: kReach('Articles 10(1) and 13(1)'), service: 'only_representative' },
          { title: 'New and below one tonne: notified', text: 'Since 2025 a new substance below one tonne a year needs a notification and no registration. The answer comes within 14 days, or within 28 if the papers need a closer look.', src: { cite: 'K-REACH, Article 10(4); its Rule, Article 6-3', url: K_REACH_RULE }, service: 'only_representative' },
          { title: 'Existing substances: a deadline by tonnage', text: 'An existing substance that was notified may come in before it is registered: from 10 to below 100 tonnes a year until 31 December 2027, from 1 to below 10 tonnes until 31 December 2030. From 100 tonnes, and for substances named as carcinogenic, mutagenic or toxic to reproduction, the time is over.', src: { cite: 'K-REACH, Article 10(2) and (3); its Decree, Article 10', url: K_REACH_DECREE }, service: 'regulatory_monitoring' },
          { title: 'No notification, no later deadline', text: 'Whoever imports an existing substance without the notification can be ordered to stop. After that only a registration opens the border again.', src: kReach('Article 13(3) and (4)') },
          { title: 'The dossier', text: 'It holds the identity, the uses, the classification and the studies, and from ten tonnes a year a risk assessment with exposure scenarios. Registrants of one existing substance hand in the studies together.', src: kReach('Articles 14(1) and 15(1)') },
          { title: 'A number in 30 days, or 90', text: 'The registration number comes within 30 days. The authority can extend that twice by 30 days.', src: { cite: 'K-REACH Rule, Article 6(1)', url: K_REACH_RULE } },
          { title: 'What needs neither', text: 'Chemicals inside a machine, or in a solid product that does not release them, are exempt. For research chemicals, certain polymers and goods meant for export the exemption has to be confirmed first.', src: { cite: 'K-REACH, Article 11(1); its Decree, Article 11', url: K_REACH_DECREE } },
          { title: 'A new representative keeps the registrations', text: 'Since 12 May 2026 the new representative takes over what the old one filed, if it agrees to that. It reports the change within a month.', src: kReach('Article 45-2(2) and (4)'), service: 'only_representative' },
          { title: 'Priority substances in products', text: 'A consumer product with more than 0.1 % of a priority substance is notified before the import, once the products hold more than one tonne of it a year.', src: kReach('Articles 2(15) and 32(1)') },
        ],
      },
      {
        tag: 'Workplace',
        regime: 'Occupational Safety and Health Act, Ministry of Employment and Labor and its agency KOSHA',
        rules: [
          { title: 'The MSDS goes to KOSHA first', text: 'It is sent in online before the product is imported and gets a number there. For products that were on the market when this duty began in January 2021, the last time limit ended on 16 January 2026.', src: { cite: 'Occupational Safety and Health Act, Article 110(1); its Rule, Article 157 and supplementary Article 9', url: KR_OSHA_RULE }, service: 'sds_authoring' },
          { title: 'Every ingredient, also the harmless ones', text: 'The names and shares of ingredients that are not classified are sent in separately. A statement of the manufacturer abroad that the product holds no other classified ingredient replaces that list.', src: krOsha('Article 110(2)') },
          { title: 'Trade secrets need an approval', text: 'Another name and a wider range may stand on the sheet only if KOSHA approves it. The application comes before the import, the answer within a month, and the approval lasts five years. Substances under special workplace rules are excluded.', src: { cite: 'Occupational Safety and Health Act, Article 112; its Rule, Articles 161 and 162', url: KR_OSHA_RULE }, service: 'sds_review' },
          { title: 'A hazard report on a new substance', text: 'The labour ministry wants its own report, 14 days before the import from 100 kg a year and 30 days before it from one tonne. A registration under K-REACH replaces the report. Below 100 kg a confirmation is enough.', src: { cite: 'Occupational Safety and Health Act, Article 108(1); its Rule, Articles 147 and 149', url: KR_OSHA_RULE }, service: 'toxicology_assessment' },
          { title: 'Products without an MSDS', text: 'Cosmetics, food, medicines, pesticides and products for private consumers need none.', src: { cite: 'Decree of the Occupational Safety and Health Act, Article 86', url: KR_OSHA_DECREE } },
          { title: 'Prohibited at work', text: 'Asbestos, paint with white lead, polychlorinated terphenyls and a few more come in only for tests or research, with an approval.', src: { cite: 'Occupational Safety and Health Act, Article 117; its Decree, Article 87', url: KR_OSHA_DECREE } },
        ],
      },
      {
        tag: 'Hazardous chemicals',
        regime: 'Chemical Substances Control Act (CCA), Ministry of Climate, Energy and Environment',
        rules: [
          { title: 'Confirm what is in the product', text: 'The importer checks each ingredient against the official lists, such as existing, new, hazardous, restricted or prohibited, and submits the result. A document of the manufacturer or exporter may stand in for the full composition.', src: { cite: 'CCA, Article 9; its Rule, Article 2', url: KR_CCA_RULE } },
          { title: 'Hazardous substances are declared', text: 'Substances named as acutely hazardous, chronically hazardous or hazardous to the environment need an import declaration to the regional environment office. These three groups replaced the old toxic substances on 7 August 2025.', src: { cite: 'CCA, Article 20(2); its Rule, Article 17', url: KR_CCA_RULE }, service: 'regulatory_monitoring' },
          { title: 'Prohibited, restricted, on permit', text: 'A prohibited substance does not come in, apart from reagents and goods for export with a permit. A restricted one is reported for the uses that remain. A substance on the authorisation list needs a permit.', src: krCca('Articles 18 and 19') },
        ],
      },
      {
        tag: 'Consumer products and biocides',
        regime: 'Consumer Chemical Products and Biocides Safety Act (K-BPR)',
        rules: [
          { title: 'Consumer products are tested first', text: 'A product that the ministry has named for a safety check is tested by a designated laboratory. The result holds for three years and is reported, and the label is in Korean.', src: { cite: 'K-BPR, Article 10', url: K_BPR }, service: 'label_artwork' },
          { title: 'Biocides need two approvals', text: 'The active substance and the product are approved one by one, and the manufacturer abroad may appoint a person in Korea for that. Notified older actives in preservatives for products, surfaces, textiles and leather have time until 31 December 2027.', src: { cite: 'K-BPR, Articles 12, 18, 20 and 54-2; its Decree, Annex 1', url: K_BPR_DECREE } },
        ],
      },
      {
        tag: 'Customs',
        regime: 'Korea Customs Service, list of goods checked at import, 16 July 2026',
        rules: [
          { title: 'What customs wants to see', text: 'For a hazardous substance the certificate of the import declaration, for a prohibited or restricted one the permit or the report, for a consumer product named for a safety check the proof of that check.', src: { cite: 'Customs Notice 2026-46, Annex 2, items 14 and 43', url: KR_CUSTOMS } },
          { title: 'What it does not ask for', text: 'K-REACH registrations and the MSDS are not on that list. That is no free pass: the ministry can ask customs for the import data to check who registered.', src: { cite: 'Customs Notice 2026-46, Annex 2; K-REACH, Article 43-2', url: KR_CUSTOMS } },
        ],
      },
    ],
    sdsHeading: 'The MSDS and the label for South Korea',
    sdsIntro:
      'The sheet is called MSDS and has the 16 sections that you know. What a European or American sheet lacks are the language, the number from KOSHA, a supplier in Korea and the Korean laws in section 15.',
    sds: [
      { title: 'In Korean', text: 'The sheet and the label are in Korean. Names of substances and of foreign bodies may stay in English. Only reagents for tests and research in a laboratory may keep a foreign sheet and label.', src: krNotice('Articles 5 and 11'), service: 'sds_translation' },
      { title: 'The number from KOSHA', text: 'The number given on submission stands at the top of the first page and goes with the sheet to every customer.', src: { cite: 'Rule of the Occupational Safety and Health Act, Article 160(1); Notice 2026-26, Annex 4', url: KR_OSHA_RULE }, service: 'sds_authoring' },
      { title: 'A supplier in Korea', text: 'For imported goods section 1 names a supplier in Korea that can be reached with questions and in an emergency.', src: krNotice('Annex 4'), service: 'emergency_telephone' },
      { title: 'K-REACH has its own line in section 15', text: 'The form changed in August 2025. A sheet written until 30 June 2026 could still use the old form. A sheet written or revised since then follows the new one.', src: krNotice('Annex 4, and Notice 2025-50, supplementary Article 3'), service: 'sds_review' },
      { title: 'What K-REACH adds to the sheet', text: 'For a substance registered with a risk assessment, a form with the risk information is attached. For one registered without it, and for one that waits for its deadline, the sheet says whether it is registered or notified.', src: { cite: 'K-REACH, Article 29(1); its Rule, Article 36(1)', url: K_REACH_RULE } },
      { title: 'How exact the shares are', text: 'A share may be given as a range of up to five percentage points either way. With an approved trade secret it is ten points, or twenty for a share of 25 % and more.', src: krNotice('Articles 11(10) and 17(5)'), service: 'sds_review' },
      { title: 'Label size by volume', text: 'At least 90 cm² from 5 litres, 180 from 50, 300 from 200 and 450 from 500 litres. Below 5 litres it is 5 % of the surface without top and bottom. Each pictogram takes at least one fortieth of the label, and 0.5 cm² at the very least.', src: krNotice('Annex 3'), service: 'label_artwork' },
      { title: 'The label for hazardous chemicals', text: 'A substance on the CCA lists also carries its UN number and the supplier’s address. That label counts at the workplace too. The National Institute of Chemical Safety publishes the classification to use.', src: { cite: 'CCA, Article 16; Regulation 2026-17 on classification and labels, Article 13', url: KR_CCA_LABELS }, service: 'label_artwork' },
    ],
    fees: {
      heading: 'What the filings under K-REACH cost',
      sub: 'Government fees in the version of 12 May 2026. A medium-sized company pays half, a small one a fifth. The studies and the provider’s own fee come on top.',
      columns: ['Filing', 'Full fee', 'Medium-sized', 'Small'],
      byTonnage: false,
      rows: [
        { band: 'Registration', amounts: [200000, 100000, 40000] },
        { band: 'Notification of a new substance', amounts: [100000, 50000, 20000] },
        { band: 'Exemption from registration, confirmed', amounts: [50000, 25000, 10000] },
        { band: 'Exemption from notification, confirmed', amounts: [30000, 15000, 6000] },
        { band: 'Change of a registration', amounts: [50000, 25000, 10000] },
        { band: 'Priority substance in a product, notified', amounts: [20000, 10000, 4000] },
      ],
      srcNote: 'Small and medium-sized as in the Korean Framework Act on Small and Medium Enterprises. The reduced amounts are worked out from the discounts of 50 and 80 % in the annex.',
      src: { cite: 'K-REACH Rule, Article 56 and Annex 11', url: K_REACH_RULE },
      notes: [
        { text: 'Importing without a registration or a notification: up to five years in prison or a fine of up to KRW 100 million. For a missing registration the ministry may add a charge of up to 5 % of sales. Where a representative was appointed for the filing, the criminal penalty is for the representative alone.', src: kReach('Articles 17-2 and 50') },
        { text: 'A hazardous substance without the import declaration: up to one year or KRW 30 million. A missing label under the CCA: up to three years or KRW 50 million. No chemical confirmation: up to KRW 10 million.', src: krCca('Articles 59, 61 and 64') },
        { text: 'An MSDS that was not sent in or not passed on: up to KRW 5 million. A missing label at the workplace: up to KRW 3 million.', src: krOsha('Article 175(5) and (6)') },
      ],
    },
    datesIntro: 'Dates that the acts and notices above set, oldest first. The next large one is the registration deadline of 31 December 2027.',
    dates: [
      { date: '2025-01-01', region: 'KR', text: 'A new substance is registered from one tonne a year. Below that a notification is enough.', src: kReach('Article 10(1) and (4), Act 20232') },
      { date: '2025-08-07', region: 'KR', text: 'Three groups of hazardous substances replace the toxic substances, and a representative may do the chemical confirmation.', src: krCca('Articles 2, 20 and 48-4, Act 20231') },
      { date: '2026-01-16', region: 'KR', text: 'The last time limit for sending in the MSDS of older products ends.', src: { cite: 'Rule of the Occupational Safety and Health Act, supplementary Article 9', url: KR_OSHA_RULE } },
      { date: '2026-05-12', region: 'KR', text: 'A new representative takes over the filings of the old one.', src: kReach('Article 45-2, Act 21132') },
      { date: '2026-07-01', region: 'KR', text: 'Every new MSDS uses the form with a line for K-REACH in section 15.', src: { cite: 'Notice 2025-50, supplementary Article 3', url: KR_MSDS_NOTICE } },
      { date: '2027-01-01', region: 'KR', text: 'Labels under the CCA follow the classifications published on 27 March 2026. Sodium hypochlorite has until 1 July 2028.', src: { cite: 'Regulation 2026-6 on classification and labels, supplementary Article 2', url: KR_CCA_LABELS } },
      { date: '2027-07-01', region: 'KR', text: 'Labels under the CCA follow the classifications published on 18 September 2026.', src: { cite: 'Regulation 2026-17 on classification and labels, supplementary Article 2', url: KR_CCA_LABELS } },
      { date: '2027-12-31', region: 'KR', text: 'Registration deadline for existing substances from 10 to below 100 tonnes a year. On the same day the time ends for older actives in preservatives for products, surfaces, textiles and leather.', src: { cite: 'K-REACH Decree, Article 10; K-BPR Decree, Annex 1', url: K_REACH_DECREE } },
      { date: '2030-12-31', region: 'KR', text: 'Registration deadline for existing substances from 1 to below 10 tonnes a year.', src: { cite: 'K-REACH Decree, Article 10', url: K_REACH_DECREE } },
    ],
    faq: [
      { q: 'Does South Korea have an Only Representative?', a: 'Yes, though the acts call it a person appointed by the manufacturer abroad. It has to be a Korean national, or a person or company with an address in Korea. K-REACH asks for no proof of expertise, so ask for it yourself.' },
      { q: 'Can one representative do everything?', a: 'It can file under K-REACH, send in the MSDS, apply for trade secrets, do the chemical confirmation and apply for the approval of a biocide. Each act wants its own report of the appointment. The import declaration, the labour ministry’s hazard report and the label are not among its tasks.' },
      { q: 'My substance is registered under EU REACH. Does that count?', a: 'No, K-REACH has its own registration. Studies done abroad count if the laboratory follows the OECD principles of good laboratory practice.' },
      { q: 'I sell 500 kg a year of a new substance. What applies?', a: 'A notification under K-REACH before the import, and a hazard report to the labour ministry 14 days before it.' },
      { q: 'I sell 20 tonnes a year of an existing substance. How long do I have?', a: 'Until 31 December 2027 for the registration. Until then the importer or your representative needs the notification of an existing substance, and it has to be made before the import.' },
      { q: 'Can I use my European or American data sheet?', a: 'As a start. It has to be in Korean, name a supplier in Korea, follow the Korean classification, carry the number from KOSHA and state the Korean laws in section 15.' },
      { q: 'Which revision of the GHS does Korea follow?', a: 'The labour ministry’s notice does not name one. Its list has 16 physical hazards and no desensitised explosives, a class that the GHS has had since Revision 6. So check a sheet that was made for Revision 7.' },
      { q: 'Can I keep the formula from my customer?', a: 'Only with an approval from KOSHA, and not for every substance. An appointed representative can apply for it, send in the composition itself and give your customer the approved sheet.' },
      { q: 'Will customs stop goods without a K-REACH registration?', a: 'The registration is not on the list of papers that customs checks. The import is unlawful all the same, and the ministry can compare the customs data with its register.' },
    ],
    faqNote: 'For the answers:',
    faqSources: [
      { cite: 'K-REACH', url: K_REACH },
      { cite: 'Occupational Safety and Health Act', url: KR_OSHA },
      { cite: 'CCA', url: KR_CCA },
      { cite: 'Labour ministry, Notice 2026-26 on classification, labels and MSDS', url: KR_MSDS_NOTICE },
    ],
    industries: [],
    classifierFits: false,
    tools: [
      { href: '/pictogram-selector/', name: 'pictogram selector' },
      { href: '/p-statements/selector/', name: 'P-statement selector' },
      { href: '/un/', name: 'UN number reference' },
    ],
    reading: [
      { href: '/compliance/un-ghs/un-ghs-implementation-by-country/', name: 'GHS by country, with South Korea' },
      { href: '/compliance/un-ghs/', name: 'the UN GHS' },
      { href: '/compliance/sds/', name: 'safety data sheets' },
    ],
    otherRegimes: '',
  },
]

export const importRulesBySlug = (slug: string): ImportRules | undefined => IMPORT_RULES.find((r) => r.slug === slug)

/** Every statement in page order: the count the build guard compares with the built page. */
export const importRuleCount = (r: ImportRules): number => r.groups.reduce((n, g) => n + g.rules.length, 0) + r.sds.length

/** Problems of the data itself: a statement without a source, a malformed date, fees by tonnage that do not rise with it. */
export function importRulesProblems(): string[] {
  const out: string[] = []
  const https = (s: RuleSource | undefined) => !!s?.cite && /^https:\/\//.test(s.url)
  for (const r of IMPORT_RULES) {
    for (const x of [...r.groups.flatMap((g) => g.rules), ...r.sds]) {
      if (!x.title || !x.text) out.push(`${r.slug}: a statement without a title or a text`)
      if (!https(x.src)) out.push(`${r.slug}: «${x.title}» has no source`)
    }
    for (const x of r.routes) if (!https(x.src)) out.push(`${r.slug}: route «${x.title}» has no source`)
    for (const x of r.duties) if (!https(x.src)) out.push(`${r.slug}: duty «${x.duty}» has no source`)
    for (const d of r.dates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) out.push(`${r.slug}: date «${d.date}» is not ISO`)
      if (!https(d.src)) out.push(`${r.slug}: date ${d.date} has no source`)
    }
    for (const n of r.fees.notes) if (!https(n.src)) out.push(`${r.slug}: a note on the fees has no source`)
    if (!https(r.fees.src)) out.push(`${r.slug}: the fees have no source`)
    for (const x of r.faqSources) if (!https(x)) out.push(`${r.slug}: a source of the questions is not a link`)
    r.fees.rows.forEach((f, i) => {
      if (f.amounts.some((v) => !(v > 0))) out.push(`${r.slug}: ${f.band}: an amount is missing`)
      if (f.amounts.length !== r.fees.columns.length - 1) out.push(`${r.slug}: ${f.band}: ${f.amounts.length} amounts under ${r.fees.columns.length - 1} columns`)
      if (r.fees.bySize && f.amounts.some((v, k) => k > 0 && v <= f.amounts[k - 1])) out.push(`${r.slug}: ${f.band}: the fee does not rise with the size of the company`)
      if (!r.fees.byTonnage) return
      if (f.amounts[1] >= f.amounts[0]) out.push(`${r.slug}: ${f.band}: the joint fee is not below the individual one`)
      if (i > 0 && f.amounts[0] <= r.fees.rows[i - 1].amounts[0]) out.push(`${r.slug}: ${f.band}: the fee does not rise with the tonnage`)
    })
    for (const x of [...r.industries, ...r.tools, ...r.reading]) if (!/^\/[a-z0-9/-]+\/$/.test(x.href)) out.push(`${r.slug}: «${x.href}» is not an internal address with a closing slash`)
    for (const g of r.groups) if (!g.rules.length) out.push(`${r.slug}: empty group ${g.tag}`)
    if (!r.faq.length) out.push(`${r.slug}: no questions`)
  }
  return out
}
