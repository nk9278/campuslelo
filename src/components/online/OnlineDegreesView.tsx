import Link from "next/link"
import { CheckCircle2, Clock, GitCompare, GraduationCap, Laptop, ShieldCheck, Sparkles } from "lucide-react"
import { ONLINE_PROGRAMS, type OnlineProgramType } from "@/data/onlinePrograms"
import { inrFull, displayName, type OnlineUniversity, type OnlineProgram } from "@/lib/onlineUniversities"
import { UniversityCard, DemoBanner, programHref, compareHref } from "@/components/online/OnlineShared"
import { CounsellingPromo } from "@/components/promo/PromoBanner"
import { cn } from "@/lib/utils"

const ONLINE_CONTAINER = "mx-auto max-w-[calc(var(--container-7xl)+6rem)] px-5 sm:px-8 lg:px-12"

export const ONLINE_FAQS = [
  { q: "Is an online degree valid in India?", a: "Yes, when the university is entitled by the UGC to run that program online for the session you join. Under the UGC's 2022 notification, an online degree from an entitled university is treated as equivalent to the same degree earned on campus." },
  { q: "How do I check if an online program is UGC-approved?", a: "Open the UGC-DEB portal (deb.ugc.ac.in), go to the list of higher education institutions entitled to offer online programs, and look for the university, the exact program and the academic session. If it is not listed for your session, do not pay." },
  { q: "What is the difference between online and distance learning?", a: "Online programs run on a learning platform with live or recorded classes and online exams. Distance (ODL) programs mostly use printed or digital study material with exams at a centre. Both need separate UGC-DEB entitlement." },
  { q: "Can I do an online degree while working?", a: "Yes. Online programs are designed for working learners: classes are usually on weekends or recorded, and exams are taken online with proctoring." },
  { q: "Can I get a government job or do a PhD after an online degree?", a: "An online degree from a UGC-entitled university is equivalent to a regular degree, so it is generally accepted for government jobs and higher studies. Check the specific recruitment notice or PhD admission rules as well." },
]

export default function OnlineDegreesView({ program, universities, counts, demo }: {
  program?: OnlineProgramType
  universities: { u: OnlineUniversity; matches: OnlineProgram[] }[]
  counts: Record<string, number>
  demo?: boolean
}) {
  const title = program ? `${program.label} Programs in India 2026` : "Online Degree Programs in India 2026"
  return (
    <div className="bg-surface min-h-screen">
      <div className={`${ONLINE_CONTAINER} space-y-8 py-6 sm:py-8`}>
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-rose-50 px-5 py-8 shadow-sm ring-1 ring-gray-200 sm:px-10 sm:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#024692]/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-[#E0170F]/10 blur-3xl" />
          <nav aria-label="Breadcrumb" className="relative mb-4 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#C90D11]">Home</Link><span aria-hidden="true">›</span>
            {program ? <><Link href="/online-degrees" className="hover:text-[#C90D11]">Online degrees</Link><span aria-hidden="true">›</span><span className="text-gray-800">{program.label}</span></> : <span className="text-gray-800">Online degrees</span>}
          </nav>
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#024692] shadow-sm ring-1 ring-blue-100"><Laptop className="h-3.5 w-3.5" aria-hidden="true" />Study online, from anywhere in India</span>
              <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#012858] sm:text-4xl">{title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
                {program
                  ? `${program.about} It takes ${program.duration}. Eligibility: ${program.eligibility}.`
                  : "Compare UGC-entitled online degrees from Indian universities: MBA, MCA, BBA, BCA, B.Com, MA and more. See duration, eligibility and fees, then check the approval yourself before you apply."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-emerald-700 shadow-sm ring-1 ring-emerald-100">✓ UGC-DEB check guide</span>
                <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-[#024692] shadow-sm ring-1 ring-blue-100">✓ Free counselling</span>
                <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200">✓ 2026 admissions</span>
              </div>
            </div>
            {program && (
              <dl className="grid grid-cols-2 gap-3 lg:w-72 lg:grid-cols-1">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200"><dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500"><Clock className="h-3.5 w-3.5 text-[#E0170F]" aria-hidden="true" />Duration</dt><dd className="mt-1 font-extrabold text-[#012858]">{program.duration}</dd></div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200"><dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500"><GraduationCap className="h-3.5 w-3.5 text-[#024692]" aria-hidden="true" />Level</dt><dd className="mt-1 font-extrabold text-[#012858]">{program.level === "PG" ? "Postgraduate" : "Undergraduate"}</dd></div>
              </dl>
            )}
          </div>
        </section>

        <DemoBanner show={Boolean(demo)} />

        {/* Program tiles */}
        <section aria-labelledby="programs">
          <h2 id="programs" className="mb-3 text-lg font-extrabold text-[#012858]">Browse by program</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ONLINE_PROGRAMS.map((p) => {
              const active = program?.slug === p.slug
              return (
                <li key={p.slug}>
                  <Link href={`/online-degrees/${p.slug}`} aria-current={active ? "page" : undefined}
                    className={cn("flex h-full flex-col rounded-2xl p-4 ring-1 transition-all hover:-translate-y-0.5",
                      active ? "bg-[#012858] text-white ring-[#012858]" : "bg-white text-[#012858] ring-gray-200 hover:shadow-lg hover:ring-[#012858]/25")}>
                    <span className="flex items-center justify-between">
                      <span className="font-extrabold">{p.label}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", active ? "bg-white/15 text-white" : p.level === "PG" ? "bg-rose-50 text-[#C90D11]" : "bg-blue-50 text-[#024692]")}>{p.level}</span>
                    </span>
                    <span className={cn("mt-1 text-xs", active ? "text-blue-100" : "text-gray-500")}>
                      {p.duration}{counts[p.slug] ? ` · ${counts[p.slug]} universit${counts[p.slug] === 1 ? "y" : "ies"}` : ""}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        {/* Universities */}
        <section id="universities" aria-labelledby="universities-h" className="scroll-mt-28">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <h2 id="universities-h" className="text-lg font-extrabold text-[#012858]">
              {program ? `Universities offering ${program.label}` : "Universities offering online degrees"}
            </h2>
            <Link href={program ? `/online-universities?program=${program.slug}` : "/online-universities"} className="text-sm font-bold text-[#C90D11] hover:underline">Filter all universities →</Link>
          </div>
          {universities.length > 0 ? (
            <div className="space-y-4">
              {program && (
                <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
                  <table className="w-full min-w-[560px] text-sm">
                    <caption className="px-4 pt-4 text-left text-sm font-extrabold text-[#012858]">{program.label} fees compared</caption>
                    <thead><tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-500"><th className="px-4 py-3">University</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Approvals</th><th className="px-4 py-3 text-right">Total fees</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {[...universities].sort((x, y) => (x.matches[0]?.total_fees ?? Infinity) - (y.matches[0]?.total_fees ?? Infinity)).map(({ u, matches }) => (
                        <tr key={u.id} className="hover:bg-blue-50/30">
                          <td className="px-4 py-3"><Link href={programHref(u, matches[0])} className="font-bold text-[#012858] hover:text-[#C90D11]">{displayName(u)}</Link></td>
                          <td className="px-4 py-3 text-gray-600">{matches[0].duration ?? "—"}</td>
                          <td className="px-4 py-3 text-xs text-gray-600">{u.approvals.slice(0, 3).join(", ") || "—"}</td>
                          <td className="px-4 py-3 text-right font-extrabold text-gray-900">{inrFull(matches[0].total_fees)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {universities.length > 1 && (
                    <div className="border-t border-gray-100 px-4 py-3">
                      <Link href={compareHref(universities.slice(0, 3).map((r) => r.u.slug), program.slug)} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C90D11] hover:underline"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare side by side</Link>
                    </div>
                  )}
                </div>
              )}
              {universities.map(({ u, matches }) => <UniversityCard key={u.id} u={u} matches={matches} program={program?.slug} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-gray-200">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#024692]"><Sparkles className="h-6 w-6" aria-hidden="true" /></span>
              <p className="font-extrabold text-[#012858]">We are adding verified {program ? program.label : "online"} programs</p>
              <p className="max-w-md text-sm text-gray-600">Each program is checked against the university&apos;s official site before it goes live. Meanwhile, a counsellor can tell you which UGC-entitled universities fit your budget.</p>
              <Link href="/counselling" className="mt-1 rounded-xl bg-[#E0170F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C90D11]">Talk to a counsellor, free</Link>
            </div>
          )}
        </section>

        {/* How to check validity */}
        <section id="check-ugc" className="grid scroll-mt-28 gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#012858]"><ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />How to check an online degree is valid</h2>
            <ol className="mt-4 space-y-3">
              {[
                "Open the UGC-DEB portal at deb.ugc.ac.in.",
                "Find the list of institutions entitled to offer online programs for the current academic session.",
                "Search for the university and confirm the exact program name (for example, MBA with your specialisation).",
                "Check the session: entitlement is given year by year. If your session is not listed, do not pay.",
                "Keep a screenshot of the listing with your admission documents.",
              ].map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#012858] text-xs font-bold text-white">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-6">
            <h2 className="text-lg font-extrabold text-[#012858]">Online vs distance vs regular</h2>
            <table className="mt-4 w-full text-sm">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-gray-500"><th className="pb-2 font-semibold"></th><th className="pb-2 font-semibold">Online</th><th className="pb-2 font-semibold">Distance</th><th className="pb-2 font-semibold">Regular</th></tr></thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                <tr><td className="py-2 font-semibold text-gray-900">Classes</td><td>Live + recorded</td><td>Study material</td><td>On campus</td></tr>
                <tr><td className="py-2 font-semibold text-gray-900">Exams</td><td>Online, proctored</td><td>At a centre</td><td>On campus</td></tr>
                <tr><td className="py-2 font-semibold text-gray-900">Approval</td><td>UGC-DEB</td><td>UGC-DEB</td><td>UGC / AICTE</td></tr>
                <tr><td className="py-2 font-semibold text-gray-900">Best for</td><td>Working learners</td><td>Self-study</td><td>Full-time students</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section aria-labelledby="online-faqs" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-6">
          <h2 id="online-faqs" className="text-lg font-extrabold text-[#012858]">Online degree FAQs</h2>
          <div className="mt-3 divide-y divide-gray-100">
            {ONLINE_FAQS.map((f, i) => (
              <details key={i} className="group py-3" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
                  <h3 className="text-sm font-semibold text-gray-900">{f.q}</h3>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gray-300 group-open:text-emerald-600" aria-hidden="true" />
                </summary>
                <p className="mt-2 pr-8 text-sm leading-relaxed text-gray-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <CounsellingPromo />
      </div>
    </div>
  )
}
