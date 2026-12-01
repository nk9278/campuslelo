import Link from 'next/link'
import { InputField, SelectField, TextareaField } from '@/components/admin/FormField'
import { FEE_BUCKETS, STREAM_FACET_VALUES } from '@/lib/collegeFacets'
import { slugValue } from '@/lib/filterContent'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'

type Row = Record<string, unknown>

/** Read a facet value back out of a stored key: "stream=engineering|city=pune" */
function fromKey(key: string | undefined, facet: string): string {
  const hit = (key ?? '').replace(/^(course|exam|scholarship|cutoff):/, "").split('|').find((p) => p.startsWith(facet + '='))
  return hit ? hit.slice(facet.length + 1) : ''
}

export default function FilterContentForm({ action, row }: { action: (fd: FormData) => Promise<void>; row?: Row }) {
  const key = row?.filter_key as string | undefined
  const isCourse = !!key?.startsWith('course:')
  const isExam = !!key?.startsWith('exam:')
  const isSch = !!key?.startsWith('scholarship:')
  const isCut = !!key?.startsWith('cutoff:')
  const faqs = Array.isArray(row?.faqs) ? (row!.faqs as { q: string; a: string }[]).map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n---\n') : ''
  const t = (k: string) => (typeof row?.[k] === 'string' ? (row![k] as string) : '')
  // Stored keys hold slugs, so match select options and prefill free-text fields by slug
  const pick = (facet: string, options: string[]) => options.find((o) => slugValue(o) === fromKey(key, facet)) ?? ''
  const free = (facet: string) => fromKey(key, facet).replace(/-/g, ' ')

  return (
    <form action={action} className="space-y-6">
      <section className={card}>
        <h2 className={h2}>Listing</h2>
        <SelectField label="This content is for the" name="listing" defaultValue={isCut ? 'cutoffs' : isSch ? 'scholarships' : isExam ? 'exams' : isCourse ? 'courses' : 'colleges'}>
          <option value="colleges">College listing (/colleges)</option>
          <option value="courses">Course listing (/courses)</option>
          <option value="exams">Exam listing (/exams)</option>
          <option value="scholarships">Scholarship listing (/scholarships)</option>
          <option value="cutoffs">Cutoff listing (/cutoffs and /cutoffs/&lt;exam&gt;)</option>
        </SelectField>
        <p className="text-xs text-gray-500">Course listing: fill only the three Course filters below. Exam listing: fill only the two Exam filters below. Scholarship listing: fill only the two Scholarship filters. College listing: use step 1 and leave these blank.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField label="Exam filter: Level" name="e_level" defaultValue={isExam ? ['National','State','University'].find((l) => slugValue(l) === fromKey(key, 'level')) ?? '' : ''}>
            <option value="">Any</option>
            {['National','State','University'].map((l) => <option key={l} value={l}>{l}</option>)}
          </SelectField>
          <InputField label="Exam filter: Stream" name="e_stream" defaultValue={isExam ? free('stream') : ''} placeholder="Engineering" />
          <InputField label="Scholarship filter: Provider" name="s_provider" defaultValue={isSch ? free('provider') : ''} placeholder="Government, Private, Corporate" />
          <InputField label="Cutoff filter: Exam" name="co_exam" defaultValue={isCut ? free('exam') : ''} placeholder="CAT" hint="Exam only = the /cutoffs/<exam> page" />
          <InputField label="Cutoff filter: Category" name="co_category" defaultValue={isCut ? free('category') : ''} placeholder="General" />
          <InputField label="Cutoff filter: Year" name="co_year" defaultValue={isCut ? free('year') : ''} placeholder="2026" />
          <InputField label="Cutoff filter: State" name="co_state" defaultValue={isCut ? free('state') : ''} />
          <InputField label="Cutoff filter: Stream" name="co_stream" defaultValue={isCut ? free('stream') : ''} placeholder="MBA" />
          <InputField label="Scholarship filter: Stream" name="s_stream" defaultValue={isSch ? free('stream') : ''} placeholder="Engineering" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Course filter: Stream" name="c_stream" defaultValue={isCourse ? free('stream') : ''} placeholder="Engineering" />
          <SelectField label="Course filter: Level" name="c_level" defaultValue={isCourse ? ['UG','PG','Diploma','PhD'].find((l) => slugValue(l) === fromKey(key, 'level')) ?? '' : ''}>
            <option value="">Any</option>
            {['UG','PG','Diploma','PhD'].map((l) => <option key={l} value={l}>{l}</option>)}
          </SelectField>
          <InputField label="Course filter: Exam" name="c_exam" defaultValue={isCourse ? free('exam') : ''} placeholder="MHT-CET" />
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>1. Which filter is this content for?</h2>
        <p className="text-xs text-gray-500 -mt-2">
          Choose the filters exactly as a visitor would select them. Leave a filter empty to cover all values. The page shows this content when the visitor
          selects <strong>exactly</strong> this combination; broader content is used as a fallback, then auto-generated text.
          {key && <> Current key: <code className="bg-gray-100 px-1.5 py-0.5 rounded">{key}</code></>}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField label="Stream" name="stream" defaultValue={pick('stream', STREAM_FACET_VALUES)}>
            <option value="">Any</option>
            {STREAM_FACET_VALUES.map((s) => <option key={s} value={s}>{s}</option>)}
          </SelectField>
          <InputField label="Course group" name="course" defaultValue={free('course')} placeholder="B.Tech, MBA, BBA" hint="As shown in the Course Groups filter" />
          <InputField label="City" name="city" defaultValue={free('city')} placeholder="Bangalore, Delhi, Pune" />
          <InputField label="Locality" name="area" defaultValue={free('area')} placeholder="Whitefield, Sector 62" />
          <InputField label="State" name="state" defaultValue={free('state')} placeholder="Karnataka, Uttar Pradesh" />
          <InputField label="Exam" name="exam" defaultValue={free('exam')} placeholder="MHT-CET, CAT" />
          <SelectField label="Institute type" name="type" defaultValue={pick('type', ['Government', 'Private', 'Deemed', 'Autonomous'])}>
            <option value="">Any</option>
            {['Government', 'Private', 'Deemed', 'Autonomous'].map((s) => <option key={s} value={s}>{s}</option>)}
          </SelectField>
          <SelectField label="Annual fees" name="fees" defaultValue={pick('fees', FEE_BUCKETS.map((b) => b.label))}>
            <option value="">Any</option>
            {FEE_BUCKETS.map((b) => <option key={b.label} value={b.label}>{b.label}</option>)}
          </SelectField>
          <SelectField label="NAAC grade" name="naac" defaultValue={pick('naac', ['A++', 'A+', 'A', 'B++', 'B+'])}>
            <option value="">Any</option>
            {['A++', 'A+', 'A', 'B++', 'B+'].map((s) => <option key={s} value={s}>{s}</option>)}
          </SelectField>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="hostel" defaultChecked={fromKey(key, 'hostel') === 'yes'} className="w-4 h-4 rounded border-gray-300" />
          Hostel filter on
        </label>
        <p className="text-xs text-gray-400">Leave every filter empty to write the content shown on the plain /colleges page (key <code>all</code>).</p>
      </section>

      <section className={card}>
        <h2 className={h2}>2. Content</h2>
        <InputField label="Heading (H1 of the content box)" name="h1" defaultValue={t('h1')} placeholder="Colleges in Bangalore" />
        <TextareaField label="Intro (shown first, collapsed with Read More)" name="intro" rows={7} defaultValue={t('intro')}
          placeholder={'Planning to pursue **Engineering** in Bangalore? With 100+ colleges ...\n\nPune\'s engineering landscape includes COEP, VIT and PICT ...\n\nThis page lists ... compare by fees, placements and exams.'}
          hint="2–3 short paragraphs. Supports **bold**, [links](url), lists." />
        <TextareaField label="Body (shown after Read More)" name="body" rows={14} defaultValue={t('body')}
          placeholder={'## Key Highlights\n| Particulars | Data |\n| --- | --- |\n| Total colleges | 307 |\n\n## Government vs Private\n...\n\n## How to choose\n...'}
          hint="Markdown-lite: ## sections, | tables |, - lists, **bold**. If empty, a generated highlights table is shown." />
        <TextareaField label="FAQs" name="faqs" rows={8} defaultValue={faqs}
          placeholder={'Q: Which exam is needed?\nA: MHT-CET for state seats.\n---\nQ: ...\nA: ...'} hint="Q: / A: / --- format. If empty, generated FAQs are shown." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Updated by" name="updated_by" defaultValue={t('updated_by')} placeholder="Author name" />
          <SelectField label="Status" name="status" defaultValue={t('status') || 'published'}>
            <option value="published">Published</option><option value="draft">Draft</option>
          </SelectField>
        </div>
        <InputField label="Meta title (for the filter's own landing page, optional)" name="meta_title" defaultValue={t('meta_title')} />
        <TextareaField label="Meta description (optional)" name="meta_description" rows={2} defaultValue={t('meta_description')} />
      </section>

      <div className="flex gap-3">
        <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">Save</button>
        <Link href="/admin/filter-content" className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Cancel</Link>
      </div>
    </form>
  )
}
