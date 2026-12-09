'use client'
import { useActionState } from 'react'
import { saveExamAction } from '../actions'

type Exam = Record<'name' | 'slug' | 'full_name' | 'category' | 'conducting_body' | 'exam_date' | 'registration_start' | 'registration_end' | 'official_website' | 'description' | 'eligibility' | 'status' | 'exam_pattern' | 'details', string>

const input = 'mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm'

function Field({ label, name, value, hint }: { label: string; name: keyof Exam; value: string; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-gray-800">{label}</span>
      <input name={name} defaultValue={value} className={input} />
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
  )
}

export default function ExamForm({ id, exam, isSuperAdmin }: { id: string | null; exam: Exam; isSuperAdmin: boolean }) {
  const [state, action, pending] = useActionState(saveExamAction.bind(null, id), null)
  return (
    <form action={action} className="mt-6 space-y-5 rounded-xl border border-gray-200 bg-white p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Short name *" name="name" value={exam.name} hint="e.g. JEE Main" />
        <Field label="Slug" name="slug" value={exam.slug} hint="Page address: /exams/<slug>. Made from the name if empty." />
        <Field label="Full name" name="full_name" value={exam.full_name} />
        <Field label="Category / stream" name="category" value={exam.category} hint="Engineering, MBA, Medical, Law…" />
        <Field label="Conducting body" name="conducting_body" value={exam.conducting_body} />
        <Field label="Official website" name="official_website" value={exam.official_website} />
        <Field label="Exam date" name="exam_date" value={exam.exam_date} hint="As text, e.g. 22–31 Jan 2027 (Session 1)" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Registration opens" name="registration_start" value={exam.registration_start} />
          <Field label="Registration closes" name="registration_end" value={exam.registration_end} />
        </div>
      </div>
      <label className="block">
        <span className="text-sm font-semibold text-gray-800">About the exam</span>
        <textarea name="description" defaultValue={exam.description} rows={6} className={input} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-gray-800">Eligibility</span>
        <textarea name="eligibility" defaultValue={exam.eligibility} rows={3} className={input} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-gray-800">Exam pattern (JSON)</span>
        <textarea name="exam_pattern" defaultValue={exam.exam_pattern} rows={6} className={`${input} font-mono text-xs`}
          placeholder={'{ "mode": "Computer-based", "duration": "3 hours", "marking_scheme": "+4 / −1", "sections": [ { "name": "Physics", "questions": 25, "marks": 100 } ] }'} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-gray-800">Details: dates, syllabus, FAQs and SEO (JSON)</span>
        <textarea name="details" defaultValue={exam.details} rows={14} className={`${input} font-mono text-xs`}
          placeholder={'{ "important_dates": [ { "event": "Registration", "date": "Nov 2026" } ], "syllabus": "…", "how_to_apply": "…", "faqs": [ { "q": "…", "a": "…" } ], "seo": { "meta_title": "…", "meta_description": "…", "keywords": [] } }'} />
        <span className="mt-1 block text-xs text-gray-500">Keys used on the page: important_dates, syllabus, how_to_apply, colleges_accepting, faqs, seo (meta_title, meta_description, keywords, answer_snippet, geo_summary, key_facts).</span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        {isSuperAdmin ? (
          <label className="text-sm font-semibold text-gray-800">Status{' '}
            <select name="status" defaultValue={exam.status} className="ml-2 rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="pending">Draft — awaiting review</option>
              <option value="published">Published</option>
              <option value="draft">Hidden draft</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
        ) : <p className="text-sm text-gray-600">Saved changes wait for a super admin to approve them.</p>}
        <button disabled={pending} className="rounded-lg bg-[#011B40] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a2a5c] disabled:opacity-60">
          {pending ? 'Saving…' : 'Save exam'}
        </button>
        {state?.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      </div>
    </form>
  )
}
