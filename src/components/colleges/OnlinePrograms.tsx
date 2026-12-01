import Link from "next/link"
import { ArrowUpRight, BadgeCheck, Clock, GraduationCap, IndianRupee, Laptop, MessageSquare, ShieldCheck, Wifi } from "lucide-react"
import { splitSections, type OnlineProgramRow } from "@/lib/collegeContent"
import RichContent from "@/components/colleges/RichContent"

// "Online Degrees" section of a college page. Everything here comes from the admin
// (colleges.details): online_programs, online_approvals, online_url, online_content.

const LEVEL_TONE: Record<string, string> = {
  UG: "bg-blue-50 text-[#024692] ring-blue-100",
  PG: "bg-rose-50 text-[#C90D11] ring-rose-100",
  Diploma: "bg-amber-50 text-amber-700 ring-amber-100",
  Certificate: "bg-emerald-50 text-emerald-700 ring-emerald-100",
}

export default function OnlinePrograms({ shortName, programs, approvals, url, content, onEnquire, pageHref }: {
  shortName: string
  programs: OnlineProgramRow[]
  approvals?: string[]
  url?: string
  content?: string
  onEnquire: () => void
  pageHref?: string
}) {
  const levels = [...new Set(programs.map((p) => p.level).filter(Boolean))]
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200">
      {/* Header band */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-rose-50 px-4 py-5 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#024692]/10 blur-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#012858] text-white shadow-md"><Laptop className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <h2 className="text-lg font-extrabold text-[#012858] sm:text-xl">{shortName} Online Degree Programs 2026</h2>
              <p className="mt-0.5 text-sm text-gray-600">
                {programs.length} online program{programs.length === 1 ? "" : "s"}{levels.length ? ` · ${levels.join(", ")}` : ""} · study from anywhere in India
              </p>
            </div>
          </div>
          {pageHref && (
            <Link href={pageHref} className="inline-flex items-center gap-1.5 rounded-xl bg-[#012858] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#024692]">
              Full online university page <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          {url && !pageHref && (
            <a href={url} target="_blank" rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#012858] shadow-sm ring-1 ring-gray-200 transition-colors hover:ring-[#012858]/40">
              Official online portal <ArrowUpRight className="h-4 w-4 text-[#C90D11]" aria-hidden="true" />
            </a>
          )}
        </div>
        {approvals && approvals.length > 0 && (
          <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />Approvals</span>
            {approvals.map((a) => (
              <span key={a} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />{a}</span>
            ))}
          </div>
        )}
      </div>

      {/* Program cards */}
      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
        {programs.map((p, i) => (
          <article key={`${p.program}-${i}`} className="group flex flex-col rounded-2xl bg-white p-4 ring-1 ring-gray-200 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-950/5 hover:ring-[#012858]/25">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-extrabold leading-snug text-[#012858]">{p.href ? <Link href={p.href} className="hover:text-[#C90D11]">{p.program}</Link> : p.program}</h3>
              {p.level && <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${LEVEL_TONE[p.level] ?? "bg-gray-50 text-gray-700 ring-gray-200"}`}>{p.level}</span>}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              {p.duration && (
                <div className="rounded-lg bg-gray-50 px-2.5 py-2">
                  <dt className="flex items-center gap-1 text-gray-500"><Clock className="h-3.5 w-3.5" aria-hidden="true" />Duration</dt>
                  <dd className="mt-0.5 font-bold text-gray-900">{p.duration}</dd>
                </div>
              )}
              {p.fees && (
                <div className="rounded-lg bg-gray-50 px-2.5 py-2">
                  <dt className="flex items-center gap-1 text-gray-500"><IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />Total fees</dt>
                  <dd className="mt-0.5 font-bold text-gray-900">{p.fees}</dd>
                </div>
              )}
            </dl>
            {p.eligibility && (
              <p className="mt-3 flex items-start gap-1.5 text-xs text-gray-600"><GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#024692]" aria-hidden="true" /><span><strong className="text-gray-800">Eligibility:</strong> {p.eligibility}</span></p>
            )}
            {p.specializations.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {p.specializations.slice(0, 6).map((s) => <span key={s} className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#024692]">{s}</span>)}
                {p.specializations.length > 6 && <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">+{p.specializations.length - 6} more</span>}
              </div>
            )}
            <button type="button" onClick={onEnquire}
              className="mt-auto flex items-center justify-center gap-1.5 rounded-xl pt-3 text-sm font-bold text-[#C90D11] transition-colors hover:text-[#012858]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />Get fee details and guidance
            </button>
          </article>
        ))}
      </div>

      {content && (
        <div className="space-y-5 border-t border-gray-100 px-4 py-5 sm:px-6">
          {(() => {
            const { intro, sections } = splitSections(content)
            return (
              <>
                {intro && <RichContent text={intro} />}
                {sections.map((sec) => (
                  <div key={sec.id}>
                    <h3 className="mb-2 text-base font-extrabold text-[#012858]">{sec.title}</h3>
                    <RichContent text={sec.body} />
                  </div>
                ))}
              </>
            )
          })()}
        </div>
      )}

      <p className="flex items-start gap-2 border-t border-gray-100 bg-amber-50/60 px-4 py-3 text-xs text-amber-900 sm:px-6">
        <Wifi className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Before you pay, confirm the program is listed for the current session on the UGC-DEB portal (deb.ugc.ac.in). An online degree from an entitled university is treated the same as a regular degree.</span>
      </p>
    </div>
  )
}
