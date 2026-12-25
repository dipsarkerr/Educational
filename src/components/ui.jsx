import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from './Badge'
import { SITE } from '../data/content'
import { CREDENTIAL_TEXT, pad } from '../data/courses'
import { ratingOf, useStore } from '../lib/store'

// A "slide": pale sheet, orange top edge, corner marks, FILE tag.
export function Sheet({ file, right, id, className = '', children }) {
  return (
    <section id={id} className={`sheet ${className}`}>
      <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
      <div className="sheet-in">
        {(file || right) && (
          <header className="sheet-head">
            {file ? <FileTag>{file}</FileTag> : <span />}
            {right && <p className="sheet-meta"><b>{right[0]}</b>{right[1]}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  )
}

export const FileTag = ({ children }) => <span className="file-tag"><b>FILE</b><span>{children}</span></span>
export const Logo = () => <span className="file-tag logo"><b>{SITE.a}</b><span>{SITE.b}</span></span>
export const Slash = ({ children }) => <p className="slash">{'// '}{children}</p>

export function Specs({ rows }) {
  return (
    <dl className="specs">
      {rows.map(([k, v]) => <div key={k}><dt>{k}:</dt><dd>{v}</dd></div>)}
    </dl>
  )
}
export const courseSpecs = (c) => [['Level', c.level], ['Time', c.time], ['Cost', `$0 · ${CREDENTIAL_TEXT[c.credential]}`]]

export function Avatar({ person, size = 40 }) {
  const initials = (person.name || '?').split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase()
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {person.avatar ? <img src={person.avatar} alt="" /> : initials}
    </span>
  )
}

const STAR = 'M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.9z'
export function Stars({ value, size = 16 }) {
  return (
    <span className="stars" role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24">
            <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.500" />
            <path d={STAR} fill="currentColor" style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }} />
          </svg>
        )
      })}
    </span>
  )
}

const WORDS = ['', 'Skip it', 'Weak', 'Decent', 'Good', 'Take this']
export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <fieldset className="star-input" onMouseLeave={() => setHover(0)}>
      <legend>Your rating</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} onMouseEnter={() => setHover(n)} className={n <= shown ? 'on' : ''}>
          <input type="radio" name="stars" value={n} checked={value === n} onChange={() => onChange(n)} />
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
          <span className="sr">{n} of 5, {WORDS[n]}</span>
        </label>
      ))}
      <output>{WORDS[shown]}</output>
    </fieldset>
  )
}

export function Progress({ pct, label }) {
  return <div className="progress" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"><i style={{ width: `${pct}%` }} /></div>
}

export function CourseCard({ course }) {
  const { reviews, library, toggleSaved } = useStore()
  const { avg, count } = ratingOf(reviews, course.id)
  const saved = library.saved.includes(course.id)
  const p = library.progress[course.id]
  return (
    <article className="card">
      <div className="card-top">
        <div className="art"><Badge course={course} /></div>
        <div className="card-side">
          <span className="num">{pad(course.no)}</span>
          <button className="save" aria-pressed={saved} aria-label={`${saved ? 'Unsave' : 'Save'} ${course.title}`} onClick={() => toggleSaved(course.id)}>
            <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2h14v17.500l-7-5-7 5z" /></svg>
          </button>
        </div>
      </div>
      <h3><Link to={`/courses/${course.id}`}>{course.title}</Link></h3>
      <p className="mono-sub">{course.provider}</p>
      <Specs rows={courseSpecs(course)} />
      <footer>
        {count ? <span className="rate"><Stars value={avg} /> {avg.toFixed(1)} ({count})</span> : <span className="muted">Not rated yet</span>}
        {p && <span className="chip">{p.pct === 100 ? 'Finished' : `${p.pct}% done`}</span>}
      </footer>
    </article>
  )
}

export function Field({ label, error, hint, id, ...props }) {
  const Tag = props.rows ? 'textarea' : 'input'
  const note = error || hint
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={!!error} aria-describedby={note ? `${id}-note` : undefined} {...props} />
      {note && <p id={`${id}-note`} className={error ? 'error' : 'muted'}>{note}</p>}
    </div>
  )
}

export function Arrow({ dir, ...props }) {
  return (
    <button type="button" className={`arrow ${dir}`} {...props}>
      <Chevron dir={dir} />
    </button>
  )
}
export const Chevron = ({ dir }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d={dir === 'left' ? 'M9 2L4 7l5 5' : 'M5 2l5 5-5 5'} fill="none" stroke="currentColor" strokeWidth="2.500" /></svg>
)
