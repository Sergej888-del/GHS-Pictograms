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
