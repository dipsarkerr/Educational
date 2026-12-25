import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge'
import { Avatar, Chevron, CourseCard, courseSpecs, Sheet, Slash, Specs, StarInput, Stars } from '../components/ui'
import { byId, courses, pad, TRACKS } from '../data/courses'
import { SITE } from '../data/content'
import { ratingOf, useStore } from '../lib/store'
import useTitle from '../lib/useTitle'
import NotFound from './NotFound'

export default function Course() {
  const c = byId[useParams().id]
  return c ? <Detail key={c.id} c={c} /> : <NotFound />
}

function Detail({ c }) {
  useTitle(c.title)
  const { library, reviews, toggleSaved, setProgress, say } = useStore()
  const { avg, count } = ratingOf(reviews, c.id)
  const p = library.progress[c.id]
  const saved = library.saved.includes(c.id)
  const prev = courses[c.no - 2]
  const next = courses[c.no]
  const related = courses.filter((x) => x.track === c.track && x.id !== c.id).slice(0, 3)

  const open = () => { if (!p) setProgress(c.id, 0) }
  const finish = () => { if (setProgress(c.id, 100)) say('Marked as finished. Nice work') }

  return (
    <>
      <Sheet file={`${pad(c.no)} / ${courses.length}`} right={[TRACKS[c.track], `Checked ${SITE.checked}`]} className="course">
        {prev && <Link className="arrow left" to={`/courses/${prev.id}`} aria-label={`Previous: ${prev.title}`}><Chevron dir="left" /></Link>}
        {next && <Link className="arrow right" to={`/courses/${next.id}`} aria-label={`Next: ${next.title}`}><Chevron dir="right" /></Link>}
        <div className="slide-top">
          <div className="art big"><Badge course={c} /></div>
          <div>
            <p className="no"><b>NO.</b> / {courses.length}</p>
            <p className="numeral">{pad(c.no)}</p>
            <h1>{c.title}</h1>
            <p className="mono-sub">{c.provider}</p>
          </div>
        </div>

        <div className="slide-bottom">
          <div>
            <Specs rows={courseSpecs(c)} />
            <p className="rate">{count ? <><Stars value={avg} size={20} /> {avg.toFixed(1)} from {count} {count === 1 ? 'rating' : 'ratings'}</> : 'Not rated yet'}</p>
          </div>
          <div>
            <Slash>Why it matters</Slash>
            <p className="lead">{c.why}</p>
            <div className="actions">
              <a className="btn" href={c.url} target="_blank" rel="noreferrer" onClick={open}>{p && p.pct < 100 ? 'Continue' : 'Start'} on {c.short} ↗</a>
              <button className="btn ghost" aria-pressed={saved} onClick={() => toggleSaved(c.id)}>{saved ? 'Saved' : 'Save for later'}</button>
            </div>
          </div>
        </div>

        {p && (
          <div className="tracker">
            <label htmlFor="pct">Your progress <b>{p.pct}%</b></label>
            <input id="pct" type="range" min="0" max="100" step="5" value={p.pct} style={{ '--p': `${p.pct}%` }} onChange={(e) => setProgress(c.id, +e.target.value)} />
            {p.pct < 100 ? <button className="btn small" onClick={finish}>Mark finished</button> : <span className="chip">Finished</span>}
            <button className="textlink" onClick={() => { if (setProgress(c.id, null)) say('Stopped tracking') }}>Stop tracking</button>
          </div>
        )}

        <div className="split facts">
          <div><h2>What you will learn</h2><ul className="ticks">{c.learn.map((l) => <li key={l}>{l}</li>)}</ul></div>
          <div className="catch-box"><h2>The catch</h2><p>{c.catch}</p></div>
        </div>
      </Sheet>

      <Reviews c={c} finished={p?.pct === 100} />

      {related.length > 0 && (
        <Sheet>
          <h2 className="title">More in {TRACKS[c.track]}</h2>
          <div className="cards">{related.map((r) => <CourseCard key={r.id} course={r} />)}</div>
        </Sheet>
      )}
    </>
  )
}

function Reviews({ c, finished }) {
  const { user, reviews, saveReview, deleteReview, say } = useStore()
  const list = reviews.filter((r) => r.courseId === c.id)
  const mine = list.find((r) => r.userId === user.id)
  const [stars, setStars] = useState(mine?.stars || 0)
  const [text, setText] = useState(mine?.text || '')
  const [error, setError] = useState('')
  const { avg, count } = ratingOf(reviews, c.id)

  const submit = (e) => {
    e.preventDefault()
    if (!stars) return setError('Pick a star rating first.')
    try {
      saveReview(c.id, stars, text)
      say(mine ? 'Rating updated' : 'Rating posted')
    } catch (err) {
      setError(err.message)
    }
  }
  const remove = () => { deleteReview(c.id); setStars(0); setText(''); say('Rating deleted') }

  return (
    <Sheet id="ratings">
      <div className="split">
        <div>
          <h2 className="title">Was it any good?</h2>
          <form onSubmit={submit} className="review-form">
            <StarInput value={stars} onChange={(n) => { setStars(n); setError('') }} />
            <div className="field">
              <label htmlFor="review">What should people know? (optional)</label>
              <textarea id="review" rows="4" maxLength="600" value={text} onChange={(e) => setText(e.target.value)} placeholder="What helped, what dragged, who it suits" />
              <p className="muted">{600 - text.length} characters left{finished ? '' : '. You have not marked this finished, but you can still rate it.'}</p>
            </div>
            {error && <p className="error box" role="alert">{error}</p>}
            <div className="actions">
              <button className="btn">{mine ? 'Update rating' : 'Post rating'}</button>
              {mine && <button type="button" className="textlink" onClick={remove}>Delete rating</button>}
            </div>
          </form>
        </div>
        <div>
          {count > 0 ? (
            <>
              <div className="score">
                <strong>{avg.toFixed(1)}</strong>
                <dl>{[5, 4, 3, 2, 1].map((n) => {
                  const k = list.filter((r) => r.stars === n).length
                  return <div key={n}><dt>{n}★</dt><dd><i style={{ width: `${(k / count) * 100}%` }} /></dd><dd>{k}</dd></div>
                })}</dl>
              </div>
              <ul className="reviews">
                {list.map((r) => (
                  <li key={r.userId}>
                    <Avatar person={r} />
                    <div>
                      <p><b>{r.name}</b>{r.userId === user.id && ' (you)'} <Stars value={r.stars} /></p>
                      {r.text && <p className="review-text">{r.text}</p>}
                      <time className="muted" dateTime={r.at}>{new Date(r.at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</time>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="empty"><h3>No ratings yet</h3><p>Yours would be the first. No pressure.</p></div>
          )}
        </div>
      </div>
    </Sheet>
  )
}
