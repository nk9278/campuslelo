// Signed session cookie for the admin panel (replaces Supabase Auth sessions).
// Token = base64url(JSON { uid, email, exp }) + "." + base64url(HMAC-SHA256(payload, AUTH_SECRET)).
// Uses Web Crypto only, so it runs in route handlers, server actions and the proxy alike.

export const SESSION_COOKIE = "cl_session"
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

export interface SessionUser { id: string; email: string }

const enc = new TextEncoder()

function secret(): string {
  const s = process.env.AUTH_SECRET
  if (s && s.length >= 32) return s
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (at least 32 characters)")
  return "dev-only-insecure-secret-change-me-0123456789"
}

const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ""
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

async function sign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)))
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ uid: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE })))
  return `${payload}.${await sign(payload)}`
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token || !token.includes(".")) return null
  const [payload, sig] = token.split(".")
  try {
    if (!safeEqual(sig, await sign(payload))) return null
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as { uid?: string; email?: string; exp?: number }
    if (!data.uid || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null
    return { id: data.uid, email: data.email ?? "" }
  } catch {
    return null
  }
}

export const sessionCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
})
