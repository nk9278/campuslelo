import type { SourceRef } from "@/data/mba/types"
import { seedCutoffs2026 } from "@/data/cutoffs2026"
import { checkRules, type Category as MbaCategory } from "@/data/mba/checker"
import { cutoffsData, examLabels as legacyExamLabels, streamLabels } from "@/data/cutoffs"
import { slugValue } from "@/lib/filterContent"

// ── One shape for every cutoff on the site ───────────────────────────────────
// Sources, in order of authority: database rows (/admin/cutoffs) → the sourced 2026 seed
// (src/data/cutoffs2026.ts) → the sourced MBA checker rules → the older Pune data in
// src/data/cutoffs.ts, which has no sources and is labelled "unverified" wherever it shows.

export interface CutoffRow {
  id: string
  exam: string
  examLabel: string
  examCycle: string
  admissionYear: number
  collegeName: string
  collegeSlug?: string
  city: string
  state: string
  stream: string
  program: string
  category: string
  round?: string
  kind: "closing" | "minimum"
  measure: "percentile" | "rank" | "score" | "composite"
  value: number | null
  valueText?: string
  sectional: { name: string; value: number }[]
  sources: SourceRef[]
  verified: boolean
  note?: string
}

const LABELS: Record<string, string> = {
  cat: "CAT", xat: "XAT", cmat: "CMAT", snap: "SNAP", nmat: "NMAT", mat: "MAT", atma: "ATMA", "mah-cet": "MAH MBA CET",
  "mht-cet": "MHT-CET", jee: "JEE Main", "jee-main": "JEE Main", "jee-advanced": "JEE Advanced", neet: "NEET UG",
  clat: "CLAT", gate: "GATE", cuet: "CUET",
}
export const examLabel = (slug: string) => LABELS[slug] ?? legacyExamLabels[slug] ?? slug.toUpperCase()

const STATE_OF: Record<string, string> = {
  Delhi: "Delhi", Kashipur: "Uttarakhand", "Greater Noida": "Uttar Pradesh", Noida: "Uttar Pradesh", Gurugram: "Haryana",
  Ghaziabad: "Uttar Pradesh", Lucknow: "Uttar Pradesh", Dehradun: "Uttarakhand",
}

function fromSeed(): CutoffRow[] {
  return seedCutoffs2026.map((s, i) => ({
    id: `seed-${i}`, exam: s.exam, examLabel: examLabel(s.exam), examCycle: s.examCycle, admissionYear: s.admissionYear,
    collegeName: s.collegeName, collegeSlug: s.collegeSlug, city: s.city, state: s.state, stream: s.stream, program: s.program,
    category: s.category, kind: s.kind, measure: s.measure, value: s.value, valueText: s.valueText, sectional: s.sectional,
    sources: s.sources, verified: s.sources.length > 0, note: s.note,
  }))
}

function fromChecker(): CutoffRow[] {
  const rows: CutoffRow[] = []
  for (const r of checkRules) {
    const year = Number(r.examCycle.match(/\((\d{4})/)?.[1] ?? r.examCycle.match(/20\d\d/)?.[0] ?? 0) || 2026
    const exam = /xat/i.test(r.examCycle) && !/cat/i.test(r.examCycle) ? "xat" : "cat"
    const base = {
      exam, examLabel: examLabel(exam), examCycle: r.examCycle, admissionYear: year, collegeName: r.institution,
      city: r.city, state: STATE_OF[r.city] ?? "", stream: "MBA", program: "MBA / PGDM", kind: "minimum" as const,
      sources: r.sources, verified: r.sources.length > 0, note: r.caveat,
    }
    if (r.notComparable) {
      rows.push({ ...base, id: `chk-${r.id}`, category: "General", measure: "composite", value: null, valueText: r.basis, sectional: [] })
      continue
    }
    for (const [cat, m] of Object.entries(r.minimums) as [MbaCategory, NonNullable<(typeof r.minimums)[MbaCategory]>][]) {
      const sectional = [
        ...(m.vrc != null ? [{ name: "VARC", value: m.vrc }] : []),
        ...(m.dilr != null ? [{ name: "DILR", value: m.dilr }] : []),
        ...(m.qa != null ? [{ name: "QA", value: m.qa }] : []),
      ]
      rows.push({ ...base, id: `chk-${r.id}-${slugValue(cat)}`, category: cat, measure: "percentile", value: m.overall ?? null,
        valueText: m.overall == null ? "Sectional minimums only" : undefined, sectional })
    }
  }
  return rows
}

function fromLegacy(): CutoffRow[] {
  const rows: CutoffRow[] = []
  const cats: [keyof (typeof cutoffsData)[number]["cutoffs"][number], string][] = [["open", "Open"], ["obc", "OBC"], ["sc", "SC"], ["st", "ST"]]
  for (const c of cutoffsData) {
    for (const y of c.cutoffs) {
      for (const [k, label] of cats) {
        const v = y[k]
        if (typeof v !== "number" || k === "year") continue
        rows.push({
          id: `old-${c.college_slug}-${c.exam}-${y.year}-${k}`, exam: c.exam, examLabel: examLabel(c.exam), examCycle: `${examLabel(c.exam)} ${y.year}`,
          admissionYear: y.year, collegeName: c.college_name, collegeSlug: c.college_slug, city: "Pune", state: "Maharashtra",
          stream: streamLabels[c.stream] ?? c.stream, program: "", category: label, kind: "closing",
          measure: (c.unit as CutoffRow["measure"]) ?? "percentile", value: v, sectional: [], sources: [], verified: false,
          note: "CampusLelo data without a published source attached. Confirm with the college or the counselling authority.",
        })
      }
    }
  }
  return rows
}

type Db = Record<string, unknown>
function fromDb(r: Db): CutoffRow {
  const url = (r.source_url as string) || ""
  return {
    id: `db-${r.id}`, exam: r.exam as string, examLabel: examLabel(r.exam as string), examCycle: (r.exam_cycle as string) || `${examLabel(r.exam as string)} ${r.admission_year}`,
    admissionYear: Number(r.admission_year), collegeName: r.college_name as string, collegeSlug: (r.college_slug as string) || undefined,
    city: (r.city as string) || "", state: (r.state as string) || "", stream: (r.stream as string) || "", program: (r.program as string) || "",
    category: (r.category as string) || "General", round: (r.round as string) || undefined,
    kind: ((r.kind as string) === "minimum" ? "minimum" : "closing"), measure: ((r.measure as CutoffRow["measure"]) || "percentile"),
    value: r.value == null ? null : Number(r.value), valueText: (r.value_text as string) || undefined,
    sectional: Array.isArray(r.sectional) ? (r.sectional as { name: string; value: number }[]) : [],
    sources: url ? [{ label: (r.source_label as string) || url, url, type: ((r.source_type as string) === "official" ? "official" : "secondary") as SourceRef["type"], accessed: (r.accessed as string) || "" }] : [],
    verified: !!url, note: (r.note as string) || undefined,
  }
}

const sig = (r: CutoffRow) => `${r.exam}|${r.admissionYear}|${slugValue(r.collegeName)}|${slugValue(r.category)}|${r.kind}|${r.round ?? ""}`

let cache: { at: number; rows: CutoffRow[] } | null = null

/** Every cutoff: database rows win over the built-in ones for the same exam, year, college, category and kind. */
export async function getAllCutoffs(): Promise<CutoffRow[]> {
  if (cache && Date.now() - cache.at < 5 * 60 * 1000) return cache.rows
  let db: CutoffRow[] = []
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const admin = createAdminClient()
    for (let from = 0; from < 50000; from += 1000) {
      const { data, error } = await admin.from("cutoffs").select("*").eq("status", "published").range(from, from + 999)
      if (error || !data?.length) break
      db.push(...(data as Db[]).map(fromDb))
      if (data.length < 1000) break
    }
  } catch { db = [] }
  const seen = new Set(db.map(sig))
  const rows = [...db]
  for (const r of [...fromSeed(), ...fromChecker(), ...fromLegacy()]) {
    if (!seen.has(sig(r))) { seen.add(sig(r)); rows.push(r) }
  }
  cache = { at: Date.now(), rows }
  return rows
}

/** For each college + exam + category, the most recent year only */
export function latestRows(rows: CutoffRow[]): CutoffRow[] {
  const best = new Map<string, CutoffRow>()
  for (const r of rows) {
    const k = `${r.exam}|${slugValue(r.collegeName)}|${slugValue(r.category)}|${r.kind}`
    const cur = best.get(k)
    if (!cur || r.admissionYear > cur.admissionYear) best.set(k, r)
  }
  return [...best.values()]
}

export const formatCutoff = (r: CutoffRow) =>
  r.value == null ? (r.valueText ?? "—")
    : r.measure === "rank" ? `Rank ${r.value.toLocaleString("en-IN")}`
    : r.measure === "percentile" ? `${r.value} %ile`
    : `${r.value} ${r.measure}`
