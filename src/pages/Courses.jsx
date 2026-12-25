import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CourseCard, Sheet, Slash } from '../components/ui'
import { courses, LEVELS, PROVIDERS, TRACKS } from '../data/courses'
import { ratingOf, useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

const TIMES = { short: ['Under 10 hours', (h) => h < 10], mid: ['10 to 30 hours', (h) => h >= 10 && h <= 30], long: ['Over 30 hours', (h) => h > 30] }

export default function Courses() {
  useTitle('Courses')
  const { reviews } = useStore()
  const [params, setParams] = useSearchParams()
  const search = useRef(null)
  const get = (k) => params.get(k) || ''
  const set = (k, v) => setParams((p) => { v ? p.set(k, v) : p.delete(k); return p }, { replace: true })

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      e.preventDefault()
      search.current.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean)
  const shown = courses.filter((c) => {
    const text = [c.title, c.provider, TRACKS[c.track], ...c.learn].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
      && (!get('track') || c.track === get('track'))
      && (!get('level') || c.level === get('level'))
      && (!get('provider') || c.short === get('provider'))
      && (!TIMES[get('time')] || TIMES[get('time')][1](c.hours))
      && (!get('proof') || c.credential !== 'None')
  })
  if (get('sort') === 'short') shown.sort((a, b) => a.hours - b.hours)
  if (get('sort') === 'rating') shown.sort((a, b) => ratingOf(reviews, b.id).avg - ratingOf(reviews, a.id).avg)
  const filtered = [...params.keys()].some((k) => k !== 'sort')

  const select = (key, label, any, options) => (
    <label className="select">{label}
      <select value={get(key)} onChange={(e) => set(key, e.target.value)}>
        {any && <option value="">{any}</option>}
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  )

  return (
    <Sheet file={`${shown.length} / ${courses.length}`} right={['All courses', 'All free to study']}>
      <Slash>Course library</Slash>
      <h1 className="title huge">Pick your next badge</h1>
      <p className="lead">Not sure? <Link to="/start">Answer three questions</Link> and get a plan.</p>

      <div className="filters">
        <label className="select search">Search
          <input ref={search} type="search" value={get('q')} onChange={(e) => set('q', e.target.value)} placeholder="Try “firewall” or “python”" />
        </label>
        {select('level', 'Level', 'Any level', LEVELS.map((l) => [l, l]))}
        {select('time', 'Time', 'Any length', Object.entries(TIMES).map(([k, v]) => [k, v[0]]))}
        {select('provider', 'Provider', 'Any provider', PROVIDERS.map((p) => [p, p]))}
        {select('sort', 'Sort', '', [['', 'Our order'], ['short', 'Shortest first'], ['rating', 'Highest rated']])}
      </div>
      <div className="tabs" role="group" aria-label="Topic">
        {[['', 'Everything'], ...Object.entries(TRACKS)].map(([k, t]) => <button key={k} aria-pressed={get('track') === k} onClick={() => set('track', k)}>{t}</button>)}
        <label className="check"><input type="checkbox" checked={!!get('proof')} onChange={(e) => set('proof', e.target.checked ? '1' : '')} /> Badge or certificate only</label>
      </div>

      <p className="sr" role="status">{shown.length} courses shown</p>
      {shown.length ? (
        <div className="cards">{shown.map((c) => <CourseCard key={c.id} course={c} />)}</div>
      ) : (
        <div className="empty">
          <h2>Nothing matches that</h2>
          <p>Try fewer filters or a broader word.</p>
          <button className="btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}
      {filtered && shown.length > 0 && <button className="btn ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
      <p className="muted">For self-paced courses with no official length, time filters and sorting use our own rough estimate.</p>
    </Sheet>
  )
}
