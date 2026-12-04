import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookOpen, Briefcase, ChevronRight, Clock, CreditCard, GitCompare, GraduationCap, HelpCircle, IndianRupee, Layers, ListChecks, ShieldCheck, Users } from "lucide-react"
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from "@/lib/seo"
import { safeJsonLd } from "@/lib/jsonld"
import { getOnlineUniversities, inr, inrFull, displayName, programTitle, programTypeOf, programsOfType } from "@/lib/onlineUniversities"
import { onlineProgramBySlug } from "@/data/onlinePrograms"
import { ONLINE_CONTAINER, UniLogo, ApprovalChips, DemoBanner, uniHref, programHref, compareHref } from "@/components/online/OnlineShared"
import { OnlineSection, Markdown, OnlineSectionNav } from "@/components/online/OnlineSection"
import OnlineEnquiryButton from "@/components/online/OnlineEnquiryButton"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 600

interface Props { params: Promise<{ slug: string; program: string }> }

export async function generateStaticParams() {
  return (await getOnlineUniversities()).filter((u) => !u.demo).flatMap((u) => u.programs.map((p) => ({ slug: u.slug, program: p.slug })))
}

async function load(slug: string, program: string) {
  const all = await getOnlineUniversities()
  const u = all.find((x) => x.slug === slug)
  const p = u?.programs.find((x) => x.slug === program)
  return { all, u, p }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, program } = await params
  const { u, p } = await load(slug, program)
  if (!u || !p) return {}
  return genMeta({
    title: `${programTitle(u, p)} ${ADMISSION_YEAR}: Fees, Eligibility, Syllabus & Admission`,
    description: `${p.name} at ${u.name}: ${p.duration ?? ""}${p.total_fees ? `, total fees ${inrFull(p.total_fees)}` : ""}. ${p.eligibility ? `Eligibility: ${p.eligibility}. ` : ""}${p.specializations.length ? `${p.specializations.length} specialisations. ` : ""}Compare with other universities.`,
    path: programHref(u, p),
    keywords: [`${displayName(u).toLowerCase()} ${p.name.toLowerCase()}`, `${displayName(u).toLowerCase()} ${p.name.toLowerCase()} fees`, `${p.name.toLowerCase()} eligibility`],
  })
}

export default async function OnlineProgramPage({ params }: Props) {
  const { slug, program } = await params
  const { all, u, p } = await load(slug, program)
  if (!u || !p) notFound()

  const type = programTypeOf(p)
  const typeInfo = type ? onlineProgramBySlug(type) : undefined
  const peers = type
    ? all.filter((x) => x.slug !== u.slug).map((x) => ({ x, q: programsOfType(x, type)[0] })).filter((r) => r.q).slice(0, 6)
    : []
  const faqs = [
    { q: `What is the fee for ${p.name} at ${displayName(u)}?`, a: p.total_fees ? `The total program fee listed is ${inrFull(p.total_fees)}${p.fee_per_semester ? ` (${inrFull(p.fee_per_semester)} per semester)` : ""}. Exam and registration fees may be extra; confirm on the official site.` : "The fee is not listed yet. Ask the university or a counsellor for the current fee." },
    ...(p.eligibility ? [{ q: `Who can apply for ${p.name} at ${displayName(u)}?`, a: p.eligibility }] : []),
    { q: `Is ${programTitle(u, p)} valid?`, a: `It is valid when ${u.name} is entitled by the UGC to run ${p.name} online for your academic session. Check the UGC-DEB portal (deb.ugc.ac.in) before you pay.` },
    ...u.faqs.slice(0, 3),
  ]
  const nav = [
    { id: "about", label: "About", show: true },
    { id: "eligibility", label: "Who Can Apply", show: Boolean(p.eligibility || typeInfo) },
    { id: "specializations", label: "Specialisations", show: p.specializations.length > 0 },
    { id: "fees", label: "Fees & EMI", show: true },
    { id: "syllabus", label: "Syllabus", show: Boolean(p.syllabus) },
    { id: "exams", label: "Exams", show: Boolean(u.exam_pattern || u.exam_mode) },
    { id: "careers", label: "Career Scope", show: Boolean(p.career_scope) },
    { id: "compare", label: "Compare Fees", show: peers.length > 0 },
    { id: "faqs", label: "FAQs", show: true },
  ].filter((n) => n.show)

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" }, { name: "Online universities", url: "/online-universities" },
    { name: u.name, url: uniHref(u) }, { name: p.name, url: programHref(u, p) },
  ])
  const faqSchema = generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a })))
  const facts = [
    { label: "Duration", value: p.duration ?? typeInfo?.duration ?? "—", icon: Clock },
    { label: "Total fees", value: inr(p.total_fees), icon: IndianRupee },
    { label: "Per semester", value: inr(p.fee_per_semester), icon: Layers },
    { label: "EMI from", value: p.emi_from ? `${inrFull(p.emi_from)}/mo` : "—", icon: CreditCard },
    { label: "Level", value: p.level === "PG" ? "Postgraduate" : p.level === "UG" ? "Undergraduate" : p.level ?? "—", icon: GraduationCap },
  ]

  return (
    <div className="bg-surface min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      <div className={`${ONLINE_CONTAINER} space-y-6 py-4 sm:py-6`}>
        <DemoBanner show={Boolean(u.demo)} />

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-50 via-white to-blue-50 shadow-sm ring-1 ring-gray-200">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#024692]/10 blur-3xl" />
          <div className="relative px-5 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <Link href="/" className="hover:text-[#C90D11]">Home</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
              <Link href="/online-universities" className="hover:text-[#C90D11]">Online universities</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
              <Link href={uniHref(u)} className="hover:text-[#C90D11]">{displayName(u)}</Link><ChevronRight className="h-3 w-3" aria-hidden="true" />
              <span className="font-medium text-gray-800">{p.name}</span>
            </nav>
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex min-w-0 items-start gap-4 sm:gap-6">
                <UniLogo u={u} size="lg" />
                <div className="min-w-0">
                  <Link href={uniHref(u)} className="text-sm font-semibold text-[#024692] hover:underline">{u.name}</Link>
                  <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-[#012858] sm:text-[2.4rem]">{programTitle(u, p)}</h1>
                  <ApprovalChips approvals={u.approvals} className="mt-3" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 lg:w-64 lg:flex-col">
                <OnlineEnquiryButton name={u.name} slug={u.slug} programs={[p.name]} label="Get fee details: Free" className="flex-1 lg:flex-none" />
                <Link href={compareHref([u.slug, ...peers.slice(0, 2).map((r) => r.x.slug)], type ?? undefined)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#012858] shadow-sm ring-1 ring-gray-200 hover:ring-[#012858]/40 lg:flex-none"><GitCompare className="h-4 w-4" aria-hidden="true" />Compare {p.name}</Link>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-gray-200 shadow-sm ring-1 ring-gray-200 lg:grid-cols-5">
              {facts.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 bg-white p-4 last:col-span-2 lg:last:col-span-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#024692] ring-1 ring-blue-100"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{label}</p><p className="truncate text-sm font-extrabold text-[#012858]">{value}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <OnlineSectionNav items={nav} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <OnlineSection id="about" title={`About ${programTitle(u, p)}`} icon={BookOpen}>
              {p.about ? <Markdown text={p.about} /> : <p className="text-sm leading-relaxed text-gray-600">{typeInfo?.about ?? `${p.name} offered online by ${u.name}.`}</p>}
            </OnlineSection>

            {(p.eligibility || typeInfo) && (
              <OnlineSection id="eligibility" title="Who Can Apply" icon={Users}>
                <p className="text-sm text-gray-700"><strong className="text-gray-900">Eligibility:</strong> {p.eligibility ?? typeInfo?.eligibility}</p>
                <p className="mt-2 text-sm text-gray-600">Working professionals can apply; online programs usually have no upper age limit. Check the university&apos;s current admission notice for category relaxations.</p>
              </OnlineSection>
            )}

            {p.specializations.length > 0 && (
              <OnlineSection id="specializations" title={`Specialisations (${p.specializations.length})`} icon={ListChecks}>
                <div className="grid gap-2 sm:grid-cols-2">
                  {p.specializations.map((s) => <div key={s} className="rounded-xl bg-gradient-to-br from-blue-50/80 to-white px-3.5 py-2.5 text-sm font-semibold text-[#012858] ring-1 ring-blue-100">{s}</div>)}
                </div>
              </OnlineSection>
            )}

            <OnlineSection id="fees" title={`${p.name} Fees 2026`} icon={IndianRupee}>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-100">
                  {[["Total program fee", inrFull(p.total_fees)], ["Fee per semester", inrFull(p.fee_per_semester)], ["EMI from", p.emi_from ? `${inrFull(p.emi_from)} per month` : "—"], ["EMI available", u.emi_available ? "Yes" : "Ask the university"]].map(([k, v]) => (
                    <tr key={k}><td className="py-2.5 text-gray-500">{k}</td><td className="py-2.5 text-right font-bold text-gray-900">{v}</td></tr>
                  ))}
                </tbody>
              </table>
              {u.emi_details && <p className="mt-3 text-sm text-gray-600">{u.emi_details}</p>}
              <p className="mt-3 text-xs text-gray-500">Fees as listed by the university. Exam and registration fees may be extra.</p>
            </OnlineSection>

            {p.syllabus && <OnlineSection id="syllabus" title="Syllabus & Curriculum" icon={Layers}><Markdown text={p.syllabus} /></OnlineSection>}
            {(u.exam_pattern || u.exam_mode) && <OnlineSection id="exams" title="Examination Pattern" icon={GraduationCap}>{u.exam_mode && <p className="mb-3 text-sm"><strong>Exam mode:</strong> {u.exam_mode}</p>}{u.exam_pattern && <Markdown text={u.exam_pattern} />}</OnlineSection>}
            {p.career_scope && <OnlineSection id="careers" title="Career Scope & Job Roles" icon={Briefcase}><Markdown text={p.career_scope} /></OnlineSection>}

            {peers.length > 0 && (
              <OnlineSection id="compare" title={`${typeInfo?.label ?? p.name} at other universities`} icon={GitCompare}>
                <div className="-mx-4 overflow-x-auto sm:mx-0">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead><tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"><th className="px-3 py-2.5">University</th><th className="px-3 py-2.5">Duration</th><th className="px-3 py-2.5 text-right">Total fees</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr className="bg-blue-50/50"><td className="px-3 py-2.5 font-bold text-[#012858]">{displayName(u)} (this page)</td><td className="px-3 py-2.5">{p.duration ?? "—"}</td><td className="px-3 py-2.5 text-right font-extrabold">{inrFull(p.total_fees)}</td></tr>
                      {peers.map(({ x, q }) => (
                        <tr key={x.id}><td className="px-3 py-2.5"><Link href={programHref(x, q!)} className="font-semibold text-[#012858] hover:text-[#C90D11]">{displayName(x)}</Link></td><td className="px-3 py-2.5 text-gray-600">{q!.duration ?? "—"}</td><td className="px-3 py-2.5 text-right font-bold">{inrFull(q!.total_fees)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Link href={compareHref([u.slug, ...peers.slice(0, 2).map((r) => r.x.slug)], type ?? undefined)} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#C90D11] hover:underline">Compare side by side →</Link>
              </OnlineSection>
            )}

            <OnlineSection id="faqs" title="FAQs" icon={HelpCircle}>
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
              <h2 className="mb-1 font-extrabold text-[#012858]">Other programs at {displayName(u)}</h2>
              <p className="mb-3 text-xs text-gray-500">{u.programs.length} online programs</p>
              <ul className="space-y-1">
                {u.programs.filter((x) => x.id !== p.id).slice(0, 8).map((x) => (
                  <li key={x.id}><Link href={programHref(u, x)} className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#012858]"><span>{x.name}</span><span className="text-xs text-gray-500">{inr(x.total_fees)}</span></Link></li>
                ))}
              </ul>
              <Link href={uniHref(u)} className="mt-3 block text-sm font-semibold text-[#024692] hover:underline">View {displayName(u)} →</Link>
              <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 ring-1 ring-emerald-100"><ShieldCheck className="mb-1 h-4 w-4" aria-hidden="true" />Confirm the program and session on deb.ugc.ac.in before you pay.</div>
              <OnlineEnquiryButton name={u.name} slug={u.slug} programs={[p.name]} className="mt-4 w-full" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
