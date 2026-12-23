/**
 * src/lib/directoryImportRules.ts — what the law asks for at import (s131, s132), for the import pages of
 * directoryImport.ts: the requirements of each market and the sentences of its page that name that law.
 *
 * The rules of directoryIndustryRules.ts apply unchanged: every statement was read in its primary source on
 * IMPORT_RULES_CHECKED and prints that source; the text says what the law says and does not advise; `service` is a
 * service_scope code, and the page counts the providers on it that state that service.
 *
 * READ ON 2026-12-23, EUR-Lex, English text:
 *   REACH, consolidated 22.06.2026 · CLP, consolidated 01.05.2026, plus the changes that apply from 01.07.2026,
 *   01.01.2027 and 01.01.2028 in Regulation (EU) 2024/2865, consolidated 23.12.2025 · Fee Regulation (EC) No 340/2008,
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
 * ⚠ GB CLP is not EU CLP with other names. It has no Article 4(11), no poison centre annex (Annex VIII was revoked on
 *   1 January 2024), no notification of the classification (removed on 21 May 2026) and none of the EU hazard classes of
 *   2023. Do not copy a CLP statement of the EU page to the page of Great Britain without reading the GB text.
 */
import {
  CLP, CLP_NEW_CLASSES, CLP_REVISION, GPSR, REACH, lex,
  type Rule, type RuleDate, type RuleFaq, type RuleSource,
} from './directoryIndustryRules'
import { industryHref } from './directoryIndustries'

export const IMPORT_RULES_CHECKED = '2026-12-23'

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
/** One duty and who carries it, without and with an Only Representative. `moves: null` = this market has no such duty. */
export interface ImportDuty { duty: string; without: string; withOr: string; moves: boolean | null; src: RuleSource }
export interface ImportRuleGroup { tag: string; regime: string; rules: readonly Rule[] }
/** A row of the fee table: what it depends on, and the two amounts under `columns`. */
export interface ImportFeeRow { band: string; amounts: readonly [number, number] }
export interface ImportFees {
  heading: string
  sub: string
  columns: readonly [string, string, string]
  /** True where the rows are tonnage bands: the build then checks that the fee rises and that a joint one is lower. */
  byTonnage: boolean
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
  lead: (n: number, acts: number) => string
  routesHeading: string
  routesIntro: string
  routes: readonly ImportRoute[]
  duties: readonly ImportDuty[]
  dutiesNote: string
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
  /** Industry pages with further duties for this market. */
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
const SRC_DISTANCE: RuleSource = { cite: 'CLP, Articles 48 and 48a, as set by Regulation (EU) 2024/2865, Article 1(26) and (27)', url: CLP_REVISION }
const SRC_SME: RuleSource = { cite: 'Regulation (EC) No 340/2008, Article 13 (consolidated 5 February 2027)', url: FEES_2027 }

const GB_OR: RuleSource = { cite: 'UK REACH, Article 8', url: ukReach('article/8') }
const GB_DUIN: RuleSource = { cite: 'HSE, notification of downstream user status', url: hse('reach/duin.htm') }
const GB_DEADLINES: RuleSource = { cite: 'UK REACH, Article 127P(4B), as amended by S.I. 2026/849', url: ukReach('article/127P') }
const GB_NOTIFICATION_ENDED: RuleSource = { cite: 'S.I. 2026/484, Schedule, paragraph 1(11); HSE, changes to the GB CLP Regulation', url: hse('chemical-classification/legal/changes-gb-clp-regulation.htm') }
const GB_NPIS: RuleSource = { cite: 'GB CLP, Article 45(3); HSE, duties of a GB-based importer', url: hse('chemical-classification/what-to-do/import-chemicals.htm') }

export const IMPORT_RULES: readonly ImportRules[] = [
  {
    slug: 'import-eu',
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
          { title: 'Offers on the internet', text: 'From 1 January 2028 an offer by distance sale clearly and visibly shows the label elements, and an advertisement for a hazardous product shows its pictograms, signal word and hazard statements.', src: SRC_DISTANCE, service: 'label_artwork' },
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
      { date: '2027-01-01', region: 'EU', text: 'Distributors that move hazardous mixtures into other Member States, rebrand or relabel them submit poison centre information.', src: SRC_DISTRIBUTORS },
      { date: '2027-02-05', region: 'EU', text: 'SME status for reduced ECHA fees is applied for at least two months before the submission.', src: SRC_SME },
      { date: '2028-01-01', region: 'EU', text: 'Distance-sale offers show the label elements; advertisements show pictograms, signal words and hazard statements.', src: SRC_DISTANCE },
      { date: '2028-05-01', region: 'EU', text: 'Mixtures placed on the market before 1 May 2026 are classified for endocrine disruption for human health.', src: { cite: 'Delegated Regulation (EU) 2023/707, Annex, section 3.11.3.4', url: CLP_NEW_CLASSES } },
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
