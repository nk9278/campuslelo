"use client"
import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react"
import type { CutoffRow } from "@/lib/cutoffData"
import CutoffCard from "./CutoffCard"

type Status = "clear" | "close" | "below" | "check"
const CLOSE_POINTS = 2      // percentile / score points
const CLOSE_RANK = 0.1      // 10% beyond the closing rank

const fieldCls = "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#024692] focus:outline-none focus:ring-2 focus:ring-[#024692]/20"

function judge(r: CutoffRow, mine: number, sec: Record<string, number>): Status {
  if (r.value == null && r.sectional.length === 0) return "check"
  const rank = r.measure === "rank"
  let overall: Status = "clear"
  if (r.value != null) {
    if (rank) overall = mine <= r.value ? "clear" : mine <= r.value * (1 + CLOSE_RANK) ? "close" : "below"
    else overall = mine >= r.value ? "clear" : mine >= r.value - CLOSE_POINTS ? "close" : "below"
  }
  if (r.sectional.length === 0 || rank) return overall
  // Sectional minimums: only judged when the user entered them
  const entered = r.sectional.filter((s) => sec[s.name] != null && !Number.isNaN(sec[s.name]))
  if (entered.length < r.sectional.length) return overall === "below" ? "below" : "check"
  const worst = r.sectional.reduce<Status>((acc, s) => {
    const v = sec[s.name]
    const st: Status = v >= s.value ? "clear" : v >= s.value - CLOSE_POINTS ? "close" : "below"
    return acc === "below" || st === "below" ? "below" : acc === "close" || st === "close" ? "close" : "clear"
  }, "clear")
  return overall === "below" || worst === "below" ? "below" : overall === "close" || worst === "close" ? "close" : "clear"
}

const GROUP_META: Record<Status, { title: string; icon: React.ElementType; cls: string; help: string }> = {
  clear: { title: "You clear the published cutoff", icon: CheckCircle2, cls: "text-emerald-700", help: "Your figure meets or beats the cutoff. For minimum percentiles this makes you eligible for the shortlist, not selected." },
  close: { title: "Close: within reach", icon: CircleDashed, cls: "text-amber-700", help: `Within ${CLOSE_POINTS} points (or 10% of the rank) of the cutoff.` },
  check: { title: "Check sectional minimums", icon: CircleDashed, cls: "text-sky-700", help: "These colleges also set sectional minimums. Enter your sectional percentiles above to check them." },
  below: { title: "Below the published cutoff", icon: XCircle, cls: "text-gray-500", help: "Your figure is under the last published cutoff." },
}

/** Enter exam, category and your percentile / score / rank; see where you stand against each published cutoff. */
export default function CutoffFinder({ rows }: { rows: CutoffRow[] }) {
  const sp = useSearchParams()
  const exams = useMemo(() => {
    const m = new Map<string, { slug: string; label: string; count: number }>()
    for (const r of rows) { const e = m.get(r.exam) ?? { slug: r.exam, label: r.examLabel, count: 0 }; e.count++; m.set(r.exam, e) }
    return [...m.values()].sort((a, b) => b.count - a.count)
  }, [rows])
  const [exam, setExam] = useState(() => exams.find((e) => e.slug === sp.get("exam"))?.slug ?? exams[0]?.slug ?? "")
  const examRows = useMemo(() => rows.filter((r) => r.exam === exam), [rows, exam])
  const categories = useMemo(() => [...new Set(examRows.map((r) => r.category))].sort(), [examRows])
  const [category, setCategory] = useState("")
  const cat = categories.includes(category) ? category : (categories.find((c) => /general|open/i.test(c)) ?? categories[0] ?? "")
  const measure = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of examRows) m.set(r.measure, (m.get(r.measure) ?? 0) + 1)
    return ([...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "percentile") as CutoffRow["measure"]
  }, [examRows])
  const sectionNames = useMemo(() => [...new Set(examRows.flatMap((r) => r.sectional.map((s) => s.name)))], [examRows])
  const [value, setValue] = useState("")
  const [sec, setSec] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const mine = parseFloat(value)
  const secNums = Object.fromEntries(Object.entries(sec).filter(([, v]) => v !== "").map(([k, v]) => [k, parseFloat(v)]))
  const results = useMemo(() => {
    if (!submitted || Number.isNaN(mine)) return null
    const pool = examRows.filter((r) => r.category === cat && (r.measure === measure || r.value == null))
    const groups: Record<Status, CutoffRow[]> = { clear: [], close: [], check: [], below: [] }
    for (const r of pool) {
      if (r.value == null && r.sectional.length === 0) continue // not comparable (e.g. composite scores)
      groups[judge(r, mine, secNums)].push(r)
    }
    const order = (a: CutoffRow, b: CutoffRow) => (measure === "rank" ? (a.value ?? 0) - (b.value ?? 0) : (b.value ?? 0) - (a.value ?? 0))
    for (const k of Object.keys(groups) as Status[]) groups[k].sort(order)
    return groups
  }, [submitted, mine, examRows, cat, measure, JSON.stringify(secNums)]) // eslint-disable-line react-hooks/exhaustive-deps

  const unit = measure === "rank" ? "Your rank" : measure === "score" ? "Your score" : "Your overall percentile"

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}
        className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-semibold text-gray-700">Exam
            <select value={exam} onChange={(e) => { setExam(e.target.value); setSubmitted(false); setSec({}) }} className={`${fieldCls} mt-1.5`}>
              {exams.map((e) => <option key={e.slug} value={e.slug}>{e.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-gray-700">Category
            <select value={cat} onChange={(e) => { setCategory(e.target.value); setSubmitted(false) }} className={`${fieldCls} mt-1.5`}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-gray-700">{unit}
            <input inputMode="decimal" value={value} onChange={(e) => { setValue(e.target.value); setSubmitted(false) }} placeholder={measure === "rank" ? "e.g. 12000" : "e.g. 92.5"} className={`${fieldCls} mt-1.5`} required />
          </label>
        </div>
        {sectionNames.length > 0 && measure !== "rank" && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-gray-500 mb-2">Sectional percentiles (optional, needed for colleges with sectional minimums)</p>
            <div className="grid gap-3 grid-cols-3">
              {sectionNames.map((n) => (
                <input key={n} inputMode="decimal" aria-label={`${n} percentile`} placeholder={n} value={sec[n] ?? ""} onChange={(e) => { setSec({ ...sec, [n]: e.target.value }); setSubmitted(false) }} className={fieldCls} />
              ))}
            </div>
          </div>
        )}
        <button type="submit" className="mt-5 w-full rounded-xl bg-[#E0170F] py-3 text-sm font-bold text-white hover:bg-[#C90D11] sm:w-auto sm:px-8">Find colleges</button>
        <p className="mt-3 text-xs text-gray-500">Compared only with published cutoffs for the same exam and category. Minimum percentiles are eligibility floors; closing cutoffs are the last admitted figure in that year.</p>
      </form>

      {results && (
        <div className="space-y-6">
          {(Object.keys(GROUP_META) as Status[]).map((k) => {
            const list = results[k]
            if (!list.length) return null
            const M = GROUP_META[k]
            return (
              <section key={k} aria-label={M.title}>
                <h2 className={`flex items-center gap-2 text-lg font-extrabold ${M.cls}`}><M.icon className="h-5 w-5" aria-hidden="true" />{M.title} <span className="text-sm font-semibold text-gray-500">({list.length})</span></h2>
                <p className="mb-3 text-xs text-gray-500">{M.help}</p>
                <div className="space-y-3">{list.map((r) => <CutoffCard key={r.id} r={r} />)}</div>
              </section>
            )
          })}
          {Object.values(results).every((l) => l.length === 0) && (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-gray-600 ring-1 ring-gray-200">No published {cat} cutoffs for this exam yet. Try another category, or ask a counsellor.</p>
          )}
        </div>
      )}
    </div>
  )
}
