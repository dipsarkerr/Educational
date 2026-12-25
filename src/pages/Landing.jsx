import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import Deck from '../components/Deck'
import { Sheet, Slash } from '../components/ui'
import { PostCard } from './Blog'
import { byId, courses, FEATURED, PATHS, PROVIDERS } from '../data/courses'
import { FAQ, POSTS, SITE } from '../data/content'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

export default function Landing() {
  useTitle()
  const { user } = useStore()
  const [go, setGo] = useState(null)
  const show = (i) => {
    document.getElementById('five').scrollIntoView()
    setGo({ i })
  }
  const joinLink = user ? '/courses' : '/signup'

  return (
    <>
      <Sheet file="01 / 07" right={['Master cybersecurity', `Checked ${SITE.checked}`]} className="hero">
        <Slash>Free courses</Slash>
        <h1 className="display"><em>{courses.length} free</em> cybersecurity <br />courses</h1>
        <div className="hero-row">
          <div>
            <p className="lead">From <b>Cisco, IBM, Fortinet, Harvard</b> and <b>freeCodeCamp.</b> Real skills, honest reviews, zero dollars.</p>
            <div className="actions">
              <Link className="btn" to={joinLink}>{user ? 'Browse courses' : 'Sign up free'}</Link>
              <button className="btn ghost" onClick={() => show(0)}>See the first 5 ↓</button>
            </div>
          </div>
          <div className="strip">
            {FEATURED.map((c, i) => (
              <button key={c.id} onClick={() => show(i)} aria-label={`See ${c.title} from ${c.short}`}><Badge course={c} /></button>
            ))}
          </div>
        </div>
        <ul className="providers">
          {['Cisco', 'IBM', 'Fortinet', 'Harvard', 'freeCodeCamp', '$0'].map((p) => <li key={p}>{p}</li>)}
        </ul>
      </Sheet>

      <Sheet id="five" file="02 / 07" right={['Start with these', 'Swipe or use the arrows']}>
        <h2 className="sr">Five courses to start with</h2>
        <Deck courses={FEATURED} go={go} />
      </Sheet>

      <Sheet id="how" file="03 / 07" right={['How it works', 'Three steps']}>
        <h2 className="title">Pick. Learn. Prove it.</h2>
        <ol className="steps">
          <li><h3>Pick a course</h3><p>Filter {courses.length} courses by level, time and what you get at the end. Or answer three questions and let us pick.</p></li>
          <li><h3>Learn at the source</h3><p>We send you to the official course page. No reuploads, no affiliate maze, no “limited seats”.</p></li>
          <li><h3>Prove it</h3><p>Track your progress, collect the badge, then rate the course so the next person knows if it was worth it.</p></li>
        </ol>
      </Sheet>

      <Sheet id="about" file="04 / 07" right={['About us', 'What we do and do not do']}>
        <div className="split">
          <div>
            <h2 className="title">“Free” usually has small print. We read it.</h2>
            <p className="lead">Free course lists go stale fast. Offers close, names change, and a “free cert” turns out to be a free trial. {SITE.name} is one tidy list from {PROVIDERS.length} providers, with the catch written on every page.</p>
          </div>
          <div className="catch-demo">
            <Slash>A real one, from our list</Slash>
            <h3>{byId['portswigger-academy'].title}</h3>
            <dl className="catch">
              <dt>Why it matters</dt><dd>{byId['portswigger-academy'].why}</dd>
              <dt>The catch</dt><dd>{byId['portswigger-academy'].catch}</dd>
            </dl>
          </div>
        </div>
      </Sheet>

      <Sheet id="paths" file="05 / 07" right={['Career paths', 'A sensible order']}>
        <h2 className="title">Know the job. Skip the guesswork.</h2>
        <div className="rows">
          {PATHS.map((p) => (
            <Link key={p.id} to={`/paths#${p.id}`} className="row">
              <h3>{p.title}</h3>
              <p>{p.blurb}</p>
              <span className="row-art">{p.steps.map((s) => <Badge key={s} course={byId[s]} />)}</span>
              <span className="mono">{p.steps.length} courses</span>
            </Link>
          ))}
        </div>
      </Sheet>

      <Sheet id="blog" file="06 / 07" right={['Blog', 'Short reads, no filler']}>
        <h2 className="title">Read before you enrol</h2>
        <div className="posts">{POSTS.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} />)}</div>
        <Link className="btn ghost" to="/blog">All posts</Link>
      </Sheet>

      <Sheet id="faq" file="07 / 07" right={['FAQ', 'Asked and answered']}>
        <div className="split">
          <div>
            <h2 className="title">Fair questions</h2>
            <p className="lead">Still here? Then you have run out of excuses.</p>
            <Link className="btn" to={joinLink}>{user ? 'Browse courses' : 'Sign up free'}</Link>
          </div>
          <div className="faq">
            {FAQ.map(([q, a], i) => <details key={q} name="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </Sheet>
    </>
  )
}
