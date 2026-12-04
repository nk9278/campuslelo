import { NextRequest } from "next/server"

/**
 * CSRF protection for the form APIs: a browser POST is allowed only from the site's own pages.
 *
 * The request's Origin must be one of:
 *   1. the host this request was sent to (Host / X-Forwarded-Host), so the form works on any domain the
 *      site is served from: campuslelo.com, www, a staging domain, a Hostinger preview URL;
 *   2. NEXT_PUBLIC_BASE_URL or NEXT_PUBLIC_SITE_URL (and their www / non-www twin);
 *   3. any origin listed in ALLOWED_ORIGINS (comma-separated);
 *   4. localhost, for development.
 * Origins are compared exactly, so "https://campuslelo.com.evil.test" never matches "https://campuslelo.com".
 *
 * A request without an Origin header (curl, server-to-server) is allowed; the APIs have their own rate
 * limits and spam trap.
 */
export function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin")
  if (!origin) return true

  let originHost: string
  try {
    originHost = new URL(origin).host.toLowerCase()
  } catch {
    return false
  }

  // 1. Same host the request was sent to (first value if a proxy chain added several)
  const sentTo = [req.headers.get("x-forwarded-host"), req.headers.get("host")]
    .flatMap((h) => (h ? h.split(",") : []))
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
  if (sentTo.includes(originHost)) return true

  // 2 and 3. Configured origins, each with its www / non-www twin
  const configured = [process.env.NEXT_PUBLIC_BASE_URL, process.env.NEXT_PUBLIC_SITE_URL, ...(process.env.ALLOWED_ORIGINS ?? "").split(",")]
  const hosts = new Set<string>()
  for (const raw of configured) {
    const v = raw?.trim()
    if (!v) continue
    try {
      const h = new URL(/^https?:\/\//.test(v) ? v : `https://${v}`).host.toLowerCase()
      hosts.add(h)
      hosts.add(h.startsWith("www.") ? h.slice(4) : `www.${h}`)
    } catch { /* ignore a malformed entry */ }
  }
  hosts.add("campuslelo.com")
  hosts.add("www.campuslelo.com")
  if (hosts.has(originHost)) return true

  // 4. Local development on any port
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(originHost)
}
