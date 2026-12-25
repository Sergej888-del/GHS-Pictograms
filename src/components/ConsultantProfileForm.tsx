// ConsultantProfileForm - the profile a consultant fills in (s140): /for-consultants/profile/, and again on the personal page
// to change the facts. Fields, words and checks: src/lib/consultantProfile.ts, the same for this form and for the server.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  LIMIT, PRACTICE, RULE_SETS, UNCONFIRMED_DAYS, WORK, readProfile, type ConsultantCardData, type ProfileInput,
} from '../lib/consultantProfile'
import { RULES_HREF } from '../lib/requestRules'
import type { Option } from '../lib/serviceRequest'
import { track, visitorId } from '../lib/toolSignals'
import { getTurnstileToken } from '../lib/turnstile'

const FAILED = 'Your profile was not sent. Please try again, or write to hello@ghspictograms.com.'
type TextKey = 'name' | 'country' | 'email' | 'link' | 'languages' | 'since_year' | 'price' | 'turnaround'

interface Props {
  /** The facts to change. Without them the form creates a new profile. */
  initial?: ConsultantCardData
  /** Saves a change; returns an error for the reader or null. Only with `initial`. */
  onSave?: (value: ProfileInput) => Promise<string | null>
  onCancel?: () => void
}

export default function ConsultantProfileForm({ initial, onSave, onCancel }: Props) {
  const [fields, setFields] = useState<Record<TextKey, string>>({
    name: initial?.name ?? '', country: initial?.country ?? '', email: '', link: initial?.link ?? '', languages: initial?.languages ?? '',
    since_year: initial?.since_year ? String(initial.since_year) : '', price: initial?.price ?? '', turnaround: initial?.turnaround ?? '',
  })
  const [practice, setPractice] = useState(initial?.practice ?? '')
  const [services, setServices] = useState<string[]>(initial?.services ?? [])
  const [markets, setMarkets] = useState<string[]>(initial?.markets ?? [])
  const [proofs, setProofs] = useState<string[]>([0, 1, 2].map((i) => initial?.proofs[i] ?? ''))
  const [requests, setRequests] = useState(initial?.wants_requests ?? false)
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const done = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state === 'done') done.current?.focus()
  }, [state])

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    setError('')
    const checked = readProfile({ ...fields, practice, services, markets, proofs, wants_requests: requests, consent }, !initial)
    if (!checked.value) return setError(checked.error)
    setState('sending')
    if (initial && onSave) {
      const problem = await onSave(checked.value)
      if (problem) setError(problem)
      return setState('idle')
    }
    try {
      const turnstileToken = await getTurnstileToken()
      const res = await fetch('/api/consultant-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', visitor: visitorId(), turnstileToken, profile: checked.value }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: { message?: string } } | null
      if (res.ok && data?.ok) {
        track('consultant_profile', { requests: requests ? 'yes' : 'no' })
        return setState('done')
      }
      setError(data?.error?.message ?? FAILED)
    } catch {
      setError(FAILED)
    }
    setState('idle')
  }

  const input = (key: TextKey, label: string, opt?: string, extra: Record<string, unknown> = {}) => (
    <label>
      <span>{label}{opt && <span className="opt"> ({opt})</span>}</span>
      <input
        type={key === 'email' ? 'email' : 'text'} value={fields[key]} maxLength={key === 'since_year' ? 4 : LIMIT[key]}
        onChange={(e) => setFields((now) => ({ ...now, [key]: e.target.value }))} {...extra}
      />
    </label>
  )
  const boxes = (list: readonly Option[], picked: string[], update: (next: string[]) => void) =>
    list.map((x) => (
      <label key={x.code} className="dir-form-check">
        <input
          type="checkbox" checked={picked.includes(x.code)}
          onChange={() => update(picked.includes(x.code) ? picked.filter((c) => c !== x.code) : [...picked, x.code])}
        />
        {x.label}
      </label>
    ))

  if (state === 'done') {
    return (
      <div className="dir-form dir-form-done" role="status" tabIndex={-1} ref={done}>
        <p className="dir-form-h">Please look in your mailbox.</p>
        <p>
          We have sent a personal link to <strong>{fields.email.trim()}</strong>, from hello@ghspictograms.com. Open it to confirm the
          address and to see the next steps. Without this, we delete the profile after {UNCONFIRMED_DAYS}. If nothing arrives within a few
          minutes, check the spam folder.
        </p>
      </div>
    )
  }

  return (
    <form className="dir-form rq-form" onSubmit={onSubmit} noValidate data-consultant-profile-form>
      <fieldset>
        <legend>You</legend>
        <div className="dir-form-row">
          {input('name', 'Name on the card', undefined, { autoComplete: 'name' })}
          {input('country', 'Country', undefined, { autoComplete: 'country-name' })}
        </div>
        <div className="dir-form-row">
          {!initial && input('email', 'E-mail', 'not shown on the card', { autoComplete: 'email' })}
          {input('link', 'Website or public profile', undefined, { placeholder: 'linkedin.com/in/your-name', autoComplete: 'url' })}
        </div>
        <p className="rq-hint">
          It has to be a page that you can change yourself, because we ask you to put a short code there once. Your own website, LinkedIn or
          a professional register are fine. We do not link to profiles on job platforms such as Upwork or Fiverr.
        </p>
        <div className="rq-boxes">
          {PRACTICE.map((x) => (
            <label key={x.code} className="dir-form-check">
              <input type="radio" name="practice" checked={practice === x.code} onChange={() => setPractice(x.code)} />
              {x.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Your work</legend>
        <p className="rq-q">Services</p>
        <div className="rq-boxes">{boxes(WORK, services, setServices)}</div>
        <p className="rq-q">Rules you work with</p>
        <div className="rq-boxes">{boxes(RULE_SETS, markets, setMarkets)}</div>
        <div className="dir-form-row">
          {input('languages', 'Languages you write in', undefined, { placeholder: 'For example English and Hindi' })}
          {input('since_year', 'In this work since', 'year, optional', { inputMode: 'numeric', placeholder: '2016' })}
        </div>
      </fieldset>

      <fieldset>
        <legend>Price and proof <span className="opt">(optional)</span></legend>
        <div className="dir-form-row">
          {input('price', 'Price for one data sheet', undefined, { placeholder: 'From 90 EUR, VAT not included' })}
          {input('turnaround', 'Usual time for one data sheet', undefined, { placeholder: '5 working days' })}
        </div>
        <p className="rq-q">Links to a certificate, a register or a publication</p>
        {proofs.map((p, i) => (
          <input
            key={i} type="text" aria-label={`Link ${i + 1}`} value={p} maxLength={LIMIT.link} placeholder="https://"
            onChange={(e) => setProofs((now) => now.map((x, k) => (k === i ? e.target.value : x)))}
          />
        ))}
      </fieldset>

      <fieldset>
        <legend>What you want</legend>
        {!initial && (
          <label className="dir-form-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Publish my card on the page of independent consultants. I can change or delete it at any time.
          </label>
        )}
        <label className="dir-form-check">
          <input type="checkbox" checked={requests} onChange={(e) => setRequests(e.target.checked)} />
          <span>Send me requests from customers by e-mail. I will solve one practice case first. <span className="opt">(optional)</span></span>
        </label>
      </fieldset>

      {error && <p className="dir-form-error" role="alert">{error}</p>}
      <div className="dir-form-actions">
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : initial ? 'Save the changes' : 'Send the profile'}</button>
        {onCancel && <button type="button" className="plain" onClick={onCancel}>Cancel</button>}
        <span className="dir-form-fine">
          Free. {initial ? 'We look at every change before it appears on the site.' : 'We send you a personal link by e-mail. No newsletter.'}{' '}
          The <a href={`${RULES_HREF}#consultants`}>rules for consultants</a> apply. <a href="/privacy/">Privacy</a>
        </span>
      </div>
    </form>
  )
}
