import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import * as api from './api'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
const NO_LIBRARY = { saved: [], progress: {} }

export function StoreProvider({ children }) {
  const [user, setUser] = useState(api.getSession)
  const [library, setLibrary] = useState(() => (user ? api.getLibrary(user.id) : NO_LIBRARY))
  const [reviews, setReviews] = useState(api.getReviews)
  const [toast, setToast] = useState(null)
  const timer = useRef()

  const say = useCallback((text) => {
    clearTimeout(timer.current)
    setToast(text)
    timer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  // Keep other open tabs in step.
  useEffect(() => {
    const sync = () => {
      const u = api.getSession()
      setUser(u)
      setLibrary(u ? api.getLibrary(u.id) : NO_LIBRARY)
      setReviews(api.getReviews())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const value = useMemo(() => {
    const enter = (u) => {
      setUser(u)
      setLibrary(api.getLibrary(u.id))
      return u
    }
    const leave = () => {
      setUser(null)
      setLibrary(NO_LIBRARY)
      setReviews(api.getReviews())
    }
    const store = (next) => {
      try {
        api.saveLibrary(user.id, next)
        setLibrary(next)
        return true
      } catch (e) {
        say(e.message)
        return false
      }
    }
    return {
      user, library, reviews, toast, say,
      signUp: async (d) => enter(await api.signUp(d)),
      signIn: async (d) => enter(await api.signIn(d)),
      signOut: () => { api.signOut(); leave() },
      deleteAccount: () => { api.deleteAccount(user.id); leave() },
      changePassword: (a, b) => api.changePassword(user.id, a, b),
      updateProfile: (patch) => { setUser(api.updateUser(user.id, patch)); setReviews(api.getReviews()) },
      toggleSaved: (id) => {
        const has = library.saved.includes(id)
        const saved = has ? library.saved.filter((x) => x !== id) : [...library.saved, id]
        if (store({ ...library, saved })) say(has ? 'Removed from saved' : 'Saved for later')
      },
      // pct: 0-100, or null to stop tracking the course
      setProgress: (id, pct) => {
        const progress = { ...library.progress }
        if (pct === null) delete progress[id]
        else progress[id] = { pct, at: new Date().toISOString() }
        return store({ ...library, progress })
      },
      saveReview: (courseId, stars, text) => {
        api.saveReview({ courseId, userId: user.id, stars, text })
        setReviews(api.getReviews())
      },
      deleteReview: (courseId) => {
        api.deleteReview(courseId, user.id)
        setReviews(api.getReviews())
      },
    }
  }, [user, library, reviews, toast, say])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function ratingOf(reviews, courseId) {
  const mine = reviews.filter((r) => r.courseId === courseId)
  return { count: mine.length, avg: mine.length ? mine.reduce((n, r) => n + r.stars, 0) / mine.length : 0 }
}
