// ConsultantCard - a card that a consultant has filled in (s140). Rendered at build time on /directory/independent-consultants/
// and as a preview on the personal page. The look differs from a directory card on purpose: here most lines are the
// consultant's own statement, and the card says which ones we have checked.
import { RULE_SETS, WORK, shortLink, takesRequests, type ConsultantCardData } from '../lib/consultantProfile'
import { labelOf } from '../lib/serviceRequest'

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const REL = 'ugc nofollow noopener'
const WHO: Record<string, string> = { alone: 'Works alone', small: 'Small practice, the owner does the work' }

/** emailConfirmed: false only in the preview of a profile that is not confirmed yet. */
export default function ConsultantCard({ card: c, emailConfirmed = true }: { card: ConsultantCardData; emailConfirmed?: boolean }) {
  const checks = [
    ...(emailConfirmed ? ['The e-mail address belongs to this person.'] : []),
    ...(c.link_checked_on ? [`The page ${shortLink(c.link)} belongs to this person. Checked on ${day(c.link_checked_on)}.`] : []),
    ...(c.check_on && c.check_kind === 'case' ? [`Practice case solved on ${day(c.check_on)}: acute toxicity of a mixture, and the mistakes in a draft.`] : []),
    ...(c.check_on && c.check_kind === 'by_hand' ? [`We looked at an example of the work on ${day(c.check_on)}.`] : []),
  ]
  return (
    <article className="cc-card" id={`c-${c.id}`} data-consultant-card={c.id}>
      <header>
        <h3>{c.name}</h3>
        <p className="where">{c.country} · {WHO[c.practice]}</p>
        <p className="marks">
          <span className="self">Filled in by the consultant on {day(c.confirmed_on)}</span>
          {takesRequests(c) && <span className="req" data-consultant-takes>Takes requests</span>}
        </p>
      </header>
      <dl>
        <div className="wide"><dt>Services</dt><dd>{c.services.map((s) => labelOf(WORK, s)).join(' · ')}</dd></div>
        <div><dt>Rules and markets</dt><dd>{c.markets.map((s) => labelOf(RULE_SETS, s)).join(' · ')}</dd></div>
        <div><dt>Languages</dt><dd>{c.languages}</dd></div>
        {c.price && <div><dt>Price for one data sheet</dt><dd>{c.price}</dd></div>}
        {c.turnaround && <div><dt>Usual time for one data sheet</dt><dd>{c.turnaround}</dd></div>}
        {c.since_year && <div><dt>In this work since</dt><dd>{c.since_year}</dd></div>}
        {c.proofs.length > 0 && (
          <div className="wide"><dt>Links given by the consultant</dt><dd>
            {c.proofs.map((p) => <a key={p} href={p} rel={REL} target="_blank">{shortLink(p)}</a>)}
          </dd></div>
        )}
      </dl>
      <div className="chk">
        <p className="t">What we have checked</p>
        {checks.length > 0 ? <ul>{checks.map((x) => <li key={x}>{x}</li>)}</ul> : <p>Nothing yet.</p>}
        <p className="t">What we have not checked</p>
        <p>Everything else on this card is the consultant’s own statement.</p>
      </div>
      <p className="go"><a href={c.link} rel={REL} target="_blank">{shortLink(c.link)} ↗</a></p>
    </article>
  )
}
