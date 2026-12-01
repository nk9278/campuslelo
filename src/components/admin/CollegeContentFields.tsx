import { InputField, TextareaField } from '@/components/admin/FormField'

const card = 'bg-white border border-gray-200 rounded-xl p-6 space-y-4'
const h2 = 'font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-100 pb-2'

function s(d: Record<string, unknown> | undefined, k: string): string {
  const v = d?.[k]
  if (Array.isArray(v)) return v.join(', ')
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
}

/**
 * Long-form content fields for the redesigned college page.
 * Everything is saved in colleges.details (jsonb) — no DB migration needed.
 */
export default function CollegeContentFields({ details }: { details?: Record<string, unknown> | null }) {
  const d = (details ?? undefined) as Record<string, unknown> | undefined
  return (
    <>
      <section className={card}>
        <h2 className={h2}>Page Header (long-form page)</h2>
        <InputField label="Accreditations & Approvals" name="accreditations" defaultValue={s(d, 'accreditations')}
          placeholder="UGC, AICTE, NAAC A++, BCI, PCI, COA" hint="Comma-separated. Shown as chips under the college name." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Brochure URL" name="brochure_url" type="url" defaultValue={s(d, 'brochure_url')} />
          <InputField label="Apply / Admission Page URL" name="apply_url" type="url" defaultValue={s(d, 'apply_url')} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField label="Updated On" name="updated_on" type="date" defaultValue={s(d, 'updated_on')} />
          <InputField label="Updated By" name="updated_by" defaultValue={s(d, 'updated_by')} placeholder="Content author" />
          <InputField label="Reviewed By" name="reviewed_by" defaultValue={s(d, 'reviewed_by')} placeholder="Editor / Chief reviewer" />
        </div>
        <TextareaField label="Latest Updates" name="latest_updates" rows={4} defaultValue={s(d, 'latest_updates')}
          placeholder={'Nov 19, 2026 | Session 1 registration for JEE Main 2027 begins.\nOct 28, 2026 | CAT 2026 admit card is out.'}
          hint="One per line: Date | Update text. Newest first." />
      </section>

      <section className={card}>
        <h2 className={h2}>Campus Numbers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Campus Area" name="campus_area" defaultValue={s(d, 'campus_area')} placeholder="150 acres" />
          <InputField label="Student : Faculty Ratio" name="student_faculty_ratio" defaultValue={s(d, 'student_faculty_ratio')} placeholder="15:1" />
          <InputField label="Total Students" name="total_students" type="number" min="0" defaultValue={s(d, 'total_students')} />
          <InputField label="Faculty Count" name="faculty_count" type="number" min="0" defaultValue={s(d, 'faculty_count')} />
        </div>
        <TextareaField label="Highlights Table" name="highlights_table" rows={6} defaultValue={s(d, 'highlights_table')}
          placeholder={'Established | 2005\nInstitution Type | Private University\nApprovals | UGC, AICTE\nResearch Centres | 35+'}
          hint="One per line: Label | Value. Rendered as the 'Highlights' key-facts table." />
      </section>

      <section className={card}>
        <h2 className={h2}>University Info (long-form article)</h2>
        <TextareaField label="University Info / Overview Article" name="info_content" rows={18} defaultValue={s(d, 'info_content')}
          placeholder={'Amity University Noida is a private university founded in 2005 ...\n\n## Global Excellence\nParagraphs, **bold**, [links](https://example.com)\n\n## Partner Universities\n| Country | Partner Universities |\n| --- | --- |\n| USA | University of Indianapolis, Colorado State University |\n\n## Hostel and Dining Facilities\n- Two and three sharing rooms\n- Wi-Fi enabled common areas'}
          hint="Markdown-lite. Text before the first '## ' is the intro. Each '## Heading' becomes a section with a Table of Contents entry. Supports ### sub-headings, - lists, 1. lists, | tables |, **bold**, *italic*, [text](url)." />
      </section>

      <section className={card}>
        <h2 className={h2}>Courses & Fees (table + text)</h2>
        <TextareaField label="Courses & Fees Table" name="courses_fees_table" rows={7} defaultValue={s(d, 'courses_fees_table')}
          placeholder={'B.Tech CSE | 4 Years | 10+2 with PCM, 60% | JEE Main / University Test | 12.4L | 3.1L\nMBA | 2 Years | Graduation, CAT/CMAT | CAT + GD-PI | 9L | 4.5L'}
          hint="One per line: Program | Duration | Eligibility | Selection | Total fees | Fees per year (optional). Fees accept 12.4L, 12,40,000 or 1.2Cr." />
        <TextareaField label="Courses & Fees Article" name="courses_content" rows={8} defaultValue={s(d, 'courses_content')}
          hint="Markdown-lite text shown under the fees table (fee breakup notes, hostel fees, etc.)." />
      </section>

      <section className={card}>
        <h2 className={h2}>Online Degree Programs</h2>
        <p className="text-xs text-gray-500 -mt-2">Fill this only if the university runs UGC-entitled online programs. The &quot;Online Degrees&quot; tab appears on the college page once at least one program is added.</p>
        <TextareaField label="Online Programs" name="online_programs" rows={6} defaultValue={s(d, 'online_programs')}
          placeholder={'Online MBA | PG | 2 Years | Graduation with 50% | ₹1.99L | Finance, Marketing, HR, Business Analytics | UGC-DEB\nOnline BCA | UG | 3 Years | 10+2 in any stream | ₹1.5L | Cloud Computing, Data Science | UGC-DEB'}
          hint="One per line: Program | Level (UG / PG / Diploma / Certificate) | Duration | Eligibility | Total fees | Specialisations (comma-separated) | Approvals (comma-separated, optional). Use only figures from the official site." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Online Approvals (university level)" name="online_approvals" defaultValue={s(d, 'online_approvals')}
            placeholder="UGC-DEB, NAAC A+, AICTE, WES" hint="Comma-separated. Shown as chips at the top of the tab." />
          <InputField label="Official Online Portal URL" name="online_url" type="url" defaultValue={s(d, 'online_url')} placeholder="https://online.example.edu" />
        </div>
        <TextareaField label="Online Programs Article" name="online_content" rows={8} defaultValue={s(d, 'online_content')}
          hint="Markdown-lite: how online classes and exams work, LMS, placement support, fee instalments, EMI, how to apply." />
      </section>

      <section className={card}>
        <h2 className={h2}>Admission & Cutoff Articles</h2>
        <TextareaField label="Admission Article" name="admission_content" rows={10} defaultValue={s(d, 'admission_content')}
          hint="Markdown-lite: eligibility, how to apply, documents, selection criteria. Shown in the Admission section." />
        <TextareaField label="Cutoff Article" name="cutoff_content" rows={6} defaultValue={s(d, 'cutoff_content')}
          hint="Markdown-lite text/tables shown with the Cutoff section (in addition to the Cutoffs box above)." />
      </section>

      <section className={card}>
        <h2 className={h2}>Placements (table + article)</h2>
        <TextareaField label="Placement Highlights Table" name="placement_highlights" rows={6} defaultValue={s(d, 'placement_highlights')}
          placeholder={'Total Placements | 65,000+\nPlacements 2026 | 6,000+\nCompanies Visiting Campus | 1,250+\nHighest Package | ₹75 LPA'}
          hint="One per line: Label | Value." />
        <TextareaField label="Placement Article" name="placement_content" rows={8} defaultValue={s(d, 'placement_content')}
          hint="Markdown-lite: placement cell, drives, trends, sector-wise detail." />
      </section>

      <section className={card}>
        <h2 className={h2}>Infrastructure & Rankings Articles</h2>
        <TextareaField label="Infrastructure / Campus Article" name="infrastructure_content" rows={8} defaultValue={s(d, 'infrastructure_content')}
          hint="Markdown-lite: library, labs, hostel, sports, dining, Wi-Fi." />
        <TextareaField label="Rankings Article" name="rankings_content" rows={6} defaultValue={s(d, 'rankings_content')}
          hint="Markdown-lite: NIRF / QS / THE commentary and tables." />
      </section>
    </>
  )
}
