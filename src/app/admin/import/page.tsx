import Link from 'next/link'
import { requireAdmin } from '@/lib/server-auth'
import BulkImporter from './BulkImporter'

export const metadata = { title: 'Bulk Import — Admin' }

const SAMPLES = [
  { file: 'everything.json', label: 'Everything in one file', note: 'Colleges, courses, exams, blogs, fees and cutoffs together' },
  { file: 'colleges.json', label: 'Colleges', note: 'Profile, fees, placements, FAQs, SEO' },
  { file: 'courses.json', label: 'Course pages', note: 'BTech, MBA… with career scope and FAQs' },
  { file: 'exams.json', label: 'Exams', note: 'Dates, eligibility, pattern, FAQs' },
  { file: 'blogs.json', label: 'Articles & blogs', note: 'Markdown body, tags, cover' },
  { file: 'college_courses.json', label: 'College courses & fees', note: 'Course-wise fees for a college' },
  { file: 'cutoffs.json', label: 'Cutoffs', note: 'Exam closing ranks or percentiles' },
]

export default async function ImportPage() {
  const profile = await requireAdmin()
  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Bulk Import</h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload JSON files of any size. New items are saved as drafts and go live only after you approve them.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/import/link" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Import from a link</Link>
          <Link href="/admin/approvals" className="rounded-lg bg-[#011B40] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0a2a5c]">Review drafts</Link>
        </div>
      </div>

      <BulkImporter isSuperAdmin={profile.role === 'super_admin'} />

      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-bold text-gray-900">Sample files</h2>
        <p className="mt-1 text-sm text-gray-500">
          Download a sample, replace the example values with real data, then upload it. Only <code>name</code> (or <code>title</code> for blogs) is required; leave out anything you don&apos;t know.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {SAMPLES.map((s) => (
            <li key={s.file}>
              <a href={`/import-samples/${s.file}`} download className="flex items-start justify-between gap-3 rounded-lg border border-gray-100 p-3 hover:border-gray-300">
                <span>
                  <span className="block text-sm font-semibold text-gray-900">{s.label}</span>
                  <span className="block text-xs text-gray-500">{s.note}</span>
                </span>
                <span className="shrink-0 text-xs font-mono text-blue-700">{s.file}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href="/import-samples/README.md" className="mt-3 inline-block text-sm font-semibold text-blue-700 hover:underline">Read the field guide</a>
      </section>
    </div>
  )
}
