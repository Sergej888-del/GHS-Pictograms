// functions/api/consultant-profile.ts (s140): the profile that a consultant fills in and keeps up to date.
//
// submit: form -> Turnstile -> limit per IP -> submit_consultant_profile() -> an e-mail with a personal link.
// Everything else needs the key of that link: open, confirm, placed, update, case, delete -> consultant_profile_action().
// Only the SHA-256 of the key is in the database (scripts/sql/156-consultant-profiles.sql).
//
// ⛔ «submit» answers the same words whether the address is known or not: nobody can find out here who has a profile.
// ⛔ The answers of the practice case never leave the server (src/lib/practiceCase.ts).
import type { EventContext } from '@cloudflare/workers-types';
import { clientIp, fail, json, purgeExpiredContacts, rateLimit, rpc, sha256Hex, verifyTurnstile } from './classify/_shared';
import { type NotifyEnv, type ProfileEvent, mayMailProfile, notifyOwner, profileNote, sendProfileLink } from './_notify';
import { CASE_ATTEMPTS, type ConsultantCardData, needsCase, ownsLink, readProfile } from '../../src/lib/consultantProfile';
import { type CasePart, caseNo, checkCase, publicCase } from '../../src/lib/practiceCase';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY_RE = /^[0-9a-f]{64}$/;
const WRITE_TO_US = 'Please try again, or write to hello@ghspictograms.com.';
const ACTIONS = ['open', 'confirm', 'placed', 'update', 'case', 'delete'] as const;
type Action = (typeof ACTIONS)[number];

interface Row {
  ok: boolean; reason?: string; id: number; deleted?: boolean;
  profile: ConsultantCardData & { status: string };
  email: string; code: string; email_confirmed: boolean; link_claimed: boolean; attempts: number;
}

const hex = (bytes: number): string => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** No letters and digits that look alike. */
function linkCode(): string {
  const abc = 'ACDEFHJKMNPRTUVWXY3479';
  return `GHS-${[...crypto.getRandomValues(new Uint8Array(6))].map((b) => abc[b % abc.length]).join('')}`;
}

/** What the personal page shows. The case is there only when it is the next thing to do. */
function view(r: Row, wrong?: CasePart[]) {
  const { profile: p } = r;
  const open = r.email_confirmed && p.wants_requests && needsCase(p.services) && !p.check_on && r.attempts < CASE_ATTEMPTS;
  return {
    ok: true, id: r.id, email: r.email, profile: p, email_confirmed: r.email_confirmed,
    code: r.code, link_claimed: r.link_claimed, attempts_left: CASE_ATTEMPTS - r.attempts,
    case: open ? publicCase(caseNo(r.id, r.attempts)) : null, wrong: wrong ?? null,
  };
}

export async function onRequestPost(
  context: EventContext<NotifyEnv, string, Record<string, unknown>>,
): Promise<Response> {
  const { request, env } = context;
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return fail(400, 'BAD_JSON', `The form could not be read. ${WRITE_TO_US}`);
  }
  const limited = async (bucket: string): Promise<Response | null> => {
    try {
      const rate = await rateLimit(env, request, bucket);
      return rate.allowed ? null : fail(429, 'RATE_LIMIT', 'Too many attempts from your network. Please try again in an hour.');
    } catch {
      return fail(503, 'RATE_LIMIT_UNAVAILABLE', 'Please try again in a minute.');
    }
  };
  const failed = () => fail(502, 'DB', `Nothing was saved. ${WRITE_TO_US}`);

  if (raw?.action === 'submit') {
    const visitor = typeof raw.visitor === 'string' ? raw.visitor : '';
    if (!UUID_RE.test(visitor)) return fail(400, 'BAD_INPUT', `The form could not be read. ${WRITE_TO_US}`);
    const { value, error } = readProfile(raw.profile, true);
    if (!value) return fail(400, 'BAD_INPUT', error);
    if (!(await verifyTurnstile(env, raw.turnstileToken, clientIp(request)))) {
      return fail(403, 'TURNSTILE', 'The check against bots did not pass. Please reload the page and try again.');
    }
    const stop = await limited('consultant-submit');
    if (stop) return stop;
    const key = hex(32);
    try {
      if (!(await mayMailProfile(env, await sha256Hex(value.email)))) {
        return fail(429, 'MAIL_LIMIT', 'We have sent three e-mails to this address in the last 24 hours. Please look in your mailbox and in the spam folder, or write to hello@ghspictograms.com.');
      }
      const stored = await rpc<{ ok: boolean; reason?: string; existing?: boolean }>(env, 'submit_consultant_profile', {
        p: value, p_visitor: visitor, p_token_hash: await sha256Hex(key), p_code: linkCode(),
      });
      if (!stored.ok) {
        console.error('consultant-profile refused', stored.reason ?? 'no reason');
        return fail(400, 'BAD_INPUT', `Your profile was not saved. ${WRITE_TO_US}`);
      }
      const sent = await sendProfileLink(env, value.email, key, stored.existing === true);
      context.waitUntil(purgeExpiredContacts(env));
      if (!sent) return fail(502, 'MAIL', 'We could not send the e-mail with your personal link. Please write to hello@ghspictograms.com.');
      return json({ ok: true });
    } catch {
      return failed();
    }
  }

  const key = typeof raw?.key === 'string' ? raw.key : '';
  const action = ACTIONS.find((a) => a === raw?.action);
  if (!action || !KEY_RE.test(key)) return fail(400, 'BAD_INPUT', `The form could not be read. ${WRITE_TO_US}`);
  const stop = await limited('consultant-page');
  if (stop) return stop;
  const hash = await sha256Hex(key);
  const act = (name: Action, p: Record<string, unknown> = {}) =>
    rpc<Row>(env, 'consultant_profile_action', { p_token_hash: hash, p_action: name, p });
  const tell = (event: ProfileEvent, r: Row, email = true) =>
    context.waitUntil(notifyOwner(env, profileNote(event, r.id, r.profile ?? null, r.code ?? '', email ? r.email : null)));

  try {
    const now = await act('open');
    if (!now.ok) return fail(404, 'NOT_FOUND', 'This link no longer works. Fill in the form again with the same e-mail address, and we will send you a new one.');
    if (action === 'open') return json(view(now));

    if (action === 'confirm') {
      const r = await act('confirm', { link_ok: ownsLink(now.email, now.profile.link) });
      if (!r.ok) return failed();
      if (!now.email_confirmed) tell('confirmed', r);
      return json(view(r));
    }
    if (action === 'delete') {
      const r = await act('delete');
      if (!r.ok) return failed();
      tell('deleted', { ...r, profile: null as unknown as Row['profile'] }, false);
      return json({ ok: true, deleted: true });
    }
    if (!now.email_confirmed) return fail(409, 'NOT_CONFIRMED', 'Please confirm your e-mail address first.');
    if (action === 'placed') {
      const r = await act('placed');
      if (!r.ok) return failed();
      if (!now.link_claimed) tell('placed', r);
      return json(view(r));
    }
    if (action === 'update') {
      const { value, error } = readProfile(raw.profile, false);
      if (!value) return fail(400, 'BAD_INPUT', error);
      const r = await act('update', { ...value, link_ok: ownsLink(now.email, value.link) });
      if (!r.ok) return failed();
      tell('changed', r);
      return json(view(r));
    }
    // action === 'case'
    const reply = (raw.reply ?? {}) as Record<string, unknown>;
    const open = view(now).case;
    if (!open || Number(reply.no) !== open.no) return fail(409, 'CASE_CLOSED', 'This case is closed. Please reload the page.');
    const wrong = checkCase(open.no, { ate: reply.ate, category: reply.category, wrong: reply.wrong });
    const r = await act('case', { attempt: now.attempts, passed: wrong.length === 0 });
    if (!r.ok) return fail(409, 'CASE_CLOSED', 'This case is closed. Please reload the page.');
    if (wrong.length === 0) tell('case_passed', r);
    else if (r.attempts >= CASE_ATTEMPTS) tell('case_failed', r);
    return json(view(r, wrong));
  } catch {
    return failed();
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': 'https://ghspictograms.com',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
