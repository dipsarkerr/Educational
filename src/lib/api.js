// Everything that will one day be a server call lives in this file.
// Today it reads and writes localStorage. To add a backend, keep the function
// names and return values, and replace the bodies with fetch() calls.

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('Your browser would not save this. Free up some site storage or leave private mode, then try again.')
  }
}

const USERS = 'fz.users'
const SESSION = 'fz.session'
const REVIEWS = 'fz.reviews'
const libKey = (id) => `fz.library.${id}`
const EMPTY_LIBRARY = { saved: [], progress: {} }

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const newId = () => hex(crypto.getRandomValues(new Uint8Array(12)))

// Hashed so a password never sits in storage as plain text. This is still not
// real authentication: that has to happen on a server.
async function hash(password, salt) {
  if (!crypto.subtle) throw new Error('Accounts need a secure page. Open the site on localhost or over https.')
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256))
}

const publicUser = (u) => {
  if (!u) return null
  const { salt, hash: _hash, ...rest } = u
  return rest
}
const cleanEmail = (e) => e.trim().toLowerCase()

export function getSession() {
  const id = read(SESSION, null)
  return publicUser(read(USERS, []).find((u) => u.id === id))
}

export async function signUp({ name, email, password }) {
  email = cleanEmail(email)
  if (read(USERS, []).some((u) => u.email === email)) {
    throw new Error('An account with this email already exists. Sign in instead.')
  }
  const salt = newId()
  const user = {
    id: newId(), name: name.trim(), email, headline: '', avatar: '', goal: '',
    createdAt: new Date().toISOString(), salt, hash: await hash(password, salt),
  }
  write(USERS, [...read(USERS, []), user])
  write(SESSION, user.id)
  return publicUser(user)
}

export async function signIn({ email, password }) {
  const user = read(USERS, []).find((u) => u.email === cleanEmail(email))
  if (!user || user.hash !== (await hash(password, user.salt))) {
    throw new Error('That email and password do not match an account in this browser.')
  }
  write(SESSION, user.id)
  return publicUser(user)
}

export function signOut() {
  localStorage.removeItem(SESSION)
}

export function updateUser(id, patch) {
  const users = read(USERS, []).map((u) => (u.id === id ? { ...u, ...patch } : u))
  write(USERS, users)
  return publicUser(users.find((u) => u.id === id))
}

export async function changePassword(id, current, next) {
  const user = read(USERS, []).find((u) => u.id === id)
  if (user.hash !== (await hash(current, user.salt))) throw new Error('Your current password is not right.')
  const salt = newId()
  updateUser(id, { salt, hash: await hash(next, salt) })
}

export function deleteAccount(id) {
  write(USERS, read(USERS, []).filter((u) => u.id !== id))
  write(REVIEWS, read(REVIEWS, []).filter((r) => r.userId !== id))
  localStorage.removeItem(libKey(id))
  signOut()
}

export const getLibrary = (id) => ({ ...EMPTY_LIBRARY, ...read(libKey(id), {}) })
export const saveLibrary = (id, library) => write(libKey(id), library)

// Reviews are joined to their author so a new name or photo shows everywhere.
export function getReviews() {
  const users = Object.fromEntries(read(USERS, []).map((u) => [u.id, u]))
  return read(REVIEWS, []).map((r) => ({
    ...r, name: users[r.userId]?.name ?? 'Former member', avatar: users[r.userId]?.avatar ?? '',
  }))
}

export function saveReview({ courseId, userId, stars, text }) {
  const others = read(REVIEWS, []).filter((r) => !(r.courseId === courseId && r.userId === userId))
  write(REVIEWS, [{ courseId, userId, stars, text: text.trim(), at: new Date().toISOString() }, ...others])
}

export function deleteReview(courseId, userId) {
  write(REVIEWS, read(REVIEWS, []).filter((r) => !(r.courseId === courseId && r.userId === userId)))
}
