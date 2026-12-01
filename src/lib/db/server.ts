// Database client plus the logged-in admin, for server components, server actions and route handlers.
// Keeps the shape the app used with Supabase:  const db = await createClient(); await db.auth.getUser()
import { cookies } from "next/headers"
import bcrypt from "bcryptjs"
import { createDbClient } from "@/lib/db/client"
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions, verifySessionToken, type SessionUser } from "@/lib/auth/session"

export interface AuthError { message: string }

export async function createClient() {
  const db = createDbClient()
  const cookieStore = await cookies()

  const auth = {
    /** The admin signed in on this request, from the session cookie. */
    async getUser(): Promise<{ data: { user: SessionUser | null }; error: AuthError | null }> {
      const user = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value)
      return { data: { user }, error: user ? null : { message: "Not signed in" } }
    },

    /** Checks the email and password against profiles.password_hash and sets the session cookie. */
    async signInWithPassword({ email, password }: { email: string; password: string }): Promise<{ data: { user: SessionUser | null }; error: AuthError | null }> {
      const invalid = { data: { user: null }, error: { message: "Invalid email or password" } }
      const { data: row, error } = await db.from("profiles").select("id, email, password_hash, is_active").eq("email", email.trim().toLowerCase()).maybeSingle()
      if (error) return { data: { user: null }, error: { message: "Login is unavailable: the database could not be reached" } }
      const p = row as { id: string; email: string; password_hash: string | null; is_active: boolean } | null
      if (!p?.password_hash || !(await bcrypt.compare(password, p.password_hash))) return invalid
      if (!p.is_active) return { data: { user: null }, error: { message: "This account is disabled" } }
      const user = { id: p.id, email: p.email }
      try { cookieStore.set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions()) } catch { /* called outside an action */ }
      await db.from("profiles").update({ last_login_at: new Date().toISOString() }).eq("id", p.id)
      return { data: { user }, error: null }
    },

    async signOut(): Promise<{ error: AuthError | null }> {
      try { cookieStore.delete(SESSION_COOKIE) } catch { /* read-only context */ }
      return { error: null }
    },
  }

  return { ...db, auth }
}
