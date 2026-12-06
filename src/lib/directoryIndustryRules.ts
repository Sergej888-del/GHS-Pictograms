/**
 * src/lib/directoryIndustryRules.ts — the regulatory blocks of the industry pages (s120, rule 4 of directoryIndustries.ts).
 *
 * What a sector has to deal with: the regimes that govern it in the EU, Great Britain and the United States, what each
 * one requires, how safety data sheets and hazard labels apply to it, the dates that are fixed in law, and short answers.
 *
 * RULES
 *   1. Every statement was read in the primary source on RULES_CHECKED: the consolidated text on EUR-Lex, the eCFR,
 *      legislation.gov.uk, or the regulator's own page (FDA, EPA, HSE, GOV.UK). Nothing is written from memory.
 *      A statement that could not be read in a primary source is not here.
 *   2. Every statement carries its source: the article or section, and the address it was read at.
 *   3. The text says what the law says. It does not advise, rank or promise completeness; the page says so.
 *   4. `service` is a service_scope code of directoryVocab: the page counts the providers on it that state that service.
 *   5. Dates are ISO strings. The page marks a date as passed at build time, so the block ages without edits.
 *   6. A re-check changes RULES_CHECKED. A changed consolidated version changes the CELEX constant below.
 */

export const RULES_CHECKED = '2026-12-06'

export type RuleRegion = 'EU' | 'UK' | 'US'
export const REGION_NAME: Record<RuleRegion, string> = { EU: 'European Union', UK: 'Great Britain', US: 'United States' }

export interface RuleSource { cite: string; url: string }
export interface Rule { title: string; text: string; src: RuleSource; service?: string }
export interface RuleGroup { region: RuleRegion; regime: string; rules: readonly Rule[] }
export interface RuleDate { date: string; region: RuleRegion; text: string; src: RuleSource }
export interface RuleFaq { q: string; a: string }
export interface IndustryRules {
  slug: string
  /** One paragraph under the heading of the block. */
  intro: string
  groups: readonly RuleGroup[]
  /** Heading and lead of the block about safety data sheets and hazard labels in this sector. */
  sdsHeading: string
  sdsIntro: string
  sds: readonly Rule[]
  dates: readonly RuleDate[]
  faq: readonly RuleFaq[]
}

// ── sources ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const lex = (celex: string) => `https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:${celex}`
const cfr = (title: number, section: string) => `https://www.ecfr.gov/current/title-${title}/section-${section}`

// Consolidated versions in force on RULES_CHECKED (or the act itself where the page links its consolidated text).
const COSM = lex('02009R1223-20260518')
const REACH = lex('02006R1907-20260622')
const CLP = lex('02008R1272-20260701')
const CLP_REVISION = lex('02024R2865-20251223')
const CLP_NEW_CLASSES = lex('32023R0707')
const PCN_ANNEX = lex('32017R0542')
const SDS_FORMAT = lex('32020R0878')
const BPR = lex('02012R0528-20261123')
const DET = lex('02004R0648-20150601')
const DET_NEW = lex('32026R0405')
const PPP = lex('02009R1107-20260616')
const PPP_LABEL = lex('02011R0547-20130701')
const PPP_RECORDS = lex('02023R0564-20251123')
const FERT = lex('32019R1009')
const MDR = lex('32017R0745')
const CMRD = lex('02004L0037-20240408')
const VOC = lex('02004L0042-20210716')
const FRAGRANCE = lex('32023R1545')
const BESPOKE = lex('32020R1677')
// s122, second wave of sectors
const CPR_2011 = lex('02011R0305-20260529')
const CPR_2024 = lex('32024R3110')
const FLAVOURINGS = lex('02008R1334-20260216')
const ADDITIVES = lex('02008R1333-20261108')
const FCM = lex('02004R1935-20210327')
const FCM_PLASTICS = lex('02011R0010-20260714')
const FCM_BPA = lex('02024R3190-20260223')
const ELV = lex('02000L0053-20230330')
const WFD = lex('02008L0098-20251016')
const ROHS = lex('02011L0065-20260701')
const BATTERIES = lex('02023R1542-20260813')
const TOYS = lex('02009L0048-20260829')
const TOYS_2025 = lex('32025R2509')
const GPSR = lex('02023R0988-20260529')
const TEXTILES = lex('02011R1007-20180215')
const HCS = cfr(29, '1910.1200')
const UK_REACH_SI = 'https://www.legislation.gov.uk/uksi/2026/849/made'
const FDA_MOCRA = 'https://www.fda.gov/cosmetics/cosmetics-laws-regulations/modernization-cosmetics-regulation-act-2022-mocra'
const EPA_PRN_2012_1 = 'https://www.epa.gov/pesticide-registration/prn-2012-1-material-safety-data-sheets-pesticide-labeling'
const HSE_BIOCIDES = 'https://www.hse.gov.uk/biocides/regulations.htm'
const HSE_BIOCIDES_AUTH = 'https://www.hse.gov.uk/biocides/products/national-authorisation.htm'
const GOVUK_COSMETICS = 'https://www.gov.uk/guidance/making-cosmetic-products-available-to-consumers-in-great-britain'
const GOVUK_SCPN = 'https://www.gov.uk/guidance/submit-a-cosmetic-product-notification'
const UK_COSMETICS_SI = 'https://www.legislation.gov.uk/uksi/2019/696/schedule/34/made'
const CA_CLEANING = 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=108950'

// ── statements shared by several sectors ─────────────────────────────────────────────────────────────────────────────
const EU_SDS_WHEN: Rule = {
  title: 'When a safety data sheet is owed',
  text: 'A supplier has to give the recipient a safety data sheet when a substance or mixture is classified as hazardous under CLP, when a substance is PBT or vPvB, or when it is on the Candidate List.',
  src: { cite: 'REACH, Article 31(1)', url: REACH },
  service: 'sds_authoring',
}
const EU_SDS_FORMAT: Rule = {
  title: 'Format of the safety data sheet',
  text: 'The sheet follows Annex II to REACH as replaced by Regulation (EU) 2020/878. Sheets in the earlier format could be supplied only until 31 December 2022.',
  src: { cite: 'Regulation (EU) 2020/878, Articles 1 and 2', url: SDS_FORMAT },
  service: 'sds_review',
}
const EU_SDS_LANGUAGE: Rule = {
  title: 'Language of the safety data sheet',
  text: 'The sheet is supplied in an official language of each Member State where the product is placed on the market, unless that Member State provides otherwise.',
  src: { cite: 'REACH, Article 31(5)', url: REACH },
  service: 'sds_translation',
}
const EU_SDS_UPDATE: Rule = {
  title: 'Updating the safety data sheet',
  text: 'A supplier updates the sheet without delay when new information on hazards or on risk management becomes available, and sends the new version free of charge to everyone supplied in the preceding 12 months.',
  src: { cite: 'REACH, Article 31(9)', url: REACH },
}
const EU_SDS_PUBLIC: Rule = {
  title: 'Products sold to the general public',
  text: 'No safety data sheet has to accompany a hazardous product sold to the general public when it carries enough information for safe use. A downstream user or distributor can still ask for one, and then it has to be supplied.',
  src: { cite: 'REACH, Article 31(4)', url: REACH },
}
const EU_LABEL_LANGUAGE: Rule = {
  title: 'Language of the hazard label',
  text: 'The CLP label is written in the official language or languages of the Member State where the product is placed on the market, unless that Member State provides otherwise.',
  src: { cite: 'CLP, Article 17(2)', url: CLP },
  service: 'label_artwork',
}
const EU_PCN: Rule = {
  title: 'Poison centre notification and UFI',
  text: 'Annex VIII to CLP applies to mixtures for consumer and for professional use from 1 January 2021 and to mixtures for industrial use from 1 January 2024. Submissions made earlier under national rules stopped being enough on 1 January 2025.',
  src: { cite: 'CLP, Annex VIII, Part A, section 1 (Regulation (EU) 2017/542 as amended by Delegated Regulation (EU) 2020/11)', url: PCN_ANNEX },
  service: 'pcn_notification',
}
const EU_CLP_REVISION: Rule = {
  title: 'The 2024 revision of CLP',
  text: 'Regulation (EU) 2024/2865, as amended in December 2025, brings its changes in on three dates: 1 July 2026, 1 January 2027 and 1 January 2028. Article 2 lists which change falls on which date.',
  src: { cite: 'Regulation (EU) 2024/2865, Article 2 (consolidated 23 December 2025)', url: CLP_REVISION },
  service: 'label_artwork',
}
const EU_NEW_CLASSES: Rule = {
  title: 'Hazard classes added in 2023',
  text: 'The classes added by Delegated Regulation (EU) 2023/707 are phased in. For endocrine disruption for human health: new substances from 1 May 2025, substances already on the market by 1 November 2026, new mixtures from 1 May 2026, mixtures already on the market by 1 May 2028.',
  src: { cite: 'Delegated Regulation (EU) 2023/707, Annex, sections 3.11.2.4 and 3.11.3.4', url: CLP_NEW_CLASSES },
  service: 'classification',
}
const US_SDS: Rule = {
  title: 'Safety data sheets at work',
  text: 'Chemical manufacturers and importers obtain or develop a safety data sheet for each hazardous chemical they produce or import. Employers keep one in the workplace for each hazardous chemical they use, readily accessible to employees during each shift.',
  src: { cite: '29 CFR 1910.1200(g)(1) and (g)(8)', url: HCS },
  service: 'sds_authoring',
}
const US_HCS_DATES: Rule = {
  title: 'Compliance dates of the updated Hazard Communication Standard',
  text: 'Manufacturers, importers and distributors comply with the modified provisions by May 19, 2026 for substances and by November 19, 2027 for mixtures. Employers update labels, programs and training by November 20, 2026 for substances and May 19, 2028 for mixtures.',
  src: { cite: '29 CFR 1910.1200(j)', url: HCS },
}
const US_PESTICIDE_REGISTRATION: Rule = {
  title: 'EPA registration',
  text: 'No person may distribute or sell a pesticide product that is not registered. A product counts as a pesticide when it is sold with a claim that it prevents, destroys, repels or mitigates a pest.',
  src: { cite: '40 CFR 152.15', url: cfr(40, '152.15') },
  service: 'us_pesticide_registration',
}
const US_PESTICIDE_LABEL: Rule = {
  title: 'The pesticide label',
  text: 'Every pesticide product bears a label that shows, among other things, the product name, the producer or registrant, net contents, the EPA registration number, the producing establishment number, an ingredient statement, and hazard and precautionary statements.',
  src: { cite: '40 CFR 156.10(a)(1)', url: cfr(40, '156.10') },
  service: 'label_artwork',
}
const US_PESTICIDE_ESTABLISHMENT: Rule = {
  title: 'Registration of producing establishments',
  text: 'Any establishment where a pesticidal product is produced has to be registered with EPA.',
  src: { cite: '40 CFR 167.20(a)', url: cfr(40, '167.20') },
}
const US_PESTICIDE_HCS_LABEL: Rule = {
  title: 'OSHA labels do not apply to pesticides',
  text: 'The Hazard Communication Standard does not require its own label on a pesticide that is subject to the labelling requirements of FIFRA and EPA’s regulations. The exemption is about labels: the safety data sheet duties of the standard are a separate paragraph.',
  src: { cite: '29 CFR 1910.1200(b)(5)(i)', url: HCS },
}
const US_PESTICIDE_SDS: Rule = {
  title: 'The safety data sheet of a pesticide',
  text: 'EPA treats a safety data sheet that accompanies a pesticide as part of its labelling. Pesticide Registration Notice 2012-1 explains how a registrant keeps the sheet required by OSHA consistent with the label EPA approved.',
  src: { cite: 'EPA, PR Notice 2012-1', url: EPA_PRN_2012_1 },
  service: 'sds_authoring',
}
const UK_REACH: Rule = {
  title: 'UK REACH registration deadlines',
  text: 'The REACH (Amendment) (No. 2) Regulations 2026, in force since 6 August 2026, moved the transitional registration deadlines of UK REACH to 27 October 2029, 27 October 2030 and 27 October 2031, by tonnage and hazard.',
  src: { cite: 'S.I. 2026/849', url: UK_REACH_SI },
  service: 'registration_dossiers',
}

// s122: statements shared by the sectors of the second wave
const EU_REGISTRATION: Rule = {
  title: 'No data, no market',
  text: 'A substance may not be manufactured in the EU or placed on the market unless it has been registered where registration is required. Any manufacturer or importer of a substance in quantities of one tonne or more per year submits a registration to ECHA.',
  src: { cite: 'REACH, Articles 5 and 6(1)', url: REACH },
  service: 'registration_dossiers',
}
const EU_ESDS: Rule = {
  title: 'Chemical safety report and exposure scenarios',
  text: 'A chemical safety assessment is performed and a chemical safety report completed for every substance subject to registration in quantities of 10 tonnes or more per year per registrant. An actor who has to prepare that report places the relevant exposure scenarios in an annex to the safety data sheet.',
  src: { cite: 'REACH, Articles 14(1) and 31(7)', url: REACH },
  service: 'esds_exposure_scenarios',
}
const EU_SDS_ON_REQUEST: Rule = {
  title: 'A safety data sheet on request',
  text: 'For a mixture that is not classified as hazardous but contains certain hazardous substances above the concentrations the article sets, the supplier provides a safety data sheet when the recipient asks for one.',
  src: { cite: 'REACH, Article 31(3)', url: REACH },
  service: 'sds_authoring',
}
const EU_ARTICLES_SVHC: Rule = {
  title: 'Substances of very high concern in articles',
  text: 'A supplier of an article that contains a Candidate List substance above 0.1 % by weight gives the recipient enough information for safe use, at least the name of the substance. A consumer who asks receives the same free of charge.',
  src: { cite: 'REACH, Article 33', url: REACH },
  service: 'scip_notification',
}
const EU_ARTICLES_NOTIFY: Rule = {
  title: 'Notification of substances in articles',
  text: 'A producer or importer of articles notifies ECHA when a Candidate List substance is present in those articles above 0.1 % by weight and in quantities totalling over one tonne per producer or importer per year. Paragraph 3 lifts the duty where the producer or importer can exclude exposure to humans or the environment.',
  src: { cite: 'REACH, Article 7(2) and (3)', url: REACH },
}
const EU_SCIP: Rule = {
  title: 'SCIP: the same information goes to ECHA',
  text: 'Under the Waste Framework Directive, Member States ensure that any supplier of an article provides the information of Article 33(1) of REACH to the European Chemicals Agency as from 5 January 2021.',
  src: { cite: 'Directive 2008/98/EC, Article 9(1)(i)', url: WFD },
  service: 'scip_notification',
}
const EU_NO_SDS_FOR_ARTICLES: Rule = {
  title: 'An article comes with information, not with a safety data sheet',
  text: 'Article 31 of REACH names substances and mixtures as what a safety data sheet is supplied for. For an article the duty is Article 33: information for safe use when a Candidate List substance is present above 0.1 % by weight.',
  src: { cite: 'REACH, Articles 31(1) and 33(1)', url: REACH },
}
const EU_AUTHORISATION: Rule = {
  title: 'Substances subject to authorisation',
  text: 'A manufacturer, importer or downstream user may not place a substance included in Annex XIV on the market for a use, or use it, unless one of the conditions the article lists is met, such as an authorisation granted for that use.',
  src: { cite: 'REACH, Article 56(1)', url: REACH },
}
const EU_DIISOCYANATES: Rule = {
  title: 'Diisocyanates: training before use',
  text: 'Since 24 August 2023 diisocyanates at 0.1 % by weight or more may be used industrially or professionally only by users who have completed training on safe use. Since 24 February 2022 the packaging of such products carries the statement “As from 24 August 2023 adequate training is required before industrial or professional use”.',
  src: { cite: 'REACH, Annex XVII, entry 74', url: REACH },
  service: 'training_delivery',
}
const EU_BATTERY_PASSPORT: Rule = {
  title: 'QR code and battery passport',
  text: 'From 18 February 2027 all batteries are marked with a QR code. From the same date each electric vehicle battery, each light means of transport battery and each industrial battery with a capacity above 2 kWh has a battery passport, an electronic record that the QR code gives access to.',
  src: { cite: 'Regulation (EU) 2023/1542, Articles 13(6) and 77(1)', url: BATTERIES },
}
const US_ARTICLES: Rule = {
  title: 'Articles are outside the standard',
  text: 'The standard does not apply to articles. An article is a manufactured item, other than a fluid or particle, that is formed to a specific shape or design, whose function depends on that shape or design, and that under normal conditions of use releases no more than minute or trace amounts of a hazardous chemical and poses no physical hazard or health risk to employees.',
  src: { cite: '29 CFR 1910.1200(b)(6)(v) and (c)', url: HCS },
}
const US_DECABDE: Rule = {
  title: 'DecaBDE in products and articles',
  text: 'Manufacturing and processing of decaBDE and of products or articles that contain it are prohibited after March 8, 2021, and their distribution in commerce after January 6, 2022. For parts of new aerospace vehicles the prohibition applies after January 8, 2024; for replacement parts for motor vehicles, after the end of the vehicles’ service lives or 2036, whichever is earlier. Products and articles with less than 0.1 % by weight of decaBDE that was not intentionally added are outside the prohibitions.',
  src: { cite: '40 CFR 751.405(a)', url: cfr(40, '751.405') },
  service: 'compliance_audit',
}
const US_PFAS_REPORT: Rule = {
  title: 'PFAS reporting under TSCA',
  text: 'The one-time PFAS report of 40 CFR part 705 is submitted in a period that begins on January 31, 2027, or 60 days after a date EPA announces, whichever is earlier, and lasts six months. A small manufacturer that reports only as an importer of articles has twelve months.',
  src: { cite: '40 CFR 705.20(a) and (b)', url: cfr(40, '705.20') },
  service: 'regulatory_monitoring',
}
const EU_ORES: Rule = {
  title: 'Minerals, ores, crude oil, natural gas and coal: no registration',
  text: 'Minerals, ores, ore concentrates, raw and processed natural gas, crude oil and coal are exempt from registration as substances that occur in nature, if they are not chemically modified.',
  src: { cite: 'REACH, Annex V, entry 7', url: REACH },
  service: 'registration_dossiers',
}
const EU_KEEP_INFORMATION: Rule = {
  title: 'Keeping information',
  text: 'Manufacturers, importers, downstream users and distributors keep the information they need for their REACH duties for at least 10 years after they last manufactured, imported, supplied or used the substance or mixture.',
  src: { cite: 'REACH, Article 36(1)', url: REACH },
}
const EU_FORMALDEHYDE: Rule = {
  title: 'Formaldehyde released from articles',
  text: 'After 6 August 2026 an article may not be placed on the market if the formaldehyde it releases, under the test conditions of Appendix 14, exceeds 0.062 mg/m³ for furniture and wood-based articles or 0.080 mg/m³ for other articles. Articles exclusively for outdoor use are among the exceptions.',
  src: { cite: 'REACH, Annex XVII, entry 77', url: REACH },
  service: 'testing',
}
const DATE_FORMALDEHYDE: RuleDate = { date: '2026-08-06', region: 'EU', text: 'Limits on formaldehyde released from articles apply: 0.062 mg/m³ for furniture and wood-based articles, 0.080 mg/m³ for other articles.', src: EU_FORMALDEHYDE.src }
const EU_NICKEL: Rule = {
  title: 'Nickel release from articles that touch the skin',
  text: 'Nickel may not be used in articles intended for direct and prolonged contact with the skin, such as jewellery, watch cases and straps, and rivet buttons, rivets and zips in garments, if the release from the parts in contact with the skin is greater than 0.5 µg/cm² per week. Post assemblies inserted into pierced parts of the body must release less than 0.2 µg/cm² per week.',
  src: { cite: 'REACH, Annex XVII, entry 27', url: REACH },
  service: 'testing',
}
const EU_LEAD_JEWELLERY: Rule = {
  title: 'Lead in jewellery',
  text: 'Lead may not be placed on the market or used in any individual part of a jewellery article if its concentration in that part, expressed as metal, is 0.05 % by weight or more.',
  src: { cite: 'REACH, Annex XVII, entry 63(1)', url: REACH },
  service: 'testing',
}
const EU_NO_LABEL_IN_THIS_FORM = (what: string, title: string): Rule => ({
  title,
  text: `${what} do not require a CLP label if, in the form in which they are placed on the market, they present no hazard to human health by inhalation, ingestion or contact with skin and no hazard to the aquatic environment, although they are classified as hazardous. Instead, the supplier provides the information to downstream users and distributors by means of the safety data sheet.`,
  src: { cite: 'CLP, Annex I, sections 1.3.4.1 and 1.3.4.2', url: CLP },
  service: 'sds_authoring',
})
const EU_GPSR_RESPONSIBLE: Rule = {
  title: 'A responsible economic operator in the EU',
  text: 'A product covered by the General Product Safety Regulation may not be placed on the market unless an economic operator established in the Union is responsible for the tasks of Article 4(3) of Regulation (EU) 2019/1020 for that product.',
  src: { cite: 'Regulation (EU) 2023/988, Article 16(1)', url: GPSR },
}
const EU_GPSR_ONLINE: Rule = {
  title: 'Consumer products sold online',
  text: 'An online or other distance-sales offer clearly and visibly shows at least the manufacturer’s name and postal and electronic address, the responsible person in the EU where the manufacturer is not established there, information that identifies the product, including a picture of it, and any warning or safety information.',
  src: { cite: 'Regulation (EU) 2023/988, Article 19', url: GPSR },
  service: 'label_artwork',
}
const US_CONSUMER_PRODUCTS: Rule = {
  title: 'Consumer products used at work',
  text: 'The standard does not apply to a consumer product or hazardous substance, as the Consumer Product Safety Act and the Federal Hazardous Substances Act define them, where the employer can show that it is used in the workplace for the purpose the manufacturer intended and that the duration and frequency of exposure are not greater than consumers could reasonably experience.',
  src: { cite: '29 CFR 1910.1200(b)(6)(ix)', url: HCS },
}
const DATE_PFAS: RuleDate = { date: '2027-01-31', region: 'US', text: 'Latest start of the submission period for the one-time PFAS report under TSCA.', src: US_PFAS_REPORT.src }
const DATE_BATTERY_QR: RuleDate = { date: '2027-02-18', region: 'EU', text: 'Batteries carry a QR code; electric vehicle, light means of transport and industrial batteries above 2 kWh have a battery passport.', src: EU_BATTERY_PASSPORT.src }

const DATES_CLP: readonly RuleDate[] = [
  { date: '2026-07-01', region: 'EU', text: 'First set of changes of the 2024 CLP revision applies.', src: EU_CLP_REVISION.src },
  { date: '2026-11-01', region: 'EU', text: 'Substances already on the market are classified for endocrine disruption for human health.', src: EU_NEW_CLASSES.src },
  { date: '2027-01-01', region: 'EU', text: 'Second set of changes of the 2024 CLP revision applies.', src: EU_CLP_REVISION.src },
  { date: '2028-01-01', region: 'EU', text: 'Third set of changes of the 2024 CLP revision applies.', src: EU_CLP_REVISION.src },
  { date: '2028-05-01', region: 'EU', text: 'Mixtures already on the market are classified for endocrine disruption for human health.', src: EU_NEW_CLASSES.src },
]
const DATES_HCS: readonly RuleDate[] = [
  { date: '2026-05-19', region: 'US', text: 'Manufacturers, importers and distributors comply with the updated Hazard Communication Standard for substances.', src: US_HCS_DATES.src },
  { date: '2026-11-20', region: 'US', text: 'Employers finish updating workplace labels, programs and training for substances.', src: US_HCS_DATES.src },
  { date: '2027-11-19', region: 'US', text: 'Manufacturers, importers and distributors comply with the updated Hazard Communication Standard for mixtures.', src: US_HCS_DATES.src },
  { date: '2028-05-19', region: 'US', text: 'Employers finish updating workplace labels, programs and training for mixtures.', src: US_HCS_DATES.src },
]
const DATES_UK_REACH: readonly RuleDate[] = [
  { date: '2029-10-27', region: 'UK', text: 'First transitional registration deadline of UK REACH.', src: UK_REACH.src },
  { date: '2030-10-27', region: 'UK', text: 'Second transitional registration deadline of UK REACH.', src: UK_REACH.src },
  { date: '2031-10-27', region: 'UK', text: 'Third transitional registration deadline of UK REACH.', src: UK_REACH.src },
]

// ── the sectors ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const INDUSTRY_RULES: readonly IndustryRules[] = [
  {
    slug: 'cosmetics',
    intro:
      'A cosmetic product is governed by its own product law, not by chemicals law: the finished product is taken out of CLP and out of the safety data sheet rules of REACH. The duties sit with one named responsible person, and the paperwork is a safety report, a product file and a notification.',
    groups: [
      {
        region: 'EU',
        regime: 'Cosmetic Products Regulation (EC) No 1223/2009',
        rules: [
          { title: 'A responsible person in the EU', text: 'Only a cosmetic product for which a legal or natural person in the EU is designated as responsible person may be placed on the market. For an imported product the importer is the responsible person and may hand the role, by written mandate, to another person established in the EU.', src: { cite: 'Article 4', url: COSM }, service: 'cosmetic_responsible_person' },
          { title: 'Safety assessment and safety report', text: 'Before the product is placed on the market the responsible person makes sure it has undergone a safety assessment and that a cosmetic product safety report is drawn up as Annex I sets out, and keeps the report up to date.', src: { cite: 'Article 10 and Annex I', url: COSM }, service: 'cosmetic_safety_report' },
          { title: 'Product information file', text: 'The responsible person keeps a product information file for each product for ten years after the last batch was placed on the market. It holds, among other things, the product description, the safety report and the method of manufacture with a statement on good manufacturing practice.', src: { cite: 'Article 11', url: COSM } },
          { title: 'Notification before placing on the market', text: 'Before placing the product on the market the responsible person submits a set of information to the Commission by electronic means, including the product category and name, the responsible person, the Member State where it is to be placed on the market, substances in nano form, CMR substances of category 1A or 1B and the frame formulation.', src: { cite: 'Article 13', url: COSM }, service: 'cosmetic_notification' },
          { title: 'Nanomaterials', text: 'A product that contains nanomaterials is notified to the Commission six months before it is placed on the market, on top of the ordinary notification. Colorants, UV filters and preservatives regulated under Article 14 are outside this rule unless expressly specified.', src: { cite: 'Article 16', url: COSM } },
          { title: 'Labelling', text: 'Container and packaging carry, in indelible and easily legible lettering, among other things: name and address of the responsible person, country of origin for imports, nominal content, the date of minimum durability or the period after opening, precautions for use and the list of ingredients.', src: { cite: 'Article 19', url: COSM }, service: 'label_artwork' },
          { title: 'Fragrance allergens on the label', text: 'Regulation (EU) 2023/1545 amended Annex III: the fragrance allergens it lists are named in the ingredient list above 0.001 % in leave-on and 0.01 % in rinse-off products. Products that do not comply could be placed on the market until 31 July 2026 and may be made available until 31 July 2028.', src: { cite: 'Regulation (EU) 2023/1545, Annex', url: FRAGRANCE }, service: 'label_artwork' },
          { title: 'CMR substances', text: 'Substances classified as CMR category 2 under Part 3 of Annex VI to CLP are prohibited in cosmetic products, unless the Scientific Committee on Consumer Safety has evaluated the substance and found it safe for that use.', src: { cite: 'Article 15(1)', url: COSM } },
          { title: 'Animal testing', text: 'A cosmetic product may not be placed on the market where the final formulation, or its ingredients, were tested on animals to meet the requirements of the Regulation by a method other than an alternative method, once that alternative has been validated and adopted at EU level.', src: { cite: 'Article 18', url: COSM } },
          { title: 'Product claims', text: 'Labelling and advertising may not use text, names, trade marks, pictures or signs that suggest characteristics or functions the product does not have.', src: { cite: 'Article 20(1)', url: COSM } },
          { title: 'Serious undesirable effects', text: 'The responsible person and distributors notify serious undesirable effects without delay to the competent authority of the Member State where the effect occurred, with the product name and any corrective measures taken.', src: { cite: 'Article 23', url: COSM } },
        ],
      },
      {
        region: 'UK',
        regime: 'Regulation (EC) No 1223/2009 as it applies in Great Britain',
        rules: [
          { title: 'A responsible person in the United Kingdom', text: 'A cosmetic product may not be placed on the market in Great Britain unless there is a responsible person established in the United Kingdom for it.', src: { cite: 'S.I. 2019/696, Schedule 34 (Article 4 as substituted)', url: UK_COSMETICS_SI }, service: 'cosmetic_responsible_person' },
          { title: 'Notification through SCPN', text: 'Products made available to consumers in Great Britain are notified to the Office for Product Safety and Standards through the Submit cosmetic product notifications service. The responsible person submits the notification. Northern Ireland follows a separate process.', src: { cite: 'GOV.UK, Submit a cosmetic product notification', url: GOVUK_SCPN }, service: 'cosmetic_notification' },
          { title: 'What the responsible person answers for', text: 'The government’s guidance for Great Britain sets out the duties of the responsible person, starting with making sure that the products made available are safe.', src: { cite: 'GOV.UK, Making cosmetic products available to consumers in Great Britain', url: GOVUK_COSMETICS } },
        ],
      },
      {
        region: 'US',
        regime: 'Federal Food, Drug, and Cosmetic Act as amended by MoCRA (2022)',
        rules: [
          { title: 'Facility registration and product listing', text: 'Manufacturers and processors register their facilities with FDA and renew the registration every two years. A responsible person lists each marketed product, with its ingredients, and updates the listing every year.', src: { cite: 'FDA, MoCRA (content current as of 29 October 2026)', url: FDA_MOCRA }, service: 'cosmetic_notification' },
          { title: 'Serious adverse events', text: 'A responsible person reports a serious adverse event to FDA within 15 business days, with a copy of the label. New medical information received within a year of the report is sent on within 15 business days.', src: { cite: 'FDA, MoCRA', url: FDA_MOCRA } },
          { title: 'Safety substantiation', text: 'A responsible person ensures, and keeps records supporting, adequate substantiation of the safety of the product. FDA states that neither the law nor its regulations require specific tests, and that animal testing is not a requirement for marketing a cosmetic.', src: { cite: 'FDA, MoCRA', url: FDA_MOCRA }, service: 'toxicology_assessment' },
          { title: 'Where safety is not substantiated', text: 'A product or ingredient whose safety has not been adequately substantiated before marketing is misbranded unless the principal display panel carries the warning statement of the regulation.', src: { cite: '21 CFR 740.10(a)', url: cfr(21, '740.10') } },
          { title: 'Ingredient declaration', text: 'The label of each package declares the name of each ingredient in descending order of predominance. Fragrance and flavor may be listed as “fragrance” or “flavor”.', src: { cite: '21 CFR 701.3(a)', url: cfr(21, '701.3') }, service: 'label_artwork' },
          { title: 'Rules FDA still has to issue', text: 'MoCRA tells FDA to set good manufacturing practice rules and fragrance allergen labelling rules. FDA’s MoCRA page, current as of 29 October 2026, reports no final rule for either. Certain small businesses are exempt from the manufacturing practice, registration and listing requirements.', src: { cite: 'FDA, MoCRA', url: FDA_MOCRA } },
        ],
      },
    ],
    sdsHeading: 'Does a cosmetic product need an SDS or a GHS label?',
    sdsIntro:
      'The finished product does not; what goes into it does. That is why SDS work in this sector is about raw materials, fragrance compounds and bulk, and why the same companies also need SDS for transport, storage and workplace use.',
    sds: [
      { title: 'Finished cosmetics are outside CLP', text: 'CLP does not apply to cosmetic products that are in the finished state and intended for the final user. Such a product carries the label of the Cosmetic Products Regulation, not hazard pictograms.', src: { cite: 'CLP, Article 1(5)(c)', url: CLP } },
      { title: 'Finished cosmetics are outside the SDS title of REACH', text: 'Title IV of REACH, which holds the safety data sheet rules, does not apply to cosmetic products in the finished state intended for the final user. The wording covers the finished product only.', src: { cite: 'REACH, Article 2(6)(b)', url: REACH } },
      { ...EU_SDS_WHEN, title: 'Ingredients and fragrance mixtures are ordinary chemicals', text: 'A raw material or a fragrance mixture supplied to a cosmetics manufacturer is a substance or mixture like any other: when it is classified as hazardous, its supplier owes the recipient a safety data sheet.' },
      { title: 'United States: retail cosmetics are outside the Hazard Communication Standard', text: 'The standard does not apply to cosmetics packaged for sale to consumers in a retail establishment, or to cosmetics intended for personal consumption by employees at work.', src: { cite: '29 CFR 1910.1200(b)(6)(viii)', url: HCS } },
      { title: 'United States: no OSHA label where FDA labelling applies', text: 'The standard does not require its label on a cosmetic, or on a material intended as an ingredient of one such as a fragrance, when it is subject to labelling requirements under the Federal Food, Drug, and Cosmetic Act.', src: { cite: '29 CFR 1910.1200(b)(5)(iii)', url: HCS } },
    ],
    dates: [
      { date: '2026-07-31', region: 'EU', text: 'Last day on which products not meeting the extended fragrance allergen labelling could be placed on the market.', src: { cite: 'Regulation (EU) 2023/1545, Annex', url: FRAGRANCE } },
      { date: '2028-07-31', region: 'EU', text: 'Last day on which such products may be made available on the market.', src: { cite: 'Regulation (EU) 2023/1545, Annex', url: FRAGRANCE } },
    ],
    faq: [
      { q: 'Do finished cosmetic products need a safety data sheet in the EU?', a: 'Not under REACH: Title IV, which contains the safety data sheet rules, does not apply to cosmetic products in the finished state intended for the final user (Article 2(6)(b)). Ingredients, fragrance mixtures and bulk supplied between companies are not covered by that wording, so a hazardous one comes with a safety data sheet under Article 31.' },
      { q: 'Who can be the responsible person for a cosmetic product?', a: 'In the EU, a legal or natural person established in the EU: the EU manufacturer, the importer of an imported product, or a person either of them designates by written mandate (Article 4 of Regulation (EC) No 1223/2009). Great Britain requires a responsible person established in the United Kingdom.' },
      { q: 'How long is the product information file kept?', a: 'Ten years after the date on which the last batch of the product was placed on the market (Article 11(1)).' },
      { q: 'Does the United States require registration of cosmetics?', a: 'Since MoCRA, yes: manufacturers and processors register their facilities with FDA and renew every two years, and a responsible person lists each marketed product with its ingredients and updates the listing annually. Certain small businesses are exempt.' },
    ],
  },

  {
    slug: 'biocides',
    intro:
      'A biocidal product needs an authorisation before it is sold, its active substance has to come from a listed source, and what the label and the advertisement may say is fixed in the Regulation. Chemicals law applies on top: classification, safety data sheet and poison centre notification.',
    groups: [
      {
        region: 'EU',
        regime: 'Biocidal Products Regulation (EU) No 528/2012',
        rules: [
          { title: 'Authorisation before sale or use', text: 'A biocidal product may not be made available on the market or used unless it is authorised in accordance with the Regulation. The application is made by, or on behalf of, the future authorisation holder.', src: { cite: 'Article 17(1) and (2)', url: BPR }, service: 'biocide_authorisation' },
          { title: 'Listed source of the active substance', text: 'Since 1 September 2015 a biocidal product may be made available only if the supplier of the substance or the supplier of the product is on the list ECHA keeps under Article 95, for the product-type the product belongs to.', src: { cite: 'Article 95(2)', url: BPR } },
          { title: 'Product-types', text: 'Annex V sorts biocidal products into 22 product-types, from human hygiene disinfectants (product-type 1) to embalming and taxidermist fluids (product-type 22). Supplier listing and the approval of active substances refer to the product-type.', src: { cite: 'Annex V', url: BPR } },
          { title: 'Products still under national rules', text: 'A Member State may go on applying its own system to a biocidal product for up to three years after the approval date of the last active substance in it to be approved. The review of existing active substances is to be completed by 31 December 2030.', src: { cite: 'Article 89(1) and (2)', url: BPR } },
          { title: 'Classification, packaging and labelling', text: 'The authorisation holder ensures that the product is classified, packaged and labelled as the approved summary of product characteristics says and in line with CLP. Products that could be mistaken for food, drink or feed are packaged to minimise that risk.', src: { cite: 'Article 69(1)', url: BPR }, service: 'classification' },
          { title: 'What the label must and must not say', text: 'The label shows, among other things, every active substance with its concentration, the authorisation number, the authorisation holder, the type of formulation, the authorised uses and directions for use. It may not say “low-risk biocidal product”, “non-toxic”, “harmless”, “natural”, “environmentally friendly”, “animal friendly” or similar.', src: { cite: 'Article 69(2)', url: BPR }, service: 'label_artwork' },
          { title: 'Advertising', text: 'Every advertisement carries the sentences “Use biocides safely. Always read the label and product information before use.”, clearly distinguishable and legible. The word “biocides” may be replaced by the product-type. The claims banned on the label are banned in advertising too.', src: { cite: 'Article 72', url: BPR } },
          { title: 'Treated articles', text: 'A substance, mixture or article treated with a biocidal product may be placed on the market only if every active substance in that product is approved for the relevant product-type and use. Where a biocidal claim is made, or the approval conditions require it, the label states that the article incorporates biocidal products and names the active substances.', src: { cite: 'Articles 3(1)(l) and 58', url: BPR }, service: 'label_artwork' },
          { title: 'Records', text: 'Authorisation holders keep records of the biocidal products they place on the market for at least 10 years.', src: { cite: 'Article 68(1)', url: BPR } },
          EU_PCN,
        ],
      },
      {
        region: 'UK',
        regime: 'GB Biocidal Products Regulation',
        rules: [
          { title: 'Two regimes in the United Kingdom', text: 'Biocidal products are controlled in Great Britain under the GB Biocidal Products Regulation and in Northern Ireland under the EU Biocidal Products Regulation.', src: { cite: 'HSE, Biocides regulations', url: HSE_BIOCIDES } },
          { title: 'Authorisation by HSE', text: 'HSE grants national authorisations for biocidal products and product families in Great Britain. The authorisation holder is normally the company at the top of the supply chain and has to be established in the United Kingdom.', src: { cite: 'HSE, National authorisation', url: HSE_BIOCIDES_AUTH }, service: 'biocide_authorisation' },
        ],
      },
      {
        region: 'US',
        regime: 'FIFRA and EPA’s pesticide regulations (40 CFR Parts 152 to 167)',
        rules: [
          US_PESTICIDE_REGISTRATION,
          US_PESTICIDE_LABEL,
          US_PESTICIDE_ESTABLISHMENT,
          { title: 'Treated articles', text: 'An article or substance treated with a pesticide to protect the article or substance itself, such as paint treated to protect the coating, is exempt from registration if the pesticide is registered for that use.', src: { cite: '40 CFR 152.25(a)', url: cfr(40, '152.25') } },
        ],
      },
    ],
    sdsHeading: 'SDS and hazard labels for biocidal products and disinfectants',
    sdsIntro:
      'The Biocidal Products Regulation sends the safety data sheet back to REACH, so a disinfectant or a preservative gets the same sheet as any other hazardous mixture, next to the biocide label.',
    sds: [
      { title: 'The safety data sheet follows REACH', text: 'Safety data sheets for active substances and biocidal products are prepared and made available in accordance with Article 31 of REACH, where applicable.', src: { cite: 'Biocidal Products Regulation, Article 70', url: BPR }, service: 'sds_authoring' },
      EU_SDS_WHEN,
      EU_SDS_LANGUAGE,
      EU_SDS_PUBLIC,
      US_PESTICIDE_HCS_LABEL,
      US_PESTICIDE_SDS,
    ],
    dates: [
      ...DATES_CLP,
      { date: '2030-12-31', region: 'EU', text: 'Target date for completing the review programme of existing active substances.', src: { cite: 'Biocidal Products Regulation, Article 89(1)', url: BPR } },
    ],
    faq: [
      { q: 'Does a disinfectant need a safety data sheet?', a: 'In the EU, yes when it is classified as hazardous: Article 70 of the Biocidal Products Regulation applies Article 31 of REACH to biocidal products. In the United States the Hazard Communication Standard exempts FIFRA-labelled pesticides from its label, not from its safety data sheet paragraph, and EPA’s PR Notice 2012-1 deals with keeping the sheet consistent with the approved label.' },
      { q: 'Can a biocidal product be called “natural” or “non-toxic”?', a: 'No. Article 69(2) of Regulation (EU) No 528/2012 bars the label from mentioning “low-risk biocidal product”, “non-toxic”, “harmless”, “natural”, “environmentally friendly”, “animal friendly” or similar indications, and Article 72(3) bars the same in advertising.' },
      { q: 'What is the Article 95 list?', a: 'The list ECHA publishes of suppliers of active substances and of products. Since 1 September 2015 a biocidal product may be made available on the EU market only if its substance supplier or product supplier is on that list for the relevant product-type (Article 95(2)).' },
      { q: 'Is a paint with an in-can preservative a biocidal product?', a: 'The Regulation defines a treated article as a substance, mixture or article that has been treated with, or intentionally incorporates, a biocidal product, and Article 58 sets the rules for treated articles that are not themselves biocidal products: approved active substances and, in the cases the article names, a label.' },
    ],
  },

  {
    slug: 'cleaning-products-detergents',
    intro:
      'A detergent in the EU answers to two laws at once: the Detergents Regulation for biodegradability, phosphorus and ingredient information, and CLP for hazard classification, label and poison centre notification. A new Detergents Regulation is already published and takes over in 2029.',
    groups: [
      {
        region: 'EU',
        regime: 'Detergents Regulation (EC) No 648/2004, replaced by Regulation (EU) 2026/405 from 23 September 2029',
        rules: [
          { title: 'Biodegradability of surfactants', text: 'Surfactants, and detergents containing surfactants, that meet the criteria for ultimate aerobic biodegradation in Annex III may be placed on the market without further limitation relating to biodegradability.', src: { cite: 'Article 4(1) and Annex III', url: DET }, service: 'testing' },
          { title: 'Phosphorus limits', text: 'A consumer laundry detergent may not be placed on the market with 0.5 g of phosphorus or more in the recommended dose for a standard load (since 30 June 2013), and a consumer automatic dishwasher detergent with 0.3 g or more in the standard dosage (since 1 January 2017).', src: { cite: 'Article 4a and Annex VIa', url: DET } },
          { title: 'Who is named on the pack', text: 'Consumer packaging shows the product name, the name, full address and telephone number of the party responsible for placing the product on the market, and the address, email and telephone number where the ingredient datasheet can be obtained.', src: { cite: 'Article 11(2)', url: DET }, service: 'label_artwork' },
          { title: 'Ingredient labelling', text: 'Listed constituents above 0.2 % are shown in four weight ranges. Enzymes, disinfectants, optical brighteners and perfumes are listed whatever their concentration, preservation agents are listed, and allergenic fragrances are named above 0.01 %. The pack gives a website address for the ingredient list.', src: { cite: 'Article 11(3) and Annex VII A', url: DET }, service: 'label_artwork' },
          { title: 'Ingredient datasheet for medical staff', text: 'Manufacturers make an ingredient datasheet available to any medical personnel on request, without delay and free of charge.', src: { cite: 'Article 9(3) and Annex VII C', url: DET } },
          { title: 'CLP applies alongside', text: 'The labelling rules of the Detergents Regulation are without prejudice to the classification, labelling and packaging rules of CLP: a detergent classified as hazardous carries both sets of information.', src: { cite: 'Article 11(1)', url: DET }, service: 'classification' },
          EU_PCN,
          { title: 'The new Detergents Regulation', text: 'Regulation (EU) 2026/405 was published on 2 March 2026 and applies from 23 September 2029, when Regulation (EC) No 648/2004 is repealed. It adds, among other things, rules on detergents containing micro-organisms, refill sales, digital labelling, distance sales and a digital product passport.', src: { cite: 'Regulation (EU) 2026/405, Articles 5, 12, 19 to 21, 35 and 37', url: DET_NEW }, service: 'regulatory_monitoring' },
          { title: 'Stock placed on the market under the old rules', text: 'Detergents placed on the market before 23 September 2029 in line with the old Regulation may stay on the market without time limit. Those placed between 23 September 2029 and 22 September 2030 in line with the old Regulation may be made available until 23 September 2030.', src: { cite: 'Regulation (EU) 2026/405, Article 36', url: DET_NEW } },
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard, consumer product law and state disclosure law',
        rules: [
          { title: 'Consumer products used at work', text: 'The Hazard Communication Standard does not apply to a consumer product where the employer can show that it is used at work as the manufacturer intended and with exposure no greater than consumers could reasonably experience. Used more often or for longer, the product is back under the standard.', src: { cite: '29 CFR 1910.1200(b)(6)(ix)', url: HCS } },
          { title: 'Consumer labels', text: 'The standard does not require its label on a consumer product or hazardous substance that is subject to a consumer product safety standard or labelling requirement of the Consumer Product Safety Commission.', src: { cite: '29 CFR 1910.1200(b)(5)(v)', url: HCS } },
          { title: 'California ingredient disclosure', text: 'California’s Cleaning Product Right to Know Act of 2017 requires manufacturers of the products it designates to disclose ingredient information on the product label and on their website.', src: { cite: 'California Health and Safety Code, section 108950 and following', url: CA_CLEANING }, service: 'label_artwork' },
          { ...US_PESTICIDE_REGISTRATION, title: 'Cleaners with pesticidal claims', text: 'A product sold with a claim that it prevents, destroys, repels or mitigates a pest is a pesticide, and no person may distribute or sell a pesticide product that is not registered with EPA.' },
        ],
      },
    ],
    sdsHeading: 'SDS for cleaning products',
    sdsIntro:
      'Whether a cleaning product needs a safety data sheet depends on its classification and on who buys it, not on the word “cleaning”. Professional and industrial products almost always travel with one; a retail product may not.',
    sds: [
      EU_SDS_WHEN,
      EU_SDS_PUBLIC,
      EU_SDS_LANGUAGE,
      EU_SDS_FORMAT,
      US_SDS,
      { title: 'United States: the consumer-use test', text: 'An employer who relies on the consumer product exemption has to be able to show intended use and consumer-level duration and frequency of exposure. Where use at work is longer or more frequent than a consumer’s, the exemption does not fit and the safety data sheet duty applies.', src: { cite: '29 CFR 1910.1200(b)(6)(ix) and (g)', url: HCS } },
    ],
    dates: [
      ...DATES_CLP,
      ...DATES_HCS,
      { date: '2029-09-23', region: 'EU', text: 'Regulation (EU) 2026/405 on detergents and surfactants applies; Regulation (EC) No 648/2004 is repealed.', src: { cite: 'Regulation (EU) 2026/405, Articles 35 and 37', url: DET_NEW } },
      { date: '2030-09-23', region: 'EU', text: 'End of the period for detergents placed on the market under the old rules after 22 September 2029.', src: { cite: 'Regulation (EU) 2026/405, Article 36(2)', url: DET_NEW } },
    ],
    faq: [
      { q: 'Do cleaning products need a safety data sheet?', a: 'In the EU a supplier owes one when the product is classified as hazardous under CLP (REACH, Article 31(1)). For a hazardous product sold to the general public with enough information for safe use, the sheet need not be supplied unless a downstream user or distributor asks for it (Article 31(4)). In the United States employers need one for each hazardous chemical they use, unless the consumer product exemption of 29 CFR 1910.1200(b)(6)(ix) fits.' },
      { q: 'What has to be on a detergent label in the EU?', a: 'Under Regulation (EC) No 648/2004: the product name, the party responsible for placing it on the market with full address and telephone number, where the ingredient datasheet can be obtained, the content in the ranges of Annex VII A with allergenic fragrances above 0.01 %, and a website address for the ingredient list. If the product is classified as hazardous, the CLP label elements come on top.' },
      { q: 'When does the new EU Detergents Regulation apply?', a: 'Regulation (EU) 2026/405 applies from 23 September 2029. Detergents placed on the market before that date in line with Regulation (EC) No 648/2004 may continue to be made available indefinitely (Article 36(1)).' },
      { q: 'Does a detergent need a poison centre notification and a UFI?', a: 'Annex VIII to CLP applies to hazardous mixtures within its scope whatever the sector: from 1 January 2021 for consumer and professional use and from 1 January 2024 for industrial use. A detergent classified for the hazards Annex VIII covers is notified like any other mixture.' },
    ],
  },

  {
    slug: 'agrochemicals',
    intro:
      'Plant protection products are authorised product by product and country by country, with a label whose content is prescribed. The safety data sheet and the poison centre notification come from chemicals law and sit beside that label. Fertilising products have a separate EU regulation.',
    groups: [
      {
        region: 'EU',
        regime: 'Plant Protection Products Regulation (EC) No 1107/2009',
        rules: [
          { title: 'Authorisation in each Member State', text: 'A plant protection product may not be placed on the market or used unless it has been authorised in the Member State concerned.', src: { cite: 'Article 28(1)', url: PPP }, service: 'ppp_registration' },
          { title: 'Zones and mutual recognition', text: 'Annex I divides the Member States into three zones: North, Centre and South. The holder of an authorisation can apply for the same product and use in another Member State under mutual recognition, among other cases where the first authorisation was granted in the same zone.', src: { cite: 'Article 40 and Annex I', url: PPP }, service: 'ppp_registration' },
          { title: 'Label content', text: 'The packaging shows, clearly and indelibly, among other things: the trade name, name and address of the authorisation holder with the authorisation number, and the name and concentration of each active substance. Standard phrases for special risks and safety precautions are taken from Annexes II and III.', src: { cite: 'Regulation (EU) No 547/2011, Article 1 and Annex I', url: PPP_LABEL }, service: 'label_artwork' },
          { title: 'Advertising', text: 'Unauthorised products may not be advertised. Every advertisement carries the sentences “Use plant protection products safely. Always read the label and product information before use”, easily legible and clearly distinguishable.', src: { cite: 'Article 66(1)', url: PPP } },
          { title: 'Records along the supply chain', text: 'Producers, suppliers, distributors, importers and exporters keep records of the products they produce, import, export, store or place on the market for at least 5 years. Professional users keep records of what they use, with time, dose, area and crop, for at least 3 years.', src: { cite: 'Article 67(1)', url: PPP } },
          { title: 'Electronic records of use', text: 'Since 1 January 2026 professional users keep their records electronically in a machine-readable format. For uses before 1 January 2027 a Member State may allow records not to be transferred into that format.', src: { cite: 'Implementing Regulation (EU) 2023/564, Articles 2, 3 and 5 (consolidated 23 November 2025)', url: PPP_RECORDS } },
          { title: 'Co-formulants', text: 'A co-formulant is not accepted in a plant protection product where its residues or its use have a harmful effect on human or animal health or on groundwater, or an unacceptable effect on the environment.', src: { cite: 'Article 27(1)', url: PPP } },
          EU_PCN,
          { title: 'Fertilising products', text: 'Regulation (EU) 2019/1009 applies since 16 July 2022. An EU fertilising product meets the requirements of Annex I for its product function category and of Annex II for its component materials, and is labelled as Annex III sets out.', src: { cite: 'Regulation (EU) 2019/1009, Articles 4(1) and 53', url: FERT }, service: 'label_artwork' },
        ],
      },
      {
        region: 'US',
        regime: 'FIFRA and EPA’s pesticide regulations (40 CFR Parts 152 to 167)',
        rules: [US_PESTICIDE_REGISTRATION, US_PESTICIDE_LABEL, US_PESTICIDE_ESTABLISHMENT],
      },
    ],
    sdsHeading: 'Pesticide SDS: how it sits beside the pesticide label',
    sdsIntro:
      'A pesticide has two documents with different owners. The label is approved under pesticide law; the safety data sheet comes from chemicals or workplace law. They have to agree with each other.',
    sds: [
      EU_SDS_WHEN,
      EU_SDS_LANGUAGE,
      EU_SDS_UPDATE,
      US_PESTICIDE_HCS_LABEL,
      { title: 'United States: treated seed', text: 'The Hazard Communication Standard does not require its label on agricultural or vegetable seed treated with pesticides and labelled in accordance with the Federal Seed Act.', src: { cite: '29 CFR 1910.1200(b)(5)(vi)', url: HCS } },
      US_SDS,
      US_PESTICIDE_SDS,
    ],
    dates: [
      { date: '2026-01-01', region: 'EU', text: 'Professional users keep records of plant protection product use electronically.', src: { cite: 'Implementing Regulation (EU) 2023/564, Article 5', url: PPP_RECORDS } },
      { date: '2027-01-01', region: 'EU', text: 'End of the period for which a Member State may allow records not to be transferred into the electronic format.', src: { cite: 'Implementing Regulation (EU) 2023/564, Article 3', url: PPP_RECORDS } },
      ...DATES_CLP,
      ...DATES_HCS,
    ],
    faq: [
      { q: 'Does a pesticide need an SDS if it already has an approved label?', a: 'Yes, the two come from different laws. In the EU a hazardous plant protection product falls under Article 31 of REACH like any other mixture. In the United States the Hazard Communication Standard exempts FIFRA-labelled pesticides only from its labelling paragraph (29 CFR 1910.1200(b)(5)(i)), and EPA’s PR Notice 2012-1 treats the safety data sheet that accompanies a pesticide as part of its labelling.' },
      { q: 'Is one EU authorisation enough for a plant protection product?', a: 'No. Article 28(1) of Regulation (EC) No 1107/2009 requires authorisation in the Member State concerned. Mutual recognition under Article 40 lets the holder apply in another Member State on the basis of an existing authorisation, in particular within the same zone.' },
      { q: 'How long are pesticide records kept in the EU?', a: 'At least 5 years by producers, suppliers, distributors, importers and exporters, and at least 3 years by professional users (Article 67(1)). Professional users keep them electronically since 1 January 2026.' },
    ],
  },

  {
    slug: 'pharmaceuticals',
    intro:
      'Medicines and medical devices are taken out of chemicals law only in their finished form. Active ingredients, intermediates, reagents and bulk still move between companies as chemicals, which is where classification and safety data sheets come in. Worker protection law reaches hazardous medicines as well.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH, CLP, the Medical Devices Regulation and worker protection law',
        rules: [
          { title: 'Substances used in medicines: no registration', text: 'The registration, downstream user, evaluation and authorisation titles of REACH do not apply to the extent that a substance is used in medicinal products for human or veterinary use.', src: { cite: 'REACH, Article 2(5)(a)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Finished medicines and devices: outside CLP', text: 'CLP does not apply to medicinal products, veterinary medicinal products, medical devices that are invasive or used in direct physical contact with the human body, and in vitro diagnostic medical devices, when they are in the finished state and intended for the final user.', src: { cite: 'CLP, Article 1(5)(a), (b) and (d)', url: CLP }, service: 'classification' },
          { title: 'CMR and endocrine-disrupting substances in devices', text: 'Devices that are invasive and in direct contact with the body, or that administer, transport or store medicines or body fluids, may contain CMR category 1A or 1B substances or category 1 endocrine disruptors for human health above 0.1 % by weight only where justified, and their presence is then labelled on the device or its packaging.', src: { cite: 'Regulation (EU) 2017/745, Annex I, sections 10.4.1 and 10.4.5', url: MDR }, service: 'label_artwork' },
          { title: 'Hazardous medicinal products at work', text: 'The directive on carcinogens, mutagens and reprotoxic substances at work covers those substances when they are contained in hazardous medicinal products. Training is provided periodically in healthcare settings to all workers who are exposed.', src: { cite: 'Directive 2004/37/EC, Article 11', url: CMRD }, service: 'training_delivery' },
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard',
        rules: [
          { title: 'Which drugs are outside the standard', text: 'The standard does not apply to a drug in solid, final form for direct administration to the patient, such as tablets or pills; to drugs packaged by the manufacturer for retail sale; or to drugs intended for personal consumption by employees at work.', src: { cite: '29 CFR 1910.1200(b)(6)(vii)', url: HCS } },
          { title: 'No OSHA label where FDA labelling applies', text: 'The standard does not require its label on a drug or a medical or veterinary device, or on materials intended as their ingredients, when they are subject to labelling requirements under the Federal Food, Drug, and Cosmetic Act.', src: { cite: '29 CFR 1910.1200(b)(5)(iii)', url: HCS } },
          US_SDS,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do pharmaceuticals need an SDS?',
    sdsIntro:
      'The answer turns on form and on who receives the product. A blister of tablets for a patient is one thing; a drum of active ingredient for a formulator is another.',
    sds: [
      { title: 'Finished medicines and devices are outside the SDS title of REACH', text: 'Title IV of REACH does not apply to medicinal products in the finished state intended for the final user, or to invasive or body-contact medical devices in so far as EU measures give them equivalent classification and labelling provisions.', src: { cite: 'REACH, Article 2(6)(a) and (c)', url: REACH } },
      { ...EU_SDS_WHEN, title: 'Active ingredients, intermediates and bulk', text: 'The exemptions are worded for the finished state intended for the final user. A substance or mixture supplied between companies before that point is under Article 31: classified as hazardous, it comes with a safety data sheet.' },
      EU_SDS_LANGUAGE,
      { title: 'United States: liquids, powders and injectables', text: 'The exemption of the Hazard Communication Standard names solid, final-form drugs for direct administration. A hazardous drug in another form that employees handle is not named there, and the safety data sheet paragraph applies to it.', src: { cite: '29 CFR 1910.1200(b)(6)(vii) and (g)', url: HCS }, service: 'sds_authoring' },
    ],
    dates: [...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Do tablets need a safety data sheet?', a: 'In the United States a drug in solid, final form for direct administration to the patient is outside the Hazard Communication Standard (29 CFR 1910.1200(b)(6)(vii)). In the EU, Title IV of REACH does not apply to medicinal products in the finished state intended for the final user (Article 2(6)(a)).' },
      { q: 'Does an active pharmaceutical ingredient need an SDS?', a: 'The EU exemptions cover the finished medicine, not the ingredient supplied to the company that makes it. A substance classified as hazardous under CLP is supplied with a safety data sheet under Article 31 of REACH.' },
      { q: 'Does REACH registration apply to substances used in medicines?', a: 'Not to the extent the substance is used in medicinal products for human or veterinary use: Article 2(5)(a) switches off the registration, downstream user, evaluation and authorisation titles for that use.' },
    ],
  },

  {
    slug: 'industrial-chemicals',
    intro:
      'For a chemical manufacturer, importer or distributor the core regimes are the general ones: registration and safety data sheets under REACH, classification and labelling under CLP, and their counterparts in Great Britain and the United States. Several of their dates fall in 2026 to 2031.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH (EC) No 1907/2006 and CLP (EC) No 1272/2008',
        rules: [
          { title: 'No data, no market', text: 'A substance may not be manufactured in the EU or placed on the market unless it has been registered where registration is required. Any manufacturer or importer of a substance in quantities of one tonne or more per year submits a registration to ECHA.', src: { cite: 'REACH, Articles 5 and 6(1)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Only representative', text: 'A manufacturer, formulator or producer of articles established outside the EU may appoint, by mutual agreement, a person established in the EU to fulfil the obligations of importers as its only representative.', src: { cite: 'REACH, Article 8', url: REACH }, service: 'only_representative' },
          EU_SDS_WHEN,
          EU_SDS_FORMAT,
          EU_SDS_LANGUAGE,
          EU_SDS_UPDATE,
          { title: 'Substances of very high concern in articles', text: 'A supplier of an article that contains a Candidate List substance above 0.1 % by weight gives the recipient enough information for safe use, at least the name of the substance. A consumer who asks receives the same free of charge.', src: { cite: 'REACH, Article 33', url: REACH }, service: 'scip_notification' },
          { title: 'Keeping information', text: 'Manufacturers, importers, downstream users and distributors keep the information they need for their REACH duties for at least 10 years after they last manufactured, imported, supplied or used the substance or mixture.', src: { cite: 'REACH, Article 36(1)', url: REACH } },
          { title: 'Notification to the classification and labelling inventory', text: 'A substance that is subject to REACH registration, or that is classified as hazardous and placed on the market, is notified to ECHA for the inventory within one month after it is placed on the market.', src: { cite: 'CLP, Articles 39 and 40(3)', url: CLP }, service: 'cl_inventory_notification' },
          EU_LABEL_LANGUAGE,
          EU_PCN,
          EU_NEW_CLASSES,
          EU_CLP_REVISION,
        ],
      },
      { region: 'UK', regime: 'UK REACH', rules: [UK_REACH] },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard, TSCA and EPCRA',
        rules: [
          US_SDS,
          US_HCS_DATES,
          { title: 'New chemical substances', text: 'Any person who intends to manufacture a new chemical substance in the United States for commercial purposes submits a notice to EPA first, unless the substance is excluded.', src: { cite: '40 CFR 720.22(a)(1)', url: cfr(40, '720.22') } },
          { title: 'Annual hazardous chemical inventory', text: 'A facility covered by the rule submits its inventory of hazardous chemicals present during the preceding calendar year, at or above the threshold levels, on or before March 1 of each year.', src: { cite: '40 CFR 370.45(a)', url: cfr(40, '370.45') } },
        ],
      },
    ],
    sdsHeading: 'SDS authoring for chemical manufacturers and distributors',
    sdsIntro:
      'This is the sector the safety data sheet was written for. The questions that decide the workload are how many markets, how many languages and how often the sheets have to be revised.',
    sds: [EU_SDS_WHEN, EU_SDS_FORMAT, EU_SDS_LANGUAGE, EU_SDS_UPDATE, EU_SDS_PUBLIC, US_SDS],
    dates: [...DATES_CLP, ...DATES_HCS, ...DATES_UK_REACH],
    faq: [
      { q: 'When does a supplier have to provide a safety data sheet in the EU?', a: 'When the substance or mixture is classified as hazardous under CLP, when a substance is PBT or vPvB, or when it is on the Candidate List (REACH, Article 31(1)). The sheet follows Annex II as replaced by Regulation (EU) 2020/878.' },
      { q: 'In which language is the safety data sheet supplied?', a: 'In an official language of each Member State where the substance or mixture is placed on the market, unless the Member State provides otherwise (REACH, Article 31(5)). In the United States the sheet is in English; the employer may keep copies in other languages as well.' },
      { q: 'When does a safety data sheet have to be revised?', a: 'Without delay when new information on hazards or on risk management becomes available, when an authorisation is granted or refused, and when a restriction is imposed. The new version goes free of charge to all recipients of the preceding 12 months (REACH, Article 31(9)).' },
      { q: 'What are the current UK REACH registration deadlines?', a: '27 October 2029, 27 October 2030 and 27 October 2031, depending on tonnage and hazard, under the REACH (Amendment) (No. 2) Regulations 2026 (S.I. 2026/849), in force since 6 August 2026.' },
    ],
  },

  {
    slug: 'paints-coatings-adhesives',
    intro:
      'Paints, coatings, inks, adhesives and sealants are mixtures under the general chemicals rules, with a few rules written for them: solvent limits and a solvent label for decorative and refinishing paints, a training duty for products with diisocyanates, and poison centre arrangements for paint tinted to order.',
    groups: [
      {
        region: 'EU',
        regime: 'CLP, REACH and Directive 2004/42/EC (Decopaint Directive)',
        rules: [
          { title: 'Solvent limits', text: 'The paints, varnishes and vehicle refinishing products listed in Annex I to the Directive may be placed on the market only if their content of volatile organic compounds does not exceed the limit values of Annex II.', src: { cite: 'Directive 2004/42/EC, Article 3(1)', url: VOC }, service: 'testing' },
          { title: 'Solvent label', text: 'Those products carry a label that states the product subcategory with its limit value in g/l and the maximum content of volatile organic compounds, in g/l, of the product ready to use.', src: { cite: 'Directive 2004/42/EC, Article 4', url: VOC }, service: 'label_artwork' },
          { title: 'Diisocyanates: training before use', text: 'Since 24 August 2023 diisocyanates at 0.1 % by weight or more may be used industrially or professionally only by users who have completed training on safe use. Since 24 February 2022 the packaging of such products carries the statement “As from 24 August 2023 adequate training is required before industrial or professional use”.', src: { cite: 'REACH, Annex XVII, entry 74', url: REACH }, service: 'training_delivery' },
          EU_PCN,
          { title: 'Paint tinted to order', text: 'Delegated Regulation (EU) 2020/1677 amended Annex VIII to CLP for bespoke paints, formulated in a specific shade at the point of sale, because notifying every possible colour in advance was judged a disproportionate burden.', src: { cite: 'Delegated Regulation (EU) 2020/1677, recital 6', url: BESPOKE }, service: 'pcn_notification' },
          { title: 'Preserved products are treated articles', text: 'A mixture that has been treated with, or intentionally incorporates, a biocidal product is a treated article. It may be placed on the market only if the active substances are approved for the relevant product-type and use, and in the cases Article 58(3) names its label says so.', src: { cite: 'Regulation (EU) No 528/2012, Articles 3(1)(l) and 58', url: BPR }, service: 'label_artwork' },
          EU_LABEL_LANGUAGE,
          EU_NEW_CLASSES,
          EU_CLP_REVISION,
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard, EPA and CPSC rules',
        rules: [
          { title: 'Architectural coatings: container label', text: 'The manufacturer or importer of an architectural coating puts on the container the date of manufacture or a date code, its recommendation on thinning, and the content of volatile organic compounds.', src: { cite: '40 CFR 59.405(a)', url: cfr(40, '59.405') }, service: 'label_artwork' },
          { title: 'Lead in consumer paint', text: 'Paint and similar surface coatings for consumer use with lead above 0.009 % of the weight of the total non-volatile content, or of the dried film, are banned hazardous products.', src: { cite: '16 CFR 1303.1(a)', url: cfr(16, '1303.1') }, service: 'testing' },
          { title: 'Methylene chloride in consumer paint removers', text: 'Since November 22, 2019 nobody may manufacture, process or distribute in commerce methylene chloride for consumer paint and coating removal, and retailers may not distribute such products.', src: { cite: '40 CFR 751.105', url: cfr(40, '751.105') } },
          { title: 'Paint treated to protect the coating', text: 'A paint treated with a pesticide to protect the paint coating itself is exempt from pesticide registration if the pesticide is registered for that use.', src: { cite: '40 CFR 152.25(a)', url: cfr(40, '152.25') } },
          US_SDS,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'SDS for paints, coatings and adhesives',
    sdsIntro:
      'Formulators in this sector carry many recipes that differ by a pigment or a solvent, so the volume of safety data sheets, and of revisions when a raw material is reclassified, is the practical problem.',
    sds: [EU_SDS_WHEN, EU_SDS_FORMAT, EU_SDS_LANGUAGE, EU_SDS_UPDATE, EU_SDS_PUBLIC, US_SDS],
    dates: [...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'What has to be on the label of a decorative paint in the EU besides the CLP elements?', a: 'For the products in Annex I to Directive 2004/42/EC: the product subcategory with its limit value for volatile organic compounds in g/l, and the maximum content of volatile organic compounds, in g/l, of the product ready to use (Article 4).' },
      { q: 'Is training required for products that contain diisocyanates?', a: 'Yes. Entry 74 of Annex XVII to REACH allows industrial and professional use after 24 August 2023 only if the concentration is below 0.1 % by weight or the users have completed training on safe use, and it puts a statement about that training on the packaging.' },
      { q: 'Does paint mixed to order at the point of sale need its own poison centre notification?', a: 'Annex VIII to CLP was amended for exactly this case by Delegated Regulation (EU) 2020/1677, whose recital 6 explains that advance notification of every possible shade would be disproportionate. The arrangements themselves are in Annex VIII as amended.' },
    ],
  },

  // ── s122: second wave ──────────────────────────────────────────────────────────────────────────────────────────────
  {
    slug: 'food-flavourings',
    intro:
      'Food in its finished state is outside CLP and outside the safety data sheet title of REACH; food law labels it instead. Flavourings and additives sold between companies carry business-to-business labels of their own, and materials that touch food have a separate regime with declarations of compliance. The exemptions are worded for the finished product, not for the ingredient on its way to the factory.',
    groups: [
      {
        region: 'EU',
        regime: 'CLP, REACH and EU food law: flavourings, additives and food contact materials',
        rules: [
          { title: 'Finished food and feed: outside CLP', text: 'CLP does not apply to food or feeding stuffs in the finished state intended for the final user, including when they are used as a food additive, as a flavouring in foodstuffs, as a feed additive or in animal nutrition.', src: { cite: 'CLP, Article 1(5)(e)', url: CLP }, service: 'classification' },
          { title: 'Substances used in food: no registration', text: 'The registration, downstream user, evaluation and authorisation titles of REACH do not apply to the extent that a substance is used in food or feedingstuffs, including as a food additive or as a flavouring.', src: { cite: 'REACH, Article 2(5)(b)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Flavourings sold to other businesses', text: 'Flavourings not intended for sale to the final consumer may be marketed only with the labelling the Regulation sets out, easily visible, clearly legible and indelible. The packaging carries, among other things, the word “flavouring” or a more specific name, and the statement “for food”, “restricted use in food” or a more specific reference to the intended food use.', src: { cite: 'Regulation (EC) No 1334/2008, Articles 14(1) and 15(1)', url: FLAVOURINGS }, service: 'label_artwork' },
          { title: 'Food additives sold to other businesses', text: 'The packaging of food additives not intended for sale to the final consumer carries, among other things, the name or E-number of each additive, the statement “for food” or “restricted use in food”, a mark identifying the batch, and the name and address of the manufacturer, packager or seller.', src: { cite: 'Regulation (EC) No 1333/2008, Article 22(1)', url: ADDITIVES }, service: 'label_artwork' },
          { title: 'Food contact materials: the general rule', text: 'Materials and articles intended to touch food are made under good manufacturing practice so that they do not transfer their constituents to food in quantities that could endanger human health, change the composition of the food unacceptably or spoil its taste or smell.', src: { cite: 'Regulation (EC) No 1935/2004, Article 3(1)', url: FCM }, service: 'food_contact_compliance' },
          { title: 'Labelling of food contact materials', text: 'Materials and articles not yet in contact with food when placed on the market carry the words “for food contact”, a specific indication of their use or the symbol of Annex II, together with the name and address of the manufacturer, processor or seller established in the EU and labelling that ensures traceability.', src: { cite: 'Regulation (EC) No 1935/2004, Article 15(1)', url: FCM }, service: 'label_artwork' },
          { title: 'Declaration of compliance and traceability', text: 'Where a specific measure covers the material, it is accompanied by a written declaration that it complies with the rules applicable to it, and the supporting documentation is made available to the authorities on demand. Traceability is ensured at all stages: operators can identify the businesses they received materials from and supplied them to.', src: { cite: 'Regulation (EC) No 1935/2004, Articles 16(1) and 17', url: FCM }, service: 'food_contact_compliance' },
          { title: 'Plastics in contact with food', text: 'Plastic materials and articles may not release more than 10 milligrams of total constituents per dm² of food contact surface into food simulants. At every marketing stage other than retail a written declaration of compliance is available for plastic materials and articles, for products from intermediate stages of their manufacture and for the substances intended for it.', src: { cite: 'Regulation (EU) No 10/2011, Articles 12(1) and 15(1)', url: FCM_PLASTICS }, service: 'food_contact_compliance' },
          { title: 'Bisphenol A in food contact materials', text: 'The use of bisphenol A in the manufacture of the food contact materials and articles the Regulation covers, and the placing on the market of those made with it, is prohibited, apart from the specific applications allowed in Annex II. Articles that met the earlier rules could first be placed on the market until 20 July 2026, and some categories until 20 January 2028.', src: { cite: 'Regulation (EU) 2024/3190, Articles 3, 11 and 12', url: FCM_BPA }, service: 'food_contact_compliance' },
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard and FDA rules',
        rules: [
          { title: 'No OSHA label where FDA labelling applies', text: 'The standard does not require its label on a food, food additive or color additive, or on materials intended as their ingredients such as flavors, when they are subject to labelling requirements under the Federal Food, Drug, and Cosmetic Act.', src: { cite: '29 CFR 1910.1200(b)(5)(iii)', url: HCS } },
          { title: 'Food in shops and restaurants', text: 'The standard does not apply to food or alcoholic beverages that are sold, used or prepared in a retail establishment such as a grocery store, restaurant or drinking place, or to foods intended for personal consumption by employees at work.', src: { cite: '29 CFR 1910.1200(b)(6)(vi)', url: HCS } },
          US_SDS,
          { title: 'Food contact substances: premarket notification', text: 'A food contact notification to FDA is effective for the substance manufactured or prepared by the manufacturer or supplier identified in it. Another manufacturer or supplier that wants to market the same substance for the same use submits its own notification.', src: { cite: '21 CFR 170.100(a)', url: cfr(21, '170.100') }, service: 'food_contact_compliance' },
          { title: 'Flavors in the ingredient list', text: 'The label of a food to which flavor is added declares the flavor in the statement of ingredients. Spice, natural flavor and artificial flavor may be declared under those names.', src: { cite: '21 CFR 101.22(h)(1)', url: cfr(21, '101.22') }, service: 'label_artwork' },
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do food ingredients and flavourings need an SDS?',
    sdsIntro:
      'The answer turns on the state of the product and on who receives it. A packaged food for a consumer is one thing; a drum of flavour concentrate for a food manufacturer is another.',
    sds: [
      { title: 'Finished food is outside the SDS title of REACH', text: 'Title IV of REACH, which holds the safety data sheet duty, does not apply to food or feedingstuffs in the finished state intended for the final user.', src: { cite: 'REACH, Article 2(6)(d)', url: REACH } },
      { ...EU_SDS_WHEN, title: 'Flavourings, additives and ingredients between companies', text: 'The exemptions are worded for the finished state intended for the final user. A substance or mixture supplied between companies before that point is under Article 31: classified as hazardous, it comes with a safety data sheet.' },
      EU_SDS_ON_REQUEST,
      EU_SDS_LANGUAGE,
      { title: 'United States: ingredients handled at work', text: 'The exemptions of the Hazard Communication Standard for food are about the label and about retail establishments. A hazardous ingredient or flavor that employees handle in a plant is not named there, and the safety data sheet paragraph applies to it.', src: { cite: '29 CFR 1910.1200(b)(5)(iii), (b)(6)(vi) and (g)', url: HCS }, service: 'sds_authoring' },
    ],
    dates: [
      { date: '2026-07-20', region: 'EU', text: 'Food contact articles made with bisphenol A under the earlier rules can no longer be first placed on the market, apart from the categories with a longer period.', src: { cite: 'Regulation (EU) 2024/3190, Articles 11(1) and 12(1)', url: FCM_BPA } },
      { date: '2027-07-20', region: 'EU', text: 'Repeat-use food contact articles first placed on the market under the transitional rule may remain on the market until this date.', src: { cite: 'Regulation (EU) 2024/3190, Article 12(3)', url: FCM_BPA } },
      { date: '2028-01-20', region: 'EU', text: 'End of the longer transitional period for certain single-use articles and for professional food production equipment made with bisphenol A.', src: { cite: 'Regulation (EU) 2024/3190, Articles 11(2) and 12(2)', url: FCM_BPA } },
      ...DATES_CLP,
      ...DATES_HCS,
    ],
    faq: [
      { q: 'Does food need a safety data sheet?', a: 'Not in its finished state: Title IV of REACH does not apply to food or feedingstuffs in the finished state intended for the final user (Article 2(6)(d)), and CLP does not apply to them either (Article 1(5)(e)). In the United States the Hazard Communication Standard does not apply to food sold, used or prepared in a retail establishment (29 CFR 1910.1200(b)(6)(vi)).' },
      { q: 'Does a flavouring concentrate sold to a food manufacturer need a CLP label and an SDS?', a: 'The EU exemptions are worded for the finished state intended for the final user. A flavouring supplied to another business is labelled under Articles 14 and 15 of Regulation (EC) No 1334/2008, and when it is classified as hazardous under CLP it is supplied with a safety data sheet under Article 31 of REACH.' },
      { q: 'What paperwork goes with food contact materials in the EU?', a: 'Where a specific measure covers the material, a written declaration of compliance (Article 16 of Regulation (EC) No 1935/2004). For plastics that declaration is available at every marketing stage other than retail and covers intermediate products and substances as well (Article 15 of Regulation (EU) No 10/2011).' },
      { q: 'Is bisphenol A still allowed in food contact materials?', a: 'Regulation (EU) 2024/3190 prohibits its use in the manufacture of the food contact materials it covers, apart from the applications allowed in its Annex II. Transitional periods for articles that met the earlier rules ended on 20 July 2026 for most articles and run until 20 January 2028 for some categories.' },
    ],
  },

  {
    slug: 'construction-products',
    intro:
      'A construction product is sold with a declaration of performance, and chemicals law rides along with it: the safety data sheet, or the information on substances of very high concern, is handed over together with that declaration. Cement, products with diisocyanates and wood-based panels have restrictions written for them.',
    groups: [
      {
        region: 'EU',
        regime: 'Construction Products Regulation, REACH and CLP',
        rules: [
          { title: 'Safety data sheet with the declaration of performance', text: 'The information referred to in Article 31 of REACH (the safety data sheet) or, as the case may be, in Article 33 (substances of very high concern in articles) is provided together with the declaration of performance.', src: { cite: 'Regulation (EU) No 305/2011, Article 6(5)', url: CPR_2011 }, service: 'sds_authoring' },
          { title: 'The new Construction Products Regulation', text: 'Regulation (EU) 2024/3110 has applied since 8 January 2026 and keeps the rule: the same information is provided together with the declaration of performance and conformity. Regulation (EU) No 305/2011 is repealed from that date, except for a list of provisions, Article 6 among them, that are repealed from 8 January 2040.', src: { cite: 'Regulation (EU) 2024/3110, Articles 15(6), 94 and 96', url: CPR_2024 } },
          { title: 'Chromium VI in cement', text: 'Cement and cement-containing mixtures may not be placed on the market or used if, when hydrated, they contain more than 2 mg/kg (0.0002 %) soluble chromium VI of the total dry weight of the cement. Where reducing agents are used, the packaging is marked with the packing date, the storage conditions and the storage period. Controlled closed and totally automated processes are exempted.', src: { cite: 'REACH, Annex XVII, entry 47', url: REACH }, service: 'label_artwork' },
          EU_DIISOCYANATES,
          { title: 'Formaldehyde released from articles', text: 'After 6 August 2026 an article may not be placed on the market if the formaldehyde it releases, under the test conditions of Appendix 14, exceeds 0.062 mg/m³ for furniture and wood-based articles or 0.080 mg/m³ for other articles. Articles exclusively for outdoor use are among the exceptions.', src: { cite: 'REACH, Annex XVII, entry 77', url: REACH }, service: 'testing' },
          { title: 'Wet cement and concrete sold without packaging', text: 'Ready mixed cement and concrete in the wet state, when supplied to the general public without packaging, are accompanied by a copy of the label elements.', src: { cite: 'CLP, Article 29(3) and Annex II, Part 5', url: CLP }, service: 'label_artwork' },
          EU_PCN,
          EU_LABEL_LANGUAGE,
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard and TSCA Title VI',
        rules: [
          { title: 'Construction work is under the same standard', text: 'The hazard communication requirements applicable to construction work are identical to those of the general industry standard, 29 CFR 1910.1200.', src: { cite: '29 CFR 1926.59', url: cfr(29, '1926.59') } },
          US_SDS,
          { title: 'Wood and wood products', text: 'The standard does not apply to wood or wood products, including lumber that will not be processed, where the manufacturer or importer can establish that the only hazard they pose to employees is flammability or combustibility. Wood treated with a hazardous chemical, and wood that may later be sawed or cut and generate dust, are not exempted.', src: { cite: '29 CFR 1910.1200(b)(6)(iv)', url: HCS } },
          US_ARTICLES,
          { title: 'Composite wood products: the TSCA Title VI label', text: 'Composite wood panels imported, sold or supplied in the United States are labelled with the panel producer’s name, the lot number, the number of the EPA TSCA Title VI third-party certifier and a statement that the products are TSCA Title VI certified. Fabricators label every finished good that contains composite wood products, or every box or bundle of them.', src: { cite: '40 CFR 770.45(a) and (c)', url: cfr(40, '770.45') }, service: 'label_artwork' },
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do construction products need an SDS?',
    sdsIntro:
      'It depends on what the product is in law. Cement, mortar, adhesive, sealant and coating are mixtures; a brick, a panel or a pipe is an article. The declaration of performance carries whichever document applies.',
    sds: [
      { ...EU_SDS_WHEN, title: 'Mixtures: cement, mortars, adhesives, sealants, coatings' },
      EU_NO_SDS_FOR_ARTICLES,
      EU_SDS_LANGUAGE,
      EU_SDS_PUBLIC,
      EU_SDS_UPDATE,
    ],
    dates: [
      { date: '2026-01-08', region: 'EU', text: 'Regulation (EU) 2024/3110 on construction products applies.', src: { cite: 'Regulation (EU) 2024/3110, Article 96', url: CPR_2024 } },
      { date: '2026-08-06', region: 'EU', text: 'Limits on formaldehyde released from articles apply: 0.062 mg/m³ for furniture and wood-based articles, 0.080 mg/m³ for other articles.', src: { cite: 'REACH, Annex XVII, entry 77', url: REACH } },
      ...DATES_CLP,
      ...DATES_HCS,
      { date: '2040-01-08', region: 'EU', text: 'The remaining provisions of Regulation (EU) No 305/2011 are repealed.', src: { cite: 'Regulation (EU) 2024/3110, Article 94', url: CPR_2024 } },
    ],
    faq: [
      { q: 'Does a construction product need a safety data sheet?', a: 'A product that is a substance or a mixture classified as hazardous under CLP is supplied with one under Article 31 of REACH. The construction products rules add that it is provided together with the declaration of performance (Article 6(5) of Regulation (EU) No 305/2011; Article 15(6) of Regulation (EU) 2024/3110).' },
      { q: 'What does the chromium VI rule for cement require on the bag?', a: 'Where a reducing agent is used to keep soluble chromium VI at or below 2 mg/kg, entry 47 of Annex XVII to REACH requires the packaging to be visibly, legibly and indelibly marked with the packing date, the storage conditions and the storage period.' },
      { q: 'Is training required for polyurethane foams, adhesives and sealants?', a: 'Entry 74 of Annex XVII to REACH allows industrial and professional use of products with 0.1 % by weight or more of diisocyanates only by users who have completed training on safe use, and it puts a statement about that training on the packaging.' },
      { q: 'Does lumber need a safety data sheet in the United States?', a: 'The Hazard Communication Standard does not apply to wood or wood products where the only hazard is flammability or combustibility. Treated wood, and wood that may be sawed or cut and generate dust, are not exempted (29 CFR 1910.1200(b)(6)(iv)).' },
    ],
  },

  {
    slug: 'automotive-aerospace',
    intro:
      'A vehicle or an aircraft is built from articles, and the law treats an article differently from a chemical: no safety data sheet, but a duty to pass on information about substances of very high concern, a notification to ECHA, and bans on named heavy metals and flame retardants. The paints, adhesives, fluids and process chemicals used to build them stay under the ordinary chemicals rules.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH, the Waste Framework Directive, the End-of-Life Vehicles Directive and the Batteries Regulation',
        rules: [
          EU_ARTICLES_SVHC,
          EU_SCIP,
          EU_ARTICLES_NOTIFY,
          { title: 'Heavy metals in vehicles', text: 'Materials and components of vehicles put on the market after 1 July 2003 do not contain lead, mercury, cadmium or hexavalent chromium, other than in the cases listed in Annex II to the Directive.', src: { cite: 'Directive 2000/53/EC, Article 4(2)(a)', url: ELV }, service: 'compliance_audit' },
          EU_AUTHORISATION,
          EU_DIISOCYANATES,
          EU_BATTERY_PASSPORT,
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard and TSCA',
        rules: [US_ARTICLES, US_SDS, US_DECABDE, US_PFAS_REPORT, US_HCS_DATES],
      },
    ],
    sdsHeading: 'Do automotive and aerospace parts need an SDS?',
    sdsIntro:
      'A part is an article; a paint, an adhesive or a hydraulic fluid is a mixture. The safety data sheet follows the mixture, the information about substances of very high concern follows the part.',
    sds: [
      EU_NO_SDS_FOR_ARTICLES,
      { ...EU_SDS_WHEN, title: 'Paints, adhesives, sealants, fluids and process chemicals' },
      EU_ESDS,
      EU_SDS_LANGUAGE,
      EU_SDS_UPDATE,
    ],
    dates: [DATE_PFAS, DATE_BATTERY_QR, ...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Does a car part need a safety data sheet?', a: 'Article 31 of REACH names substances and mixtures. For an article the duty is Article 33: when a Candidate List substance is present above 0.1 % by weight, the supplier gives the recipient enough information for safe use, at least the name of the substance. In the United States the Hazard Communication Standard does not apply to articles as it defines them (29 CFR 1910.1200(b)(6)(v) and (c)).' },
      { q: 'What is a SCIP notification?', a: 'Article 9(1)(i) of the Waste Framework Directive has Member States ensure that, as from 5 January 2021, any supplier of an article gives the European Chemicals Agency the information of Article 33(1) of REACH.' },
      { q: 'Which heavy metals are banned in vehicles in the EU?', a: 'Lead, mercury, cadmium and hexavalent chromium in materials and components of vehicles put on the market after 1 July 2003, other than in the cases listed in Annex II to Directive 2000/53/EC (Article 4(2)(a)).' },
    ],
  },

  {
    slug: 'oil-gas-fuels-lubricants',
    intro:
      'Crude oil, coal and natural gas are exempt from REACH registration when they are not chemically modified; other petroleum substances fall under the general rule and usually come with exposure scenarios. Their carcinogen classification often turns on a note in Annex VI to CLP, and products that are an aspiration hazard have packaging and label rules when they are sold to the public.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH (EC) No 1907/2006 and CLP (EC) No 1272/2008',
        rules: [
          { ...EU_ORES, title: 'Crude oil, natural gas and coal: no registration' },
          EU_REGISTRATION,
          EU_ESDS,
          { title: 'Petroleum substances: the notes that decide the carcinogen classification', text: 'For the entries of Annex VI that carry them, the notes tie the harmonised classification to composition. Under Note K the carcinogen or mutagen classification need not apply below 0.1 % 1,3-butadiene. Under Notes L, N and P it applies unless the substance has less than 3 % DMSO extract measured by IP 346, a known refining history from a feed that is not a carcinogen, or less than 0.1 % benzene.', src: { cite: 'CLP, Annex VI, Part 1, Notes K, L, N and P', url: CLP }, service: 'classification' },
          { title: 'Aspiration hazard: child-resistant fastening', text: 'Packaging of any capacity that holds a substance or mixture supplied to the general public and presenting an aspiration hazard has a child-resistant fastening, except for aerosols and containers fitted with a sealed spray attachment.', src: { cite: 'CLP, Annex II, section 3.1.1.2', url: CLP }, service: 'label_artwork' },
          { title: 'Lamp oils and grill lighter fluids', text: 'Lamp oils labelled with H304 and intended for the general public are marked “Keep lamps filled with this liquid out of the reach of children”; grill lighter fluids labelled with H304 are marked “Just a sip of grill lighter fluid may lead to life threatening lung damage”. Both are packaged in black opaque containers of no more than 1 litre.', src: { cite: 'REACH, Annex XVII, entry 3', url: REACH }, service: 'label_artwork' },
          { title: 'Fuel at filling stations', text: 'From 1 January 2028, for a substance or mixture pumped at a filling station directly into a receptacle that is an integral part of a vehicle, the label elements are shown on a visible place on the pump. When vehicle fuel is pumped into a portable receptacle designed for fuels, a physical copy of the label elements is also provided to be attached to it.', src: { cite: 'Regulation (EU) 2024/2865, Annex II, point (2), and Article 2(3a)', url: CLP_REVISION }, service: 'label_artwork' },
          EU_PCN,
        ],
      },
      { region: 'UK', regime: 'UK REACH', rules: [UK_REACH] },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard and EPA fuel registration',
        rules: [
          US_SDS,
          { title: 'Registration of fuels and fuel additives', text: 'A manufacturer of a fuel designated under 40 CFR part 79 may not sell it, offer it for sale or introduce it into commerce unless EPA has registered the fuel.', src: { cite: '40 CFR 79.4(a)(1)', url: cfr(40, '79.4') } },
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'SDS for fuels, lubricants and petroleum products',
    sdsIntro:
      'Petroleum products are substances and mixtures in the ordinary sense, so the general safety data sheet rules apply in full. What is particular is the annex: substances registered at 10 tonnes or more come with exposure scenarios.',
    sds: [EU_SDS_WHEN, EU_SDS_FORMAT, EU_SDS_LANGUAGE, EU_SDS_UPDATE, EU_SDS_PUBLIC],
    dates: [...DATES_CLP, ...DATES_UK_REACH, ...DATES_HCS],
    faq: [
      { q: 'Is crude oil registered under REACH?', a: 'Entry 7 of Annex V exempts crude oil, coal and raw and processed natural gas from registration as substances that occur in nature, if they are not chemically modified. A substance outside that exemption is under the general rule of Articles 5 and 6.' },
      { q: 'What decides whether a base oil is classified as a carcinogen?', a: 'Where the Annex VI entry carries Note L, the harmonised classification as a carcinogen applies unless it can be shown that the substance contains less than 3 % DMSO extract as measured by IP 346.' },
      { q: 'Does fuel sold at the pump need a CLP label?', a: 'From 1 January 2028 the revised Part 5 of Annex II to CLP requires the label elements to be shown on a visible place on the pump, and a physical copy to be provided for portable fuel receptacles (Regulation (EU) 2024/2865, Annex II, point (2)).' },
    ],
  },

  {
    slug: 'electronics-batteries',
    intro:
      'Electrical equipment and batteries have substance limits of their own: ten restricted substances under RoHS, and limits on mercury, cadmium and lead in batteries. On top come the general duties for articles and, for batteries, a run of label and data requirements between 2025 and 2027.',
    groups: [
      {
        region: 'EU',
        regime: 'RoHS Directive, Batteries Regulation, REACH and the Waste Framework Directive',
        rules: [
          { title: 'RoHS: ten restricted substances', text: 'Electrical and electronic equipment placed on the market, including cables and spare parts, does not contain the substances of Annex II above the values tolerated by weight in homogeneous materials: 0.1 % for lead, mercury, hexavalent chromium, PBB, PBDE, DEHP, BBP, DBP and DIBP, and 0.01 % for cadmium.', src: { cite: 'Directive 2011/65/EU, Article 4(1) and Annex II', url: ROHS }, service: 'compliance_audit' },
          { title: 'Substances in batteries', text: 'In addition to the REACH restrictions, batteries do not contain more than 0.0005 % mercury by weight. Portable batteries do not contain more than 0.002 % cadmium and, from 18 August 2024, not more than 0.01 % lead; portable zinc-air button cells are outside the lead limit until 18 August 2028.', src: { cite: 'Regulation (EU) 2023/1542, Article 6(1) and Annex I', url: BATTERIES }, service: 'compliance_audit' },
          { title: 'Battery labels and markings', text: 'From 18 August 2025 all batteries are marked with the separate collection symbol, and batteries with more than 0.002 % cadmium or more than 0.004 % lead carry the chemical symbol Cd or Pb beneath it. A label with general information is required from 18 August 2026 or 18 months after the implementing act of Article 13(10) enters into force, whichever is the latest.', src: { cite: 'Regulation (EU) 2023/1542, Article 13(1), (4) and (5)', url: BATTERIES }, service: 'label_artwork' },
          EU_BATTERY_PASSPORT,
          { title: 'Battery due diligence', text: 'From 18 August 2027 economic operators that place batteries on the market or put them into service fulfil the due diligence obligations of the Regulation and set up and implement battery due diligence policies.', src: { cite: 'Regulation (EU) 2023/1542, Article 48(1)', url: BATTERIES } },
          EU_ARTICLES_SVHC,
          EU_SCIP,
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard, TSCA and the Hazardous Materials Regulations',
        rules: [
          US_ARTICLES,
          { title: 'Lithium batteries: the test summary', text: 'Each manufacturer and subsequent distributor of lithium cells or batteries manufactured on or after January 1, 2008 makes a test summary available. It names, among other things, the manufacturer, the test laboratory, a unique test report number and its date, a description of the cell or battery and the list of tests conducted with their results. Button cells installed in equipment are excepted.', src: { cite: '49 CFR 173.185(a)(3)', url: cfr(49, '173.185') }, service: 'dg_classification' },
          US_DECABDE,
          US_PFAS_REPORT,
          US_SDS,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do batteries and electronic products need an SDS?',
    sdsIntro:
      'The law does not answer by product name. It asks whether the thing supplied is a substance or a mixture, or an article, and in the United States whether an article releases a hazardous chemical under normal conditions of use.',
    sds: [
      EU_NO_SDS_FOR_ARTICLES,
      { ...EU_SDS_WHEN, title: 'Electrolytes, solder pastes, fluxes and process chemicals' },
      EU_SDS_LANGUAGE,
      EU_SDS_UPDATE,
    ],
    dates: [
      { date: '2026-08-18', region: 'EU', text: 'Earliest date for the battery label with general information; it moves with the implementing act of Article 13(10).', src: { cite: 'Regulation (EU) 2023/1542, Article 13(1)', url: BATTERIES } },
      DATE_PFAS,
      DATE_BATTERY_QR,
      { date: '2027-08-18', region: 'EU', text: 'Battery due diligence obligations apply.', src: { cite: 'Regulation (EU) 2023/1542, Article 48(1)', url: BATTERIES } },
      { date: '2028-08-18', region: 'EU', text: 'The lead limit for portable batteries starts to apply to portable zinc-air button cells.', src: { cite: 'Regulation (EU) 2023/1542, Annex I, entry 3', url: BATTERIES } },
      ...DATES_HCS,
    ],
    faq: [
      { q: 'Which substances does RoHS restrict?', a: 'Annex II to Directive 2011/65/EU lists ten: lead, mercury, hexavalent chromium, polybrominated biphenyls, polybrominated diphenyl ethers and the phthalates DEHP, BBP, DBP and DIBP at 0.1 % by weight in homogeneous materials, and cadmium at 0.01 %.' },
      { q: 'Does a battery need a safety data sheet in the EU?', a: 'Article 31 of REACH names substances and mixtures as what a safety data sheet is supplied for. For an article the duty is Article 33: information for safe use when a Candidate List substance is present above 0.1 % by weight.' },
      { q: 'What is the lithium battery test summary?', a: 'Under 49 CFR 173.185(a)(3) each manufacturer and subsequent distributor of lithium cells or batteries manufactured on or after January 1, 2008 makes a test summary available. It names the manufacturer, the test laboratory, the test report number and date, a description of the cell or battery and the list of tests conducted with their results.' },
      { q: 'When do batteries need a QR code in the EU?', a: 'From 18 February 2027 (Article 13(6) of Regulation (EU) 2023/1542). For electric vehicle batteries, light means of transport batteries and industrial batteries above 2 kWh the code gives access to the battery passport of Article 77.' },
    ],
  },

  {
    slug: 'metals-mining',
    intro:
      'Ores, ore concentrates and minerals are exempt from REACH registration when they are not chemically modified; the metals made from them fall under the general rules. A metal in massive form or an alloy can be classified as hazardous and still need no label, on condition that the hazard information travels in the safety data sheet. Mines in the United States have a hazard communication rule of their own.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH (EC) No 1907/2006 and CLP (EC) No 1272/2008',
        rules: [
          { ...EU_ORES, title: 'Minerals, ores and ore concentrates: no registration' },
          EU_REGISTRATION,
          EU_NO_LABEL_IN_THIS_FORM('Metals in massive form and alloys', 'Metals in massive form and alloys: no label, but a safety data sheet'),
          EU_NICKEL,
          EU_LEAD_JEWELLERY,
          EU_ARTICLES_SVHC,
          EU_AUTHORISATION,
        ],
      },
      {
        region: 'US',
        regime: 'MSHA hazard communication (30 CFR part 47) and the OSHA Hazard Communication Standard',
        rules: [
          { title: 'Mines: the HazCom rule of MSHA', text: 'Each mine operator identifies the chemicals at the mine, determines which of them are hazardous, establishes a HazCom program and informs each miner who can be exposed, and other on-site operators whose miners can be exposed, about chemical hazards and protective measures.', src: { cite: '30 CFR 47.1', url: cfr(30, '47.1') } },
          { title: 'Labels and safety data sheets at a mine', text: 'The operator ensures that each container of a hazardous chemical has a label, and has an MSDS for each hazardous chemical produced or used at the mine. For a hazardous chemical produced at the mine the operator prepares the label and the MSDS and updates them within three months of becoming aware of significant new information.', src: { cite: '30 CFR 47.41 and 47.51', url: cfr(30, '47.51') }, service: 'sds_authoring' },
          US_SDS,
          US_ARTICLES,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do metals and alloys need an SDS?',
    sdsIntro:
      'A metal or an alloy is a substance or a mixture until it is made into an article. For metal in massive form the safety data sheet does the work a label would otherwise do.',
    sds: [EU_SDS_WHEN, EU_NO_SDS_FOR_ARTICLES, EU_SDS_FORMAT, EU_SDS_LANGUAGE, EU_SDS_UPDATE],
    dates: [...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Does a metal in massive form or an alloy need a CLP label?', a: 'Not if, in the form in which it is placed on the market, it presents no hazard to human health by inhalation, ingestion or skin contact and no hazard to the aquatic environment, even though it is classified as hazardous. The supplier then provides the information to downstream users and distributors by means of the safety data sheet (CLP, Annex I, sections 1.3.4.1 and 1.3.4.2).' },
      { q: 'Are ores registered under REACH?', a: 'Entry 7 of Annex V exempts minerals, ores and ore concentrates from registration as substances that occur in nature, if they are not chemically modified.' },
      { q: 'How much nickel may an article release?', a: 'For articles intended for direct and prolonged contact with the skin, entry 27 of Annex XVII to REACH sets 0.5 µg/cm² per week for the parts in contact with the skin; post assemblies for pierced parts of the body must stay below 0.2 µg/cm² per week.' },
      { q: 'Which hazard communication rule applies at a US mine?', a: 'MSHA’s own: 30 CFR part 47 has the operator identify the chemicals at the mine, determine which are hazardous, run a HazCom program, label containers and keep an MSDS for each hazardous chemical produced or used.' },
    ],
  },

  {
    slug: 'toys-consumer-articles',
    intro:
      'Toys have product law of their own, with chemical limits that go beyond the general rules; other consumer articles fall under the General Product Safety Regulation and the restrictions of REACH. A new toy regulation is already in the Official Journal and replaces the directive in 2030.',
    groups: [
      {
        region: 'EU',
        regime: 'Toy Safety Directive 2009/48/EC, Regulation (EU) 2025/2509, the General Product Safety Regulation and REACH',
        rules: [
          { title: 'Toys: the general safety requirement', text: 'Toys, including the chemicals they contain, may not jeopardise the safety or health of users or third parties when they are used as intended or in a foreseeable way, bearing in mind the behaviour of children.', src: { cite: 'Directive 2009/48/EC, Article 10(2)', url: TOYS } },
          { title: 'CMR substances in toys', text: 'Substances classified under CLP as carcinogenic, mutagenic or toxic for reproduction of category 1A, 1B or 2 may not be used in toys, in components of toys or in micro-structurally distinct parts of toys, apart from the derogations the Annex sets out.', src: { cite: 'Directive 2009/48/EC, Annex II, Part III, points 3 and 4', url: TOYS }, service: 'compliance_audit' },
          { title: 'The new Toy Safety Regulation', text: 'Regulation (EU) 2025/2509 applies from 1 August 2030 and repeals the Directive with effect from that date; Articles 28 to 44 and 49 to 55 have applied since 1 January 2026. Member States may not impede the making available of toys placed on the market in conformity with the Directive before 1 August 2030.', src: { cite: 'Regulation (EU) 2025/2509, Articles 56, 57(1) and 59', url: TOYS_2025 }, service: 'regulatory_monitoring' },
          { title: 'Phthalates in toys and childcare articles', text: 'DEHP, DBP, BBP and DIBP may not be present in toys and childcare articles, individually or in combination, at 0.1 % by weight of the plasticised material or more.', src: { cite: 'REACH, Annex XVII, entry 51', url: REACH }, service: 'testing' },
          EU_FORMALDEHYDE,
          EU_NICKEL,
          EU_LEAD_JEWELLERY,
          { title: 'Other consumer products: risk analysis and identification', text: 'Before placing a product on the market the manufacturer carries out an internal risk analysis and draws up technical documentation. The product bears a type, batch or serial number or another element that identifies it, and the manufacturer’s name and postal and electronic address.', src: { cite: 'Regulation (EU) 2023/988, Article 9(2), (5) and (6)', url: GPSR }, service: 'compliance_audit' },
          EU_GPSR_RESPONSIBLE,
          EU_GPSR_ONLINE,
          EU_ARTICLES_SVHC,
        ],
      },
      {
        region: 'US',
        regime: 'CPSC rules and the OSHA Hazard Communication Standard',
        rules: [
          { title: 'Toys: ASTM F963 is mandatory', text: 'Each toy must comply with all applicable provisions of ASTM F963-23, the standard the regulation incorporates by reference.', src: { cite: '16 CFR 1250.2(a)', url: cfr(16, '1250.2') }, service: 'testing' },
          { title: 'Phthalates in children’s toys and child care articles', text: 'A children’s toy or child care article may not contain more than 0.1 percent of DEHP, DBP, BBP, DINP, DIBP, DPENP, DHEXP or DCHP. The restriction applies to any plasticized component part and to any other component part made of materials that may contain phthalates.', src: { cite: '16 CFR 1307.3', url: cfr(16, '1307.3') }, service: 'testing' },
          { title: 'Lead in paint', text: 'Paint and similar surface coatings for consumer use with more than 0.009 percent lead by weight of the total nonvolatile content or of the dried paint film are banned hazardous products. Toys and other articles intended for use by children, and furniture for consumer use, that bear such paint are banned as well.', src: { cite: '16 CFR 1303.1(a)', url: cfr(16, '1303.1') }, service: 'testing' },
          US_CONSUMER_PRODUCTS,
          US_ARTICLES,
        ],
      },
    ],
    sdsHeading: 'Do toys and consumer articles need an SDS?',
    sdsIntro:
      'The safety data sheet duty follows substances and mixtures, not articles. For a product sold to the general public the law also asks whether the product itself carries enough information for safe use.',
    sds: [EU_NO_SDS_FOR_ARTICLES, EU_SDS_WHEN, EU_SDS_PUBLIC, EU_SDS_LANGUAGE],
    dates: [
      { date: '2026-01-01', region: 'EU', text: 'Articles 28 to 44 and 49 to 55 of the Toy Safety Regulation (EU) 2025/2509 apply.', src: { cite: 'Regulation (EU) 2025/2509, Article 59', url: TOYS_2025 } },
      DATE_FORMALDEHYDE,
      ...DATES_CLP,
      { date: '2030-08-01', region: 'EU', text: 'The Toy Safety Regulation (EU) 2025/2509 applies in full and Directive 2009/48/EC is repealed.', src: { cite: 'Regulation (EU) 2025/2509, Articles 56 and 59', url: TOYS_2025 } },
    ],
    faq: [
      { q: 'When does the new EU Toy Safety Regulation apply?', a: 'Regulation (EU) 2025/2509 applies from 1 August 2030, the date on which Directive 2009/48/EC is repealed (Articles 56 and 59). Articles 28 to 44 and 49 to 55 have applied since 1 January 2026. Toys placed on the market in conformity with the Directive before 1 August 2030 may still be made available (Article 57(1)).' },
      { q: 'Which phthalates are limited in toys?', a: 'In the EU, DEHP, DBP, BBP and DIBP at 0.1 % by weight of the plasticised material (REACH, Annex XVII, entry 51). In the United States, DEHP, DBP, BBP, DINP, DIBP, DPENP, DHEXP and DCHP at 0.1 percent (16 CFR 1307.3).' },
      { q: 'Does a toy need a safety data sheet?', a: 'Article 31 of REACH names substances and mixtures as what a safety data sheet is supplied for. For an article the duty is Article 33: information for safe use when a Candidate List substance is present above 0.1 % by weight, given to a consumer on request free of charge.' },
      { q: 'What has an online listing of a consumer product to show in the EU?', a: 'At least the manufacturer’s name and postal and electronic address, the responsible person in the EU where the manufacturer is not established there, information identifying the product including a picture, and any warning or safety information (Regulation (EU) 2023/988, Article 19).' },
    ],
  },

  {
    slug: 'textiles-leather',
    intro:
      'Clothing, textiles, footwear and leather goods are articles, so the chemicals rules reach them through restrictions: limits on named substances in what touches the skin. A separate regulation says what the fibre label has to state. The dyes, auxiliaries and tanning chemicals used to make them are ordinary substances and mixtures.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH restrictions and the Textile Labelling Regulation (EU) No 1007/2011',
        rules: [
          { title: 'CMR substances in clothing, textiles and footwear', text: 'The substances listed in Appendix 12 may not be placed on the market in clothing and related accessories, in other textiles that touch the skin to a similar extent, or in footwear, when the product is for use by consumers and the substance is present in homogeneous material at or above the concentration Appendix 12 sets. The restriction has applied since 1 November 2020.', src: { cite: 'REACH, Annex XVII, entry 72', url: REACH }, service: 'testing' },
          { title: 'Azo dyes', text: 'Azo dyes that may release one of the aromatic amines of Appendix 8 above 30 mg/kg (0.003 % by weight) in the article or its dyed parts may not be used in textile and leather articles that may come into direct and prolonged contact with the skin or the mouth.', src: { cite: 'REACH, Annex XVII, entry 43', url: REACH }, service: 'testing' },
          { title: 'Chromium VI in leather', text: 'Leather articles that come into contact with the skin, and articles with leather parts that do, may not be placed on the market where the leather contains 3 mg/kg (0.0003 % by weight) of chromium VI or more, measured on the total dry weight of the leather.', src: { cite: 'REACH, Annex XVII, entry 47(5) and (6)', url: REACH }, service: 'testing' },
          EU_NICKEL,
          EU_FORMALDEHYDE,
          { title: 'The fibre composition label', text: 'Textile products are labelled or marked with their fibre composition whenever they are made available on the market, in a way that is durable, easily legible, visible and accessible, using only the fibre names of Annex I. Non-textile parts of animal origin are indicated with the phrase “Contains non-textile parts of animal origin”.', src: { cite: 'Regulation (EU) No 1007/2011, Articles 5(1), 12(1) and 14(1)', url: TEXTILES }, service: 'label_artwork' },
          EU_ARTICLES_SVHC,
          EU_SCIP,
        ],
      },
      {
        region: 'US',
        regime: 'FTC textile rules, the CPSC flammability standard and the OSHA Hazard Communication Standard',
        rules: [
          { title: 'The fiber content label', text: 'A label is affixed securely to each textile product and is durable enough to stay on it until the product is sold and delivered to the ultimate consumer. It gives the generic names and percentages by weight of the constituent fibers, in order of predominance.', src: { cite: '16 CFR 303.15(a) and 303.16(a)(1)', url: cfr(16, '303.16') }, service: 'label_artwork' },
          { title: 'Flammability of clothing textiles', text: 'The standard provides methods of testing the flammability of textiles intended for apparel, establishes three classes of flammability and prohibits the use of fabrics whose burning characteristics make them unsuitable for apparel.', src: { cite: '16 CFR 1610.3', url: cfr(16, '1610.3') }, service: 'testing' },
          US_ARTICLES,
          US_SDS,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do textiles and leather need an SDS?',
    sdsIntro:
      'A garment or a hide is an article and comes without a safety data sheet. The dyes, auxiliaries, finishes and tanning agents that go into it are substances and mixtures, and the general rules apply to them in full.',
    sds: [
      EU_NO_SDS_FOR_ARTICLES,
      { ...EU_SDS_WHEN, title: 'Dyes, auxiliaries, finishes and tanning chemicals' },
      EU_SDS_LANGUAGE,
      EU_SDS_UPDATE,
    ],
    dates: [DATE_FORMALDEHYDE, ...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Which REACH restrictions apply to clothing?', a: 'Among others: entry 72 of Annex XVII (the CMR substances of Appendix 12 in clothing, textiles and footwear for consumers), entry 43 (azo dyes that may release the aromatic amines of Appendix 8 above 30 mg/kg) and entry 27 (nickel release from parts such as rivet buttons and zips in garments).' },
      { q: 'What is the chromium VI limit for leather?', a: 'Leather articles and leather parts that come into contact with the skin may not be placed on the market where the leather contains 3 mg/kg (0.0003 % by weight) of chromium VI or more, measured on the total dry weight of the leather (REACH, Annex XVII, entry 47(5) and (6)).' },
      { q: 'What has to be on a textile label in the EU?', a: 'The fibre composition, given with the fibre names of Annex I to Regulation (EU) No 1007/2011, on a label or marking that is durable, easily legible, visible and accessible (Articles 5 and 14).' },
    ],
  },

  {
    slug: 'plastics-polymers',
    intro:
      'REACH does not register polymers; it registers the monomers they are made from. A polymer mixture that is classified as hazardous but harmless in the form supplied needs no label, provided the safety data sheet carries the information. Restrictions reach plastics through named substances and, since 2023, through the rules on synthetic polymer microparticles.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH, CLP and the Plastics Regulation for food contact',
        rules: [
          { title: 'Polymers: no registration', text: 'The registration and evaluation titles of REACH do not apply to polymers.', src: { cite: 'REACH, Article 2(9)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Monomers in polymers are registered', text: 'A manufacturer or importer of a polymer registers the monomer substances, and any other substances, that have not already been registered up the supply chain, when the polymer consists of 2 % by weight or more of them as monomeric units and chemically bound substances and their total quantity is one tonne or more per year.', src: { cite: 'REACH, Article 6(3)', url: REACH }, service: 'registration_dossiers' },
          EU_NO_LABEL_IN_THIS_FORM('Mixtures containing polymers and mixtures containing elastomers', 'Polymer and elastomer mixtures: no label, but a safety data sheet'),
          { title: 'Synthetic polymer microparticles: information to pass on', text: 'From 17 October 2025 suppliers of the synthetic polymer microparticles covered by paragraph 4(a) of the entry provide instructions for use and disposal that explain to industrial downstream users how to prevent releases to the environment, together with the statement that the microparticles supplied are subject to the conditions of entry 78 of Annex XVII to REACH.', src: { cite: 'REACH, Annex XVII, entry 78(7)', url: REACH }, service: 'regulatory_monitoring' },
          { title: 'Cadmium in plastics', text: 'Mixtures and articles produced from the plastic materials the entry lists may not be placed on the market if the concentration of cadmium is 0.01 % by weight of the plastic material or more, apart from the derogations of the entry.', src: { cite: 'REACH, Annex XVII, entry 23', url: REACH }, service: 'testing' },
          { title: 'Plastics in contact with food', text: 'Plastic materials and articles may not release more than 10 milligrams of total constituents per dm² of food contact surface into food simulants. At every marketing stage other than retail a written declaration of compliance is available for plastic materials and articles, for products from intermediate stages of their manufacture and for the substances intended for it.', src: { cite: 'Regulation (EU) No 10/2011, Articles 12(1) and 15(1)', url: FCM_PLASTICS }, service: 'food_contact_compliance' },
          EU_ARTICLES_SVHC,
        ],
      },
      {
        region: 'US',
        regime: 'TSCA and the OSHA Hazard Communication Standard',
        rules: [
          { title: 'The TSCA polymer exemption', text: 'A new polymer that meets the definition and the exemption criteria of the section, and is not specifically excluded, is exempt from certain premanufacture notice requirements. The manufacturer submits a report by January 31 of the year after initial manufacture or import and keeps the records at the manufacturing site for five years from the start of manufacture.', src: { cite: '40 CFR 723.250(a), (f) and (j)', url: cfr(40, '723.250') } },
          US_SDS,
          US_ARTICLES,
          US_DECABDE,
          US_PFAS_REPORT,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Do polymers and plastics need an SDS?',
    sdsIntro:
      'A resin, a compound or a masterbatch is a substance or a mixture; a moulded part is an article. Where CLP drops the label for a polymer mixture, it puts the safety data sheet in its place.',
    sds: [EU_SDS_WHEN, EU_SDS_ON_REQUEST, EU_NO_SDS_FOR_ARTICLES, EU_SDS_LANGUAGE, EU_SDS_UPDATE],
    dates: [
      { date: '2025-10-17', region: 'EU', text: 'Suppliers of synthetic polymer microparticles for industrial downstream users provide instructions for use and disposal and the statement of entry 78.', src: { cite: 'REACH, Annex XVII, entry 78(7)', url: REACH } },
      DATE_PFAS,
      ...DATES_CLP,
      ...DATES_HCS,
    ],
    faq: [
      { q: 'Do polymers have to be registered under REACH?', a: 'No: Titles II and VI do not apply to polymers (Article 2(9)). The manufacturer or importer of a polymer registers the monomers and other substances in it that nobody up the supply chain has registered, when they make up 2 % by weight or more of the polymer and total one tonne or more per year (Article 6(3)).' },
      { q: 'Do plastic granules need a CLP label?', a: 'Mixtures containing polymers do not require a label if, in the form in which they are placed on the market, they present no hazard to human health by inhalation, ingestion or skin contact and no hazard to the aquatic environment, even though they are classified as hazardous. The supplier provides the information by means of the safety data sheet (CLP, Annex I, sections 1.3.4.1 and 1.3.4.2).' },
      { q: 'Is a new polymer exempt from TSCA premanufacture notification?', a: 'It can be: 40 CFR 723.250 exempts polymers that meet its definition and exemption criteria and are not specifically excluded. The manufacturer still submits a report by January 31 of the following year and keeps records for five years.' },
    ],
  },

  {
    slug: 'retail-distribution',
    intro:
      'A distributor or a retailer is a supplier in chemicals law: it may not place on the market a product that is not labelled and packaged as CLP requires, and it passes safety data sheets down the chain. Rules written for selling at a distance arrive in 2026 to 2028: a supplier in the EU on the label, label elements in online offers, hazard information in advertisements.',
    groups: [
      {
        region: 'EU',
        regime: 'CLP, REACH and the General Product Safety Regulation',
        rules: [
          { title: 'Labelled and packaged before it is placed on the market', text: 'Where a substance or mixture is classified as hazardous, suppliers ensure that it is labelled and packaged in accordance with CLP before placing it on the market. Substances and mixtures may not be placed on the market unless they comply with the Regulation.', src: { cite: 'CLP, Article 4(4) and (10)', url: CLP }, service: 'label_artwork' },
          { title: 'A supplier established in the EU, named on the label', text: 'A substance or a mixture may not be placed on the market unless a supplier established in the Union, identified on the label, fulfils the requirements of CLP for it in the course of an industrial or professional activity. The paragraph has applied since 1 July 2026.', src: { cite: 'CLP, Article 4(11), added by Regulation (EU) 2024/2865, Article 1(3)(b)', url: CLP_REVISION }, service: 'label_artwork' },
          { title: 'Online offers of chemicals', text: 'From 1 January 2028, when substances or mixtures are placed on the market through distance sales, the offer clearly and visibly indicates the label elements.', src: { cite: 'CLP, Article 48a, inserted by Regulation (EU) 2024/2865, Article 1(27)', url: CLP_REVISION }, service: 'label_artwork' },
          { title: 'Advertisements', text: 'From 1 January 2028 any advertisement for a substance or a mixture classified as hazardous indicates the hazard pictograms, signal words, hazard statements and supplemental EUH statements. An advertisement for sale to the general public adds: “Always follow the information on the product label.”', src: { cite: 'CLP, Article 48, as replaced by Regulation (EU) 2024/2865, Article 1(26)', url: CLP_REVISION }, service: 'label_artwork' },
          EU_LABEL_LANGUAGE,
          EU_ARTICLES_SVHC,
          EU_KEEP_INFORMATION,
          EU_GPSR_RESPONSIBLE,
          EU_GPSR_ONLINE,
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Hazard Communication Standard',
        rules: [
          { title: 'Sealed containers in warehouses and shops', text: 'Where employees only handle chemicals in sealed containers that are not opened under normal conditions of use, as in warehousing or retail sales, the employer keeps the labels on incoming containers intact, keeps the safety data sheets received with them, obtains a sheet as soon as possible when an employee asks for one that did not arrive, and gives employees the information and training the paragraph requires.', src: { cite: '29 CFR 1910.1200(b)(4)', url: HCS } },
          { title: 'Distributors pass safety data sheets on', text: 'Distributors ensure that safety data sheets, and updated information, are provided to other distributors and to employers with the initial shipment and with the first shipment after a sheet is updated.', src: { cite: '29 CFR 1910.1200(g)(7)(i)', url: HCS } },
          { title: 'Retail distributors with commercial accounts', text: 'Retail distributors that sell hazardous chemicals to employers having a commercial account provide a safety data sheet to those employers on request, and post a sign or otherwise inform them that one is available.', src: { cite: '29 CFR 1910.1200(g)(7)(iii)', url: HCS } },
          US_CONSUMER_PRODUCTS,
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Safety data sheets for distributors and retailers',
    sdsIntro:
      'The supplier of a hazardous product owes the sheet to the recipient, and a distributor is a supplier. What changes at the shop counter is the sale to the general public.',
    sds: [EU_SDS_WHEN, EU_SDS_PUBLIC, EU_SDS_LANGUAGE, EU_SDS_UPDATE, EU_SDS_ON_REQUEST],
    dates: [...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Does a shop have to hand out a safety data sheet with a hazardous product?', a: 'Not to a member of the general public when the product carries enough information for safe use. A downstream user or distributor can still ask for one, and then it has to be supplied (REACH, Article 31(4)).' },
      { q: 'Can a seller outside the EU place a chemical on the EU market directly?', a: 'Since 1 July 2026 Article 4(11) of CLP requires a supplier established in the Union, identified on the label, that fulfils the requirements of the Regulation for the substance or mixture.' },
      { q: 'What does an online listing of a hazardous product have to show?', a: 'From 1 January 2028 the offer clearly and visibly indicates the label elements (CLP, Article 48a). For consumer products in general, Article 19 of Regulation (EU) 2023/988 already lists what a distance-sales offer shows: the manufacturer, the responsible person in the EU where needed, product identification with a picture, and warnings.' },
      { q: 'What does a US retailer owe a business customer?', a: 'A retail distributor that sells hazardous chemicals to employers having a commercial account provides a safety data sheet on request and posts a sign, or otherwise informs them, that one is available (29 CFR 1910.1200(g)(7)(iii)).' },
    ],
  },

  {
    slug: 'laboratories-research',
    intro:
      'Research has exemptions of its own. Chemicals used for scientific research and not placed on the market are outside CLP; authorisation and restrictions do not apply to scientific research and development; registration can wait five years for product and process research. A laboratory that buys chemicals still receives labels and safety data sheets, and in the United States works under a standard written for laboratories.',
    groups: [
      {
        region: 'EU',
        regime: 'REACH and CLP: what research is exempted from',
        rules: [
          { title: 'Research chemicals that are not placed on the market: outside CLP', text: 'CLP does not apply to substances and mixtures for scientific research and development that are not placed on the market, provided they are used under controlled conditions in accordance with workplace and environmental legislation.', src: { cite: 'CLP, Article 1(2)(d)', url: CLP }, service: 'classification' },
          { title: 'What counts as scientific research and development', text: 'Any scientific experimentation, analysis or chemical research carried out under controlled conditions in a volume of less than one tonne per year.', src: { cite: 'REACH, Article 3(23)', url: REACH } },
          { title: 'No authorisation and no restriction for scientific research', text: 'The authorisation requirement does not apply to the use of substances in scientific research and development, and the restrictions of Annex XVII do not apply to the manufacture, placing on the market or use of a substance in scientific research and development.', src: { cite: 'REACH, Articles 56(3) and 67(1)', url: REACH } },
          { title: 'Product and process orientated research: five years without registration', text: 'The registration articles do not apply for five years to a substance manufactured or imported for product and process orientated research and development, in a quantity limited to that purpose and under the conditions of the article.', src: { cite: 'REACH, Article 9(1)', url: REACH }, service: 'registration_dossiers' },
          { title: 'Small containers for research and quality control', text: 'The label elements may be omitted from inner packaging of no more than 10 ml when the substance or mixture is supplied to a distributor or downstream user for scientific research and development or quality control analysis and the inner packaging is contained in outer packaging that meets the labelling requirements.', src: { cite: 'CLP, Annex I, section 1.5.2.4.1, as replaced by Regulation (EU) 2024/2865, Annex I, point (10)', url: CLP_REVISION }, service: 'label_artwork' },
        ],
      },
      {
        region: 'US',
        regime: 'OSHA Laboratory standard (29 CFR 1910.1450) and Hazard Communication Standard',
        rules: [
          { title: 'The Laboratory standard', text: 'The standard applies to all employers engaged in the laboratory use of hazardous chemicals. Where it applies, it supersedes for laboratories the requirements of the other OSHA health standards of subpart Z, with the exceptions it lists.', src: { cite: '29 CFR 1910.1450(a)', url: cfr(29, '1910.1450') } },
          { title: 'Chemical Hygiene Plan', text: 'Where hazardous chemicals are used in the workplace, the employer develops and carries out a written Chemical Hygiene Plan that is capable of protecting employees from the health hazards of the chemicals in that laboratory.', src: { cite: '29 CFR 1910.1450(e)(1)', url: cfr(29, '1910.1450') } },
          { title: 'Labels and safety data sheets in the laboratory', text: 'Labels on incoming containers of hazardous chemicals are not removed or defaced. Safety data sheets received with incoming shipments are kept and are readily accessible to laboratory employees.', src: { cite: '29 CFR 1910.1450(h)(1)', url: cfr(29, '1910.1450') } },
          { title: 'How the Hazard Communication Standard applies to laboratories', text: 'Only in part: incoming labels stay intact, safety data sheets received are kept accessible during each workshift, and employees get information and training. A laboratory employer that ships hazardous chemicals counts as a chemical manufacturer or a distributor: the containers that leave are labelled and a safety data sheet is provided.', src: { cite: '29 CFR 1910.1200(b)(3)', url: HCS }, service: 'sds_authoring' },
          US_HCS_DATES,
        ],
      },
    ],
    sdsHeading: 'Safety data sheets in a laboratory',
    sdsIntro:
      'A laboratory is usually on the receiving end: the supplier owes the sheet, the laboratory keeps it where its people can reach it. The roles change when the laboratory ships a hazardous chemical to someone else.',
    sds: [EU_SDS_WHEN, EU_SDS_ON_REQUEST, EU_SDS_LANGUAGE, EU_SDS_UPDATE],
    dates: [...DATES_CLP, ...DATES_HCS],
    faq: [
      { q: 'Does CLP apply to chemicals made and used inside a research laboratory?', a: 'Not to substances and mixtures for scientific research and development that are not placed on the market, provided they are used under controlled conditions in accordance with workplace and environmental legislation (CLP, Article 1(2)(d)).' },
      { q: 'Do REACH restrictions and authorisation apply to laboratory research?', a: 'Article 56(3) takes the use of substances in scientific research and development out of the authorisation requirement, and Article 67(1) takes it out of the restrictions of Annex XVII. Article 3(23) defines such research as carried out under controlled conditions in a volume of less than one tonne per year.' },
      { q: 'Does a 5 ml vial of a research chemical need a full CLP label?', a: 'The label elements may be omitted from inner packaging of no more than 10 ml when the substance or mixture is supplied to a distributor or downstream user for scientific research and development or quality control analysis and the vial sits in outer packaging that meets the labelling requirements (CLP, Annex I, section 1.5.2.4.1).' },
      { q: 'Which OSHA standard covers a laboratory?', a: '29 CFR 1910.1450, for employers engaged in the laboratory use of hazardous chemicals; it requires a written Chemical Hygiene Plan. The Hazard Communication Standard applies to laboratories only as its paragraph (b)(3) sets out.' },
    ],
  },
]

/**
 * What kind of work a statement is about. The page colours the card by the area of the site where that work is done
 * (the map of hues is sectionAccent.ts) and names the kind in words, so colour is never the only carrier.
 * The kind follows the service the statement names; a statement without one takes the kind of its block.
 */
export type RuleKind = 'duty' | 'label' | 'sds' | 'class'
const KIND_BY_SERVICE: Record<string, RuleKind> = {
  label_artwork: 'label',
  sds_authoring: 'sds',
  sds_review: 'sds',
  sds_translation: 'sds',
  classification: 'class',
}
export const ruleKind = (x: Rule, fallback: RuleKind): RuleKind => (x.service ? KIND_BY_SERVICE[x.service] : undefined) ?? fallback

export const industryRulesBySlug = (slug: string): IndustryRules | undefined => INDUSTRY_RULES.find((r) => r.slug === slug)

/** Every statement of a sector in page order: the count the build guard compares with the built page. */
export function ruleCount(r: IndustryRules): number {
  return r.groups.reduce((n, g) => n + g.rules.length, 0) + r.sds.length
}

/** Problems of the data itself: a statement without a source, a malformed date, a slug used twice. */
export function rulesProblems(): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const r of INDUSTRY_RULES) {
    if (seen.has(r.slug)) out.push(`${r.slug}: two rule sets`)
    seen.add(r.slug)
    const all = [...r.groups.flatMap((g) => g.rules), ...r.sds]
    for (const x of all) {
      if (!x.title || !x.text) out.push(`${r.slug}: a statement without a title or a text`)
      if (!x.src?.cite || !/^https:\/\//.test(x.src?.url ?? '')) out.push(`${r.slug}: «${x.title}» has no source`)
    }
    for (const d of r.dates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) out.push(`${r.slug}: date «${d.date}» is not ISO`)
      if (!/^https:\/\//.test(d.src?.url ?? '')) out.push(`${r.slug}: date ${d.date} has no source`)
    }
    for (const g of r.groups) if (!g.rules.length) out.push(`${r.slug}: empty group ${g.region}`)
    if (!r.faq.length) out.push(`${r.slug}: no questions`)
  }
  return out
}
