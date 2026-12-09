// Tell Bing (and, through IndexNow, Yandex and others; Bing also feeds ChatGPT search) that pages changed,
// so new or updated colleges, blogs and online universities are crawled within hours instead of weeks.
// Google does not use IndexNow; it reads the sitemap.

const BASE_URL = (process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com").replace(/\/$/, "")
export const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "8440033fa705e158b57e94c4c5234007"
const ENDPOINTS = ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"]

/** Only the real site pings search engines: never localhost or a staging/preview host. */
const isProductionSite = () => process.env.NODE_ENV === "production" && /^https:\/\/(www\.)?campuslelo\.com$/.test(BASE_URL)

export async function pingIndexNow(paths: string[]): Promise<{ submitted: number; results: { endpoint: string; status: number | string }[] }> {
  const urlList = [...new Set(paths.filter(Boolean).map((p) => (p.startsWith("http") ? p : `${BASE_URL}${p.startsWith("/") ? "" : "/"}${p}`)))]
  if (!urlList.length || !isProductionSite()) return { submitted: 0, results: [] }
  const payload = { host: new URL(BASE_URL).host, key: INDEXNOW_KEY, keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`, urlList }
  const results = await Promise.allSettled(ENDPOINTS.map((endpoint) =>
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000) })))
  return { submitted: urlList.length, results: results.map((r, i) => ({ endpoint: ENDPOINTS[i], status: r.status === "fulfilled" ? r.value.status : "failed" })) }
}

/** Fire-and-forget version for admin actions: never slows down or breaks a save. */
export function notifySearchEngines(paths: string[]) {
  pingIndexNow(paths).catch(() => {})
}
