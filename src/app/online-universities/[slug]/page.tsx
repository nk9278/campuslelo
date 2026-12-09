import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Award, BookOpen, Briefcase, Calendar, CheckCircle2, ChevronRight, CreditCard, FileText, GitCompare, Globe,
  GraduationCap, HelpCircle, IndianRupee, Layers, Laptop, MapPin, MonitorCheck, ShieldCheck, ClipboardList,
} from "lucide-react"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { getOnlineUniversities, getOnlineUniversity, feeRange, inr, inrFull, place, displayName, programTypeOf } from "@/lib/onlineUniversities"
import { ONLINE_CONTAINER, UniLogo, ApprovalChips, DemoBanner, UniversityCard, programHref, compareHref, uniHref } from "@/components/online/OnlineShared"
import { OnlineSection, Markdown, OnlineSectionNav } from "@/components/online/OnlineSection"
import OnlineEnquiryButton from "@/components/online/OnlineEnquiryButton"
import { collegeHref } from "@/lib/collegeHref"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 600

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getOnlineUniversities()).filter((u) => !u.demo).map((u) => ({ slug: u.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const u = await getOnlineUniversity((await params).slug)
  if (!u) return {}
  const range = feeRange(u)
  return genMeta({
    title: `${u.name} ${ADMISSION_YEAR}: Admission, Courses, Fees & Approvals`,
    description: `${u.name}${place(u) ? ` (${place(u)})` : ""}: ${u.programs.length} online programs${range ? ` with fees from ${inr(range.min)}` : ""}. ${u.approvals.length ? `Approvals: ${u.approvals.join(", ")}. ` : ""}See course-wise fees, admission, exams and EMI.`,
    path: uniHref(u),
    keywords: [u.name.toLowerCase(), `${displayName(u).toLowerCase()} fees`, `${displayName(u).toLowerCase()} courses`, `is ${displayName(u).toLowerCase()} ugc approved`],
  })
}

export default async function OnlineUniversityPage({ params }: Props) {
  const { slug } = await params
  const all = await getOnlineUniversities()
  const u = all.find((x) => x.slug === slug)
  if (!u) notFound()

  const range = feeRange(u)
  const types = new Set(u.programs.map(programTypeOf).filter(Boolean))
  const others = all.filter((x) => x.slug !== u.slug && x.programs.some((p) => types.has(programTypeOf(p)))).slice(0, 3)
  const faqs = u.faqs.length ? u.faqs : [
    { q: `Is ${u.name} approved?`, a: u.approvals.length ? `${u.name} lists these approvals: ${u.approvals.join(", ")}. Before you pay, confirm the exact program and session on the UGC-DEB portal (deb.ugc.ac.in).` : `Check the UGC-DEB portal (deb.ugc.ac.in) for the exact program and session before you pay.` },
    { q: `How many online programs does ${displayName(u)} offer?`, a: `${u.programs.length} online program${u.programs.length === 1 ? "" : "s"} are listed here: ${u.programs.map((p) => p.name).join(", ")}.` },
    ...(range ? [{ q: `What are the fees at ${displayName(u)}?`, a: `Total program fees listed here range from ${inrFull(range.min)} to ${inrFull(range.max)}. See the courses and fees table for each program.` }] : []),
  ]

  const nav = [
    { id: "overview", label: "Overview", show: true },
    { id: "courses", label: "Courses & Fees", show: u.programs.length > 0 },
    { id: "approvals", label: "Approvals", show: true },
    { id: "admission", label: "Admission", show: Boolean(u.admission_process) },
    { id: "exams", label: "Exams", show: Boolean(u.exam_pattern || u.exam_mode) },
    { id: "lms", label: "Learning Platform", show: Boolean(u.lms_details) },
    { id: "emi", label: "EMI", show: Boolean(u.emi_available || u.emi_details) },
    { id: "placements", label: "Placements", show: Boolean(u.placement_support || u.placement_partners.length) },
    { id: "faqs", label: "FAQs", show: true },
  ].filter((n) => n.show)

  const breadcrumb = generateBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Online universities", url: "/online-universities" }, { name: u.name, url: uniHref(u) }])
  const faqSchema = generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a })))
  const facts = [
    { label: "Programs", value: String(u.programs.length), icon: Layers, tone: "bg-blue-50 text-[#024692] ring-blue-100" },
    { label: "Fees from", value: range ? inr(range.min) : "—", icon: IndianRupee, tone: "bg-rose-50 text-[#E0170F] ring-rose-100" },
    { label: "NAAC", value: u.naac_grade ?? "—", icon: Award, tone: "bg-amber-50 text-amber-600 ring-amber-100" },
    { label: "Established", value: u.established ? String(u.established) : "—", icon: Calendar, tone: "bg-emerald-50 text-emerald-600 ring-emerald-100" },
    { label: "Exams", value: u.exam_mode ?? "—", icon: MonitorCheck, tone: "bg-violet-50 text-violet-600 ring-violet-100" },
  ]

  return (
    <div className="bg-surface min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      <div className={`${ONLINE_CONTAINER} space-y-6 py-4 sm:py-6`}>
        <DemoBanner show={Boolean(u.demo)} />

        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-rose-50 shadow-sm ring-1 ring-gray-200">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#024692]/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[#E0170F]/10 blur-3xl" />
          <div className="relative px-5 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <Link href="/" className="hover:text-[#C90D11]">Home</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
              <Link href="/online-universities" className="hover:text-[#C90D11]">Online universities</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
              <span className="font-medium text-gray-800">{displayName(u)}</span>
            </nav>
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex min-w-0 items-start gap-4 sm:gap-6">
                <UniLogo u={u} size="lg" />
                <div className="min-w-0 flex-1">
                  <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#024692] shadow-sm ring-1 ring-blue-100"><Laptop className="h-3.5 w-3.5" aria-hidden="true" />Online university</span>
                  <h1 data-lead-college={u.name} data-lead-slug={`online/${u.slug}`} data-lead-courses={u.programs.map((p) => p.name).join("|")} className="text-2xl font-extrabold leading-tight tracking-tight text-[#012858] sm:text-[2.4rem]">{u.name}</h1>
                  {place(u) && <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-600"><MapPin className="h-4 w-4 text-[#E0170F]" aria-hidden="true" />{place(u)}</p>}
                  {u.tagline && <p className="mt-1.5 text-sm text-gray-600">{u.tagline}</p>}
                  {u.approvals.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />Approvals</span>
                      <ApprovalChips approvals={u.approvals} />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 lg:w-64 lg:flex-col">
                <OnlineEnquiryButton name={u.name} slug={u.slug} programs={u.programs.map((p) => p.name)} className="flex-1 lg:flex-none" />
                <div className="flex flex-1 gap-2.5 lg:flex-none">
                  <Link href={compareHref([u.slug])} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#012858] shadow-sm ring-1 ring-gray-200 hover:ring-[#012858]/40"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare</Link>
                  {u.website_url && <a href={u.website_url} target="_blank" rel="noopener noreferrer nofollow" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#012858] shadow-sm ring-1 ring-gray-200 hover:ring-[#012858]/40"><Globe className="h-4 w-4" aria-hidden="true" />Website</a>}
                </div>
                {u.brochure_url && <a href={u.brochure_url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#C90D11] hover:underline"><FileText className="h-4 w-4" aria-hidden="true" />Download brochure</a>}
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-gray-200 shadow-sm ring-1 ring-gray-200 lg:grid-cols-5">
              {facts.map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="flex items-center gap-3 bg-white p-4 last:col-span-2 lg:last:col-span-1">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{label}</p><p className="truncate text-sm font-extrabold text-[#012858]">{value}</p></div>
                </div>
              ))}
            </div>
            {u.verified_on && <p className="mt-3 text-xs text-gray-500">Fees and approvals checked on {new Date(u.verified_on).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}{u.source_url && <> from the <a href={u.source_url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-[#024692] hover:underline">official site</a></>}.</p>}
          </div>
        </section>

        <OnlineSectionNav items={nav} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <OnlineSection id="overview" title={`About ${u.name}`} icon={BookOpen}>
              {u.about ? <Markdown text={u.about} /> : <p className="text-sm text-gray-600">{u.name} offers {u.programs.length} online programs{place(u) ? ` and is based in ${place(u)}` : ""}.</p>}
              {u.highlights.length > 0 && (
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {u.highlights.map((h) => <li key={h} className="flex items-start gap-2.5 rounded-xl bg-gradient-to-br from-rose-50/70 to-blue-50/60 p-3 text-sm font-medium text-gray-800 ring-1 ring-gray-100"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />{h}</li>)}
                </ul>
              )}
              {u.college_slug && <Link href={collegeHref(u.college_slug)} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#024692] hover:underline">See the campus college page →</Link>}
            </OnlineSection>

            {u.programs.length > 0 && (
              <OnlineSection id="courses" title={`${displayName(u)} Courses & Fees 2026`} icon={IndianRupee}>
                <div className="-mx-4 overflow-x-auto sm:mx-0">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead><tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      <th className="px-3 py-3">Program</th><th className="px-3 py-3">Duration</th><th className="px-3 py-3">Specialisations</th><th className="px-3 py-3 text-right">Total fees</th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {u.programs.map((p) => (
                        <tr key={p.id} className="hover:bg-blue-50/30">
                          <td className="px-3 py-3"><Link href={programHref(u, p)} className="font-bold text-[#012858] hover:text-[#C90D11]">{p.name}</Link>{p.level && <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-600">{p.level}</span>}</td>
                          <td className="px-3 py-3 text-gray-600">{p.duration ?? "—"}</td>
                          <td className="px-3 py-3 text-gray-600">{p.specializations.length || "—"}</td>
                          <td className="px-3 py-3 text-right"><p className="font-extrabold text-gray-900">{inrFull(p.total_fees)}</p>{p.emi_from ? <p className="text-xs text-gray-500">EMI from {inrFull(p.emi_from)}/mo</p> : null}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-gray-500">Fees are for the full program as listed by the university. Exam and registration fees may be extra.</p>
              </OnlineSection>
            )}

            <OnlineSection id="approvals" title="Approvals & Recognition" icon={ShieldCheck}>
              {u.approvals.length ? <ApprovalChips approvals={u.approvals} /> : <p className="text-sm text-gray-600">Approvals not added yet.</p>}
              <p className="mt-4 text-sm leading-relaxed text-gray-600">An online degree is valid when the university is entitled by the UGC to run that exact program online for your academic session. Search the university on the UGC-DEB portal (deb.ugc.ac.in) and keep a screenshot of the listing.</p>
              {u.sample_certificate_url && (
                <figure className="mt-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u.sample_certificate_url} alt={`Sample degree certificate from ${u.name}`} className="w-full max-w-md rounded-xl ring-1 ring-gray-200" loading="lazy" />
                  <figcaption className="mt-2 text-xs text-gray-500">Sample certificate</figcaption>
                </figure>
              )}
            </OnlineSection>

            {u.admission_process && <OnlineSection id="admission" title="Admission Process 2026" icon={ClipboardList}><Markdown text={u.admission_process} /></OnlineSection>}
            {(u.exam_pattern || u.exam_mode) && <OnlineSection id="exams" title="Examination Pattern" icon={GraduationCap}>{u.exam_mode && <p className="mb-3 text-sm"><strong className="text-gray-900">Exam mode:</strong> {u.exam_mode}</p>}{u.exam_pattern && <Markdown text={u.exam_pattern} />}</OnlineSection>}
            {u.lms_details && <OnlineSection id="lms" title="Learning Platform (LMS)" icon={Laptop}><Markdown text={u.lms_details} /></OnlineSection>}
            {(u.emi_available || u.emi_details) && <OnlineSection id="emi" title="Education Loan & EMI" icon={CreditCard}><p className="text-sm text-gray-700">{u.emi_details ?? "EMI options are available. Ask the university or a counsellor for current lender terms."}</p></OnlineSection>}
            {(u.placement_support || u.placement_partners.length > 0) && (
              <OnlineSection id="placements" title="Placement Support" icon={Briefcase}>
                {u.placement_support && <Markdown text={u.placement_support} />}
                {u.placement_partners.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">Hiring partners named by the university</p><div className="flex flex-wrap gap-1.5">{u.placement_partners.map((p) => <span key={p} className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">{p}</span>)}</div></div>}
              </OnlineSection>
            )}

            <OnlineSection id="faqs" title={`${displayName(u)} FAQs`} icon={HelpCircle}>
              <div className="divide-y divide-gray-100">
                {faqs.map((f, i) => (
                  <details key={i} className="group py-3" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4"><h3 className="text-sm font-semibold text-gray-900">{f.q}</h3><span className="text-gray-400 group-open:rotate-180" aria-hidden="true">▾</span></summary>
                    <p className="mt-2 pr-8 text-sm leading-relaxed text-gray-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </OnlineSection>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 lg:sticky lg:top-[calc(var(--leadbar-h,0px)+7.5rem)]">
              <h2 className="mb-4 flex items-center gap-2 font-extrabold text-[#012858]"><span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#E0170F] to-[#024692]" aria-hidden="true" />Quick info</h2>
              <dl className="divide-y divide-gray-100 text-sm">
                {[["Location", place(u) || "—"], ["Programs", String(u.programs.length)], ["Fees", range ? (range.min === range.max ? inr(range.min) : `${inr(range.min)} – ${inr(range.max)}`) : "—"], ["NAAC", u.naac_grade ?? "—"], ["EMI", u.emi_available ? "Available" : "—"], ["Exams", u.exam_mode ?? "—"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-gray-500">{k}</dt><dd className="text-right font-semibold text-gray-900">{v}</dd></div>
                ))}
              </dl>
              <OnlineEnquiryButton name={u.name} slug={u.slug} programs={u.programs.map((p) => p.name)} className="mt-5 w-full" />
              <Link href={compareHref([u.slug])} className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-[#012858] ring-1 ring-gray-200 hover:ring-[#012858]/40"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare with others</Link>
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <section aria-labelledby="others">
            <h2 id="others" className="mb-3 text-lg font-extrabold text-[#012858]">Other universities to consider</h2>
            <div className="grid gap-4 lg:grid-cols-1">{others.map((o) => <UniversityCard key={o.id} u={o} />)}</div>
            <Link href={compareHref([u.slug, ...others.slice(0, 2).map((o) => o.slug)])} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#012858] px-5 py-3 text-sm font-bold text-white hover:bg-[#024692]"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare {displayName(u)} with these</Link>
          </section>
        )}
      </div>
    </div>
  )
}
