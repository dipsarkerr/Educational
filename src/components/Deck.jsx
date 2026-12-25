import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from './Badge'
import { Arrow, courseSpecs, Slash, Specs } from './ui'
import { pad } from '../data/courses'

// The swipeable slides. `go` lets the hero badges jump to a slide.
export default function Deck({ courses, go }) {
  const track = useRef(null)
  const [at, setAt] = useState(0)

  const to = (i) => {
    const el = track.current
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: i * el.clientWidth, behavior: calm ? 'auto' : 'smooth' })
  }
  useEffect(() => { if (go) to(go.i) }, [go])

  return (
    <div className="deck" role="group" aria-roledescription="carousel" aria-label="Five courses to start with">
      <div className="deck-track" ref={track} onScroll={(e) => setAt(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
        {courses.map((c, i) => (
          <article className="slide" key={c.id} inert={i !== at} aria-label={`${i + 1} of ${courses.length}`}>
            <div className="slide-top">
              <div className="art big"><Badge course={c} /></div>
              <div>
                <p className="no"><b>NO.</b> / {pad(courses.length)}</p>
                <p className="numeral">{pad(i + 1)}</p>
                <h3>{c.title}</h3>
                <p className="mono-sub">{c.provider}</p>
              </div>
            </div>
            <div className="slide-bottom">
              <Specs rows={courseSpecs(c)} />
              <div>
                <Slash>Why it matters</Slash>
                <p className="lead">{c.why}</p>
                <Link className="btn" to={`/courses/${c.id}`}>Open course</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Arrow dir="left" aria-label="Previous course" disabled={at === 0} onClick={() => to(at - 1)} />
      <Arrow dir="right" aria-label="Next course" disabled={at === courses.length - 1} onClick={() => to(at + 1)} />
      <div className="dots">
        {courses.map((c, i) => <button key={c.id} aria-label={`Show ${c.title}`} aria-current={i === at} onClick={() => to(i)} />)}
      </div>
    </div>
  )
}
