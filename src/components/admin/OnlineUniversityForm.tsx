import { InputField, SelectField, TextareaField } from '@/components/admin/FormField'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'
type Row = Record<string, unknown>
const t = (r: Row | undefined, k: string) => (r?.[k] == null ? '' : String(r[k]))
const join = (r: Row | undefined, k: string, sep = ', ') => (Array.isArray(r?.[k]) ? (r![k] as string[]).join(sep) : '')
const faqText = (r: Row | undefined) => (Array.isArray(r?.faqs) ? (r!.faqs as { q: string; a: string }[]).map((f) => `${f.q} | ${f.a}`).join('\n') : '')

const MD = "Markdown-lite: '## Heading' starts a section; - lists, 1. lists, | tables |, **bold**, [text](url)."

/** Add / edit an online university (programs are managed on the edit page) */
export default function OnlineUniversityForm({ action, row }: { action: (fd: FormData) => Promise<void>; row?: Row }) {
  return (
    <form action={action} className="space-y-6">
      <section className={card}>
        <h2 className={h2}>University</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Name *" name="name" required defaultValue={t(row, 'name')} placeholder="Amity University Online" />
          <InputField label="Short name" name="short_name" defaultValue={t(row, 'short_name')} placeholder="Amity Online" />
          <InputField label="URL slug" name="slug" defaultValue={t(row, 'slug')} placeholder="amity-university-online" hint="Leave empty to build it from the name. Page: /online-universities/<slug>" />
          <InputField label="Logo URL" name="logo_url" type="url" defaultValue={t(row, 'logo_url')} />
        </div>
        <InputField label="Tagline" name="tagline" defaultValue={t(row, 'tagline')} placeholder="One line shown under the name" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputField label="City" name="city" defaultValue={t(row, 'city')} />
          <InputField label="State" name="state" defaultValue={t(row, 'state')} />
          <InputField label="Established" name="established" type="number" defaultValue={t(row, 'established')} />
          <InputField label="NAAC grade" name="naac_grade" defaultValue={t(row, 'naac_grade')} placeholder="A+" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="NIRF rank" name="nirf_rank" type="number" defaultValue={t(row, 'nirf_rank')} hint="Only with a source below" />
          <InputField label="Campus college slug" name="college_slug" defaultValue={t(row, 'college_slug')} hint="Links /colleges/<slug>; its Online Degrees tab then shows these programs" />
          <InputField label="Exam mode" name="exam_mode" defaultValue={t(row, 'exam_mode')} placeholder="Online proctored" />
        </div>
        <InputField label="Approvals" name="approvals" defaultValue={join(row, 'approvals')} placeholder="UGC-DEB, AICTE, NAAC A+, WES, AIU" hint="Comma-separated. Used for the Approvals filter, chips and the compare table." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Official online portal" name="website_url" type="url" defaultValue={t(row, 'website_url')} />
          <InputField label="Brochure URL" name="brochure_url" type="url" defaultValue={t(row, 'brochure_url')} />
          <InputField label="Sample certificate image URL" name="sample_certificate_url" type="url" defaultValue={t(row, 'sample_certificate_url')} />
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>Page content</h2>
        <TextareaField label="About" name="about" rows={10} defaultValue={t(row, 'about')} hint={MD} />
        <TextareaField label="Highlights" name="highlights" rows={4} defaultValue={join(row, 'highlights', '\n')} hint="One per line. Shown as a checklist on the university page." />
        <TextareaField label="Admission process" name="admission_process" rows={6} defaultValue={t(row, 'admission_process')} hint={MD} />
        <TextareaField label="Examination pattern" name="exam_pattern" rows={5} defaultValue={t(row, 'exam_pattern')} hint={MD} />
        <TextareaField label="Learning platform (LMS)" name="lms_details" rows={4} defaultValue={t(row, 'lms_details')} hint={MD} />
        <TextareaField label="Placement support" name="placement_support" rows={5} defaultValue={t(row, 'placement_support')} hint={MD} />
        <InputField label="Placement / hiring partners" name="placement_partners" defaultValue={join(row, 'placement_partners')} hint="Comma-separated. Only partners the university itself names." />
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-end">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 pb-2">
            <input type="checkbox" name="emi_available" defaultChecked={Boolean(row?.emi_available)} className="h-4 w-4" /> EMI available
          </label>
          <InputField label="EMI details" name="emi_details" defaultValue={t(row, 'emi_details')} placeholder="No-cost EMI from ₹X per month through partner lenders" />
        </div>
        <TextareaField label="FAQs" name="faqs" rows={6} defaultValue={faqText(row)} placeholder={'Is Amity Online UGC-approved? | Yes, it is entitled by UGC-DEB for ...'} hint="One per line: Question | Answer. Also used for FAQ rich results." />
      </section>

      <section className={card}>
        <h2 className={h2}>Source & publishing</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputField label="Source URL" name="source_url" type="url" defaultValue={t(row, 'source_url')} hint="Where you checked fees and approvals" />
          <InputField label="Verified on" name="verified_on" type="date" defaultValue={t(row, 'verified_on')} />
          <SelectField label="Status" name="status" defaultValue={t(row, 'status') || 'draft'}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published</option>
          </SelectField>
          <InputField label="Sort order" name="sort_order" type="number" defaultValue={t(row, 'sort_order') || '100'} hint="Lower shows first" />
        </div>
      </section>

      <div className="flex justify-end">
        <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save university</button>
      </div>
    </form>
  )
}
