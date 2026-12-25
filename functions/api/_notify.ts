// functions/api/_notify.ts (s140): the e-mails that the site sends: to the owner for every new message from a form, and to a
// consultant with the personal link of the profile (consultant-profile.ts).
//
// Brevo sends it, the Zoho mailbox behind hello@ghspictograms.com receives it. A Pages Function has no mail
// server of its own, and Brevo's key is already in Pages -> Settings -> Variables (subscribe.ts uses it).
//
// ⛔ The visitor never waits for this mail and never sees its failure: the message is in the database already.
//    Call it through context.waitUntil(). Failures go to the Cloudflare log only.
// ⛔ Plain text only. The message is written by a stranger, so it must not reach the mailbox as HTML.
// ⚠ What is sent here has to match /privacy/ (Brevo and Zoho rows of section 4).
import { type Env, rpc } from './classify/_shared';
import {
  AREAS, COMPOSITIONS, DEADLINES, MARKETS, PRODUCT_TYPES, PRODUCTS, ROLES, SERVICES, labelOf, type ServiceRequest,
} from '../../src/lib/serviceRequest';
import { MY_PROFILE_HREF, RULE_SETS, UNCONFIRMED_DAYS, WORK, needsCase, type ConsultantCardData } from '../../src/lib/consultantProfile';

export interface NotifyEnv extends Env {
  BREVO_API_KEY?: string;
}

export interface OwnerNote {
  subject: string;
  text: string;
  /** The sender's address: «Reply» in Zoho then goes to the person, not to ourselves. */
  replyTo?: string | null;
}

/** ⚠ Has to be a verified sender in Brevo (Senders). */
const OWNER = 'hello@ghspictograms.com';
/** The daily quota of Brevo is shared with the sign-up confirmations: a flood of messages must not use it up. */
const MAX_PER_HOUR = 20;

async function send(
  env: NotifyEnv,
  mail: { from: string; to: string; subject: string; text: string; replyTo?: string | null },
  limit: { key: string; max: number; seconds: number },
): Promise<boolean> {
  if (!env.BREVO_API_KEY) {
    console.warn('mail: BREVO_API_KEY is not set, no e-mail sent');
    return false;
  }
  try {
    const cap = await rpc<{ allowed: boolean }>(env, 'api_rate_limit_hit', {
      p_key: limit.key, p_limit: limit.max, p_window_seconds: limit.seconds,
    });
    if (!cap.allowed) {
      console.warn('mail: limit reached, no e-mail sent', limit.key.split(':')[0]);
      return false;
    }
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', accept: 'application/json', 'api-key': env.BREVO_API_KEY },
      body: JSON.stringify({
        sender: { name: mail.from, email: OWNER },
        to: [{ email: mail.to }],
        subject: mail.subject.replace(/\s+/g, ' ').trim().slice(0, 150),
        textContent: mail.text,
        ...(mail.replyTo ? { replyTo: { email: mail.replyTo } } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('mail: Brevo refused the e-mail', JSON.stringify({ status: res.status, body: body.slice(0, 300) }));
      return false;
    }
    return true;
  } catch (e) {
    console.error('mail: the e-mail was not sent', e instanceof Error ? e.message : 'unknown error');
    return false;
  }
}

export function notifyOwner(env: NotifyEnv, note: OwnerNote): Promise<boolean> {
  return send(env, { from: 'GHS Pictograms site', to: OWNER, ...note }, { key: 'notify-owner', max: MAX_PER_HOUR, seconds: 3600 });
}

/**
 * The personal link of a consultant profile. ⛔ Nothing that was typed into the form stands in this mail: the address may
 * belong to somebody else, and a stranger must not be able to send a text of his own through us.
 * Two limits: three mails per address and day (mayMailProfile, asked before anything is stored, because a new link makes the
 * old one useless), and an hourly cap, because Brevo's daily quota is shared.
 */
export async function sendProfileLink(env: NotifyEnv, to: string, token: string, existing: boolean): Promise<boolean> {
  const lines = [
    'Hello,',
    '',
    existing
      ? 'someone, most likely you, filled in the form for consultants on ghspictograms.com again. There is already a profile with this e-mail address, so we have not changed anything.'
      : 'someone, most likely you, filled in a consultant profile on ghspictograms.com with this e-mail address.',
    '',
    existing ? 'Here is a new link to your profile. The earlier link no longer works.' : 'Open your profile to confirm the address and to see the next steps:',
    '',
    `https://ghspictograms.com${MY_PROFILE_HREF}#t=${token}`,
    '',
    'This link is personal. Anyone who has it can change or delete the profile, so please do not forward this e-mail.',
    '',
    existing
      ? 'If it was not you, you can ignore this e-mail, but keep the new link.'
      : `If it was not you, do nothing. We delete a profile that nobody confirms after ${UNCONFIRMED_DAYS}.`,
    '',
    'You can reply to this e-mail if you have a question.',
    '',
    'SIA Basis Assets, Riga, Latvia',
    'https://ghspictograms.com',
  ];
  return send(env, {
    from: 'GHS Pictograms', to, text: lines.join('\n'),
    subject: existing ? 'Your consultant profile: a new link' : 'Please confirm your consultant profile',
  }, { key: 'mail-consultant', max: 30, seconds: 3600 });
}

const FORM_NAMES: Record<string, string> = {
  'for-consultants': 'consultant',
  directory: 'directory listing',
};

/** The text of a message that came through /api/signal (kind = feedback). */
export function feedbackNote(m: {
  tool: string; page: string | null; wants: string[]; comment: string | null; email: string | null;
}): OwnerNote {
  const form = FORM_NAMES[m.tool] ?? m.tool;
  const lines = [
    `New message from the site: ${form}`,
    '',
    `Page: ${m.page ? `ghspictograms.com${m.page}` : 'not known'}`,
    `Selected: ${m.wants.length > 0 ? m.wants.join(', ') : 'nothing'}`,
    `E-mail: ${m.email ?? 'not given'}`,
    '',
    m.comment ?? '(no text)',
    '',
    m.email ? 'Reply to this e-mail to answer the sender.' : 'The sender left no e-mail, so there is nobody to answer.',
  ];
  return { subject: `New message: ${form}${m.email ? `, ${m.email}` : ''}`, text: lines.join('\n'), replyTo: m.email };
}

/** A new customer request: its number and the kind of work. ⛔ No name, no address, no description (see service-request.ts). */
export function requestNote(id: number, r: ServiceRequest): OwnerNote {
  const services = r.services.map((c) => labelOf(SERVICES, c)).join('; ');
  const lines = [
    `New customer request no. ${id}`,
    '',
    `Work: ${services}`,
    `Markets: ${r.markets.map((c) => labelOf(MARKETS, c)).join(', ')}`,
    `Products: ${labelOf(PRODUCTS, r.products)} (${labelOf(PRODUCT_TYPES, r.product_type)})`,
    `Deadline: ${labelOf(DEADLINES, r.deadline)}`,
    `Customer: ${labelOf(ROLES, r.customer_role)}`,
    `Composition available: ${labelOf(COMPOSITIONS, r.composition)}`,
    `Consultant may work: ${labelOf(AREAS, r.consultant_area)}`,
    `May be shown outside the site: ${r.share_outside ? 'yes' : 'no'}`,
    '',
    `The description and the contact details are only in the database, under number ${id}.`,
  ];
  return { subject: `New request no. ${id}: ${services}`, text: lines.join('\n') };
}

/** addressKey = SHA-256 of the address: the counter must not become a list of addresses. */
export async function mayMailProfile(env: NotifyEnv, addressKey: string): Promise<boolean> {
  const cap = await rpc<{ allowed: boolean }>(env, 'api_rate_limit_hit', {
    p_key: `profile-mail:${addressKey}`, p_limit: 3, p_window_seconds: 86_400,
  });
  return cap.allowed;
}

const PROFILE_EVENTS = {
  confirmed: 'the e-mail address is confirmed',
  changed: 'the consultant has changed the facts',
  placed: 'the code is on the page',
  case_passed: 'the practice case is solved',
  case_failed: 'three attempts at the practice case, none right',
  deleted: 'deleted by the consultant',
} as const;
export type ProfileEvent = keyof typeof PROFILE_EVENTS;

/** A step of a consultant profile. The e-mail address stands in Reply-To only, so that «Reply» in Zoho works. */
export function profileNote(event: ProfileEvent, id: number, p: ConsultantCardData | null, code: string, email: string | null): OwnerNote {
  const lines = [`Consultant profile no. ${id}: ${PROFILE_EVENTS[event]}`, ''];
  if (event === 'deleted') lines.push('The database holds nothing about this profile any more. Please also delete the e-mails about it from the mailbox.');
  if (p) {
    lines.push(
      `Name: ${p.name}, ${p.country} (${p.practice === 'alone' ? 'works alone' : 'small practice'})`,
      `Page: ${p.link}`,
      p.link_checked_on ? `The page is checked: ${p.link_checked_on}` : `Look for this code on the page: ${code}`,
      `Services: ${p.services.map((c) => labelOf(WORK, c)).join('; ')}`,
      `Rules: ${p.markets.map((c) => labelOf(RULE_SETS, c)).join(', ')}`,
      `Languages: ${p.languages}`,
      `Since: ${p.since_year ?? 'not given'}`,
      `Price: ${p.price ?? 'not given'}`,
      `Time: ${p.turnaround ?? 'not given'}`,
      `Links: ${p.proofs.length > 0 ? p.proofs.join(' ') : 'none'}`,
      `Wants requests: ${p.wants_requests ? 'yes' : 'no'}`,
      `Practice case: ${p.check_on ? `solved on ${p.check_on}` : needsCase(p.services) ? 'not solved yet' : 'does not fit this work, check by hand'}`,
    );
  }
  return { subject: `Consultant profile no. ${id}: ${PROFILE_EVENTS[event]}`, text: lines.join('\n'), replyTo: email };
}
