import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar, Field, Sheet, Slash, Stars } from '../components/ui'
import { byId, PATHS } from '../data/courses'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

// Crop to a square and shrink, so photos stay small enough to store.
async function squarePhoto(file) {
  let bmp
  try {
    bmp = await createImageBitmap(file)
  } catch {
    throw new Error('That file did not open as an image. Try a JPG or PNG.')
  }
  const side = Math.min(bmp.width, bmp.height)
  const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 })
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 256, 256)
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 256, 256)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export default function Profile() {
  useTitle('Your profile')
  const { user, library, reviews, updateProfile, changePassword, deleteAccount, signOut, say } = useStore()
  const nav = useNavigate()
  const picker = useRef(null)
  const dialog = useRef(null)
  const [form, setForm] = useState({ name: user.name, headline: user.headline, goal: user.goal, avatar: user.avatar })
  const [errors, setErrors] = useState({})
  const [pw, setPw] = useState({ now: '', next: '' })
  const [busy, setBusy] = useState(false)
  const dirty = Object.keys(form).some((k) => form[k] !== user[k])
  const mine = reviews.filter((r) => r.userId === user.id && byId[r.courseId])
  const done = Object.values(library.progress).filter((p) => p.pct === 100).length
  const edit = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({}) }

  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const avatar = await squarePhoto(file)
      setForm((f) => ({ ...f, avatar }))
      setErrors({})
    } catch (err) { setErrors({ avatar: err.message }) }
  }
  const save = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setErrors({ name: 'Your profile needs a name.' })
    const clean = { ...form, name: form.name.trim(), headline: form.headline.trim() }
    try {
      updateProfile(clean)
      setForm(clean)
      say('Profile saved')
    } catch (err) { setErrors({ form: err.message }) }
  }
  const savePw = async (e) => {
    e.preventDefault()
    if (!pw.now) return setErrors({ now: 'Enter your current password.' })
    if (pw.next.length < 8) return setErrors({ next: 'Use at least 8 characters.' })
    setBusy(true)
    try {
      await changePassword(pw.now, pw.next)
      setPw({ now: '', next: '' })
      setErrors({})
      say('Password changed')
    } catch (err) { setErrors({ now: err.message }) }
    setBusy(false)
  }

  return (
    <>
      <Sheet file="Profile" right={['Your profile', user.email]}>
        <div className="split profile">
          <div className="id-card">
            <Avatar person={form} size={132} />
            <h1>{form.name || 'Your name'}</h1>
            <p>{form.headline || 'Add a headline to say what you are learning.'}</p>
            <dl className="specs">
              <div><dt>Finished:</dt><dd>{done}</dd></div>
              <div><dt>Rated:</dt><dd>{mine.length}</dd></div>
              <div><dt>Path:</dt><dd>{PATHS.find((p) => p.id === form.goal)?.title || 'None yet'}</dd></div>
            </dl>
          </div>
          <form onSubmit={save} noValidate>
            <Slash>Edit profile</Slash>
            <div className="photo-row">
              <button type="button" className="btn ghost small" onClick={() => picker.current.click()}>{form.avatar ? 'Change photo' : 'Upload photo'}</button>
              {form.avatar && <button type="button" className="textlink" onClick={() => setForm({ ...form, avatar: '' })}>Remove photo</button>}
              <input ref={picker} type="file" accept="image/*" hidden onChange={pick} />
            </div>
            {errors.avatar && <p className="error" role="alert">{errors.avatar}</p>}
            <Field id="name" label="Name" autoComplete="name" maxLength={60} value={form.name} onChange={edit('name')} error={errors.name} />
            <Field id="headline" label="Headline" maxLength={90} placeholder="Student, future SOC analyst" value={form.headline} onChange={edit('headline')} />
            <div className="field"><label htmlFor="goal">Path you are following</label>
              <select id="goal" value={form.goal} onChange={edit('goal')}><option value="">None yet</option>{PATHS.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
            </div>
            {errors.form && <p className="error box" role="alert">{errors.form}</p>}
            <div className="actions"><button className="btn" disabled={!dirty}>Save profile</button>{dirty && <span className="muted">You have unsaved changes.</span>}</div>
          </form>
        </div>
      </Sheet>

      <Sheet>
        <h2 className="title">Your ratings</h2>
        {mine.length ? <ul className="my-ratings">{mine.map((r) => <li key={r.courseId}><Link to={`/courses/${r.courseId}#ratings`}>{byId[r.courseId].title}</Link><Stars value={r.stars} /><p>{r.text}</p></li>)}</ul>
          : <div className="empty"><p>You have not rated anything yet. Open a course and give your verdict.</p></div>}
      </Sheet>

      <Sheet>
        <div className="split">
          <form onSubmit={savePw} noValidate>
            <h2 className="title">Password</h2>
            <input type="text" autoComplete="username" value={user.email} readOnly hidden />
            <Field id="now" label="Current password" type="password" autoComplete="current-password" value={pw.now} onChange={(e) => setPw({ ...pw, now: e.target.value })} error={errors.now} />
            <Field id="next" label="New password" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={errors.next} hint="At least 8 characters." />
            <button className="btn" disabled={busy}>Change password</button>
          </form>
          <div>
            <h2 className="title">Leave</h2>
            <p>Signing out keeps everything in this browser. Deleting your account removes your profile, progress and ratings for good.</p>
            <div className="actions">
              <button className="btn ghost" onClick={() => { nav('/'); signOut(); say('Signed out') }}>Sign out</button>
              <button className="textlink danger" onClick={() => dialog.current.showModal()}>Delete account</button>
            </div>
          </div>
        </div>
      </Sheet>

      <dialog ref={dialog} className="dialog" aria-labelledby="del-title">
        <h2 id="del-title">Delete your account?</h2>
        <p>Your profile, progress and {mine.length} {mine.length === 1 ? 'rating' : 'ratings'} will be gone. There is no undo.</p>
        <div className="actions">
          <button className="btn" onClick={() => { dialog.current.close(); nav('/'); deleteAccount(); say('Account deleted') }}>Delete account</button>
          <button className="btn ghost" autoFocus onClick={() => dialog.current.close()}>Keep it</button>
        </div>
      </dialog>
    </>
  )
}
