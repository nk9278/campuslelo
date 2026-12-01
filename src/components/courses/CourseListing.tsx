"use client"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { RotateCcw, SlidersHorizontal, X } from "lucide-react"
import type { Course } from "@/types"
import { examLabel } from "@/lib/collegeFacets"
import { courseParts } from "@/lib/courseFilters"
import { Section } from "@/components/colleges/CollegeFilters"
import CourseRowCard from "./CourseRowCard"
import CourseFilterContent from "./CourseFilterContent"

type Key = "stream" | "level" | "exam"
type Sel = Record<Key, string[]>
const GROUPS: { key: Key; title: string; defaultOpen: boolean; pick: (c: Course) => string[] }[] = [
  { key: "stream", title: "Streams", defaultOpen: true, pick: (c) => [c.stream] },
  { key: "level", title: "Level", defaultOpen: true, pick: (c) => [c.level] },
  { key: "exam", title: "Entrance Exams", defaultOpen: true, pick: (c) => c.entranceExams.map(examLabel) },
]
const EMPTY: Sel = { stream: [], level: [], exam: [] }
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** Does the course pass every group except `skip`? (several picks in one group = any of them) */
function passes(c: Course, sel: Sel, skip?: Key) {
  return GROUPS.every(({ key, pick }) => key === skip || sel[key].length === 0 || pick(c).some((v) => sel[key].some((s) => same(s, v))))
}

/** Course listing: filter sidebar (same look as the college listing), URL-synced filters, and a content box that changes with them. */
export default function CourseListing({ courses }: { courses: Course[] }) {
  const router = useRouter()
  const sp = useSearchParams()
  const [sel, setSel] = useState<Sel>(() => ({
    stream: (sp.get("stream") ?? "").split(",").filter(Boolean),
    level: (sp.get("level") ?? "").split(",").filter(Boolean),
    exam: (sp.get("exam") ?? "").split(",").filter(Boolean),
  }))
  const [mobileOpen, setMobileOpen] = useState(false)

  const apply = (next: Sel) => {
    setSel(next)
    const p = new URLSearchParams()
    for (const k of Object.keys(next) as Key[]) if (next[k].length) p.set(k, next[k].join(","))
    router.replace(p.toString() ? `/courses?${p}` : "/courses", { scroll: false })
  }
  const toggle = (k: Key, v: string) =>
    apply({ ...sel, [k]: sel[k].some((s) => same(s, v)) ? sel[k].filter((s) => !same(s, v)) : [...sel[k], v] })

  const matched = useMemo(() => courses.filter((c) => passes(c, sel)), [courses, sel])
  // A group with several picks is too broad for its own content, so only single picks feed the content box
  const parts = useMemo(() => courseParts({ stream: sel.stream.length === 1 ? sel.stream[0] : "", level: sel.level.length === 1 ? sel.level[0] : "", exam: sel.exam.length === 1 ? sel.exam[0] : "" }), [sel])

  const options = useMemo(() => {
    const out = {} as Record<Key, { value: string; count: number }[]>
    for (const { key, pick } of GROUPS) {
      const counts = new Map<string, number>()
      for (const c of courses) if (passes(c, sel, key)) for (const v of new Set(pick(c))) if (v) counts.set(v, (counts.get(v) ?? 0) + 1)
      const labels = new Set(courses.flatMap(pick).filter(Boolean))
      sel[key].forEach((s) => labels.add(s))
      out[key] = [...labels].map((value) => ({ value, count: counts.get(value) ?? 0 })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    }
    return out
  }, [courses, sel])

  const active = GROUPS.reduce((n, g) => n + sel[g.key].length, 0)
  const chips = GROUPS.flatMap((g) => sel[g.key].map((v) => ({ key: g.key, value: v })))

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false) }
    window.addEventListener("keydown", esc)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc) }
  }, [mobileOpen])

  const body = (
    <>
      {GROUPS.map(({ key, title, defaultOpen }) =>
        options[key].length < 2 && sel[key].length === 0 ? null : (
          <Section key={key} title={title} selectedCount={sel[key].length} defaultOpen={defaultOpen} options={options[key]}
            onToggle={(v) => toggle(key, v)} isOn={(v) => sel[key].some((s) => same(s, v))} />
        ),
      )}
    </>
  )
  const header = (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-[#012858]">
        <SlidersHorizontal className="h-4 w-4 text-[#C90D11]" aria-hidden="true" /> Filter By
        {active > 0 && <span className="rounded-full bg-[#E0170F] px-2 py-0.5 text-xs font-bold text-white">{active}</span>}
      </h2>
      {active > 0 && (
        <button type="button" onClick={() => apply(EMPTY)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C90D11] hover:underline">
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset all
        </button>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 py-8 sm:px-8 lg:px-12">
      {/* Full-width content box at the top; changes with the filters */}
      <CourseFilterContent parts={parts} matched={matched} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="lg:w-72 lg:shrink-0 lg:self-stretch">
          {/* Desktop: sticky panel */}
          <aside aria-label="Filter courses" className="hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+5rem)] lg:block lg:max-h-[calc(100vh-6.5rem-var(--leadbar-h,0px))] lg:overflow-y-auto [scrollbar-width:thin]">
            {header}
            <div className="mt-2">{body}</div>
          </aside>

          {/* Mobile: full-screen filter page */}
          {mobileOpen && (
            <div className="fixed inset-0 z-[120] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter courses">
              <div className="sheet-up absolute inset-0 flex h-full flex-col bg-white">
                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
                  {header}
                  <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close filters" className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700"><X className="h-5 w-5" aria-hidden="true" /></button>
                </div>
                <div className="flex-1 overflow-y-auto px-5">{body}</div>
                <div className="flex gap-3 border-t border-gray-100 px-5 py-4">
                  <button type="button" onClick={() => apply(EMPTY)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700">Reset</button>
                  <button type="button" onClick={() => setMobileOpen(false)} className="flex-[2] rounded-xl bg-[#E0170F] py-3 text-sm font-bold text-white">Show {matched.length} courses</button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-gray-200">
            <button type="button" onClick={() => setMobileOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#012858] px-4 py-2 text-sm font-bold text-white shadow-md lg:hidden">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters
              {active > 0 && <span className="rounded-full bg-[#E0170F] px-1.5 text-xs">{active}</span>}
            </button>
            <p className="text-sm text-gray-600" aria-live="polite">
              <span className="text-lg font-extrabold text-[#012858]">{matched.length}</span> {matched.length === 1 ? "course" : "courses"} found
            </p>
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Active:</span>
              {chips.map((c) => (
                <button key={c.key + c.value} type="button" onClick={() => toggle(c.key, c.value)} aria-label={`Remove filter ${c.value}`}
                  className="fade-in group inline-flex items-center gap-1.5 rounded-full bg-blue-50 py-1 pl-3 pr-2 text-xs font-bold text-[#012858] ring-1 ring-blue-100 transition-all hover:bg-[#012858] hover:text-white">
                  {c.value}<X className="h-3.5 w-3.5 rounded-full bg-white/70 p-0.5 text-[#012858] group-hover:bg-white/20 group-hover:text-white" aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={() => apply(EMPTY)} className="ml-1 text-xs font-bold text-[#C90D11] underline-offset-2 hover:underline">Clear all</button>
            </div>
          )}

          {matched.length === 0 ? (
            <div className="rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-200">
              <h3 className="text-xl font-extrabold text-[#012858]">No courses match these filters</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">Try removing a filter, or talk to a counsellor for a free shortlist.</p>
              <button type="button" onClick={() => apply(EMPTY)} className="mt-6 rounded-xl bg-[#E0170F] px-6 py-3 text-sm font-bold text-white hover:bg-[#C90D11]">Clear all filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {matched.map((course) => <CourseRowCard key={course.slug} course={course} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
