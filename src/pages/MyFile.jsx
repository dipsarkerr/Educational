import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import { CourseCard, Progress, Sheet, Slash, Stars } from '../components/ui'
import { byId, PATHS } from '../data/courses'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'
import { pathPct } from './Paths'

export default function MyFile() {
  useTitle('My file')
  const { user, library, reviews } = useStore()
  const tracked = Object.entries(library.progress).filter(([id]) => byId[id]).sort((a, b) => b[1].at.localeCompare(a[1].at))
  const doing = tracked.filter(([, p]) => p.pct < 100)
  const done = tracked.filter(([, p]) => p.pct === 100)
  const saved = library.saved.filter((id) => byId[id])
  const path = PATHS.find((p) => p.id === user.goal)
  const nextUp = path?.steps.find((s) => library.progress[s]?.pct !== 100)
  const mine = reviews.filter((r) => r.userId === user.id && byId[r.courseId])

  return (
    <>
      <Sheet file="Mine" right={[user.name, user.headline || `Joined ${new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`]}>
        <Slash>My file</Slash>
        <h1 className="title huge">{done.length ? `${done.length} finished. ${doing.length ? 'Keep going.' : 'What is next?'}` : doing.length ? 'You have started. Good.' : 'A clean slate'}</h1>
        {path ? (
          <div className="path-head">
            <div>
              <p className="lead">You are on the <Link to={`/paths#${path.id}`}>{path.title}</Link> path. {nextUp ? <>Next up: <b>{byId[nextUp].title}</b>.</> : 'You finished every course on it.'}</p>
              {nextUp && <Link className="btn" to={`/courses/${nextUp}`}>Open next course</Link>}
            </div>
            <div className="path-side"><p className="mono">{pathPct(path, library.progress)}% of path</p><Progress pct={pathPct(path, library.progress)} label="Path progress" /></div>
          </div>
        ) : (
          <><p className="lead">You are not following a path yet. Three questions will sort that out.</p><Link className="btn" to="/start">Find my start</Link></>
        )}
      </Sheet>

      <Sheet>
        <h2 className="title">In progress</h2>
        {doing.length ? (
          <ul className="doing">{doing.map(([id, p]) => (
            <li key={id}><Link to={`/courses/${id}`}><span className="art"><Badge course={byId[id]} /></span><strong>{byId[id].title}</strong><Progress pct={p.pct} label={byId[id].title} /><span className="mono">{p.pct}%</span></Link></li>
          ))}</ul>
        ) : <div className="empty"><p>Nothing on the go. Press Start on any course and it appears here.</p><Link className="btn ghost" to="/courses">Browse courses</Link></div>}
      </Sheet>

      <Sheet>
        <h2 className="title">Finished</h2>
        {done.length ? (
          <ul className="shelf">{done.map(([id, p]) => {
            const r = mine.find((x) => x.courseId === id)
            return <li key={id}><Link to={`/courses/${id}`}><span className="art"><Badge course={byId[id]} /></span><strong>{byId[id].title}</strong></Link><span className="muted">{new Date(p.at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>{r ? <Stars value={r.stars} /> : <Link to={`/courses/${id}#ratings`}>Rate it</Link>}</li>
          })}</ul>
        ) : <div className="empty"><p>Your finished courses line up here like trophies. The first one is the hardest.</p></div>}
      </Sheet>

      <Sheet>
        <h2 className="title">Saved for later</h2>
        {saved.length ? <div className="cards">{saved.map((id) => <CourseCard key={id} course={byId[id]} />)}</div> : <div className="empty"><p>Tap the bookmark on a course to keep it here.</p></div>}
      </Sheet>
    </>
  )
}
