import Link from 'next/link'
import { InputField, SelectField, TextareaField } from '@/components/admin/FormField'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'

type Row = Record<string, unknown>
const t = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' && v ? String(v) : '')
const j = (v: unknown) => (Array.isArray(v) ? (v as string[]).join('\n') : '')
const c = (v: unknown) => (Array.isArray(v) ? (v as string[]).join(', ') : '')

/** Shared add / edit form for /courses/[slug] pages. `course` is a course_pages row. */
export default function CoursePageForm({ action, course }: { action: (fd: FormData) => Promise<void>; course?: Row }) {
  const d = (course?.details ?? {}) as Row
  const dt = (k: string) => (Array.isArray(d[k]) ? c(d[k]) : t(d[k]))
  return (
    <form action={action} className="space-y-6">
      <section className={card}>
        <h2 className={h2}>Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Short Name *" name="name" required defaultValue={t(course?.name)} placeholder="B.Tech" />
          <InputField label="Full Name *" name="full_name" required defaultValue={t(course?.full_name)} placeholder="Bachelor of Technology in Computer Engineering" />
        </div>
        <InputField label="Slug *" name="slug" required className="font-mono" defaultValue={t(course?.slug)}
          placeholder="btech-computer-engineering" hint="URL: /courses/<slug>. Changing it breaks existing links." />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SelectField label="Level" name="level" defaultValue={t(course?.level) || 'UG'}>
            <option value="UG">UG</option><option value="PG">PG</option><option value="Diploma">Diploma</option><option value="PhD">PhD</option>
          </SelectField>
          <InputField label="Stream" name="stream" defaultValue={t(course?.stream)} placeholder="Engineering" />
          <InputField label="Duration" name="duration" defaultValue={t(course?.duration)} placeholder="4 Years" />
          <SelectField label="Status" name="status" defaultValue={t(course?.status) || 'draft'}>
            <option value="draft">Draft</option><option value="published">Published</option>
          </SelectField>
        </div>
        <TextareaField label="Short Description" name="description" rows={3} defaultValue={t(course?.description)}
          hint="Used in search results and as the page intro when there is no long article." />
        <TextareaField label="Eligibility" name="eligibility" rows={2} defaultValue={t(course?.eligibility)} />
        <InputField label="Entrance Exams" name="entrance_exams" defaultValue={c(course?.entrance_exams)} hint="Comma-separated: MHT-CET, JEE Main" />
      </section>

      <section className={card}>
        <h2 className={h2}>Fees, Salary & Lists</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Avg Fees Min (₹/year)" name="avg_fees_min" type="number" min="0" defaultValue={t(course?.avg_fees_min)} />
          <InputField label="Avg Fees Max (₹/year)" name="avg_fees_max" type="number" min="0" defaultValue={t(course?.avg_fees_max)} />
          <InputField label="Avg Salary (₹/year)" name="avg_salary" type="number" min="0" defaultValue={t(course?.avg_salary)} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextareaField label="Top Colleges" name="top_colleges" rows={4} defaultValue={j(course?.top_colleges)} hint="One per line (short names, e.g. COEP). Matched to college pages." />
          <TextareaField label="Career Options" name="career_options" rows={4} defaultValue={j(course?.career_options)} hint="One per line" />
          <TextareaField label="Key Skills" name="skills" rows={4} defaultValue={j(course?.skills)} hint="One per line" />
          <TextareaField label="Key Subjects" name="subjects" rows={4} defaultValue={j(course?.subjects)} hint="One per line" />
        </div>
        <InputField label="Specializations" name="specializations" defaultValue={dt('specializations')} hint="Comma-separated" />
      </section>

      <section className={card}>
        <h2 className={h2}>Page Header & Updates</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Updated On" name="updated_on" type="date" defaultValue={dt('updated_on')} />
          <InputField label="Updated By" name="updated_by" defaultValue={dt('updated_by')} />
          <InputField label="Reviewed By" name="reviewed_by" defaultValue={dt('reviewed_by')} />
        </div>
        <TextareaField label="Latest Updates" name="latest_updates" rows={4} defaultValue={dt('latest_updates')}
          placeholder={'Nov 19, 2026 | MHT-CET 2027 registration opens.'} hint="One per line: Date | Update text" />
        <TextareaField label="Highlights Table" name="highlights_table" rows={6} defaultValue={dt('highlights_table')}
          placeholder={'Course Level | Undergraduate\nDuration | 4 Years\nMode | Full-time'} hint="One per line: Label | Value" />
      </section>

      <section className={card}>
        <h2 className={h2}>Long-form Content</h2>
        <p className="text-xs text-gray-500 -mt-2">Markdown-lite: <code>## Heading</code> (becomes a section + Table of Contents entry), <code>### Sub-heading</code>, <code>- lists</code>, <code>1. lists</code>, <code>| tables |</code>, <code>**bold**</code>, <code>[link](url)</code>.</p>
        <TextareaField label="Overview Article" name="info_content" rows={14} defaultValue={dt('info_content')}
          placeholder={'B.Tech Computer Engineering is ...\n\n## Why Study in Pune\n...\n\n## Course Highlights\n| Particulars | Details |\n| --- | --- |\n| Duration | 4 Years |'} />
        <TextareaField label="Fees Article" name="fees_content" rows={8} defaultValue={dt('fees_content')} />
        <TextareaField label="Syllabus / Subjects Article" name="syllabus_content" rows={8} defaultValue={dt('syllabus_content')} />
        <TextareaField label="Admission Article" name="admission_content" rows={8} defaultValue={dt('admission_content')} />
        <TextareaField label="Career Scope & Salary Article" name="scope_content" rows={8} defaultValue={dt('scope_content')} />
        <TextareaField label="Top Colleges Article" name="colleges_content" rows={6} defaultValue={dt('colleges_content')} />
        <TextareaField label="FAQs" name="faqs" rows={10} defaultValue={dt('faqs')}
          placeholder={'Q: Is JEE Main mandatory?\nA: No. MHT-CET is accepted for Maharashtra seats.\n---\nQ: ...\nA: ...'} hint="Format: Q: question / A: answer / --- separator" />
      </section>

      <div className="flex gap-3">
        <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">Save</button>
        <Link href="/admin/course-pages" className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Cancel</Link>
      </div>
    </form>
  )
}
