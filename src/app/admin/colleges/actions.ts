'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { upsertCollege, deleteCollege } from '@/lib/db/queries-admin'
import { createAdminClient } from '@/lib/db/client'
import { colleges as staticColleges } from '@/data/colleges'
import { noidaColleges } from '@/data/noidaColleges'
import type { ContentStatus } from '@/lib/db/types'
import { requireAdmin } from '@/lib/server-auth'
import { notifySearchEngines } from "@/lib/indexnow"
import { clearCollegesCache } from '@/lib/collegesData'
import { logActivity } from "@/lib/activity"

/** Refresh every page that lists or shows colleges after an admin change. */
function refreshCollegePages(...slugs: (string | null | undefined)[]) {
  clearCollegesCache()
  revalidatePath('/admin/colleges')
  revalidatePath('/colleges')
  revalidatePath('/')
  for (const slug of slugs) if (slug) revalidatePath(`/colleges/${slug}`)
}

/** Parse a textarea (one item per line or comma-separated) into a string array */
function parseLines(raw: string | null): string[] | null {
  if (!raw || !raw.trim()) return null
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function str(formData: FormData, key: string): string | null {
  return (formData.get(key) as string) || null
}

function num(formData: FormData, key: string): number | null {
  return parseInt(formData.get(key) as string) || null
}

function parseCollegeForm(formData: FormData) {
  // Build details jsonb with tab-level rich data
  const details: Record<string, unknown> = {
    admissions: {
      total_seats:       num(formData, 'admissions_total_seats'),
      process:           str(formData, 'admissions_process'),
      application_start: str(formData, 'admissions_app_start'),
      application_end:   str(formData, 'admissions_app_end'),
      categories:        str(formData, 'admissions_categories'),
      important_dates:   str(formData, 'admissions_important_dates'),
    },
    cutoffs:           str(formData, 'cutoffs'),
    rankings_extra:    str(formData, 'rankings_extra'),
    scholarships:      str(formData, 'scholarships'),
    facilities_detail: str(formData, 'facilities_detail'),
    alumni:            str(formData, 'alumni'),
    faqs:              str(formData, 'faqs'),
    // ── Long-form page content ──
    accreditations:         str(formData, 'accreditations'),
    brochure_url:           str(formData, 'brochure_url'),
    apply_url:              str(formData, 'apply_url'),
    updated_on:             str(formData, 'updated_on'),
    updated_by:             str(formData, 'updated_by'),
    reviewed_by:            str(formData, 'reviewed_by'),
    latest_updates:         str(formData, 'latest_updates'),
    campus_area:            str(formData, 'campus_area'),
    student_faculty_ratio:  str(formData, 'student_faculty_ratio'),
    total_students:         num(formData, 'total_students'),
    faculty_count:          num(formData, 'faculty_count'),
    highlights_table:       str(formData, 'highlights_table'),
    info_content:           str(formData, 'info_content'),
    courses_fees_table:     str(formData, 'courses_fees_table'),
    courses_content:        str(formData, 'courses_content'),
    admission_content:      str(formData, 'admission_content'),
    cutoff_content:         str(formData, 'cutoff_content'),
    placement_highlights:   str(formData, 'placement_highlights'),
    placement_content:      str(formData, 'placement_content'),
    infrastructure_content: str(formData, 'infrastructure_content'),
    rankings_content:       str(formData, 'rankings_content'),
    online_programs:        str(formData, 'online_programs'),
    online_approvals:       str(formData, 'online_approvals'),
    online_url:             str(formData, 'online_url'),
    online_content:         str(formData, 'online_content'),
  }

  return {
    name:           formData.get('name') as string,
    short_name:     str(formData, 'short_name'),
    slug:           formData.get('slug') as string,
    affiliation:    str(formData, 'affiliation'),
    stream:         str(formData, 'stream'),
    description:    str(formData, 'description'),
    city:           str(formData, 'city'),
    state:          str(formData, 'state'),
    location:       str(formData, 'location'),
    address:        str(formData, 'address'),
    type:           str(formData, 'type'),
    established:    num(formData, 'established'),
    naac_grade:     str(formData, 'naac_grade'),
    nirf_rank:      num(formData, 'nirf_rank'),
    website:        str(formData, 'website'),
    phone:          str(formData, 'phone'),
    email:          str(formData, 'email'),
    cover_url:      str(formData, 'cover_url'),
    logo_url:       str(formData, 'logo_url'),
    // Arrays
    courses:        parseLines(formData.get('courses') as string),
    specializations: parseLines(formData.get('specializations') as string),
    entrance_exams: parseLines(formData.get('entrance_exams') as string),
    top_recruiters: parseLines(formData.get('top_recruiters') as string),
    highlights:     parseLines(formData.get('highlights') as string),
    tags:           parseLines(formData.get('tags') as string),
    // Fees & placement
    fees_min:       num(formData, 'fees_min'),
    fees_max:       num(formData, 'fees_max'),
    avg_placement:  num(formData, 'avg_placement'),
    highest_pkg:    num(formData, 'highest_pkg'),
    // Facilities
    hostel:         formData.get('hostel') === 'on',
    // Status
    status:         ((formData.get('status') as string) || 'draft') as ContentStatus,
    // Rich structured data (stored in details jsonb)
    details,
  }
}

export async function createCollegeAction(formData: FormData) {
  await requireAdmin()
  const data = parseCollegeForm(formData)
  if (!data.name || !data.slug) throw new Error('Name and slug are required')
  await upsertCollege(data)
  refreshCollegePages(data.slug)
  await logActivity({ action: 'college.create', target: data.name })
  redirect('/admin/colleges')
}

export async function updateCollegeAction(id: string, formData: FormData) {
  await requireAdmin()
  const data = parseCollegeForm(formData)
  // Merge with the stored details so structured data (courses_fees, placements,
  // synced rankings…) is not wiped when a form field is left empty.
  const admin = createAdminClient()
  const { data: existing } = await admin.from('colleges').select('details').eq('id', id).single()
  const old = ((existing as { details?: Record<string, unknown> } | null)?.details ?? {}) as Record<string, unknown>
  const merged: Record<string, unknown> = { ...old }
  for (const [k, v] of Object.entries(data.details)) {
    if (v === null && old[k] !== undefined && typeof old[k] === 'object') continue
    merged[k] = v
  }
  const { data: before } = await admin.from('colleges').select('slug').eq('id', id).maybeSingle()
  await upsertCollege({ id, ...data, details: merged })
  // Refresh the new slug and, if the slug was changed, the old one
  refreshCollegePages(data.slug, (before as { slug?: string } | null)?.slug)
  await logActivity({ action: 'college.update', target: data.name })
  if (data.slug && data.status === 'published') notifySearchEngines([`/colleges/${data.slug}`])
  redirect(`/admin/colleges/${id}`)
}

export async function deleteCollegeAction(id: string) {
  await requireAdmin()
  const { data: row } = await createAdminClient().from('colleges').select('slug').eq('id', id).maybeSingle()
  await deleteCollege(id)
  refreshCollegePages((row as { slug?: string } | null)?.slug)
  await logActivity({ action: 'college.delete', target: (row as { slug?: string } | null)?.slug ?? id })
}

export async function approveReviewAction(reviewId: string, collegeId: string) {
  await requireAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('reviews').update({ status: 'published' }).eq('id', reviewId)
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/colleges/${collegeId}`)
  revalidatePath('/admin/reviews')
  revalidatePath('/admin/approvals')
}

export async function rejectReviewAction(reviewId: string, collegeId: string) {
  await requireAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('reviews').update({ status: 'rejected' }).eq('id', reviewId)
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/colleges/${collegeId}`)
  revalidatePath('/admin/reviews')
  revalidatePath('/admin/approvals')
}

export async function deleteReviewAction(reviewId: string, collegeId: string) {
  await requireAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('reviews').delete().eq('id', reviewId)
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/colleges/${collegeId}`)
  revalidatePath('/admin/reviews')
}

/**
 * Sync all 105 static colleges into the database.
 * Uses UPSERT ON CONFLICT slug — safe to run multiple times.
 * Colleges already in DB are updated with latest static data.
 * Returns { success, failed, errors }.
 */
export async function syncStaticCollegesToDBAction(): Promise<{
  success: number
  failed: number
  errors: string[]
}> {
  await requireAdmin()
  const admin = createAdminClient()
  let success = 0
  let failed = 0
  const errors: string[] = []

  // First, probe which extra columns exist
  const { data: probeData, error: probeError } = await admin
    .from('colleges')
    .select('slug,short_name,stream,courses,fees_min,hostel,highlights,tags')
    .limit(1)
  const hasExtraColumns = !probeError

  for (const c of staticColleges) {
    try {
      // Base payload — always safe (columns that exist in original migration)
      const basePayload: Record<string, unknown> = {
        slug:        c.slug,
        name:        c.name,
        type:        c.type ?? null,
        established: c.established ?? null,
        naac_grade:  c.naac ?? null,
        nirf_rank:   c.nirfRank ?? null,
        city:        c.location ?? null,
        state:       'Maharashtra',
        address:     c.address ?? null,
        location:    c.location ?? null,
        description: c.description ?? null,
        website:     c.website ?? null,
        phone:       c.phone ?? null,
        email:       c.email ?? null,
        cover_url:   c.image ?? null,
        status:      'published' as ContentStatus,
        // Pack all rich data into details jsonb (always works)
        details: {
          ...(c.details ?? {}),
          // Store extras in details so nothing is lost even without migration
          short_name:      c.shortName ?? null,
          affiliation:     c.affiliation ?? null,
          stream:          c.stream ?? null,
          courses:         c.courses ?? [],
          specializations: c.specializations ?? [],
          fees_min:        c.feesRange?.min ?? 0,
          fees_max:        c.feesRange?.max ?? 0,
          avg_placement:   c.avgPlacement ?? 0,
          highest_pkg:     c.highestPlacement ?? 0,
          top_recruiters:  c.topRecruiters ?? [],
          entrance_exams:  c.entranceExams ?? [],
          hostel:          c.hostel ?? false,
          highlights:      c.highlights ?? [],
          tags:            c.tags ?? [],
          rating:          c.rating ?? 0,
          review_count:    c.reviewCount ?? 0,
        },
      }

      // If extra columns exist (migration has been run), also write to dedicated columns
      if (hasExtraColumns) {
        Object.assign(basePayload, {
          short_name:      c.shortName ?? null,
          affiliation:     c.affiliation ?? null,
          stream:          c.stream ?? null,
          courses:         c.courses ?? null,
          specializations: c.specializations ?? null,
          fees_min:        c.feesRange?.min ?? null,
          fees_max:        c.feesRange?.max ?? null,
          avg_placement:   c.avgPlacement ?? null,
          highest_pkg:     c.highestPlacement ?? null,
          top_recruiters:  c.topRecruiters ?? null,
          entrance_exams:  c.entranceExams ?? null,
          hostel:          c.hostel ?? false,
          highlights:      c.highlights ?? null,
          tags:            c.tags ?? null,
          rating:          c.rating ?? null,
          review_count:    c.reviewCount ?? null,
        })
      }

      const { error } = await admin
        .from('colleges')
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .upsert(basePayload as any, { onConflict: 'slug' })
      if (error) {
        failed++
        errors.push(`${c.slug}: ${error.message}`)
      } else {
        success++
      }
    } catch (err) {
      failed++
      errors.push(`${c.slug}: ${String(err)}`)
    }
  }

  refreshCollegePages()
  return { success, failed, errors }
}

/**
 * Sync all 20 Noida colleges from noidaColleges.ts into the database.
 * Uses UPSERT ON CONFLICT slug — safe to run multiple times.
 */
export async function syncNoidaCollegesToDBAction(): Promise<{
  success: number
  failed: number
  errors: string[]
}> {
  await requireAdmin()
  const admin = createAdminClient()
  let success = 0
  let failed = 0
  const errors: string[] = []

  for (const c of noidaColleges) {
    try {
      const payload: Record<string, unknown> = {
        slug:            c.slug,
        name:            c.name,
        short_name:      c.shortName ?? null,
        type:            c.type ?? null,
        established:     c.established ?? null,
        affiliation:     c.affiliation ?? null,
        naac_grade:      c.naac ?? null,
        nirf_rank:       c.nirfRank ?? null,
        city:            c.location?.split(',')[1]?.trim() ?? 'Noida',
        state:           'Uttar Pradesh',
        address:         c.address ?? null,
        location:        c.location ?? null,
        stream:          c.stream ?? null,
        description:     c.description ?? null,
        website:         c.website ?? null,
        phone:           c.phone ?? null,
        email:           c.email ?? null,
        cover_url:       c.image ?? null,
        courses:         c.courses ?? null,
        specializations: c.specializations ?? null,
        fees_min:        c.feesRange?.min ?? null,
        fees_max:        c.feesRange?.max ?? null,
        avg_placement:   c.avgPlacement ?? null,
        highest_pkg:     c.highestPlacement ?? null,
        top_recruiters:  c.topRecruiters ?? null,
        entrance_exams:  c.entranceExams ?? null,
        hostel:          c.hostel ?? false,
        highlights:      c.highlights ?? null,
        tags:            c.tags ?? null,
        rating:          c.rating ?? null,
        review_count:    c.reviewCount ?? null,
        status:          'published' as ContentStatus,
        details: {
          short_name:      c.shortName,
          affiliation:     c.affiliation,
          stream:          c.stream,
          courses:         c.courses ?? [],
          specializations: c.specializations ?? [],
          fees_min:        c.feesRange?.min ?? 0,
          fees_max:        c.feesRange?.max ?? 0,
          avg_placement:   c.avgPlacement ?? 0,
          highest_pkg:     c.highestPlacement ?? 0,
          top_recruiters:  c.topRecruiters ?? [],
          entrance_exams:  c.entranceExams ?? [],
          hostel:          c.hostel ?? false,
          highlights:      c.highlights ?? [],
          tags:            c.tags ?? [],
          rating:          c.rating ?? 0,
          review_count:    c.reviewCount ?? 0,
          city:            'Noida',
          state:           'Uttar Pradesh',
        },
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (admin.from('colleges') as any).upsert(payload, { onConflict: 'slug' })
      if (error) {
        failed++
        errors.push(`${c.slug}: ${error.message}`)
      } else {
        success++
      }
    } catch (err) {
      failed++
      errors.push(`${c.slug}: ${String(err)}`)
    }
  }

  refreshCollegePages()
  revalidatePath('/colleges-in-noida')
  return { success, failed, errors }
}
