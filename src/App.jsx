import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Nav } from './components/Layout'
import { useStore } from './lib/store'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Courses from './pages/Courses'
import Course from './pages/Course'
import Paths from './pages/Paths'
import MyFile from './pages/MyFile'
import Profile from './pages/Profile'
import Start from './pages/Start'
import { Blog, Post } from './pages/Blog'
import NotFound from './pages/NotFound'

function SignedIn() {
  const { user } = useStore()
  const { pathname, search } = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname + search }} />
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  const { toast } = useStore()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ScrollManager />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<Post />} />
          <Route element={<SignedIn />}>
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<Course />} />
            <Route path="/paths" element={<Paths />} />
            <Route path="/start" element={<Start />} />
            <Route path="/my-file" element={<MyFile />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <div className="toast-zone" role="status">{toast && <p className="toast">{toast}</p>}</div>
    </>
  )
}
