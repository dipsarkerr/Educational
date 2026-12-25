import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { PATHS } from '../data/courses'
import { SITE } from '../data/content'
import { useStore } from '../lib/store'
import { Avatar, Logo } from './ui'

export function Nav() {
  const { user } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc])

  return (
    <nav className="nav" aria-label="Main" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <Link to="/" aria-label={`${SITE.name} home`}><Logo /></Link>
      <button className="burger" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <div id="nav-links" className={open ? 'nav-links open' : 'nav-links'}>
        {user ? (
          <>
            <NavLink to="/courses">Courses</NavLink>
            <NavLink to="/paths">Paths</NavLink>
            <NavLink to="/my-file">My file</NavLink>
            <NavLink to="/blog">Blog</NavLink>
            <NavLink to="/profile" className="nav-me"><Avatar person={user} size={32} /><span>{user.name.split(' ')[0]}</span></NavLink>
          </>
        ) : (
          <>
            <Link to="/#about">About</Link>
            <Link to="/#paths">Paths</Link>
            <NavLink to="/blog">Blog</NavLink>
            <Link to="/#faq">FAQ</Link>
            <NavLink to="/login">Sign in</NavLink>
            <Link to="/signup" className="btn small">Sign up free</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <Logo />
        <p>Free cybersecurity courses, sorted by people who read the small print. Details last checked {SITE.checked}.</p>
      </div>
      <nav aria-label="Learn">
        <h2>Learn</h2>
        <Link to="/courses">All courses</Link>
        {PATHS.map((p) => <Link key={p.id} to={`/paths#${p.id}`}>{p.title}</Link>)}
      </nav>
      <nav aria-label="Site">
        <h2>Site</h2>
        <Link to="/#about">About</Link>
        <Link to="/blog">Blog</Link>
        <Link to="/#faq">FAQ</Link>
        <Link to="/profile">Your profile</Link>
      </nav>
      <p className="fine">Not affiliated with any provider listed. Course names and trademarks belong to their owners. Cover art is ours, not official badges.</p>
    </footer>
  )
}
