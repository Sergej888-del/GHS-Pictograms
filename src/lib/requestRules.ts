// src/lib/requestRules.ts (s140): the rules of customer requests, in one place.
//
// Read by /request-rules/ (all of it) and by /find-a-consultant/ and /for-consultants/ (the short form: who, why, how).
// ⛔ A date or a number of days is written here and nowhere else: three pages promise the same thing, and people rely on
//    it. check:dist `service-requests` looks for these words on all three pages.
// ⛔ A change of a rule: change RULES_DATE and add a line to changelog.ts. A request follows the rules of the day it was sent.
export const RULES_HREF = '/request-rules/'
export const RULES_DATE = '26 December 2026'
/** Nobody pays before this date. After it only the consultant whom the customer chooses pays. */
export const FREE_UNTIL = '31 March 2027'
export const ANSWER_DAYS = '3 working days'
export const COLLECT_DAYS = '10 working days'
export const CHOOSE_DAYS = '10 working days'
export const CONFIRM_DAYS = '2 working days'
export const PRICE_NOTICE = '30 days'
export const CONTACT_DAYS = '180 days'

export interface Point { h: string; p: string }

/** The short form next to each form: who receives it, why, how it works. */
export const BRIEF: Record<'customer' | 'consultant', { anchor: string; link: string; points: readonly Point[] }> = {
  customer: {
    anchor: 'customers', link: 'All rules for customers',
    points: [
      { h: 'Who receives your request', p: 'You send it to us, SIA Basis Assets in Riga, the company that runs this site. We pass the work on, without your name, to independent consultants with a confirmed profile. Your contact details go to one person: the consultant you choose.' },
      { h: 'Why ask here', p: 'You describe the work once and can compare up to three offers. The card of each consultant says which facts we have checked and which ones are the consultant’s own statement. It is free, and you do not have to accept an offer.' },
      { h: 'What happens next', p: `We answer within ${ANSWER_DAYS}. We collect offers for up to ${COLLECT_DAYS} and send them to you. You choose one, and then you work with the consultant directly.` },
    ],
  },
  consultant: {
    anchor: 'consultants', link: 'All rules for consultants',
    points: [
      { h: 'Who sends the requests', p: 'Companies that make, import or sell chemical products. We, SIA Basis Assets in Riga, read each request and send it to you by e-mail. You learn the name of the customer when you are chosen.' },
      { h: 'Why take part', p: 'You get work that is already described and fits your services and markets. Sending an offer costs nothing, and later work with the same customer is yours.' },
      { h: 'What you do', p: 'Confirm your profile once. If you filled in the card yourself, solve one practice case. Then answer a request with your price, your deadline and what is included. The first three complete offers go to the customer, who chooses one.' },
    ],
  },
}

export const ROLES_IN_IT: readonly Point[] = [
  { h: 'The customer', p: 'A company or a self-employed person who needs a safety data sheet, a classification, a translation or a label for their business.' },
  { h: 'The consultant', p: 'An independent consultant, or a small practice in which the owner does the work personally. The profile in our directory is confirmed.' },
  { h: 'This site', p: 'We read the requests, pass them on and send the offers back. We do not write data sheets, do not recommend anyone and are not a party to the contract between the two.' },
]

export const CUSTOMER_RULES: readonly Point[] = [
  { h: 'Who can ask', p: 'Companies and self-employed people who need the work for their business. The service is not for private households.' },
  { h: 'What to write', p: 'What you need, for which products and markets, and by when. Please leave out your company name, the brand, links, personal data of other people and the composition.' },
  { h: 'Our answer', p: `Within ${ANSWER_DAYS} we tell you that the request has gone out, or ask a question, or say why we cannot pass it on.` },
  { h: 'The offers', p: `We collect them until there are three, for ${COLLECT_DAYS} at most, and for less time if your deadline is short. Each offer names the price and the currency, whether VAT is included, the deadline, what is included, what the consultant needs from you and how long the offer is valid.` },
  { h: 'Where the consultants work', p: 'Each offer names the country of the consultant, which can be outside the EU. In the form you can limit it to the EU, Iceland, Liechtenstein and Norway, or to your own country. If you choose a consultant outside the EU, your contact details go to that country.' },
  { h: 'No ranking', p: 'You get the offers in the order in which they arrived. We do not rate them. We write to you also when there is no offer.' },
  { h: 'One person gets your contact details', p: 'It is the consultant you choose. We do not sell them, and we do not pass them to another provider without asking you first. So nobody you did not choose will call you or write to you because of your request.' },
  { h: 'Your choice', p: `You choose one offer, or none, within ${CHOOSE_DAYS}. After that we close the request. If you give a reason, we pass it on to the consultants without your name.` },
  { h: 'The contract', p: 'You make it directly with the consultant, and you pay the consultant. We do not hold money and do not check the result. Agree on confidentiality before you send the composition.' },
  { h: 'Your duties stay with you', p: 'In the EU, the company that supplies the product stays responsible for its safety data sheet and label, also when a consultant has prepared them.' },
  { h: 'You can withdraw', p: 'Write to us at any time. We stop passing on the request and delete your contact details.' },
]

export const CONSULTANT_RULES: readonly Point[] = [
  { h: 'Who can take requests', p: 'Independent consultants, and small practices in which the owner does the work personally. Larger companies can have a free listing in the directory, but we do not send them requests.' },
  { h: 'A confirmed profile', p: 'There are two kinds. For a directory card made from your website, we check that you control the website and that the facts can be found there. For a card that you fill in yourself, we check your e-mail address and that the website or public profile you name is yours. The card says that the rest is your own statement. Neither is a certificate.' },
  { h: 'A practice case', p: 'If you filled in the card yourself, you solve one practice case before you get requests: you classify a mixture for acute toxicity and find the mistakes in a draft. You have three attempts and may use any tool. If you only translate, train or advise on transport, we agree on another check with you.' },
  { h: 'Who gets a request', p: 'Every consultant who has asked for requests, whose profile names the service and the market, and who works where the customer allows it. All of them get it at the same time.' },
  { h: 'A complete offer', p: 'It names the price and the currency, whether VAT is included, the deadline, what is included, what you need from the customer and how long the offer is valid. Offer only work that you can do yourself and on time. If someone else will do a part of it, such as the translation, say so.' },
  { h: 'Three offers', p: 'The first three complete offers go to the customer. Then we close the request and tell everyone who received it. Other consultants do not see your offer.' },
  { h: 'Confidentiality', p: 'Use the description only for your offer. Do not publish it or pass it on, and do not try to find or contact the customer before you are chosen.' },
  { h: 'If you are chosen', p: `Confirm within ${CONFIRM_DAYS}. Then both of you get the contact details, and you write to the customer within another ${CONFIRM_DAYS}. If you do not confirm, the customer can choose another offer.` },
  { h: 'If you are not chosen', p: 'We tell you, and we pass on the reason if the customer has given one.' },
  { h: 'The data of the customer', p: 'Use the contact details only for this job. No newsletter, and no passing on to others.' },
  { h: 'Your work', p: 'The contract, the invoice, taxes, insurance and the result are your responsibility. You work for the customer, not for us.' },
  { h: 'You can stop', p: 'Write to us at any time, and we send you no more requests. Your profile stays if you want it to.' },
]

export const MONEY: readonly { when: string; customer: string; consultant: string }[] = [
  { when: `Until ${FREE_UNTIL} at least`, customer: 'Free.', consultant: 'Free: the profile, the offers and the contact details of the customer.' },
  { when: 'After that', customer: 'Free.', consultant: 'The profile and the offers stay free. Only the consultant whom the customer chooses pays, once per customer. The fee depends on the size of the job, and you see it before you send the offer. Later work with the same customer costs nothing.' },
]

/** Who sees what. The columns are fixed: we · the consultants who get the request · the chosen one · everyone. */
export const VISIBLE: readonly { what: string; us: string; all: string; chosen: string; everyone: string }[] = [
  { what: 'Your answers about the work: its kind, the markets, the products, the deadline and where the consultant may work', us: 'Yes', all: 'Yes', chosen: 'Yes', everyone: 'Only if you tick the box' },
  { what: 'Your description', us: 'Yes', all: 'Yes', chosen: 'Yes', everyone: 'Only if you tick the box' },
  { what: 'Your name, company, country and e-mail address', us: 'Yes', all: 'No', chosen: 'Yes', everyone: 'No' },
  { what: 'The composition of your product', us: 'No', all: 'No', chosen: 'You give it directly', everyone: 'No' },
  { what: 'Your reason for a choice, if you give one', us: 'Yes', all: 'Yes, without your name', chosen: 'Yes', everyone: 'No' },
]

export const PROBLEMS: readonly Point[] = [
  { h: 'What we do not pass on', p: 'Requests to hide a hazard, to copy the data sheet of another company or to break the law. Offers that are incomplete or that we know to be false.' },
  { h: 'When we stop', p: 'We stop sending requests to a consultant who gives false facts, contacts customers without being chosen, or repeatedly does not do the agreed work and does not explain why. We say why, and we look at it again if you answer.' },
  { h: 'Complaints', p: `Write to hello@ghspictograms.com. We answer within ${ANSWER_DAYS} and hear both sides. We cannot decide a dispute about your contract.` },
]
