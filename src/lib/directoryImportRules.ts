/**
 * src/lib/directoryImportRules.ts — what the law asks for at import (s131), for the import pages of directoryImport.ts.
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
 *
 * ⚠ The Only Representative is a role of REACH (Article 8), not of CLP. CLP places its duties on manufacturers,
 *   importers, downstream users and distributors, and since 1 July 2026 it also wants a supplier established in the EU on
 *   the label (Article 4(11)). Any text on this site that says a representative takes over CLP duties is wrong.
 */
import {
  CLP, CLP_NEW_CLASSES, CLP_REVISION, GPSR, REACH, lex,
  type Rule, type RuleDate, type RuleFaq, type RuleSource,
} from './directoryIndustryRules'

export const IMPORT_RULES_CHECKED = '2026-12-23'

const FEES = lex('02008R0340-20251105')
const FEES_2027 = lex('02008R0340-20270205')
const REG_UPDATES = lex('32020R1435')
const PIC = lex('02012R0649-20261001')
const ECHA_NON_EU = 'https://echa.europa.eu/support/getting-started/enquiry-on-reach-and-clp'
const HSENI = 'https://www.hseni.gov.uk/topics/chemicals'

/** One way for a product to enter the market: who then holds the importer's duties. */
export interface ImportRoute { title: string; text: string; src: RuleSource; service?: string }
/** One duty and who carries it, without and with an Only Representative. */
export interface ImportDuty { duty: string; without: string; withOr: string; moves: boolean; src: RuleSource }
export interface ImportRuleGroup { tag: string; regime: string; rules: readonly Rule[] }
export interface ImportFeeRow { band: string; individual: number; joint: number }
export interface ImportFees {
  rows: readonly ImportFeeRow[]
  src: RuleSource
  /** Lowest and highest reduced fee of the SME table. */
  sme: string
  smeSrc: RuleSource
  notes: readonly { text: string; src: RuleSource }[]
}
export interface ImportRules {
  slug: string
  routesIntro: string
  routes: readonly ImportRoute[]
  duties: readonly ImportDuty[]
  rulesHeading: string
  intro: string
  groups: readonly ImportRuleGroup[]
  sdsHeading: string
  sdsIntro: string
  sds: readonly Rule[]
  fees: ImportFees
  dates: readonly RuleDate[]
  faq: readonly RuleFaq[]
}

const SRC_OR: RuleSource = { cite: 'REACH, Article 8', url: REACH }
const SRC_EU_SUPPLIER: RuleSource = { cite: 'CLP, Article 4(11), added by Regulation (EU) 2024/2865, Article 1(3)(b)', url: CLP_REVISION }
const SRC_DISTRIBUTORS: RuleSource = { cite: 'CLP, Article 45(1c), added by Regulation (EU) 2024/2865, Article 1(24)(b)', url: CLP_REVISION }
const SRC_DISTANCE: RuleSource = { cite: 'CLP, Articles 48 and 48a, as set by Regulation (EU) 2024/2865, Article 1(26) and (27)', url: CLP_REVISION }
const SRC_SME: RuleSource = { cite: 'Regulation (EC) No 340/2008, Article 13 (consolidated 5 February 2027)', url: FEES_2027 }

export const IMPORT_RULES: readonly ImportRules[] = [
  {
    slug: 'import-eu',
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
      rows: [
        { band: '1 to 10 tonnes a year', individual: 2078, joint: 1558 },
        { band: '10 to 100 tonnes a year', individual: 5585, joint: 4190 },
        { band: '100 to 1,000 tonnes a year', individual: 14939, joint: 11204 },
        { band: 'Above 1,000 tonnes a year', individual: 40270, joint: 30202 },
      ],
      src: { cite: 'Regulation (EC) No 340/2008, Annex I, Table 1 (consolidated 5 November 2025)', url: FEES },
      sme: 'Small and medium-sized companies pay less: from EUR 65 for a micro enterprise in a joint submission of 1 to 10 tonnes to EUR 21,904 for a medium-sized one that registers alone above 1,000 tonnes.',
      smeSrc: { cite: 'Regulation (EC) No 340/2008, Annex I, Table 2', url: FEES },
      notes: [
        { text: 'With an Only Representative, the size that counts is that of the manufacturer outside the EU, with its linked and partner companies, not the size of the representative.', src: { cite: 'Regulation (EC) No 340/2008, Article 12', url: FEES } },
        { text: 'No fee is charged for 1 to 10 tonnes a year when the registration contains all the information of Annex VII to REACH.', src: { cite: 'Regulation (EC) No 340/2008, Article 3(1)', url: FEES } },
        { text: 'The text that applies from 5 February 2027 makes a company apply to ECHA for recognition as an SME at least two months before the submission. The decision is valid for three years.', src: SRC_SME },
      ],
    },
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
  },
]

export const importRulesBySlug = (slug: string): ImportRules | undefined => IMPORT_RULES.find((r) => r.slug === slug)

/** Every statement in page order: the count the build guard compares with the built page. */
export const importRuleCount = (r: ImportRules): number => r.groups.reduce((n, g) => n + g.rules.length, 0) + r.sds.length

export const HSENI_SOURCE: RuleSource = { cite: 'HSENI, Chemicals', url: HSENI }
export const ECHA_SOURCE: RuleSource = { cite: 'ECHA, REACH and CLP for non-EU companies', url: ECHA_NON_EU }

/** Problems of the data itself: a statement without a source, a malformed date, fees that do not rise with the tonnage. */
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
    if (!https(r.fees.src) || !https(r.fees.smeSrc)) out.push(`${r.slug}: the fees have no source`)
    r.fees.rows.forEach((f, i) => {
      if (f.joint >= f.individual) out.push(`${r.slug}: ${f.band}: the joint fee is not below the individual one`)
      if (i > 0 && f.individual <= r.fees.rows[i - 1].individual) out.push(`${r.slug}: ${f.band}: the fee does not rise with the tonnage`)
    })
    for (const g of r.groups) if (!g.rules.length) out.push(`${r.slug}: empty group ${g.tag}`)
    if (!r.faq.length) out.push(`${r.slug}: no questions`)
  }
  return out
}
