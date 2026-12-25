// functions/api/_notify.ts (s140): an e-mail to the owner for every new message from a form on the site.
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
  COMPOSITIONS, DEADLINES, MARKETS, PRODUCT_TYPES, PRODUCTS, ROLES, SERVICES, labelOf, type ServiceRequest,
} from '../../src/lib/serviceRequest';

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
const FROM = { name: 'GHS Pictograms site', email: 'hello@ghspictograms.com' };
const TO = [{ email: 'hello@ghspictograms.com' }];
/** The daily quota of Brevo is shared with the sign-up confirmations: a flood of messages must not use it up. */
const MAX_PER_HOUR = 20;

export async function notifyOwner(env: NotifyEnv, note: OwnerNote): Promise<boolean> {
  if (!env.BREVO_API_KEY) {
    console.warn('notify: BREVO_API_KEY is not set, no e-mail sent');
    return false;
  }
  try {
    const cap = await rpc<{ allowed: boolean }>(env, 'api_rate_limit_hit', {
      p_key: 'notify-owner', p_limit: MAX_PER_HOUR, p_window_seconds: 3600,
    });
    if (!cap.allowed) {
      console.warn('notify: hourly limit reached, no e-mail sent; the message is in the database');
      return false;
    }
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', accept: 'application/json', 'api-key': env.BREVO_API_KEY },
      body: JSON.stringify({
        sender: FROM,
        to: TO,
        subject: note.subject.replace(/\s+/g, ' ').trim().slice(0, 150),
        textContent: note.text,
        ...(note.replyTo ? { replyTo: { email: note.replyTo } } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('notify: Brevo refused the e-mail', JSON.stringify({ status: res.status, body: body.slice(0, 300) }));
      return false;
    }
    return true;
  } catch (e) {
    console.error('notify: the e-mail was not sent', e instanceof Error ? e.message : 'unknown error');
    return false;
  }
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
    `May be shown outside the site: ${r.share_outside ? 'yes' : 'no'}`,
    '',
    `The description and the contact details are only in the database, under number ${id}.`,
  ];
  return { subject: `New request no. ${id}: ${services}`, text: lines.join('\n') };
}
