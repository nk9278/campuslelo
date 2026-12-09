import Link from 'next/link'
import type { Metadata } from 'next'
import { Calendar, Globe, Users, BookOpen, ArrowRight } from 'lucide-react'
import { generateMetadata as genMeta, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/seo'
import { safeJsonLd } from '@/lib/jsonld'
import { ADMISSION_YEAR } from '@/lib/site'
import type { DbExam } from '@/lib/dbExams'

export function dbExamMetadata(exam: DbExam): Metadata {
  const seo = exam.details.seo ?? {}
  return genMeta({
    title: seo.meta_title || `${exam.name} ${ADMISSION_YEAR}: Dates, Eligibility, Pattern & Colleges`,
    description: seo.meta_description || `${exam.full_name || exam.name} ${ADMISSION_YEAR}: exam date, eligibility, pattern, how to apply and colleges that accept it.`,
    path: `/exams/${exam.slug}`,
    keywords: seo.keywords?.length ? seo.keywords : [exam.name.toLowerCase(), `${exam.name.toLowerCase()} ${ADMISSION_YEAR}`],
  })
}

function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n{2,}|\r\n\r\n/).map((p, i) => <p key={i} className="mb-3 text-gray-700 leading-relaxed whitespace-pre-line">{p.trim()}</p>)}</>
}

function Card({ title, icon: Icon, children }: { title: string; icon?: React.ElementType; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900">{Icon && <Icon className="h-5 w-5 text-[#E8541A]" />}{title}</h2>
      {children}
    </section>
  )
}

export default function DbExamPage({ exam }: { exam: DbExam }) {
  const { details: d, pattern: p } = exam
  const seo = d.seo ?? {}
  const faqs = d.faqs ?? []
  const url = `/exams/${exam.slug}`
  const breadcrumbs = [{ name: 'Home', url: '/' }, { name: 'Exams', url: '/exams' }, { name: exam.name, url }]
  const facts: [string, string | null][] = [
    ['Conducted by', exam.conducting_body], ['Exam date', exam.exam_date],
    ['Registration opens', exam.registration_start], ['Registration closes', exam.registration_end],
    ['Mode', p.mode ?? null], ['Duration', p.duration ?? null], ['Marking', p.marking_scheme ?? null],
  ]
  const article = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: `${exam.name} ${ADMISSION_YEAR}`,
    description: seo.meta_description || exam.description?.slice(0, 160),
    about: { '@type': 'Thing', name: exam.full_name || exam.name, description: seo.geo_summary || undefined },
    dateModified: exam.updated_at || undefined,
    publisher: { '@type': 'Organization', name: 'CampusLelo' },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(generateBreadcrumbSchema(breadcrumbs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(article) }} />
      {faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a })))) }} />}

      <div className="min-h-screen bg-gray-50">
        <div className="bg-[#011B40] text-white">
          <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
            <nav className="mb-6 flex items-center gap-2 text-xs text-blue-300">
              <Link href="/" className="hover:text-white">Home</Link><span>›</span>
              <Link href="/exams" className="hover:text-white">Exams</Link><span>›</span>
              <span className="text-white">{exam.name}</span>
            </nav>
            {exam.category && <span className="mb-3 inline-block rounded-full bg-white/10 px-2.5 py-1 text-xs text-blue-200">{exam.category}</span>}
            <h1 className="mb-2 text-2xl font-extrabold md:text-4xl">{exam.name} {ADMISSION_YEAR}</h1>
            {exam.full_name && <p className="text-base text-blue-200">{exam.full_name}</p>}
            {seo.answer_snippet && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-blue-100">{seo.answer_snippet}</p>}
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {exam.description && <Card title={`About ${exam.name}`} icon={BookOpen}><Paragraphs text={exam.description} /></Card>}

            {(d.important_dates?.length ?? 0) > 0 && (
              <Card title={`${exam.name} ${ADMISSION_YEAR} important dates`} icon={Calendar}>
                <table className="w-full text-sm"><tbody className="divide-y divide-gray-100">
                  {d.important_dates!.map((x, i) => <tr key={i}><td className="py-2 pr-4 text-gray-600">{x.event}</td><td className="py-2 font-semibold text-gray-900">{x.date}</td></tr>)}
                </tbody></table>
              </Card>
            )}

            {exam.eligibility && <Card title="Eligibility" icon={Users}><Paragraphs text={exam.eligibility} /></Card>}

            {(p.sections?.length ?? 0) > 0 && (
              <Card title="Exam pattern">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-gray-500"><tr><th className="py-2">Section</th><th className="py-2">Questions</th><th className="py-2">Marks</th></tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {p.sections!.map((s, i) => <tr key={i}><td className="py-2">{s.name}</td><td className="py-2">{s.questions ?? '—'}</td><td className="py-2">{s.marks ?? '—'}</td></tr>)}
                  </tbody>
                </table>
              </Card>
            )}

            {d.syllabus && <Card title="Syllabus"><Paragraphs text={d.syllabus} /></Card>}
            {d.how_to_apply && <Card title="How to apply"><Paragraphs text={d.how_to_apply} /></Card>}

            {faqs.length > 0 && (
              <Card title={`${exam.name} FAQs`}>
                <div className="divide-y divide-gray-100">
                  {faqs.map((f, i) => (
                    <details key={i} className="py-3" open={i === 0}>
                      <summary className="cursor-pointer font-semibold text-gray-900">{f.q}</summary>
                      <p className="mt-2 text-sm leading-relaxed text-gray-700">{f.a}</p>
                    </details>
                  ))}
                </div>
              </Card>
            )}
          </div>

          <aside className="space-y-6">
            <Card title="Key facts">
              <dl className="space-y-2 text-sm">
                {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-gray-500">{k}</dt><dd className="text-right font-semibold text-gray-900">{v}</dd></div>)}
              </dl>
              {(seo.key_facts?.length ?? 0) > 0 && <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-700">{seo.key_facts!.map((f, i) => <li key={i}>{f}</li>)}</ul>}
              {exam.official_website && (
                <a href={exam.official_website} target="_blank" rel="noopener noreferrer nofollow" className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline">
                  <Globe className="h-4 w-4" /> Official website
                </a>
              )}
            </Card>
            {(d.colleges_accepting?.length ?? 0) > 0 && (
              <Card title={`Colleges accepting ${exam.name}`}>
                <ul className="space-y-1 text-sm text-gray-700">{d.colleges_accepting!.slice(0, 15).map((c) => <li key={c}>{c}</li>)}</ul>
              </Card>
            )}
            <div className="rounded-xl bg-[#E8541A] p-5 text-white">
              <p className="font-bold">Confused about {exam.name} and colleges?</p>
              <p className="mt-1 text-sm text-orange-50">Talk to a CampusLelo counsellor for free.</p>
              <Link href="/counselling" className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#E8541A]">Free counselling <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
