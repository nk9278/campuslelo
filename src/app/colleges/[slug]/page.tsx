import { getSeoOverride } from "@/lib/dbExams"
import { aOrAn } from "@/lib/utils"
import { collegeHref } from "@/lib/collegeHref"
import { scrubCollege, scrubDetails, scrubArticle } from "@/lib/verified"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { colleges, getCollegeBySlug } from "@/data/colleges"
import { noidaColleges } from "@/data/noidaColleges"
import { ADMISSION_YEAR } from "@/lib/site"

export const revalidate = 300 // ISR, re-render every 5 min; on-demand revalidation via admin also busts this
import { getCollegeBySlug as getDBCollege, DBCollege, CollegeDetails } from "@/lib/db"
import CollegeProfile from "@/components/colleges/CollegeProfile"
import CollegeAtAGlance from "@/components/seo/CollegeAtAGlance"
import { titleName, generateMetadata as genMeta, generateBreadcrumbSchema, generateCollegeSchema, generateCollegeWebPageSchema, generateFAQSchema, generateHowToSchema } from "@/lib/seo"
import type { College } from "@/types"
import { safeJsonLd } from "@/lib/jsonld"
import { getFilterPage, allFilterPageSlugs, cityOf } from "@/lib/filterPages"
import { slugValue } from "@/lib/filterContent"
import { getOnlineUniversityForCollege } from "@/lib/onlineUniversities"
import FilterPageView, { filterPageMetadata } from "@/components/colleges/FilterPageView"
import { parseCsv, parseKeyValueLines, parseLatestUpdates, parseCoursesFeesTable, parseOnlinePrograms } from "@/lib/collegeContent"

// ─── details normalisation helpers ────────────────────────────────────────────
// The admin form saves plain text; the structured CollegeDetails type expects
// arrays. These helpers bridge the gap at read-time.

/** Parse "Q: ...\nA: ...\n---" text → { q, a }[] */
function parseFaqString(raw: string): { q: string; a: string }[] {
  if (!raw?.trim()) return []
  return raw
    .split(/\n?---+\n?/)
    .map(block => {
      const q = block.match(/^Q:\s*(.+)/m)?.[1]?.trim()
      const a = block.match(/^A:\s*([\s\S]+)/m)?.[1]?.trim()
      return q && a ? { q, a } : null
    })
    .filter((x): x is { q: string; a: string } => x !== null)
}

/** Parse "Name: description" (one per line) → { name, description }[] */
function parseTextToFacilities(raw: string): CollegeDetails['facilities'] {
  if (!raw?.trim()) return []
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0 && colonIdx < 80) {
        return { name: line.slice(0, colonIdx).trim(), description: line.slice(colonIdx + 1).trim() }
      }
      // Fallback — whole line is the name
      return { name: line, description: '' }
    })
}

/** Parse "Name: eligibility — amount" (one per line) → { name, eligibility, amount }[] */
function parseTextToScholarships(raw: string): NonNullable<CollegeDetails['scholarships']> {
  if (!raw?.trim()) return []
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0 && colonIdx < 80) {
        const name = line.slice(0, colonIdx).trim()
        const rest = line.slice(colonIdx + 1).trim()
        // "eligibility — amount" or "eligibility - amount"
        const sep = rest.search(/\s[—–-]{1,2}\s/)
        if (sep > 0) {
          return { name, eligibility: rest.slice(0, sep).trim(), amount: rest.slice(sep).replace(/^[\s—–-]+/, '').trim() }
        }
        return { name, eligibility: rest, amount: '' }
      }
      return { name: line, eligibility: '', amount: '' }
    })
}

/** Parse "Name | Designation | Batch" (one per line) → { name, designation, batch }[] */
function parseTextToAlumni(raw: string): NonNullable<CollegeDetails['alumni']> {
  if (!raw?.trim()) return []
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(line => {
      const parts = line.split('|').map(p => p.trim())
      if (parts.length >= 2) {
        return { name: parts[0], designation: parts[1], batch: parts[2] ?? undefined }
      }
      // Try comma-separated
      const commas = line.split(',').map(p => p.trim())
      if (commas.length >= 2) {
        return { name: commas[0], designation: commas.slice(1).join(', '), batch: undefined }
      }
      return { name: line, designation: '', batch: undefined }
    })
}

/** Parse "Step 1: Title - description" (one per line) → admission_process array */
function parseAdmissionsProcess(raw: string): NonNullable<CollegeDetails['admission_process']> {
  if (!raw?.trim()) return []
  return raw
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map((line, i) => {
      const stepMatch = line.match(/^(?:step\s+)?(\d+)[.:)\s]+(.+)/i)
      if (stepMatch) {
        const stepNum = parseInt(stepMatch[1])
        const rest = stepMatch[2]
        const colonIdx = rest.indexOf(':')
        if (colonIdx > 0 && colonIdx < 60) {
          return { step: stepNum, title: rest.slice(0, colonIdx).trim(), description: rest.slice(colonIdx + 1).trim() }
        }
        return { step: stepNum, title: rest.slice(0, 60), description: rest }
      }
      return { step: i + 1, title: line.slice(0, 60), description: line }
    })
}

/**
 * Transform the raw `details` JSONB (as saved by the admin form) into the
 * structured CollegeDetails shape that CollegeProfile expects.
 * Admin saves plain text; we parse it at read-time.
 */
function normalizeDetails(raw: CollegeDetails | undefined): CollegeDetails | undefined {
  if (!raw) return undefined
  const r = raw as Record<string, unknown>
  const out: CollegeDetails = { ...raw }

  // FAQs: "Q: ...\nA: ...\n---" string → { q, a }[]
  // Use Array.isArray check — string values have truthy .length which would fool !out.faqs?.length
  if (!Array.isArray(out.faqs) && typeof r.faqs === 'string') {
    const parsed = parseFaqString(r.faqs)
    if (parsed.length) out.faqs = parsed
  }

  // Facilities: facilities_detail "Name: desc\n..." → facilities []
  if (!Array.isArray(out.facilities) && typeof r.facilities_detail === 'string') {
    const parsed = parseTextToFacilities(r.facilities_detail as string)
    if (parsed?.length) out.facilities = parsed
  }

  // Scholarships: plain text → scholarships []
  if (!Array.isArray(out.scholarships) && typeof r.scholarships === 'string') {
    const parsed = parseTextToScholarships(r.scholarships as string)
    if (parsed.length) out.scholarships = parsed
  }

  // Alumni: "Name | Designation | Batch" plain text → alumni []
  if (!Array.isArray(out.alumni) && typeof r.alumni === 'string') {
    const parsed = parseTextToAlumni(r.alumni as string)
    if (parsed.length) out.alumni = parsed
  }

  // Admission process: admissions.process text → admission_process []
  const adm = r.admissions as Record<string, unknown> | undefined
  if (!out.admission_process?.length && typeof adm?.process === 'string') {
    const parsed = parseAdmissionsProcess(adm.process as string)
    if (parsed.length) out.admission_process = parsed
  }

  // ── Long-form content (admin plain text → structured) ──
  const o = out as Record<string, unknown>
  const accr = parseCsv(r.accreditations)
  o.accreditations = accr.length ? accr : undefined
  const updates = parseLatestUpdates(r.latest_updates)
  o.latest_updates = updates.length ? updates : undefined
  const hl = parseKeyValueLines(r.highlights_table)
  o.highlights_table = hl.length ? hl : undefined
  const ph = parseKeyValueLines(r.placement_highlights)
  o.placement_highlights = ph.length ? ph : undefined
  if (!out.courses_fees?.length) {
    const rows = parseCoursesFeesTable(r.courses_fees_table)
    if (rows.length) out.courses_fees = rows
  }
  if (!Array.isArray(r.online_programs)) {
    const online = parseOnlinePrograms(r.online_programs)
    o.online_programs = online.length ? online : undefined
  }
  if (!Array.isArray(r.online_approvals)) {
    const oa = parseCsv(r.online_approvals)
    o.online_approvals = oa.length ? oa : undefined
  }
  // Text fields: keep only non-empty strings
  for (const k of ['online_content', 'online_url', 'info_content', 'courses_content', 'admission_content', 'cutoff_content', 'placement_content', 'infrastructure_content', 'rankings_content', 'brochure_url', 'apply_url', 'updated_on', 'updated_by', 'reviewed_by']) {
    if (typeof r[k] !== 'string' || !(r[k] as string).trim()) o[k] = undefined
  }

  return out
}
// ─────────────────────────────────────────────────────────────────────────────

const ARTICLE_KEYS = ['online_content', 'info_content', 'courses_content', 'admission_content', 'cutoff_content', 'placement_content', 'infrastructure_content', 'rankings_content'] as const

/** Apply the verified-data policy, but scrub long-form articles line-by-line so markdown tables/lists survive. */
function scrubRichDetails(details: CollegeDetails | undefined): CollegeDetails | undefined {
  if (!details) return details
  const d = details as Record<string, unknown>
  const articles: Record<string, string> = {}
  for (const k of ARTICLE_KEYS) {
    if (typeof d[k] === 'string') articles[k] = scrubArticle(d[k] as string)
  }
  const scrubbed = scrubDetails(details) as Record<string, unknown>
  for (const [k, v] of Object.entries(articles)) scrubbed[k] = v || undefined
  return scrubbed as CollegeDetails
}

function mapDBToCollege(db: DBCollege): College {
  return {
    id:               db.id ?? 0,
    slug:             db.slug,
    name:             db.name,
    shortName:        db.short_name ?? db.name,
    type:             (db.type as College['type']) ?? 'Private',
    established:      db.established ?? 2000,
    affiliation:      db.affiliation ?? '',
    naac:             (db.naac_grade as College['naac']) ?? 'A',
    nirfRank:         db.nirf_rank ?? null,
    location:         db.city ? [db.city, db.state].filter(Boolean).join(', ') : (db.address ?? ''),
    city:             db.city || undefined,
    state:            db.state || undefined,
    address:          db.address ?? db.city ?? '',
    courses:          db.courses ?? [],
    specializations:  db.specializations ?? [],
    feesRange:        { min: db.fees_min ?? 0, max: db.fees_max ?? 0 },
    avgPlacement:     db.avg_placement ?? 0,
    highestPlacement: db.highest_pkg ?? 0,
    topRecruiters:    db.top_recruiters ?? [],
    entranceExams:    db.entrance_exams ?? [],
    hostel:           db.hostel ?? false,
    rating:           db.rating ?? 0,
    reviewCount:      db.review_count ?? 0,
    reviews:          [],
    tags:             db.tags ?? [],
    description:      db.description ?? '',
    highlights:       db.highlights ?? [],
    website:          db.website ?? '',
    phone:            db.phone ?? '',
    email:            db.email ?? '',
    image:            db.image_url ?? undefined,
    logo:             db.logo_url ?? undefined,
    stream:           (db.stream as College['stream']) ?? 'Engineering',
  }
}

interface Props {
  params: Promise<{ slug: string }>
}

// Generate static params: local static + Express backend published
export async function generateStaticParams() {
  const localSlugs = colleges.map((c) => ({ slug: c.slug }))
  const slugSet = new Set(localSlugs.map((s) => s.slug))

  // Add Express backend published college slugs
  try {
    const { getAllColleges } = await import('@/lib/db')
    const { colleges: dbColleges } = await getAllColleges({ status: 'published', limit: 500 })
    for (const c of dbColleges) {
      if (!slugSet.has(c.slug)) {
        localSlugs.push({ slug: c.slug })
        slugSet.add(c.slug)
      }
    }
  } catch { /* ignore: backend not running yet */ }

  // Full static filter pages (colleges-in-india, engineering-colleges-in-pune, ...)
  for (const slug of await allFilterPageSlugs()) {
    if (!slugSet.has(slug)) { localSlugs.push({ slug }); slugSet.add(slug) }
  }

  return localSlugs
}

/** Rows saved at Admin → Courses for this college, in the shape the profile's fees table uses */
async function getCollegeCourseRows(collegeId: unknown): Promise<NonNullable<CollegeDetails["courses_fees"]>> {
  if (!collegeId) return []
  try {
    const { createAdminClient } = await import("@/lib/db/client")
    const { data, error } = await createAdminClient()
      .from("college_courses")
      .select("course_name, specialization, course_type, duration, fees_per_year, total_fees, seats, eligibility, entrance_exam")
      .eq("college_id", collegeId)
      .order("course_name")
    if (error || !data) return []
    return (data as Record<string, unknown>[]).map((r) => ({
      program: r.specialization ? `${r.course_name} (${r.specialization})` : String(r.course_name ?? ""),
      level: (r.course_type as string) || undefined,
      duration: (r.duration as string) || "",
      eligibility: (r.eligibility as string) || "",
      selection: (r.entrance_exam as string) || "",
      fees_per_year: Number(r.fees_per_year) || 0,
      total_fees: Number(r.total_fees) || 0,
      seats: r.seats ? Number(r.seats) : undefined,
    })).filter((r) => r.program)
  } catch {
    return []
  }
}

// Resolve college + details: database (published) first, then the built-in data
async function resolveCollege(slug: string): Promise<{ college: College; details?: CollegeDetails } | null> {
  // 1. Try Supabase published colleges
  try {
    const dbCollege = await getDBCollege(slug)
    if (dbCollege && dbCollege.status === 'published') {
      // Merge top-level faqs into details, then normalise all admin-saved plain text
      const rawDetails: CollegeDetails | undefined = dbCollege.details
        ? { ...dbCollege.details, faqs: dbCollege.details.faqs ?? dbCollege.faqs }
        : dbCollege.faqs?.length
          ? { faqs: dbCollege.faqs }
          : undefined
      const details = normalizeDetails(rawDetails)
      // Course-wise fees from Admin → Courses (table college_courses) take precedence over the free-text table
      const courseRows = await getCollegeCourseRows(dbCollege.id)
      const withCourses = courseRows.length ? { ...(details ?? {}), courses_fees: courseRows } as CollegeDetails : details
      return { college: scrubCollege(mapDBToCollege(dbCollege)), details: scrubRichDetails(withCourses) }
    }
  } catch {
    // ignore DB errors, fall through
  }

  // 2. Try local static data
  const local = getCollegeBySlug(slug) ?? noidaColleges.find((c) => c.slug === slug)
  if (local) return { college: local, details: local.details }

  return null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const resolved = await resolveCollege(slug)
  if (!resolved) {
    const fp = await getFilterPage(slug)
    return fp ? filterPageMetadata(fp) : {}
  }
  const { college } = resolved

  const feesMin    = college.feesRange.min > 0 ? `₹${(college.feesRange.min / 100000).toFixed(1)}L` : ""
  const feesMax    = college.feesRange.max > 0 ? `₹${(college.feesRange.max / 100000).toFixed(1)}L/yr` : ""
  const feesText   = feesMin && feesMax ? ` | Fees ${feesMin}–${feesMax}` : ""
  const placText   = college.avgPlacement > 0
    ? ` | Avg Pkg ₹${(college.avgPlacement / 100000).toFixed(1)} LPA`
    : ""
  const streamText = college.stream === "Engineering" ? " Engineering" :
                     college.stream === "MBA" ? " MBA" :
                     college.stream === "Medical" ? " Medical" :
                     college.stream === "Law" ? " Law" :
                     college.stream === "Architecture" ? " Architecture" : ""
  const where      = `${college.location ?? ""} ${college.address ?? ""} ${slug}`
  const cityName   = cityOf(college) || (/greater[ -]noida/i.test(where) ? "Greater Noida" : /noida/i.test(where) ? "Noida" : (college.location ?? "").split(",").map((x) => x.trim()).filter(Boolean).find((x) => !/maharashtra|uttar pradesh|india/i.test(x) && !/\d/.test(x)) || "India")
  const exam1      = college.entranceExams[0] ?? "entrance exam"
  const exam2      = college.entranceExams[1] ? ` / ${college.entranceExams[1]}` : ""
  // Title: "<College> 2027: Fees, Cutoff, Placements & Admission" (shortened word by word when long)
  const seo = await getSeoOverride("colleges", slug)
  const title = seo?.meta_title || `${titleName(college)} ${ADMISSION_YEAR}: Fees, Cutoff, Placements & Admission`

  return genMeta({
    title,
    description: seo?.meta_description || `${college.name} (${college.shortName}) is ${aOrAn(college.type ?? "")} ${college.type}${streamText} college in ${cityName}. Admission ${ADMISSION_YEAR} via ${exam1}${exam2}. See courses, hostel, scholarships and how to apply.`,
    path: `/colleges/${slug}`,
    keywords: [
      college.name.toLowerCase(),
      `${college.name.toLowerCase()} ${cityName.toLowerCase()}`,
      `${college.name.toLowerCase()} admission ${ADMISSION_YEAR}`,
      `${college.name.toLowerCase()} fees ${ADMISSION_YEAR}`,
      `${college.name.toLowerCase()} cutoff 2026`,
      `${college.name.toLowerCase()} placements`,
      `${college.name.toLowerCase()} ranking`,
      college.shortName.toLowerCase(),
      `${college.shortName.toLowerCase()} admission ${ADMISSION_YEAR}`,
      `${college.shortName.toLowerCase()} fees ${ADMISSION_YEAR}`,
      `${college.shortName.toLowerCase()} cutoff 2026`,
      `${college.shortName.toLowerCase()} placements`,
      `${college.shortName.toLowerCase()} hostel`,
      `${college.shortName.toLowerCase()} scholarship`,
      `${college.shortName.toLowerCase()} courses`,
      `${college.shortName.toLowerCase()} reviews`,
      `best ${college.stream.toLowerCase()} colleges in ${cityName.toLowerCase()}`,
      ...(college.entranceExams.map(e => `${e.toLowerCase()} colleges ${cityName.toLowerCase()}`)),
      ...(seo?.keywords ?? []),
    ],
  })
}

export default async function CollegePage({ params }: Props) {
  const { slug } = await params
  const resolved = await resolveCollege(slug)
  if (!resolved) {
    const fp = await getFilterPage(slug)
    if (fp) return <FilterPageView def={fp} />
    notFound()
  }
  const { college, details } = resolved
  const cityName = cityOf(college) || (college.location ?? "").split(",").map((x) => x.trim()).filter(Boolean).find((x) => !/maharashtra|uttar pradesh|india/i.test(x) && !/d/.test(x)) || "India"

  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Colleges", url: "/colleges" },
    { name: college.shortName, url: `/colleges/${slug}` },
  ])

  const collegeSchema = generateCollegeSchema({
    name: college.name,
    description: college.description,
    address: college.address,
    phone: college.phone,
    email: college.email,
    website: college.website,
    established: college.established,
    naac: college.naac,
    nirfRank: college.nirfRank,
    courses: college.courses,
    feesMin: college.feesRange.min || undefined,
    feesMax: college.feesRange.max || undefined,
    avgPlacement: college.avgPlacement || undefined,
    type: college.type,
    image: college.image,
    rating: college.rating,
    reviewCount: college.reviewCount,
    slug,
    reviews: college.reviews ?? [],
    location: college.location,
    city: college.city,
    state: college.state,
  })

  const webPageSchema = generateCollegeWebPageSchema({
    name: college.name,
    shortName: college.shortName,
    slug,
    naac: college.naac,
    nirfRank: college.nirfRank,
    type: college.type,
    feesMin: college.feesRange.min || undefined,
    feesMax: college.feesRange.max || undefined,
    avgPlacement: college.avgPlacement || undefined,
    entranceExams: college.entranceExams,
    location: college.location,
  })

  // HowTo schema from admission_process details — surfaces in AI step snippets
  const admissionSteps = Array.isArray(details?.admission_process) && details!.admission_process.length > 0
    ? details!.admission_process
    : null
  const howToSchema = admissionSteps
    ? generateHowToSchema(`How to get admission in ${college.name} 2026`, admissionSteps)
    : null

  // Build FAQ schema from details.faqs (DB) or college.faqs (static) or auto-generated fallback
  const rawFaqs: { q: string; a: string }[] =
    (Array.isArray(details?.faqs) && details!.faqs.length > 0 ? details!.faqs : null) ??
    (Array.isArray((college as { faqs?: { q: string; a: string }[] }).faqs) ? (college as { faqs?: { q: string; a: string }[] }).faqs ?? [] : [])

  // Auto-generate FAQs if none exist — ensures every college page has FAQ rich results
  const faqsForSchema: { q: string; a: string }[] = rawFaqs.length > 0 ? rawFaqs : [
    {
      q: `What is the fee structure at ${college.name} in 2026?`,
      a: college.feesRange.min > 0
        ? `Annual fees at ${college.shortName} range from ₹${(college.feesRange.min / 100000).toFixed(1)}L to ₹${(college.feesRange.max / 100000).toFixed(1)}L per year depending on the programme.`
        : `Contact ${college.shortName} admissions office for the latest 2026 fee structure.`,
    },
    {
      q: `What entrance exam is required for ${college.shortName} admission?`,
      a: `${college.shortName} accepts ${college.entranceExams.length > 0 ? college.entranceExams.join(", ") : "relevant entrance exams"} for admission. Students must register on the Maharashtra CAP portal after exam results.`,
    },
    {
      q: `Is ${college.shortName} NAAC accredited?`,
      a: `Yes, ${college.shortName} holds NAAC ${college.naac} accreditation${college.nirfRank ? ` and is ranked #${college.nirfRank} in NIRF` : ""}. It is a ${college.type.toLowerCase()} institution in Pune, Maharashtra.`,
    },
    {
      q: `What are the placement statistics at ${college.shortName}?`,
      a: college.avgPlacement > 0
        ? `${college.shortName} average placement package is ₹${(college.avgPlacement / 100000).toFixed(1)} LPA. ${college.topRecruiters.length > 0 ? `Top recruiters include ${college.topRecruiters.slice(0, 4).join(", ")}.` : ""}`
        : `${college.shortName} has an active placement cell. Contact the college for the latest placement data.`,
    },
    {
      q: `Does ${college.shortName} offer hostel facilities?`,
      a: college.hostel
        ? `Yes, ${college.shortName} provides on-campus hostel accommodation for boys and girls with mess and Wi-Fi facilities.`
        : `${college.shortName} does not have an on-campus hostel. Private PG accommodation is available near the campus.`,
    },
  ]
  const faqSchema = generateFAQSchema(faqsForSchema.map((f) => ({ question: f.q, answer: f.a })))

  // Similar colleges — same stream, the next 4 after this one in the list (wrapping around), so
  // every profile in a stream gets internal links instead of the same first four colleges
  // Prefer colleges in the same city; fall back to the same stream across India
  const pool = [...colleges, ...noidaColleges].filter((c, i, a) => a.findIndex((x) => x.slug === c.slug) === i && c.stream === college.stream)
  const myCity = cityOf(college)
  const sameCity = myCity ? pool.filter((c) => cityOf(c) === myCity) : []
  const useCity = sameCity.length > 1
  const sameStream = useCity ? sameCity : pool
  const similarPlace = useCity ? myCity : "India"
  const at = sameStream.findIndex((c) => c.slug === slug)
  const similarColleges = sameStream.length <= 1
    ? []
    : Array.from({ length: Math.min(4, sameStream.length - 1) }, (_, k) => sameStream[(Math.max(at, 0) + 1 + k) % sameStream.length])

  // Stream hub URL mapping
  // Comparison page chips — extend as new vs-pages are created
  const comparePages: Record<string, { label: string; href: string }[]> = {
    "coep-college-of-engineering-pune":              [{ label: "COEP vs PICT", href: "/compare" }],
    "pict-pune-institute-of-computer-technology":    [{ label: "COEP vs PICT", href: "/compare" }],
    "sibm-symbiosis-institute-business-management-pune": [{ label: "SIBM vs SCMHRD", href: "/compare" }],
    "vit-pune-vishwakarma-institute-of-technology":  [{ label: "VIT Pune vs MIT-WPU", href: "/compare" }],
    "mit-wpu-mit-world-peace-university":            [{ label: "VIT Pune vs MIT-WPU", href: "/compare" }],
  }
  const compareLinks = comparePages[slug] ?? []

  const filterSlugs = new Set(await allFilterPageSlugs())
  const hubSlug = `${slugValue(college.stream)}-colleges-in-${slugValue(similarPlace)}`
  const streamHub = filterSlugs.has(hubSlug) ? `/colleges/${hubSlug}` : `/colleges?stream=${encodeURIComponent(college.stream)}`
  // "Colleges in <city>" links appear only when that listing page exists, so they never lead to a 404
  const relatedLinks: { label: string; href: string }[] = []
  if (myCity) {
    const cityAll = `colleges-in-${slugValue(myCity)}`
    const cityStream = `${slugValue(college.stream)}-colleges-in-${slugValue(myCity)}`
    if (filterSlugs.has(cityAll)) relatedLinks.push({ label: `Colleges in ${myCity}`, href: `/colleges/${cityAll}` })
    if (filterSlugs.has(cityStream)) relatedLinks.push({ label: `${college.stream} Colleges in ${myCity}`, href: `/colleges/${cityStream}` })
  }

  // Online Degrees tab: a linked online university (online_universities.college_slug) wins over the college's own text fields
  const onlineUni = await getOnlineUniversityForCollege(slug)
  const profileDetails: CollegeDetails | undefined = onlineUni && onlineUni.programs.length
    ? {
        ...(details ?? {}),
        online_programs: onlineUni.programs.map((p) => ({
          program: p.name, level: p.level ?? "", duration: p.duration ?? "", eligibility: p.eligibility ?? "",
          fees: p.total_fees ? `₹${p.total_fees.toLocaleString("en-IN")}` : "", specializations: p.specializations, approvals: [],
          href: `/online-universities/${onlineUni.slug}/${p.slug}`,
        })),
        online_approvals: onlineUni.approvals,
        online_url: onlineUni.website_url ?? undefined,
        online_page: `/online-universities/${onlineUni.slug}`,
      } as CollegeDetails
    : details

  return (
    <>
      <script id="breadcrumb" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script id="college-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(collegeSchema) }} />
      <script id="webpage-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(webPageSchema) }} />
      <script id="faq-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      {howToSchema && (
        <script id="howto-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(howToSchema) }} />
      )}
      <div className="bg-surface min-h-screen">
        <CollegeProfile college={college} details={profileDetails} relatedLinks={relatedLinks} />
        <CollegeAtAGlance college={college} />

        {/* ── Server-rendered FAQ section — always visible to AI crawlers ──────
            CollegeProfile renders FAQs behind a JS tab click (client component),
            which AI crawlers cannot execute. This section duplicates the same FAQ
            data as static HTML so Google AIO, ChatGPT and Perplexity can cite it.  */}
        <section className="bg-white border-t py-10 px-4" id="faq-section">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions: {college.name}
            </h2>
            <div className="space-y-0 divide-y divide-gray-100">
              {faqsForSchema.map((faq, i) => (
                <details key={i} className="group py-4" open={i === 0}>
                  <summary className="flex items-start justify-between gap-4 cursor-pointer list-none">
                    <h3 className="text-sm font-semibold text-gray-800 leading-snug">{faq.q}</h3>
                    <span className="shrink-0 mt-0.5 w-5 h-5 rounded-full bg-gray-100 group-open:bg-orange-100 flex items-center justify-center text-gray-500 group-open:text-orange-600 transition-colors text-xs font-bold select-none">
                      ▾
                    </span>
                  </summary>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed pr-8">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Similar Colleges — server-rendered for SEO link equity */}
        {similarColleges.length > 0 && (
          <section className="bg-white border-t py-10 px-4">
            <div className="max-w-[calc(var(--container-7xl)+3rem)] mx-auto px-4 sm:px-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Similar {college.stream} Colleges in {similarPlace}
                </h2>
                <Link href={streamHub} className="text-sm text-orange-600 hover:text-orange-700 font-semibold">
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {similarColleges.map((c) => (
                  <Link
                    key={c.slug}
                    href={collegeHref(c.slug)}
                    className="group bg-gray-50 hover:bg-orange-50 rounded-xl p-4 border border-gray-100 hover:border-orange-200 transition-all"
                  >
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-orange-600 leading-snug line-clamp-2">
                      {c.shortName}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{c.type}</p>
                    {c.naac && (
                      <span className="inline-block mt-2 text-xs bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                        NAAC {c.naac}
                      </span>
                    )}
                  </Link>
                ))}
              </div>

              {/* Also compare — high-value interlinking to head-to-head pages */}
              {compareLinks.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3 items-center">
                  <span className="text-xs text-gray-400 font-medium">Also compare:</span>
                  {compareLinks.map((cl) => (
                    <Link
                      key={cl.href}
                      href={cl.href}
                      className="text-xs font-semibold text-orange-600 border border-orange-200 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-full transition-colors"
                    >
                      {cl.label} →
                    </Link>
                  ))}
                  <Link
                    href="/compare"
                    className="text-xs font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 px-3 py-1.5 rounded-full transition-colors"
                  >
                    Compare any two colleges →
                  </Link>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
