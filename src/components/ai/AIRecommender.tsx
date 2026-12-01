"use client"
import { collegeHref } from "@/lib/collegeHref"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Sparkles, Loader2, IndianRupee, Brain, Cpu, Briefcase, Stethoscope, BarChart3, Palette, Monitor,
  CheckCircle2, Target, ShieldCheck, RotateCcw, ArrowRight, Lightbulb,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { RecommendedCollege } from "@/types"

const STREAMS: { value: string; label: string; icon: React.ElementType }[] = [
  { value: "Engineering", label: "Engineering", icon: Cpu },
  { value: "MBA/Management", label: "MBA / Management", icon: Briefcase },
  { value: "Medical (MBBS)", label: "Medical (MBBS)", icon: Stethoscope },
  { value: "Commerce/BBA", label: "Commerce / BBA", icon: BarChart3 },
  { value: "Arts/Humanities", label: "Arts / Humanities", icon: Palette },
  { value: "BCA/BSc IT", label: "BCA / B.Sc IT", icon: Monitor },
]
const EXAM_TYPES = ["JEE Main/Advanced", "MHT-CET", "KCET", "UPTAC / AKTU", "NEET", "CAT", "XAT", "SNAP", "MAT/CMAT", "CUET", "CLAT", "Class 12 Merit"]
const PREFERENCES = ["Hostel", "Government College", "Strong Placements", "Research Focus", "Low Fees", "Near City"]
const BUDGETS = [
  { label: "Under ₹1L", value: 100000 },
  { label: "₹1–3L", value: 300000 },
  { label: "₹3–6L", value: 600000 },
  { label: "₹6–10L", value: 1000000 },
  { label: "₹10L+", value: 1500000 },
]

interface FormData { stream: string; budget: number; careerGoal: string; examType: string; examScore: string; preferences: string[] }
interface AIResult { colleges: RecommendedCollege[]; reasoning: string }

const lakh = (n: number) => (n === 0 ? "Free / scholarship" : `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L/yr`)

function StepLabel({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#012858] text-xs font-black text-white">{n}</span>
      <p className="text-sm font-extrabold text-gray-900">{title}{hint && <span className="ml-1.5 text-xs font-medium text-gray-400">{hint}</span>}</p>
    </div>
  )
}

/** Match score as a ring */
function Ring({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value || 0))
  return (
    <div className="relative h-14 w-14 shrink-0" aria-label={`${v}% match`}>
      <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E5E9F0" strokeWidth="3.5" />
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E0170F" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(v / 100) * 97.4} 97.4`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-[#012858]">{v}%</span>
    </div>
  )
}

export default function AIRecommender() {
  const [form, setForm] = useState<FormData>({ stream: "", budget: 300000, careerGoal: "", examType: "", examScore: "", preferences: [] })
  const [result, setResult] = useState<AIResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Prefill from the homepage finder: /ai-finder?stream=&exam=&score=&budget=
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const stream = p.get("stream"), exam = p.get("exam"), score = p.get("score"), budget = Number(p.get("budget"))
    setForm((prev) => ({
      ...prev,
      ...(stream && STREAMS.some((s) => s.value === stream) ? { stream } : {}),
      ...(exam && EXAM_TYPES.includes(exam) ? { examType: exam } : {}),
      ...(score ? { examScore: score.slice(0, 30) } : {}),
      ...(budget >= 50000 && budget <= 2500000 ? { budget } : {}),
    }))
  }, [])

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) => setForm((p) => ({ ...p, [k]: v }))
  const togglePref = (pref: string) => set("preferences", form.preferences.includes(pref) ? form.preferences.filter((p) => p !== pref) : [...form.preferences, pref])
  const done = [!!form.stream, true, !!form.examType, !!(form.careerGoal || form.preferences.length)].filter(Boolean).length

  const handleSubmit = async () => {
    if (!form.stream || !form.examType) { setError("Please choose what you want to study and your entrance exam."); return }
    setLoading(true); setError("")
    try {
      const res = await fetch("/api/ai-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, budget: form.budget.toString() }),
      })
      if (!res.ok) throw new Error("API error")
      setResult(await res.json())
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch {
      setError("Something went wrong. Please try again in a moment.")
    } finally {
      setLoading(false)
    }
  }

  // ── Results ────────────────────────────────────────────────────────────────
  if (result) {
    return (
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C90D11]">Your AI matches</p>
            <h2 className="text-xl font-extrabold text-[#012858]">{result.colleges.length} colleges for {form.stream}</h2>
            <p className="mt-0.5 text-xs text-gray-500">{form.examType}{form.examScore && ` · ${form.examScore}`} · budget {lakh(form.budget)}</p>
          </div>
          <button type="button" onClick={() => setResult(null)} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold text-gray-700 hover:border-[#012858]">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Change answers
          </button>
        </div>

        {result.reasoning && (
          <div className="flex items-start gap-3 rounded-2xl bg-blue-50/70 p-5 ring-1 ring-blue-100">
            <Brain className="mt-0.5 h-5 w-5 shrink-0 text-[#024692]" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-gray-700">{result.reasoning}</p>
          </div>
        )}

        <ul className="grid gap-4 lg:grid-cols-2">
          {result.colleges.map((college, i) => (
            <li key={i} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-lg">
              <div className="flex items-start gap-4">
                <Ring value={college.matchScore} />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C90D11]">#{i + 1} match</span>
                  <h3 className="text-base font-extrabold leading-snug text-gray-900">{college.college}</h3>
                  {college.fees && <p className="mt-1 inline-flex items-center gap-1 text-sm text-gray-600"><IndianRupee className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />Fees: <strong className="text-gray-900">{college.fees}</strong></p>}
                </div>
              </div>
              {college.reasons?.length > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {college.reasons.map((r, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{r}</li>
                  ))}
                </ul>
              )}
              {college.admissionTip && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-100"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{college.admissionTip}</p>
              )}
              <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                <Link href={collegeHref(college.slug)} className="rounded-xl bg-[#012858] py-2.5 text-center text-sm font-bold text-white hover:bg-[#024692]">View college</Link>
                <Link href="/counselling" className="rounded-xl bg-[#E0170F] py-2.5 text-center text-sm font-bold text-white hover:bg-[#C90D11]">Free counselling</Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-gray-500">AI suggestions are a starting point. Check fees, cutoffs and eligibility on each college&apos;s profile and official website before you apply.</p>
      </section>
    )
  }

  // ── Form ───────────────────────────────────────────────────────────────────
  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="space-y-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-7">
        {/* progress */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
            <span>Your profile</span><span>{done}/4 steps</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-gradient-to-r from-[#E0170F] to-[#024692] transition-all duration-500" style={{ width: `${(done / 4) * 100}%` }} />
          </div>
        </div>

        <div>
          <StepLabel n={1} title="What do you want to study?" hint="required" />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {STREAMS.map(({ value, label, icon: Icon }) => {
              const on = form.stream === value
              return (
                <button key={value} type="button" onClick={() => set("stream", value)} aria-pressed={on}
                  className={cn("flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-all",
                    on ? "border-[#012858] bg-[#012858] text-white shadow-md" : "border-gray-200 bg-white text-gray-700 hover:border-[#012858]/40 hover:bg-blue-50/50")}>
                  <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", on ? "bg-white/15" : "bg-blue-50 text-[#024692]")}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <StepLabel n={2} title="Annual budget" hint={lakh(form.budget)} />
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button key={b.label} type="button" onClick={() => set("budget", b.value)} aria-pressed={form.budget === b.value}
                className={cn("rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  form.budget === b.value ? "border-[#E0170F] bg-[#E0170F] text-white" : "border-gray-200 text-gray-700 hover:border-[#E0170F]/50")}>
                {b.label}
              </button>
            ))}
          </div>
          <input type="range" min={0} max={2500000} step={50000} value={form.budget} onChange={(e) => set("budget", Number(e.target.value))}
            aria-label="Annual budget" className="mt-4 w-full accent-[#E0170F]" />
          <div className="mt-1 flex justify-between text-xs text-gray-400"><span>Free / scholarship</span><span>₹25L/yr</span></div>
        </div>

        <div>
          <StepLabel n={3} title="Entrance exam and score" hint="exam required" />
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={form.examType} onChange={(e) => set("examType", e.target.value)} aria-label="Entrance exam"
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#024692] focus:outline-none focus:ring-2 focus:ring-[#024692]/20">
              <option value="">Select exam</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
            <input type="text" placeholder="Score, percentile or rank (e.g. 92 %ile)" value={form.examScore} onChange={(e) => set("examScore", e.target.value)} aria-label="Score or percentile"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#024692] focus:outline-none focus:ring-2 focus:ring-[#024692]/20" />
          </div>
        </div>

        <div>
          <StepLabel n={4} title="Goal and preferences" hint="optional" />
          <input type="text" placeholder="Career goal, e.g. software engineer, finance manager, doctor" value={form.careerGoal} onChange={(e) => set("careerGoal", e.target.value)} aria-label="Career goal"
            className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#024692] focus:outline-none focus:ring-2 focus:ring-[#024692]/20" />
          <div className="mt-3 flex flex-wrap gap-2">
            {PREFERENCES.map((pref) => {
              const on = form.preferences.includes(pref)
              return (
                <button key={pref} type="button" onClick={() => togglePref(pref)} aria-pressed={on}
                  className={cn("inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm transition-colors",
                    on ? "border-[#012858] bg-blue-50 font-semibold text-[#012858]" : "border-gray-200 text-gray-600 hover:border-[#012858]/40")}>
                  {on && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}{pref}
                </button>
              )
            })}
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}

        <button type="button" onClick={handleSubmit} disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#E0170F] py-3.5 text-base font-bold text-white shadow-lg shadow-red-900/15 transition-colors hover:bg-[#C90D11] disabled:opacity-60">
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Finding your best matches…</> : <><Sparkles className="h-5 w-5" aria-hidden="true" />Get my college matches</>}
        </button>
      </div>

      {/* Side panel: live summary + what you get */}
      <aside className="space-y-4 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+5rem)]">
        <div className="rounded-2xl bg-gradient-to-br from-[#012858] to-[#024692] p-5 text-white shadow-sm">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-200"><Target className="h-4 w-4" aria-hidden="true" />Your summary</p>
          <dl className="mt-3 space-y-2 text-sm">
            {[["Studying", form.stream || "—"], ["Budget", lakh(form.budget)], ["Exam", form.examType ? `${form.examType}${form.examScore ? ` · ${form.examScore}` : ""}` : "—"], ["Goal", form.careerGoal || "—"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-white/10 pb-2 last:border-0"><dt className="text-blue-200">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
          {form.preferences.length > 0 && <p className="mt-3 text-xs text-blue-100">Prefers: {form.preferences.join(", ")}</p>}
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-extrabold text-[#012858]">What you get</p>
          <ul className="mt-3 space-y-2.5 text-sm text-gray-600">
            {["A match score for each college", "Why it fits your score, budget and goals", "An admission tip for each college", "Links to profiles with fees and cutoffs"].map((t) => (
              <li key={t} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{t}</li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-1.5 border-t border-gray-100 pt-3 text-xs text-gray-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />Free, no sign-up, your answers are not stored.</p>
          <Link href="/counselling" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#C90D11] hover:underline">Prefer a person? Free counselling <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
        </div>
      </aside>
    </section>
  )
}
