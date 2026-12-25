// MyConsultantProfile - the personal page of a consultant (s140): /for-consultants/my-profile/, opened with the link from our
// e-mail. The key of the link stands after «#», so it never reaches a server log; GoogleAnalytics.astro moves it into the
// session storage of the tab and takes it out of the address before any statistics script starts.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import ConsultantCard from './ConsultantCard'
import ConsultantProfileForm from './ConsultantProfileForm'
import { PROFILE_HREF, needsCase, shortLink, type ConsultantCardData, type ProfileInput } from '../lib/consultantProfile'
import { ANSWER_DAYS } from '../lib/requestRules'

const STORE = 'ghsp_profile_key'
const FAILED = 'The site did not answer. Please try again in a minute.'

interface PublicCase { no: number; ingredients: { name: string; share: number; data: string }[]; lines: string[] }
interface View {
  id: number; email: string; profile: ConsultantCardData & { status: string }; email_confirmed: boolean; code: string
  link_claimed: boolean; attempts_left: number; case: PublicCase | null; wrong: string[] | null
}
const PARTS: Record<string, string> = {
  ate: 'the acute toxicity estimate', category: 'the category', lines: 'the lines of the draft',
}

function readKey(): string {
  const fromHash = /^#t=([0-9a-f]{64})$/.exec(window.location.hash)?.[1]
  try {
    if (fromHash) {
      sessionStorage.setItem(STORE, fromHash)
      window.history.replaceState(null, '', window.location.pathname)
    }
    return fromHash ?? sessionStorage.getItem(STORE) ?? ''
  } catch {
    return fromHash ?? ''
  }
}

export default function MyConsultantProfile() {
  const [key, setKey] = useState<string | null>(null)
  const [data, setData] = useState<View | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [edit, setEdit] = useState(false)
  const [asking, setAsking] = useState(false)
  const [gone, setGone] = useState(false)

  const call = useCallback(async (k: string, body: Record<string, unknown>): Promise<string | null> => {
    setBusy(true)
    try {
      const res = await fetch('/api/consultant-profile', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k, ...body }),
      })
      const j = (await res.json().catch(() => null)) as (View & { ok?: boolean; deleted?: boolean; error?: { message?: string } }) | null
      if (!res.ok || !j?.ok) return j?.error?.message ?? FAILED
      if (j.deleted) {
        try { sessionStorage.removeItem(STORE) } catch { /* the tab keeps nothing anyway */ }
        setGone(true)
      } else setData(j)
      return null
    } catch {
      return FAILED
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    const open = () => {
      const k = readKey()
      setKey(k)
      if (k) void call(k, { action: 'open' }).then((e) => setError(e ?? ''))
    }
    open()
    const onHash = () => { if (window.location.hash.startsWith('#t=')) open() }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [call])

  const act = async (body: Record<string, unknown>) => { setError(''); setError((await call(key ?? '', body)) ?? '') }

  if (gone) {
    return <div className="dir-form dir-form-done" role="status"><p className="dir-form-h">Your profile is deleted.</p><p>The card disappears from the site with the next update, within {ANSWER_DAYS}.</p></div>
  }
  if (key === null || (key && !data && !error)) return <p className="hub-sub" role="status">Loading your profile…</p>
  if (!key || !data) {
    return (
      <div className="dir-form dir-form-done" data-profile-no-key>
        <p className="dir-form-h">{key ? 'We could not open your profile.' : 'This page opens with the personal link from our e-mail.'}</p>
        <p>
          {key
            ? <>{error} <a href={PROFILE_HREF}>Open the form</a></>
            : <>Did you lose the link? Fill in <a href={PROFILE_HREF}>the form</a> again with the same e-mail address. We will send you a new link, and your profile stays as it is.</>}
        </p>
      </div>
    )
  }

  const p = data.profile
  const byHand = p.wants_requests && !needsCase(p.services)
  const step = (title: string, state: 'done' | 'now' | 'later', body: ReactNode) => (
    <li className={`mp-step is-${state}`}>
      <h3>{title}{state === 'done' && <span className="mp-ok">Done</span>}</h3>
      {body}
    </li>
  )
  const linkDone = p.link_checked_on !== null
  const caseDone = p.check_on !== null

  return (
    <div data-my-profile={data.id}>
      {error && <p className="dir-form-error" role="alert">{error}</p>}
      <ol className="mp-steps">
        {step('Confirm your e-mail address', data.email_confirmed ? 'done' : 'now', data.email_confirmed
          ? <p>{data.email}</p>
          : <>
              <p>{data.email}</p>
              <button type="button" disabled={busy} onClick={() => act({ action: 'confirm' })}>Confirm this address</button>
            </>)}

        {step('Show that the page is yours', linkDone ? 'done' : data.email_confirmed ? 'now' : 'later', linkDone
          ? <p><a href={p.link} rel="nofollow noopener" target="_blank">{shortLink(p.link)}</a></p>
          : !data.email_confirmed ? <p>You get a short code after you confirm your e-mail address.</p>
          : data.link_claimed
            ? <p>Thank you. A person looks for the code <strong>{data.code}</strong> on <a href={p.link} rel="nofollow noopener" target="_blank">{shortLink(p.link)}</a> within {ANSWER_DAYS}. Please leave it there until then.</p>
            : <>
                <p>
                  Put this code on <a href={p.link} rel="nofollow noopener" target="_blank">{shortLink(p.link)}</a>, for example into the “About” text
                  of your LinkedIn profile, where everyone can read it. You can remove it after we have seen it.
                </p>
                <p className="mp-code">{data.code}</p>
                <button type="button" disabled={busy} onClick={() => act({ action: 'placed' })}>The code is on the page</button>
              </>)}

        {step('Solve one practice case, if you want requests', caseDone ? 'done' : data.case ? 'now' : 'later', caseDone
          ? <p>{p.check_kind === 'case' ? 'Solved. You can receive requests as soon as your card is published.' : 'We have looked at an example of your work.'}</p>
          : !p.wants_requests ? <p>You have not asked for requests from customers. If you want them, choose “Change my facts” below and tick the box.</p>
          : byHand ? <p>The case is about the classification of a mixture, which is not your work. We will write to you and agree on another check.</p>
          : !data.email_confirmed ? <p>The case opens after you confirm your e-mail address.</p>
          : data.case ? <Case key={data.case.no} c={data.case} left={data.attempts_left} wrong={data.wrong} busy={busy} send={(reply) => act({ action: 'case', reply })} />
          : <p>All three attempts are used. We will write to you. Your card can be published without the case.</p>)}

        {step('We look at your card and publish it', p.status === 'published' ? 'done' : 'later', p.status === 'published'
          ? <p><a href={`/directory/independent-consultants/#c-${data.id}`}>Your card on the page of independent consultants</a></p>
          : <p>A person reads every profile within {ANSWER_DAYS} after the code is on your page. We write to you when the card is published, and also if something is missing.</p>)}
      </ol>

      {edit ? (
        <>
          <h2 className="hub-h2 mp-h">Change my facts</h2>
          <ConsultantProfileForm
            initial={p} onCancel={() => setEdit(false)}
            onSave={async (value: ProfileInput) => {
              const e = await call(key, { action: 'update', profile: value })
              if (!e) setEdit(false)
              return e
            }}
          />
        </>
      ) : (
        <>
          <h2 className="hub-h2 mp-h">Your card</h2>
          <div className="mp-card"><ConsultantCard card={p} emailConfirmed={data.email_confirmed} /></div>
          <div className="dir-form-actions mp-actions">
            <button type="button" onClick={() => { setEdit(true); setAsking(false) }}>Change my facts</button>
            {asking
              ? <>
                  <span>Delete the profile and the card for good?</span>
                  <button type="button" className="danger" disabled={busy} onClick={() => act({ action: 'delete' })}>Yes, delete</button>
                  <button type="button" className="plain" onClick={() => setAsking(false)}>No, keep it</button>
                </>
              : <button type="button" className="plain" onClick={() => setAsking(true)}>Delete my profile</button>}
          </div>
        </>
      )}
    </div>
  )
}

interface CaseProps { c: PublicCase; left: number; wrong: string[] | null; busy: boolean; send: (reply: Record<string, unknown>) => void }

function Case({ c, left, wrong, busy, send }: CaseProps) {
  const [ate, setAte] = useState('')
  const [category, setCategory] = useState('')
  const [lines, setLines] = useState<number[]>([])
  const [hint, setHint] = useState('')
  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    if (!ate.trim() || !category || lines.length === 0) return setHint('Please answer all three questions. At least one line of the draft is wrong.')
    setHint('')
    send({ no: c.no, ate, category, wrong: lines })
  }
  return (
    <form className="dir-form mp-case" onSubmit={submit} noValidate data-practice-case={c.no}>
      {wrong && wrong.length > 0 && (
        <p className="dir-form-error" role="alert">
          Not right yet: {wrong.map((w) => PARTS[w] ?? w).join(', ')}. Here is a new case with other numbers.
        </p>
      )}
      <p>
        A liquid mixture with no other hazards. Classify it for acute oral toxicity by calculation. You may use any tool, also
        our <a href="/tools/ate-mixture-calculator/" target="_blank">ATE calculator</a>. {left === 1 ? 'This is your last attempt.' : `You have ${left} attempts.`}
      </p>
      <table className="rr-table mp-mix">
        <thead><tr><th>Ingredient</th><th>Share</th><th>What is known</th></tr></thead>
        <tbody>{c.ingredients.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td data-label="Share">{x.share} %</td><td data-label="What is known">{x.data}</td></tr>)}</tbody>
      </table>
      <div className="dir-form-row">
        <label>Acute toxicity estimate of the mixture, mg/kg<input type="text" inputMode="decimal" value={ate} maxLength={10} onChange={(e) => setAte(e.target.value)} /></label>
        <label>Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Please choose</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>Category {n}</option>)}
            <option value="0">Not classified</option>
          </select>
        </label>
      </div>
      <p className="rq-q">These lines are from a draft of the label and the data sheet for this mixture. Tick every line that is wrong.</p>
      <div className="mp-lines">
        {c.lines.map((l, i) => (
          <label key={l} className="dir-form-check">
            <input type="checkbox" checked={lines.includes(i)} onChange={() => setLines((now) => (now.includes(i) ? now.filter((x) => x !== i) : [...now, i]))} />
            {l}
          </label>
        ))}
      </div>
      {hint && <p className="dir-form-error" role="alert">{hint}</p>}
      <div className="dir-form-actions"><button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Check my answer'}</button></div>
    </form>
  )
}
