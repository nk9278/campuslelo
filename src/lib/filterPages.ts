import type { College } from "@/types"
import { getAllCollegesIndia } from "@/lib/collegesData"
import { applyFilters, DEFAULT_FILTERS, facetValues, type FiltersState } from "@/lib/collegeFacets"
import { slugValue, titleFromParts, candidateKeys, pageSlugForParts, type FilterPart, type FilterContentRecord } from "@/lib/filterContent"
import { getBestPage } from "@/data/mba/bestPages"

export { pageSlugForParts }

// ── Full, static filter pages ────────────────────────────────────────────────
// Every useful filter combination gets its own URL, generated at build time:
//   /colleges/colleges-in-india                      (everything)
//   /colleges/engineering-colleges-in-india          (stream)
//   /colleges/colleges-in-noida                      (city)   /colleges/colleges-in-uttar-pradesh (state)
//   /colleges/government-engineering-colleges-in-pune (type + stream + place)
//   /colleges/mba-colleges-accepting-cat             (stream + exam)
// The pages are enumerated from the college data; combinations with too few colleges are skipped.

export interface FilterPageDef {
  slug: string
  parts: FilterPart[]
  count: number
}

const MIN_LOCAL = 2 // skip thin pages for a city/state with a single college

const clean = (s: string) => s.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").replace(/[,\s]+$/, "").trim()
export const cityOf = (c: College) => clean(facetValues(c, "cities")[0] ?? "")
export const stateOf = (c: College) => clean(facetValues(c, "states")[0] ?? "")

const part = (facet: string, value: string): FilterPart => ({ facet, value, slug: slugValue(value) })


let cache: { at: number; map: Map<string, FilterPageDef> } | null = null
const TTL = 5 * 60 * 1000

function build(list: College[]): Map<string, FilterPageDef> {
  const out = new Map<string, FilterPageDef>()
  const places: { part: FilterPart | null; match: (c: College) => boolean }[] = [{ part: null, match: () => true }]
  const cities = new Map<string, string>()
  const states = new Map<string, string>()
  for (const c of list) {
    const city = cityOf(c); if (city) cities.set(slugValue(city), city)
    const st = stateOf(c); if (st) states.set(slugValue(st), st)
  }
  for (const v of cities.values()) places.push({ part: part("city", v), match: (c) => cityOf(c) === v })
  for (const v of states.values()) places.push({ part: part("state", v), match: (c) => stateOf(c) === v })

  const streams = new Set<string>(); const types = new Set<string>(); const exams = new Set<string>()
  for (const c of list) {
    facetValues(c, "streams").forEach((s) => streams.add(s))
    facetValues(c, "types").forEach((s) => types.add(s))
    facetValues(c, "exams").forEach((s) => exams.add(s))
  }

  const add = (parts: FilterPart[], matched: College[], min: number) => {
    const slug = pageSlugForParts(parts)
    if (!slug || matched.length < min || out.has(slug)) return
    out.set(slug, { slug, parts, count: matched.length })
  }

  for (const pl of places) {
    const inPlace = list.filter(pl.match)
    const min = pl.part ? MIN_LOCAL : 1
    const base = pl.part ? [pl.part] : []
    add(base, inPlace, min)
    for (const s of streams) {
      const withStream = inPlace.filter((c) => facetValues(c, "streams").includes(s))
      add([part("stream", s), ...base], withStream, min)
      for (const t of types) {
        add([part("type", t), part("stream", s), ...base], withStream.filter((c) => c.type === t), min)
      }
    }
    for (const t of types) add([part("type", t), ...base], inPlace.filter((c) => c.type === t), min)
  }
  // Exam pages (India-wide, optionally with a stream)
  for (const e of exams) {
    const withExam = list.filter((c) => facetValues(c, "exams").includes(e))
    add([part("exam", e)], withExam, MIN_LOCAL)
    for (const s of streams) add([part("stream", s), part("exam", e)], withExam.filter((c) => facetValues(c, "streams").includes(s)), MIN_LOCAL)
  }
  return out
}

/** Every filter page, built from built-in + database colleges (all of India). Cached for 5 minutes. */
export async function filterPageMap(): Promise<Map<string, FilterPageDef>> {
  if (cache && Date.now() - cache.at < TTL) return cache.map
  const map = build(await getAllCollegesIndia())
  cache = { at: Date.now(), map }
  return map
}
export const getFilterPage = async (slug: string) => (await filterPageMap()).get(slug) ?? null
export const allFilterPageSlugs = async () => [...(await filterPageMap()).keys()]

/** A listing with fewer colleges than this is a thin page: it stays reachable but is kept out of Google (noindex) and the sitemap. */
export const MIN_INDEXABLE = 6

/**
 * The page that owns this listing's search term, when it is not the listing itself. "MBA colleges in Delhi" as a
 * listing and /best-mba-colleges-in-delhi target the same search; the dedicated best page wins, and the listing
 * points its canonical there and stays out of the sitemap, so the two never compete.
 */
export function ownerPathFor(def: FilterPageDef): string | null {
  const facets = def.parts.map((p) => p.facet).sort().join(",")
  const stream = def.parts.find((p) => p.facet === "stream")?.slug
  if (stream !== "mba" && stream !== "management") return null
  if (facets !== "stream" && facets !== "city,stream" && facets !== "state,stream") return null
  const place = def.parts.find((p) => p.facet === "city" || p.facet === "state")?.slug ?? "india"
  const path = `/best-mba-colleges-in-${place}`
  return getBestPage(path) ? path : null
}
/** Slugs of the listing pages worth indexing (enough colleges to be useful). */
export const indexableFilterPageSlugs = async () => [...(await filterPageMap()).values()].filter((d) => d.count >= MIN_INDEXABLE && !ownerPathFor(d)).map((d) => d.slug)

/** Colleges matching a page's parts */
export async function collegesForParts(parts: FilterPart[]): Promise<College[]> {
  const list = await getAllCollegesIndia()
  const g = (f: string) => parts.find((p) => p.facet === f)?.value
  const f: FiltersState = { ...DEFAULT_FILTERS }
  if (g("stream")) f.streams = [g("stream")!]
  if (g("type")) f.types = [g("type")!]
  if (g("exam")) f.exams = [g("exam")!]
  let r = applyFilters(list, f)
  if (g("city")) r = r.filter((c) => cityOf(c) === g("city"))
  if (g("state")) r = r.filter((c) => stateOf(c) === g("state"))
  return r
}

export const pageTitle = (parts: FilterPart[]) => titleFromParts(parts)

/** Pages related to this one: same place with other streams, same stream in other places */
export async function relatedPages(def: FilterPageDef, limit = 12): Promise<FilterPageDef[]> {
  const has = (d: FilterPageDef, f: string) => d.parts.find((p) => p.facet === f)?.slug
  const place = (d: FilterPageDef) => has(d, "city") ?? has(d, "state") ?? "india"
  const all = [...(await filterPageMap()).values()].filter((d) => d.slug !== def.slug)
  const sameStream = all.filter((d) => has(d, "stream") === has(def, "stream") && !has(d, "type") && !has(d, "exam") && d.parts.length <= 2)
  const samePlace = all.filter((d) => place(d) === place(def) && !has(d, "type") && !has(d, "exam"))
  return [...new Map([...samePlace, ...sameStream].map((d) => [d.slug, d])).values()].sort((a, b) => b.count - a.count).slice(0, limit)
}

/** Admin record for a page: most specific key first (server-side, used at build/ISR time) */
export async function getFilterRecord(parts: FilterPart[]): Promise<FilterContentRecord | null> {
  const keys = candidateKeys(parts)
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data } = await createAdminClient()
      .from("filter_content")
      .select("filter_key,h1,meta_title,meta_description,intro,body,faqs,updated_by,updated_at")
      .in("filter_key", keys)
      .eq("status", "published")
    const byKey = new Map((data ?? []).map((r: { filter_key: string }) => [r.filter_key, r]))
    for (const k of keys) {
      const r = byKey.get(k) as (FilterContentRecord & { updated_at?: string }) | undefined
      if (r) return { ...r, updated_on: r.updated_at ?? null, ...(k === keys[0] ? {} : { h1: null, meta_title: null, meta_description: null }) }
    }
  } catch { /* no DB / table: generated text is used */ }
  return null
}
