import Link from 'next/link'
import { requireAdmin } from '@/lib/server-auth'
import LinkImporter from './LinkImporter'

export const metadata = { title: 'Import from a link — Admin' }

export default async function LinkImportPage() {
  await requireAdmin()
  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY)
  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Import from a link</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Paste links to official college, course or exam pages. CampusLelo reads each page and writes an original draft in its own words, with SEO titles, FAQs for answer engines and a factual summary for AI search. Every draft waits for your review.
          </p>
        </div>
        <Link href="/admin/approvals" className="rounded-lg bg-[#011B40] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0a2a5c]">Review drafts</Link>
      </div>
      {!hasKey && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          The server has no <code>ANTHROPIC_API_KEY</code>, so drafting is switched off. Add it in Hostinger → Website → Environment variables, then redeploy.
        </div>
      )}
      <LinkImporter disabled={!hasKey} />
      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
        <h2 className="text-base font-bold text-gray-900">Good to know</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Facts come only from the page you give. Anything the page does not state is left empty, never guessed, so official pages make the best drafts.</li>
          <li>Pages that need a login or build their content with JavaScript can&apos;t be read; use bulk JSON import for those.</li>
          <li>Each link takes about 30–90 seconds and costs roughly ₹15–35 in AI usage.</li>
          <li>Check numbers (fees, dates, packages) against the source before you approve. The source link is saved with every draft.</li>
        </ul>
      </section>
    </div>
  )
}
