const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function signIn(username: string, password: string) {
  const body = new URLSearchParams()
  body.append('username', username)
  body.append('password', password)

  const res = await fetch(`${BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })

  if (!res.ok) {
    const txt = await res.text()
    throw new Error(txt || 'Login failed')
  }

  const data = await res.json()
  const token = data.access_token
  if (token) localStorage.setItem('token', token)
  return token
}

export function signOut() {
  localStorage.removeItem('token')
}

export function getToken() {
  return localStorage.getItem('token')
}

export function isAuthenticated() {
  return !!getToken()
}

export function decodeToken(token: string) {
  try {
    const payload = token.split('.')[1]
    const decoded = JSON.parse(atob(payload))
    return decoded
  } catch {
    return null
  }
}

export function getUserRole() {
  const token = getToken()
  if (!token) return null
  const decoded = decodeToken(token)
  return decoded?.role || null
}

export function getUsername() {
  const token = getToken()
  if (!token) return null
  const decoded = decodeToken(token)
  return decoded?.sub || null
}

export default { signIn, signOut, getToken, isAuthenticated, getUserRole, getUsername, decodeToken }
