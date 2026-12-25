import { Link } from 'react-router-dom'
import Badge from '../components/Badge'
import { Progress, Sheet, Slash } from '../components/ui'
import { byId, pad, PATHS } from '../data/courses'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

export const pathPct = (path, progress) => Math.round(path.steps.reduce((n, s) => n + (progress[s]?.pct || 0), 0) / path.steps.length)

export default function Paths() {
  useTitle('Career paths')
  const { user, library, updateProfile, say } = useStore()
  const follow = (p) => {
    try {
      updateProfile({ goal: p.id })
      say(`Following: ${p.title}`)
    } catch (e) { say(e.message) }
  }
  return (
    <>
      <Sheet file={`${PATHS.length} paths`} right={['Career paths', 'Take them in order']}>
        <Slash>Paths</Slash>
        <h1 className="title huge">Four routes, no detours</h1>
        <p className="lead">Follow one and it shows up in your file. Switch whenever you like.</p>
      </Sheet>
      {PATHS.map((p) => {
        const pct = pathPct(p, library.progress)
        const on = user.goal === p.id
        return (
          <Sheet key={p.id} id={p.id}>
            <div className="path-head">
              <div><h2 className="title">{p.title}</h2><p className="lead">{p.blurb}</p></div>
              <div className="path-side">
                <p className="mono">{pct}% done</p><Progress pct={pct} label={`${p.title} progress`} />
                {on ? <span className="chip">Following</span> : <button className="btn small" onClick={() => follow(p)}>Follow this path</button>}
              </div>
            </div>
            <ol className="path-steps">
              {p.steps.map((s, i) => {
                const c = byId[s]
                const done = library.progress[s]?.pct
                return (
                  <li key={s}><Link to={`/courses/${s}`}>
                    <span className="art"><Badge course={c} /></span>
                    <span className="num">{pad(i + 1)}</span>
                    <strong>{c.title}</strong>
                    <span className="mono-sub">{done === 100 ? 'Finished' : done >= 0 ? `${done}% done` : c.time}</span>
                  </Link></li>
                )
              })}
            </ol>
          </Sheet>
        )
      })}
    </>
  )
}
