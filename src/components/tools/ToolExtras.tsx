import Link from "next/link"
import { ArrowRight, CalendarDays, Building2, CheckCircle2, GraduationCap, MapPin, TrendingUp } from "lucide-react"
import { exams } from "@/data/exams"
import { colleges as puneColleges } from "@/data/colleges"
import { noidaColleges } from "@/data/noidaColleges"
import { courses } from "@/data/courses"
import { careerPaths } from "@/data/careerPaths"
import { examLabel } from "@/lib/collegeFacets"
import { formatFeesRange } from "@/lib/utils"

// Related information under each tool, so no tool page is just a lone form:
// "How it works" steps plus data blocks that fit the tool (exams, colleges, courses or careers).
// Every figure comes from the site's own data; counts say "listed" because they cover colleges on CampusLelo.

type Block = "exams" | "mbaExams" | "colleges" | "courses" | "careers"
interface Config { steps: [string, string][]; blocks: Block[] }

const CONFIG: Record<string, Config> = {
  "/predictor": { steps: [["Pick your exam", "JEE Main, MHT-CET, NEET, CAT and more"], ["Enter your score", "Percentile, rank or marks, with your category"], ["See your matches", "Colleges grouped by your chances"]], blocks: ["exams", "colleges"] },
  "/cutoff-finder": { steps: [["Choose exam and category", "Only cutoffs for the same exam and category are compared"], ["Enter your percentile or rank", "Add CAT sectionals to check sectional minimums"], ["See where you clear", "Clear, close or below, each with its source"]], blocks: ["exams", "colleges"] },
  "/mba-cutoff-checker": { steps: [["Enter CAT sectionals", "VARC, DILR and QA percentiles"], ["Pick your category", "General, EWS, NC-OBC, SC, ST or PwD"], ["Compare with published minimums", "College by college, with the gap"]], blocks: ["mbaExams"] },
  "/mba-exam-acceptance": { steps: [["Pick an exam", "CAT, XAT, CMAT, MAT, NMAT, SNAP or MAH-CET"], ["Filter by city", "Delhi NCR, Noida, Lucknow, Dehradun and more"], ["Open the source", "Each row links to the institute's own page"]], blocks: ["mbaExams"] },
  "/my-admission-plan": { steps: [["Pick your exams and city", "The plan adapts to your choices"], ["Get your dates", "Registration, test and result dates with sources"], ["Print or save it", "A checklist you can follow week by week"]], blocks: ["mbaExams", "colleges"] },
  "/admission-deadline-tracker-2026": { steps: [["Find your exam", "Engineering, medical and MBA entrance exams"], ["Note each window", "Application, exam and result dates"], ["Confirm officially", "Dates can move; check the exam body's site"]], blocks: ["exams"] },
  "/compare": { steps: [["Pick two colleges", "Search any college on CampusLelo"], ["See facts side by side", "Fees, exams, NAAC grade, courses and hostel"], ["Ask the AI", "Optional analysis of the trade-offs"]], blocks: ["colleges"] },
  "/roi-calculator": { steps: [["Choose a course", "B.Tech, MBA, MBBS and more"], ["Add fees and costs", "Tuition, hostel and living costs"], ["See break-even", "Years to recover the cost and 10-year view"]], blocks: ["courses", "colleges"] },
  "/college-fees-calculator": { steps: [["Pick a college and course", "Annual fee and duration"], ["Apply your category", "Scholarship and fee-waiver deductions"], ["Get the total", "Full-course cost to plan your budget"]], blocks: ["colleges", "courses"] },
  "/psychometric-test": { steps: [["Answer one question at a time", "About 10 minutes, no right or wrong"], ["See your profile", "Work style plus a short reasoning check"], ["Explore what fits", "Careers and courses that match"]], blocks: ["careers", "courses"] },
  "/career-quiz": { steps: [["Rate what you enjoy", "Short statements about activities"], ["Get your interest code", "Your top interest types"], ["Explore matching paths", "Careers, courses, exams and colleges"]], blocks: ["careers", "courses"] },
  "/ai-finder": { steps: [["Tell us about you", "Stream, budget, exam score and goals"], ["AI matches colleges", "Ranked by how well they fit"], ["Shortlist and compare", "Open profiles and compare side by side"]], blocks: ["colleges", "courses"] },
  "/ai-counselor": { steps: [["Ask anything", "Colleges, exams, fees, cutoffs or careers"], ["Get instant answers", "Plain answers, with links to check"], ["Talk to a person", "Book free counselling for a second opinion"]], blocks: ["careers", "exams"] },
}

const CUTOFF_SLUG: Record<string, string> = { CAT: "cat", "JEE Main": "jee", "MHT-CET": "mht-cet", NEET: "neet", SNAP: "snap" }
const MBA_EXAMS = new Set(["CAT", "XAT", "CMAT", "MAT", "NMAT", "SNAP", "MAH MBA CET", "ATMA"])
const slim = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "")
const ALL = [...noidaColleges, ...puneColleges]

/** Colleges from each region in turn, so the strip is not one city */
function mixedColleges(n: number) {
  const a = noidaColleges.filter((c) => c.feesRange.min > 0), b = puneColleges.filter((c) => c.feesRange.min > 0)
  return Array.from({ length: n }, (_, i) => (i % 2 ? b[i >> 1] : a[i >> 1])).filter(Boolean)
}

function Section({ title, href, linkLabel, children }: { title: string; href?: string; linkLabel?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#012858]">{title}</h2>
        {href && <Link href={href} className="text-sm font-bold text-[#C90D11] hover:underline">{linkLabel ?? "View all"} →</Link>}
      </div>
      {children}
    </section>
  )
}

function ExamGrid({ mbaOnly }: { mbaOnly?: boolean }) {
  const list = exams.filter((e) => (mbaOnly ? MBA_EXAMS.has(e.name) : true)).slice(0, mbaOnly ? 6 : 9)
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((e) => {
        const accepting = ALL.filter((c) => c.entranceExams.some((x) => slim(examLabel(x)) === slim(e.name))).length
        const cut = CUTOFF_SLUG[e.name]
        const slug = e.name.toLowerCase().replace(/\s+/g, "-")
        return (
          <li key={e.id} className="flex flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-lg">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#012858] to-[#024692] text-[11px] font-black text-white">{e.name.replace(/[^A-Z]/g, "").slice(0, 4) || e.name.slice(0, 3).toUpperCase()}</span>
              <div className="min-w-0">
                <p className="font-extrabold text-gray-900">{e.name}</p>
                <p className="text-xs text-gray-500">{e.level} level · {e.streams.slice(0, 2).join(", ")}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 divide-x divide-gray-100 rounded-xl bg-gray-50 py-2.5 text-center">
              <div><p className="text-[11px] text-gray-500">Listed colleges accepting</p><p className="text-base font-extrabold text-emerald-700">{accepting || "—"}</p></div>
              <div className="px-2"><p className="text-[11px] text-gray-500">Exam date</p><p className="text-xs font-bold leading-snug text-[#024692]">{e.examDate.split("(")[0].replace(/:/, " –").trim()}</p></div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href={`/exams/${slug}`} className="rounded-lg border border-[#012858] py-2 text-center text-xs font-bold text-[#012858] hover:bg-blue-50">Exam info</Link>
              <Link href={cut ? `/cutoff-finder?exam=${cut}` : `/colleges?exam=${encodeURIComponent(e.name)}`} className="rounded-lg bg-[#E0170F] py-2 text-center text-xs font-bold text-white hover:bg-[#C90D11]">{cut ? "Check chances" : "Find colleges"}</Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function CollegeGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {mixedColleges(8).map((c) => (
        <li key={c.slug}>
          <Link href={`/colleges/${c.slug}`} className="flex h-full flex-col rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="flex items-center gap-2 text-sm font-extrabold text-[#012858]"><Building2 className="h-4 w-4 shrink-0 text-[#C90D11]" aria-hidden="true" />{c.shortName}</span>
            <span className="mt-1 line-clamp-1 text-xs text-gray-500">{c.name}</span>
            <span className="mt-2 inline-flex items-center gap-1 text-xs text-gray-600"><MapPin className="h-3 w-3" aria-hidden="true" />{c.location.split(",").slice(-2).join(",").trim()}</span>
            <span className="mt-auto pt-3 text-xs"><span className="text-gray-500">Annual fees </span><strong className="text-[#C90D11]">{formatFeesRange(c.feesRange.min, c.feesRange.max)}</strong></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function CourseGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {courses.slice(0, 8).map((c) => (
        <li key={c.slug}>
          <Link href={`/courses/${c.slug}`} className="flex h-full flex-col rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="flex items-center gap-2 text-sm font-extrabold text-[#012858]"><GraduationCap className="h-4 w-4 shrink-0 text-[#C90D11]" aria-hidden="true" />{c.name}</span>
            <span className="mt-1 line-clamp-2 text-xs text-gray-500">{c.fullName}</span>
            <span className="mt-auto flex flex-wrap gap-1.5 pt-3 text-[11px]">
              <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-[#024692]">{c.level}</span>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 font-semibold text-gray-700">{c.duration}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function CareerGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {careerPaths.slice(0, 6).map((p) => (
        <li key={p.slug}>
          <Link href={`/career-paths/${p.slug}`} className="flex h-full items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="text-2xl" aria-hidden="true">{p.icon}</span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-[#012858]">{p.title}</span>
              <span className="mt-0.5 line-clamp-2 block text-xs text-gray-600">{p.tagline}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"><TrendingUp className="h-3 w-3" aria-hidden="true" />{p.demand} demand</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Steps + related data for one tool page; renders nothing for pages without a config */
export default function ToolExtras({ current }: { current: string }) {
  const cfg = CONFIG[current]
  if (!cfg) return null
  return (
    <div className="print:hidden">
      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-6">
        <h2 className="text-lg font-extrabold text-[#012858]">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {cfg.steps.map(([t, d], i) => (
            <li key={t} className="relative flex gap-3 rounded-xl bg-gradient-to-br from-blue-50/80 to-white p-4 ring-1 ring-blue-100">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E0170F] text-sm font-black text-white">{i + 1}</span>
              <span><strong className="block text-sm text-gray-900">{t}</strong><span className="text-xs leading-relaxed text-gray-600">{d}</span></span>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />Free, no sign-up, and every figure links to its source.</p>
      </section>

      {cfg.blocks.map((b) =>
        b === "exams" ? <Section key={b} title="Top entrance exams" href="/exams" linkLabel="All exams"><ExamGrid /></Section>
        : b === "mbaExams" ? <Section key={b} title="MBA entrance exams" href="/exams?stream=MBA" linkLabel="All MBA exams"><ExamGrid mbaOnly /></Section>
        : b === "colleges" ? <Section key={b} title="Colleges to explore" href="/colleges" linkLabel="All colleges"><CollegeGrid /></Section>
        : b === "courses" ? <Section key={b} title="Popular courses" href="/courses" linkLabel="All courses"><CourseGrid /></Section>
        : <Section key={b} title="Career paths to explore" href="/career-paths" linkLabel="All career paths"><CareerGrid /></Section>,
      )}
      <p className="mt-6 flex items-center gap-1.5 text-xs text-gray-500"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />Exam dates change; confirm them on the official website. <Link href="/exams" className="ml-1 inline-flex items-center gap-0.5 font-semibold text-[#024692] hover:underline">Exam calendar <ArrowRight className="h-3 w-3" aria-hidden="true" /></Link></p>
    </div>
  )
}
