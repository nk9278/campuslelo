import { InputField, SelectField, TextareaField } from '@/components/admin/FormField'
import { ONLINE_PROGRAMS } from '@/data/onlinePrograms'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'
type Row = Record<string, unknown>
const t = (r: Row | undefined, k: string) => (r?.[k] == null ? '' : String(r[k]))
const MD = "Markdown-lite: '## Heading' starts a section; - lists, | tables |, **bold**, [text](url)."

/** Add / edit one online program of a university */
export default function OnlineProgramForm({ action, row }: { action: (fd: FormData) => Promise<void>; row?: Row }) {
  return (
    <form action={action} className="space-y-6">
      <section className={card}>
        <h2 className={h2}>Program</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Program name *" name="name" required defaultValue={t(row, 'name')} placeholder="Online MBA" />
          <InputField label="URL slug" name="slug" defaultValue={t(row, 'slug')} placeholder="online-mba" hint="Leave empty to build it from the name. Page: /online-universities/<university>/<slug>" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField label="Program type" name="program_type" defaultValue={t(row, 'program_type')}>
            <option value="">Match from the name</option>
            {ONLINE_PROGRAMS.map((p) => <option key={p.slug} value={p.slug}>{p.label}</option>)}
          </SelectField>
          <SelectField label="Level" name="level" defaultValue={t(row, 'level') || 'PG'}>
            {['UG', 'PG', 'Diploma', 'Certificate'].map((l) => <option key={l} value={l}>{l}</option>)}
          </SelectField>
          <InputField label="Duration" name="duration" defaultValue={t(row, 'duration')} placeholder="2 Years (4 semesters)" />
        </div>
        <p className="text-xs text-gray-500 -mt-2">Program type groups this program on /online-degrees/&lt;type&gt; and in the Program filter.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Total fees (₹)" name="total_fees" defaultValue={t(row, 'total_fees')} placeholder="225000" hint="Full program fee from the official site" />
          <InputField label="Fee per semester (₹)" name="fee_per_semester" defaultValue={t(row, 'fee_per_semester')} />
          <InputField label="EMI from (₹ / month)" name="emi_from" defaultValue={t(row, 'emi_from')} />
        </div>
        <InputField label="Eligibility" name="eligibility" defaultValue={t(row, 'eligibility')} placeholder="Graduation in any stream with 50% (45% for reserved categories)" />
        <TextareaField label="Specialisations" name="specializations" rows={3} defaultValue={Array.isArray(row?.specializations) ? (row!.specializations as string[]).join(', ') : ''} hint="Comma- or newline-separated" />
      </section>

      <section className={card}>
        <h2 className={h2}>Program page content</h2>
        <TextareaField label="About the program" name="about" rows={6} defaultValue={t(row, 'about')} hint={MD} />
        <TextareaField label="Syllabus / curriculum" name="syllabus" rows={8} defaultValue={t(row, 'syllabus')} placeholder={'## Semester 1\n- Management Process\n- Accounting for Managers'} hint={MD} />
        <TextareaField label="Career scope & job roles" name="career_scope" rows={5} defaultValue={t(row, 'career_scope')} hint={MD + ' Give a source for any salary figure.'} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField label="Status" name="status" defaultValue={t(row, 'status') || 'published'}>
            <option value="published">Published</option>
            <option value="draft">Draft (hidden)</option>
          </SelectField>
          <InputField label="Sort order" name="sort_order" type="number" defaultValue={t(row, 'sort_order') || '100'} />
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save program</button>
      </div>
    </form>
  )
}
