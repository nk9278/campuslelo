import { NextRequest } from "next/server"

/**
 * CSRF protection: verify the Origin header matches the site's own origin.
 * Blocks cross-site POST requests that carry cookies/credentials.
 *
 * Returns true when the request is safe to process.
 * Returns false when the origin is unrecognised and the request should be rejected.
 */
export function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin")

  // No Origin header — direct server-to-server call (cURL, Postman, server action).
  if (!origin) return true

  const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "https://campuslelo.com").replace(/\/$/, "")

  // Derive www / non-www sibling automatically
  let sibling = ""
  if (base.includes("://www.")) {
    sibling = base.replace("://www.", "://")
  } else {
    sibling = base.replace("://", "://www.")
  }

  // Allow any localhost port for local development
  if (/^https?:\/\/localhost(:\d+)?$/.test(origin)) return true

  const allowed = [base, sibling]
  if (allowed.includes(origin)) return true

  // Same-origin request on whatever domain the site is served from (e.g. the hosting
  // preview domain before the real domain is connected): Origin host equals the request host.
  let originHost = ""
  try {
    originHost = new URL(origin).host.toLowerCase()
  } catch {
    return false
  }
  const requestHosts = [req.headers.get("x-forwarded-host"), req.headers.get("host")]
    .flatMap((h) => (h ? h.split(",") : []))
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)

  return requestHosts.includes(originHost)
}
