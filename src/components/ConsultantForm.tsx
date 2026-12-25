// ConsultantForm - the short form of /for-consultants/ (s140): a consultant whose own website shows the work asks for a
// directory card with sources, and anyone can ask for early access to the workspace. Without a website: the profile that
// the consultant fills in (ConsultantProfileForm.tsx).
//
// No new table: browser -> POST /api/signal (kind 'feedback') -> Turnstile -> IP limit -> record_tool_feedback, with
// tool = 'for-consultants'. Limits of the RPC: 10 wants, a comment of 500 characters, 3 messages per visitor and day.
// Report: select created_at::date, wants, comment, email from public.tool_feedback
//         where tool = 'for-consultants' order by created_at desc;
import { useState, type FormEvent } from 'react'
import { RULES_HREF } from '../lib/requestRules'
import { recordToolFeedback, track } from '../lib/toolSignals'

const EMAIL_RE = /^\S+@\S+\.\S+$/
const MAX_COMMENT = 500

const INTERESTS = [
  { code: 'want_profile', label: 'A directory card made from my website' },
  { code: 'want_orders', label: 'Requests from customers' },
  { code: 'want_workspace', label: 'Early access to the workspace' },
] as const

const SERVICES = [
  { code: 'svc_sds', label: 'Safety data sheets: writing and review' },
  { code: 'svc_translation', label: 'SDS translation' },
  { code: 'svc_classification', label: 'Classification' },
  { code: 'svc_labels', label: 'Labels' },
  { code: 'svc_registration', label: 'Registration, PCN and UFI' },
  { code: 'svc_transport', label: 'Dangerous goods and training' },
] as const

type SendState = 'idle' | 'sending' | 'done' | 'error'

export default function ConsultantForm() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [link, setLink] = useState('')
  const [country, setCountry] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [state, setState] = useState<SendState>('idle')
  const [error, setError] = useState('')

  const prefix = `[expert] name=${name.trim()}; country=${country.trim()}; link=${link.trim()};`
  const room = Math.max(0, MAX_COMMENT - prefix.length - 1)
  const toggle = (code: string) =>
    setPicked((now) => (now.includes(code) ? now.filter((c) => c !== code) : [...now, code]))

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    setError('')
    if (!EMAIL_RE.test(email.trim())) return setError('Please enter an e-mail address we can reply to.')
    if (!name.trim()) return setError('Please enter your name.')
    if (!link.trim()) return setError('Please add your website or public profile, so that we can check the facts.')
    if (!picked.some((c) => c.startsWith('want_'))) return setError('Please choose what you are interested in.')
    if (message.trim().length > room) return setError(`Please shorten the message to ${room} characters.`)
    setState('sending')
    const ok = await recordToolFeedback('for-consultants', ['expert', ...picked], `${prefix} ${message.trim()}`, email)
    if (ok) track('consultant_request', { wants: picked.join(',') })
    setState(ok ? 'done' : 'error')
  }

  if (state === 'done') {
    return (
      <div className="dir-form dir-form-done" role="status">
        <p className="dir-form-h">Thank you. Your message has arrived.</p>
        <p>
          A person reads every message and replies from <strong>hello@ghspictograms.com</strong>, usually within a few
          working days.
        </p>
      </div>
    )
  }

  return (
    <form className="dir-form" onSubmit={onSubmit} noValidate data-consultant-form>
      <div className="dir-form-row">
        <label>
          Your name
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} />
        </label>
        <label>
          E-mail
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} />
        </label>
      </div>
      <div className="dir-form-row">
        <label>
          Website or public profile
          <input type="text" required value={link} onChange={(e) => setLink(e.target.value)} autoComplete="url" maxLength={120} />
        </label>
        <label>
          <span>Country <span className="opt">(optional)</span></span>
          <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} autoComplete="country-name" maxLength={40} />
        </label>
      </div>
      <fieldset className="dir-form-kind">
        <legend className="dir-form-h">What are you interested in?</legend>
        {INTERESTS.map((x) => (
          <label key={x.code} className="dir-form-check">
            <input type="checkbox" checked={picked.includes(x.code)} onChange={() => toggle(x.code)} />
            {x.label}
          </label>
        ))}
      </fieldset>
      <fieldset className="dir-form-kind">
        <legend className="dir-form-h">What work do you do? <span className="opt">(optional)</span></legend>
        {SERVICES.map((x) => (
          <label key={x.code} className="dir-form-check">
            <input type="checkbox" checked={picked.includes(x.code)} onChange={() => toggle(x.code)} />
            {x.label}
          </label>
        ))}
      </fieldset>
      <label className="dir-form-wide">
        <span>Which task takes most of your time every week? <span className="opt">(optional)</span></span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value.slice(0, room))} rows={3} />
        <span className="dir-form-count">{message.length} / {room}</span>
      </label>
      {error && <p className="dir-form-error" role="alert">{error}</p>}
      {state === 'error' && (
        <p className="dir-form-error" role="alert">
          The message did not go through. Please try again, or write to hello@ghspictograms.com.
        </p>
      )}
      <div className="dir-form-actions">
        <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
        <span className="dir-form-fine">
          We use your details only for what you have ticked. No newsletter, no sale of data. For customer requests,
          the <a href={`${RULES_HREF}#consultants`}>rules for consultants</a> apply. <a href="/privacy/">Privacy</a>
        </span>
      </div>
    </form>
  )
}
