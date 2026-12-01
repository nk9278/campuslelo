import Link from 'next/link'
import { InputField, SelectField, TextareaField } from '@/components/admin/FormField'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'
type Row = Record<string, unknown>
const t = (r: Row | undefined, k: string) => (r?.[k] == null ? '' : String(r[k]))

/** Add / edit one cutoff row */
export default function CutoffForm({ action, row }: { action: (fd: FormData) => Promise<void>; row?: Row }) {
  const sectional = Array.isArray(row?.sectional) ? (row!.sectional as { name: string; value: number }[]).map((s) => `${s.name}:${s.value}`).join(', ') : ''
  return (
    <form action={action} className="space-y-6">
      <section className={card}>
        <h2 className={h2}>Exam & College</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Exam slug *" name="exam" required defaultValue={t(row, 'exam')} placeholder="cat, xat, mah-cet, jee-main, neet" />
          <InputField label="Exam cycle" name="exam_cycle" defaultValue={t(row, 'exam_cycle')} placeholder="CAT 2025" />
          <InputField label="Admission year *" name="admission_year" type="number" required defaultValue={t(row, 'admission_year') || '2026'} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="College name *" name="college_name" required defaultValue={t(row, 'college_name')} />
          <InputField label="College slug" name="college_slug" defaultValue={t(row, 'college_slug')} hint="Links the row to /colleges/<slug>" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputField label="City" name="city" defaultValue={t(row, 'city')} />
          <InputField label="State" name="state" defaultValue={t(row, 'state')} />
          <InputField label="Stream" name="stream" defaultValue={t(row, 'stream')} placeholder="MBA" />
          <InputField label="Program" name="program" defaultValue={t(row, 'program')} placeholder="PGP / MBA" />
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>Cutoff</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputField label="Category" name="category" defaultValue={t(row, 'category') || 'General'} placeholder="General, EWS, NC-OBC, SC, ST, PwD" />
          <SelectField label="Type" name="kind" defaultValue={t(row, 'kind') || 'closing'}>
            <option value="closing">Closing (last admitted)</option>
            <option value="minimum">Minimum for shortlist</option>
          </SelectField>
          <SelectField label="Measure" name="measure" defaultValue={t(row, 'measure') || 'percentile'}>
            <option value="percentile">Percentile</option><option value="rank">Rank</option><option value="score">Score</option><option value="composite">Composite</option>
          </SelectField>
          <InputField label="Round" name="round" defaultValue={t(row, 'round')} placeholder="CAP Round 1" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Value (number)" name="value" defaultValue={t(row, 'value')} placeholder="95" hint="Leave empty if not comparable" />
          <InputField label="Value text" name="value_text" defaultValue={t(row, 'value_text')} placeholder="46.739 composite score" />
          <InputField label="Sectional" name="sectional" defaultValue={sectional} placeholder="VARC:85, DILR:85, QA:85" />
        </div>
        <TextareaField label="Note" name="note" rows={2} defaultValue={t(row, 'note')} />
      </section>

      <section className={card}>
        <h2 className={h2}>Source (required for a "Sourced" badge)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Source label" name="source_label" defaultValue={t(row, 'source_label')} placeholder="IIM Ahmedabad admission policy 2026–28" />
          <InputField label="Source URL" name="source_url" type="url" defaultValue={t(row, 'source_url')} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField label="Source type" name="source_type" defaultValue={t(row, 'source_type') || 'official'}>
            <option value="official">Official (institute / counselling body)</option><option value="secondary">Secondary (cross-checked report)</option>
          </SelectField>
          <InputField label="Accessed on" name="accessed" type="date" defaultValue={t(row, 'accessed')} />
          <SelectField label="Status" name="status" defaultValue={t(row, 'status') || 'published'}>
            <option value="published">Published</option><option value="draft">Draft</option>
          </SelectField>
        </div>
      </section>

      <div className="flex gap-3">
        <button type="submit" className="px-8 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save</button>
        <Link href="/admin/cutoffs" className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">Cancel</Link>
      </div>
    </form>
  )
}
