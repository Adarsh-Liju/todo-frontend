import axios from 'axios'

const TOKEN_KEY = 'access_token'

interface JWTPayload {
  sub: string  // user email
  exp: number  // unix timestamp
}

function decodePayload(token: string): JWTPayload | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    return JSON.parse(atob(payload)) as JWTPayload
  } catch {
    return null
  }
}

function isExpired(token: string): boolean {
  const payload = decodePayload(token)
  if (!payload) return true
  return Date.now() >= payload.exp * 1000
}

export function getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  if (isExpired(token)) {
    localStorage.removeItem(TOKEN_KEY)
    return null
  }
  return token
}

export function getUser(): string | null {
  const token = getToken()
  if (!token) return null
  return decodePayload(token)?.sub ?? null
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export async function login(username: string, password: string): Promise<string> {
  const params = new URLSearchParams()
  params.set('grant_type', 'password')
  params.set('username', username)
  params.set('password', password)

  const res = await axios.post<{ access_token: string; token_type: string }>(
    `${import.meta.env.VITE_API_URL || '/api'}/auth/login`,
    params,
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  )

  localStorage.setItem(TOKEN_KEY, res.data.access_token)
  return res.data.access_token
}
