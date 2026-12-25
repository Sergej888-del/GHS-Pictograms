// ServiceRequestForm - the form of /find-a-consultant/ (s140): a customer describes the work once.
//
// Browser -> POST /api/service-request -> Turnstile -> IP limit -> submit_service_request -> an e-mail to us.
// The fields, their words and all checks are in src/lib/serviceRequest.ts, the same for this form and for the server.
// Boxes can be ticked from a link: /find-a-consultant/#request=classification,eu (requestHref()).
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  AREAS, COMPOSITIONS, DEADLINES, MARKETS, MAX, PRODUCT_TYPES, PRODUCTS, ROLES, SERVICES, readServiceRequest, type Option,
} from '../lib/serviceRequest'
import { ANSWER_DAYS, RULES_HREF } from '../lib/requestRules'
import { track, visitorId } from '../lib/toolSignals'
import { getTurnstileToken } from '../lib/turnstile'

const FAILED = 'Your request was not sent. Please try again, or write to hello@ghspictograms.com.'
const EMPTY = {
  languages: '', products: '', product_type: '', deadline: '', customer_role: '', composition: '', consultant_area: 'any',
  description: '', name: '', company: '', country: '', email: '',
}
type Field = keyof typeof EMPTY

export default function ServiceRequestForm() {
  const [fields, setFields] = useState(EMPTY)
  const [services, setServices] = useState<string[]>([])
  const [markets, setMarkets] = useState<string[]>([])
  const [consent, setConsent] = useState(false)
  const [outside, setOutside] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const done = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const apply = () => {
      const m = /^#request=([a-z0-9_,]+)$/.exec(window.location.hash)
      if (!m) return
      const wanted = m[1].split(',')
      const pick = (list: readonly Option[]) => list.map((x) => x.code).filter((c) => wanted.includes(c) && c !== 'other')
      setServices((now) => [...new Set([...now, ...pick(SERVICES)])])
      setMarkets((now) => [...new Set([...now, ...pick(MARKETS)])])
      document.getElementById('request')?.scrollIntoView()
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])
  // The form is long and its answer is short: without this the reader would be left below it, looking at the next section.
  useEffect(() => {
    if (state === 'done') done.current?.focus()
  }, [state])

  const set = (key: Field, value: string) => setFields((now) => ({ ...now, [key]: value }))
  const toggle = (list: string[], code: string) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code])

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    setError('')
    const checked = readServiceRequest({ ...fields, services, markets, consent, share_outside: outside })
    if (!checked.value) return setError(checked.error)
    setState('sending')
    try {
      const turnstileToken = await getTurnstileToken()
      const res = await fetch('/api/service-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor: visitorId(), turnstileToken, request: checked.value }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: { message?: string } } | null
      if (res.ok && data?.ok) {
        track('service_request', { services: services.join(','), markets: markets.join(',') })
        return setState('done')
      }
      setError(data?.error?.message ?? FAILED)
    } catch {
      setError(FAILED)
    }
    setState('idle')
  }

  const select = (key: Field, label: string, list: readonly Option[], hint?: ReactNode) => (
    <div>
      <label>
        {label}
        <select required value={fields[key]} onChange={(e) => set(key, e.target.value)}>
          <option value="">Please choose</option>
          {list.map((x) => <option key={x.code} value={x.code}>{x.label}</option>)}
        </select>
      </label>
      {hint}
    </div>
  )
  const boxes = (list: readonly Option[], picked: string[], update: (next: string[]) => void) =>
    list.map((x) => (
      <label key={x.code} className="dir-form-check">
        <input type="checkbox" checked={picked.includes(x.code)} onChange={() => update(toggle(picked, x.code))} />
        {x.label}
      </label>
    ))
  const input = (key: 'name' | 'company' | 'country' | 'email', label: string, autoComplete: string) => (
    <label>
      {label}
      <input
        type={key === 'email' ? 'email' : 'text'} required value={fields[key]} maxLength={MAX[key]} autoComplete={autoComplete}
        onChange={(e) => set(key, e.target.value)}
      />
    </label>
  )

  if (state === 'done') {
    return (
      <div className="dir-form dir-form-done" role="status" tabIndex={-1} ref={done}>
        <p className="dir-form-h">Thank you. Your request has arrived.</p>
        <p>
          A person reads it and answers within {ANSWER_DAYS}. Then we pass the work on to consultants, without your name and company. We write
          to <strong>{fields.email.trim()}</strong> from hello@ghspictograms.com when there is an offer, and also when there is none.
        </p>
      </div>
    )
  }

  return (
    <form className="dir-form rq-form" onSubmit={onSubmit} noValidate data-service-request-form>
      <fieldset>
        <legend>The work</legend>
        <p className="rq-q">What do you need?</p>
        <div className="rq-boxes">{boxes(SERVICES, services, setServices)}</div>
        <p className="rq-q">For which markets?</p>
        <div className="rq-boxes">{boxes(MARKETS, markets, setMarkets)}</div>
        <label>
          <span>In which languages? <span className="opt">(optional)</span></span>
          <input type="text" value={fields.languages} maxLength={MAX.languages} placeholder="For example German and Polish" onChange={(e) => set('languages', e.target.value)} />
        </label>
      </fieldset>

      <fieldset>
        <legend>The product</legend>
        <div className="dir-form-row">
          {select('products', 'How many products?', PRODUCTS)}
          {select('product_type', 'What kind of product?', PRODUCT_TYPES)}
        </div>
        <div className="dir-form-row">
          {select('customer_role', 'What does your company do with it?', ROLES, fields.customer_role === 'reseller' && (
            <p className="rq-hint">
              Ask your supplier first. In the EU, the supplier of a hazardous product has to give business customers its
              safety data sheet free of charge (REACH, Article 31).
            </p>
          ))}
          {select('composition', 'Do you have the full composition?', COMPOSITIONS, (fields.composition === 'partial' || fields.composition === 'none') && (
            <p className="rq-hint">A consultant cannot classify a mixture without its composition. Your supplier or manufacturer is the one to ask.</p>
          ))}
        </div>
        {select('consultant_area', 'Where may the consultant work?', AREAS, fields.consultant_area === 'any' && (
          <p className="rq-hint">Each offer names the country of the consultant. If you choose someone outside the EU, your contact details go to that country.</p>
        ))}
        {select('deadline', 'By when do you need it?', DEADLINES, fields.deadline === '3_days' && (
          <p className="rq-hint">
            We cannot promise an offer that fast. Please also contact a provider
            from <a href="/directory/authoring-services-consultants/">our directory</a> directly.
          </p>
        ))}
        <label>
          Describe the work
          <textarea rows={5} required value={fields.description} maxLength={MAX.description} onChange={(e) => set('description', e.target.value)} />
          <span className="dir-form-count">{fields.description.length} / {MAX.description}</span>
        </label>
        <p className="rq-hint">Consultants read this text. Please leave out your company name, the brand and the composition.</p>
      </fieldset>

      <fieldset>
        <legend>Your contact details</legend>
        <p className="rq-hint">Consultants do not see this part. Only the one you choose receives it.</p>
        <div className="dir-form-row">
          {input('name', 'Your name', 'name')}
          {input('company', 'Company', 'organization')}
        </div>
        <div className="dir-form-row">
          {input('country', 'Country', 'country-name')}
          {input('email', 'Work e-mail', 'email')}
        </div>
        <label className="dir-form-check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          You may pass on my contact details to the consultant I choose.
        </label>
        <label className="dir-form-check">
          <input type="checkbox" checked={outside} onChange={(e) => setOutside(e.target.checked)} />
          <span>You may also show the description, without my name and company, outside this site, for example on LinkedIn. <span className="opt">(optional)</span></span>
        </label>
      </fieldset>

      {error && <p className="dir-form-error" role="alert">{error}</p>}
      <div className="dir-form-actions">
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send the request'}</button>
        <span className="dir-form-fine">
          Free, and you do not have to accept an offer. By sending the request you accept
          the <a href={`${RULES_HREF}#customers`}>rules for customers</a>. We delete your contact details after 180 days. <a href="/privacy/">Privacy</a>
        </span>
      </div>
    </form>
  )
}
