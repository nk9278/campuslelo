import type { College } from "@/types"
import { scrubCollege } from "@/lib/verified"
import { mapRowToCollege } from "@/lib/collegeMapper"
import { colleges as puneColleges } from "@/data/colleges"
import { noidaColleges } from "@/data/noidaColleges"

const PAGE_SIZE = 1000 // Supabase returns at most 1000 rows per request

/** Every published college in the database (all of India), fetched in pages. Empty when the DB is unreachable. */
export async function fetchPublishedColleges(): Promise<College[]> {
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const admin = createAdminClient()
    const out: College[] = []
    for (let from = 0; from < 50000; from += PAGE_SIZE) {
      const { data, error } = await admin
        .from("colleges")
        .select("*")
        .eq("status", "published")
        .order("name")
        .range(from, from + PAGE_SIZE - 1)
      if (error || !data || data.length === 0) break
      out.push(...(data as Record<string, unknown>[]).map((r, i) => scrubCollege(mapRowToCollege(r, from + i))))
      if (data.length < PAGE_SIZE) break
    }
    return out
  } catch {
    return []
  }
}

export const builtInColleges = (): College[] => [
  ...puneColleges,
  ...noidaColleges.filter((n) => !puneColleges.some((p) => p.slug === n.slug)),
]

let cache: { at: number; list: College[] } | null = null
const TTL = 5 * 60 * 1000

/** Drop the in-memory list so the next request reads fresh rows (called after an admin edit). */
export function clearCollegesCache(): void {
  cache = null
}

/** Built-in colleges plus every published database college; a database row wins over a built-in one with the same slug. */
export async function getAllCollegesIndia(): Promise<College[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.list
  const db = await fetchPublishedColleges()
  const dbSlugs = new Set(db.map((c) => c.slug))
  const dbNames = new Set(db.map((c) => c.name.toLowerCase().trim()))
  const list = [...db, ...builtInColleges().filter((c) => !dbSlugs.has(c.slug) && !dbNames.has(c.name.toLowerCase().trim()))]
  cache = { at: Date.now(), list }
  return list
}
