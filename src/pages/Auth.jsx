import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Badge from '../components/Badge'
import { Field, Sheet, Slash } from '../components/ui'
import { byId, courses, FEATURED } from '../data/courses'
import { useStore } from '../lib/store'
import useTitle from '../lib/useTitle'

export default function Auth({ mode }) {
  const isNew = mode === 'signup'
  useTitle(isNew ? 'Sign up' : 'Sign in')
  const { user, signIn, signUp, say } = useStore()
  const from = useLocation().state?.from
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from || (isNew ? '/start' : '/courses')} replace />

  const wanted = byId[from?.match(/^\/courses\/([^?]+)/)?.[1]]
  const field = (key) => ({
    id: key, value: form[key], error: errors[key],
    onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: '', form: '' }) },
  })

  const submit = async (e) => {
    e.preventDefault()
    const bad = {}
    if (isNew && !form.name.trim()) bad.name = 'Enter the name you want on your profile.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) bad.email = 'Enter a full email address, like sam@example.com.'
    if (isNew && form.password.length < 8) bad.password = 'Use at least 8 characters.'
    if (!isNew && !form.password) bad.password = 'Enter your password.'
    setErrors(bad)
    const first = Object.keys(bad)[0]
    if (first) return document.getElementById(first).focus()
    setBusy(true)
    try {
      const u = await (isNew ? signUp(form) : signIn(form))
      say(isNew ? `Account created. Hi, ${u.name.split(' ')[0]}` : `Signed in. Hi again, ${u.name.split(' ')[0]}`)
    } catch (err) {
      setErrors({ form: err.message })
      setBusy(false)
    }
  }

  return (
    <Sheet file={isNew ? 'New' : 'Open'} right={['Members area', 'Costs nothing']}>
      <div className="split auth">
        <div>
          <Slash>{isNew ? 'Sign up' : 'Sign in'}</Slash>
          <h1 className="title huge">{isNew ? 'Open your file' : 'Welcome back'}</h1>
          <p className="lead">
            {wanted ? <>Sign {isNew ? 'up' : 'in'} to open <b>{wanted.title}</b>.</>
              : isNew ? <>One free account gets you all {courses.length} courses, progress tracking and ratings.</>
              : 'Your courses are where you left them.'}
          </p>
          <div className="strip">{FEATURED.map((c) => <span key={c.id}><Badge course={c} /></span>)}</div>
        </div>
        <form className="panel" onSubmit={submit} noValidate>
          {isNew && <Field label="Name" autoComplete="name" maxLength={60} {...field('name')} />}
          <Field label="Email" type="email" autoComplete="email" {...field('email')} />
          <div className="with-toggle">
            <Field label="Password" type={show ? 'text' : 'password'} autoComplete={isNew ? 'new-password' : 'current-password'} hint={isNew ? 'At least 8 characters.' : ''} {...field('password')} />
            <button type="button" className="textlink" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} password</button>
          </div>
          {errors.form && <p className="error box" role="alert">{errors.form}</p>}
          <button className="btn wide" disabled={busy}>{busy ? 'One moment…' : isNew ? 'Create account' : 'Sign in'}</button>
          <p>{isNew ? 'Already have an account?' : 'New here?'} <Link to={isNew ? '/login' : '/signup'} state={{ from }}>{isNew ? 'Sign in' : 'Sign up free'}</Link></p>
          <p className="muted">Preview version: accounts are stored in this browser only. Do not reuse a password you care about.</p>
        </form>
      </div>
    </Sheet>
  )
}
