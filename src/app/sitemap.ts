import { MetadataRoute } from "next"
import { colleges } from "@/data/colleges"
import { ONLINE_PROGRAMS } from "@/data/onlinePrograms"
import { getOnlineUniversities } from "@/lib/onlineUniversities"
import { blogs as staticBlogs } from "@/data/blogs"
import { programAdmissions } from "@/data/mba/programAdmissions"
import { INSTITUTE_SHORT } from "@/data/mba/instituteLabels"
import { exams } from "@/data/exams"
import { getDbExamList } from "@/lib/dbExams"
import { courses } from "@/data/courses"
import { getAllCutoffParams } from "@/data/cutoffs"
import { mbaExams, getMbaExam, EXAM_TOPICS, prepPageIndexable, type ExamTopic } from "@/data/mba/exams"
import { collegesPageIndexable } from "@/data/mba/programAdmissions"
import { regionPages } from "@/data/mba/regionPages"
import { bestPages } from "@/data/mba/bestPages"
import { retiredPages } from "@/data/retiredPages"
import { isNoindexPath } from "@/data/noindexPages"
import { indexableFilterPageSlugs } from "@/lib/filterPages"
import { allCourseFilterSlugs } from "@/lib/courseFilterPages"
import { allExamFilterSlugs } from "@/lib/examFilterPages"
import { allSchSlugs } from "@/lib/scholarshipFilters"
import { getAllCutoffs } from "@/lib/cutoffData"
import { slugValue } from "@/lib/filterContent"
import puneRedirects from "@/data/puneRedirects.json"
import { createAdminClient } from "@/lib/db/client"

const REDIRECTED_PUNE = new Set(puneRedirects.filter((r) => !r.source.includes(":path")).map((r) => r.source.slice(1)))

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages â€" lastModified reflects when content was meaningfully last changed
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL,                               lastModified: "2026-10-05", changeFrequency: "daily",   priority: 1.0 },
    { url: `${BASE_URL}/colleges`,                 lastModified: "2026-10-05", changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,         lastModified: "2026-06-01", changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE_URL}/blog`,                     lastModified: "2026-10-13",   changeFrequency: "daily",   priority: 0.8 },
    { url: `${BASE_URL}/exams`,                    lastModified: "2026-04-01", changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE_URL}/courses`,                  lastModified: "2026-04-01", changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE_URL}/ai-finder`,                lastModified: "2026-03-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/compare`,                  lastModified: "2026-04-01", changeFrequency: "weekly",  priority: 0.7 },
    { url: `${BASE_URL}/counselling`,              lastModified: "2026-10-05", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/predictor`,                lastModified: "2026-04-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/roi-calculator`,           lastModified: "2026-03-01", changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/nirf-insights`,            lastModified: "2026-04-01", changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/privacy`,                  lastModified: "2025-01-01", changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE_URL}/terms`,                    lastModified: "2025-01-01", changeFrequency: "yearly",  priority: 0.3 },
  ]

  // (stream filter query-string URLs removed â€" Google ignores ?param URLs in sitemaps;
  //  each stream has its own canonical landing page already listed in seoPages)

  // All college detail pages (auto-generated from static data)
  const collegePages: MetadataRoute.Sitemap = colleges.map((c) => ({
    url: `${BASE_URL}/colleges/${c.slug}`,
    lastModified: "2026-06-01", // static: prevents every ISR build from signalling "changed today"
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }))

  // Colleges that live only in the database (e.g. Noida / Greater Noida / Ghaziabad profiles)
  let dbCollegePages: MetadataRoute.Sitemap = []
  try {
    const dbClient = createAdminClient()
    const { data, error } = await dbClient.from("colleges").select("slug, updated_at").eq("status", "published").limit(2000)
    if (!error && data) {
      const staticSlugs = new Set(colleges.map((c) => c.slug))
      dbCollegePages = (data as { slug?: string; updated_at?: string }[])
        .filter((c) => c.slug && !staticSlugs.has(c.slug))
        .map((c) => ({
          url: `${BASE_URL}/colleges/${c.slug}`,
          lastModified: c.updated_at || "2026-06-01",
          changeFrequency: "weekly" as const,
          priority: 0.8,
        }))
    }
  } catch {
    dbCollegePages = []
  }

  // Blog pages â€" Database first, fall back to static
  // Real per-post modified dates — a constant new Date() tells Google every post changed today
  let blogEntries: { slug: string; updated: string | Date }[] = []
  try {
    const adminClient = createAdminClient()
    const { data, error } = await adminClient
      .from("blogs")
      .select("slug, updated_at, published_at")
      .eq("status", "published")
      .order("updated_at", { ascending: false })
      .limit(500)
    if (error || !data?.length) throw new Error("empty")
    blogEntries = data.map((b: { slug: string; updated_at?: string; published_at?: string }) => ({
      slug: b.slug,
      updated: b.updated_at || b.published_at || "2026-06-01",
    }))
  } catch {
    blogEntries = []
  }
  // Static posts are always served by /blog/[slug] (DB first, static fallback),
  // so include any static slug the DB doesn't already list.
  const dbSlugs = new Set(blogEntries.map((b) => b.slug))
  blogEntries.push(...staticBlogs
    .filter((b) => !dbSlugs.has(b.slug))
    .map((b) => ({ slug: b.slug, updated: b.date || "2026-06-01" })))
  const blogPages: MetadataRoute.Sitemap = blogEntries.map(({ slug, updated }) => ({
    url: `${BASE_URL}/blog/${slug}`,
    lastModified: updated,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }))

  // SEO landing pages â€" guides, rankings, tools
  const seoPages: MetadataRoute.Sitemap = [
    // Canonical stream guides
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                 lastModified: "2026-06-01", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                         lastModified: "2026-06-01", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/colleges/medical-colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/design-colleges-in-pune`,                      lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/law-colleges-in-pune`,                         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/arts-and-science-colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/pharmacy-colleges-in-pune`,                    lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/government-colleges-in-pune`,                  lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.90 },
    { url: `${BASE_URL}/colleges/architecture-colleges-in-pune`,               lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/science-colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,             lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Ranking pages
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,       lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,               lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/medical-colleges-in-pune`,           lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    // Placement guides
    { url: `${BASE_URL}/engineering-colleges-pune-placement`,       lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/mba-colleges-pune-placement`,               lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Private college comparisons
    { url: `${BASE_URL}/colleges/private-engineering-colleges-in-pune`,         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/private-mba-colleges-in-pune`,                 lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    // Fees & scholarship guides
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,             lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    // Admission without entrance exam guides
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,   lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,            lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    // Direct admission (commercial)
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`, lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.75 },
    // Comparison page
    { url: `${BASE_URL}/compare`,  lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    // Deadline tracker
    { url: `${BASE_URL}/admission-deadline-tracker-2026`,      lastModified: "2026-10-13", changeFrequency: "weekly",  priority: 0.8 },
    // Interactive tools
    { url: `${BASE_URL}/college-fees-calculator`,              lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/pune-college-placement-comparator`,         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.75 },
    // New content pages
    { url: `${BASE_URL}/online-degrees`, lastModified: "2026-12-01", changeFrequency: "weekly", priority: 0.85 },
    ...ONLINE_PROGRAMS.map((p) => ({ url: `${BASE_URL}/online-degrees/${p.slug}`, lastModified: "2026-12-01", changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${BASE_URL}/scholarships`,                              lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/events`,                                    lastModified: "2026-10-13", changeFrequency: "weekly",  priority: 0.85 },
    { url: `${BASE_URL}/placements`,                                lastModified: "2026-10-13", changeFrequency: "weekly",  priority: 0.90 },
    { url: `${BASE_URL}/admission-guide`,                           lastModified: "2026-10-13", changeFrequency: "weekly",  priority: 0.95 },
    { url: `${BASE_URL}/news`,                                      lastModified: "2026-10-13", changeFrequency: "daily",   priority: 0.85 },
    { url: `${BASE_URL}/qa`,                                        lastModified: "2026-10-13", changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE_URL}/ask`,                                       lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.7 },
    // ScholarPath AI features
    { url: `${BASE_URL}/ai-counselor`,                              lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/career-paths`,                              lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Engineering deep-dives
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,      lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // MBA deep-dives
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                               lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                              lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.85 },
    // Medical
    { url: `${BASE_URL}/colleges/medical-colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/medical-colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // NAAC & rankings
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                 lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/top-placement-colleges-pune`,               lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Fees
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Entrance exam clusters
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Streams
    { url: `${BASE_URL}/colleges/science-colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/commerce-colleges-in-pune`,                    lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.85 },
    // Area-specific
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                     lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                    lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                       lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.8 },
    // College comparisons â€" high-traffic keyword pages
    { url: `${BASE_URL}/compare`,                         lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/compare`,                       lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    // Exam-specific pages
    { url: `${BASE_URL}/cutoffs/neet`,                 lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                    lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    // New stream pages
    { url: `${BASE_URL}/colleges/commerce-colleges-in-pune`,                        lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,             lastModified: "2026-05-01", changeFrequency: "monthly", priority: 0.9 },
    // New comparison pages
    { url: `${BASE_URL}/compare`,                       lastModified: "2026-06-03", changeFrequency: "monthly", priority: 0.9 },
    // New category pages
    { url: `${BASE_URL}/colleges/science-colleges-in-pune`,                lastModified: "2026-06-03", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,           lastModified: "2026-06-03", changeFrequency: "monthly", priority: 0.85 },
    // Counselling guide
    { url: `${BASE_URL}/cutoffs/mht-cet`,             lastModified: "2026-06-03", changeFrequency: "weekly",  priority: 0.95 },
    // MBA cluster pages — full keyword coverage
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                                lastModified: "2026-06-11", changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                   lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                       lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                    lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-10-04", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                 lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,               lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.95 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                 lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                 lastModified: "2026-10-04", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/mba`,                                              lastModified: "2026-10-05", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mba-counselling`,                                lastModified: "2026-10-09", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/mba-exam-calendar`,                                  lastModified: "2026-10-05", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/site-map`,                                          lastModified: "2026-10-08", changeFrequency: "weekly",  priority: 0.5 },
    { url: `${BASE_URL}/about`,                                          lastModified: "2026-10-08", changeFrequency: "yearly",  priority: 0.5 },
    { url: `${BASE_URL}/gallery`,                                         lastModified: "2026-12-09", changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/press`,                                              lastModified: "2026-10-05", changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE_URL}/mba-admission-in-delhi`,                               lastModified: "2026-10-27", changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/pgdm-admission-in-delhi`,                              lastModified: "2026-10-27", changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/mba-searches`,                                         lastModified: "2026-11-04", changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/mba-kya-hai`,                                         lastModified: "2026-10-18", changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/mba-vs-pgdm`,                                          lastModified: "2026-10-05", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/fms-delhi-cat-cutoff`, lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/iift-cat-cutoff`, lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mdi-gurgaon-pgdm-admission`, lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/tools`, lastModified: "2026-10-16", changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE_URL}/mba-admission`, lastModified: "2026-10-16", changeFrequency: "weekly",  priority: 0.9 },
    ...programAdmissions.filter((p) => INSTITUTE_SHORT[p.id]).map((p) => ({ url: `${BASE_URL}/mba-admission/${p.id}`, lastModified: p.source.accessed, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${BASE_URL}/mba-cutoff-uttarakhand`,                         lastModified: "2026-10-09", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/career-quiz`, lastModified: "2026-10-15", changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/psychometric-test`, lastModified: "2026-10-15", changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/career-types`, lastModified: "2026-10-15", changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/my-admission-plan`, lastModified: "2026-10-15", changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/mba-cutoff-checker`,                        lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mba-exam-acceptance`,                       lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/uptac-mba-counselling`,                       lastModified: "2026-10-15", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mba-cutoff-uttar-pradesh`,                       lastModified: "2026-10-09", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mba-cutoff-mumbai`,                              lastModified: "2026-10-09", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/mba-cutoff-delhi-ncr`,                                 lastModified: "2026-10-05", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/editorial-policy`,                                     lastModified: "2026-10-05", changeFrequency: "yearly",  priority: 0.4 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,          lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,               lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                    lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                         lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                 lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,         lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,     lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,               lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                         lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,           lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,               lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/mba-colleges-in-pune-with-100-placement`,             lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/mba-colleges-in-pune-highest-package`,                lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/mba-colleges-in-pune-average-package`,                lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/mba-placements-pune`,                                 lastModified: "2026-06-11", changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                    lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                      lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                      lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                        lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                      lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                         lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/cutoffs/cat`,                                     lastModified: "2026-06-11", changeFrequency: "weekly",  priority: 0.95 },
    { url: `${BASE_URL}/cutoffs/cat`,           lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/cutoffs/cat`,           lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/cutoffs/cat`,           lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.88 },
    { url: `${BASE_URL}/colleges/mba-colleges-in-pune`,                          lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    // BTech keyword cluster — full coverage
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                               lastModified: "2026-06-11", changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                          lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.95 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                           lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.95 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                              lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                     lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    { url: `${BASE_URL}/btech-colleges-in-pune-with-placement`,                lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,              lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.90 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                   lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,               lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.92 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                  lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.90 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                 lastModified: "2026-06-11", changeFrequency: "monthly", priority: 0.90 },
    // NEW: missing course pillar pages
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                         lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/engineering-colleges-in-pune`,                       lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/colleges/science-colleges-in-pune`,                         lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.9 },
    // NEW: location pages
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                   lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE_URL}/colleges/colleges-in-pune`,                 lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.8 },
    // ── Noida / UP pages ──────────────────────────────────────────────────────
    { url: `${BASE_URL}/colleges-in-noida`,                        lastModified: "2026-06-10", changeFrequency: "weekly",  priority: 0.95 },
    { url: `${BASE_URL}/engineering-colleges-noida`,               lastModified: "2026-06-10", changeFrequency: "weekly",  priority: 0.95 },
    { url: `${BASE_URL}/colleges-in-greater-noida`,                lastModified: "2026-06-10", changeFrequency: "monthly", priority: 0.85 },
  ]

  // Delhi / Delhi NCR / Greater Noida MBA pages (generated from verified programme data)
  const regionEntries: MetadataRoute.Sitemap = regionPages.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: "2026-10-09",
    changeFrequency: "weekly" as const,
    priority: r.exam || r.scope !== "all" ? 0.8 : 0.9,
  }))

  // Best MBA colleges pages (NIRF 2025 data)
  const bestEntries: MetadataRoute.Sitemap = bestPages.filter((b) => !b.noindex).map((b) => ({
    url: `${BASE_URL}${b.path}`,
    lastModified: "2026-10-16",
    changeFrequency: "monthly" as const,
    priority: b.path.endsWith("-india") ? 0.9 : 0.8,
  }))

  // Cutoff pages â€" one per [exam, college] pair
  const cutoffIndexPage: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/cutoffs`, lastModified: "2026-10-13", changeFrequency: "weekly" as const, priority: 0.9 },
  ]
  const cutoffPages: MetadataRoute.Sitemap = getAllCutoffParams().map(({ exam, college }) => ({
    url: `${BASE_URL}/cutoffs/${exam}/${college}`,
    lastModified: "2026-06-01", // static: cutoff data doesn't change daily
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }))

  // Exam detail pages — non-MBA exams (MHT-CET, JEE, NEET…) from the legacy list
  const examPages: MetadataRoute.Sitemap = exams
    .map((e) => e.name.toLowerCase().replace(/\s+/g, "-"))
    .filter((slug) => !getMbaExam(slug))
    .map((slug) => ({
      url: `${BASE_URL}/exams/${slug}`,
      lastModified: "2026-05-01",
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))

  // Exams added in the admin (bulk import, link import or the Exams editor)
  const dbExamEntries: MetadataRoute.Sitemap = (await getDbExamList())
    .filter((e) => !getMbaExam(e.slug) && !examPages.some((p) => p.url.endsWith(`/exams/${e.slug}`)))
    .map((e) => ({
      url: `${BASE_URL}/exams/${e.slug}`,
      lastModified: e.updated_at ? new Date(e.updated_at).toISOString().slice(0, 10) : "2026-12-01",
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))

  // MBA/PGDM exam hubs + sub-pages (noindexed "colleges" pages excluded)
  const mbaExamPages: MetadataRoute.Sitemap = mbaExams.flatMap((exam) => [
    { url: `${BASE_URL}/exams/${exam.slug}`, lastModified: exam.lastReviewed, changeFrequency: "weekly" as const, priority: 0.9 },
    ...(Object.keys(EXAM_TOPICS) as ExamTopic[])
      .filter((topic) => (topic !== "colleges" || collegesPageIndexable(exam)) && (topic !== "preparation" || prepPageIndexable(exam)))
      .map((topic) => ({
        url: `${BASE_URL}/exams/${exam.slug}/${topic}`,
        lastModified: exam.lastReviewed,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
  ])

  // Course detail pages
  const courseDetailPages: MetadataRoute.Sitemap = courses.map((c) => ({
    url: `${BASE_URL}/courses/${c.slug}`,
    lastModified: "2026-05-01",
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }))

  // Career path detail pages
  const { careerPaths } = await import("@/data/careerPaths")
  const careerPathPages: MetadataRoute.Sitemap = careerPaths.map(p => ({
    url: `${BASE_URL}/career-paths/${p.slug}`,
    lastModified: "2026-05-01",
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }))

  // Alumni pages are noindex until profiles are verified — kept out of the sitemap

  // Dynamic comparison pages
  const { COMPARISON_PAIRS } = await import("@/app/compare/[slug]/page")
  const knownSlugs = new Set(colleges.map((c) => c.slug))
  const comparisonPages: MetadataRoute.Sitemap = COMPARISON_PAIRS.filter(([a, b]) => knownSlugs.has(a) && knownSlugs.has(b)).map(([a, b]) => ({
    url: `${BASE_URL}/compare/${a}-vs-${b}`,
    lastModified: "2026-06-10",
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }))

  const indexableListings = new Set(await indexableFilterPageSlugs())
  const filterPages: MetadataRoute.Sitemap = [...indexableListings].map((slug) => ({
    url: `${BASE_URL}/colleges/${slug}`,
    lastModified: "2026-11-30",
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  const courseFilterEntries: MetadataRoute.Sitemap = (await allCourseFilterSlugs()).map((slug) => ({
    url: `${BASE_URL}/courses/${slug}`,
    lastModified: "2026-11-30",
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  const examFilterEntries: MetadataRoute.Sitemap = allExamFilterSlugs().map((slug) => ({
    url: `${BASE_URL}/exams/${slug}`,
    lastModified: "2026-11-30",
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  const schFilterEntries: MetadataRoute.Sitemap = allSchSlugs().map((slug) => ({
    url: `${BASE_URL}/scholarships/${slug}`,
    lastModified: "2026-11-30",
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))

  const cutoffExamEntries: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/cutoff-finder`, lastModified: "2026-12-01", changeFrequency: "weekly" as const, priority: 0.8 },
    ...[...new Set((await getAllCutoffs()).map((r) => slugValue(r.exam)))].map((exam) => ({
      url: `${BASE_URL}/cutoffs/${exam}`,
      lastModified: "2026-12-01",
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ]

  // Online universities and their program pages (published DB rows only; demo rows never)
  const onlineUnis = (await getOnlineUniversities()).filter((u) => !u.demo)
  const onlineEntries: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/online-universities`, lastModified: "2026-12-01", changeFrequency: "weekly" as const, priority: 0.85 },
    ...onlineUnis.flatMap((u) => [
      { url: `${BASE_URL}/online-universities/${u.slug}`, lastModified: (u.verified_on ?? "2026-12-01"), changeFrequency: "weekly" as const, priority: 0.8 },
      ...u.programs.map((p) => ({ url: `${BASE_URL}/online-universities/${u.slug}/${p.slug}`, lastModified: (u.verified_on ?? "2026-12-01"), changeFrequency: "weekly" as const, priority: 0.75 })),
    ]),
  ]

  const retired = new Set(retiredPages.map((r) => `${BASE_URL}${r.source}`))

  return [
    ...staticPages,
    ...onlineEntries,
    ...seoPages,
    ...regionEntries,
    ...bestEntries,
    ...collegePages,
    ...filterPages,
    ...courseFilterEntries,
    ...examFilterEntries,
    ...schFilterEntries,
    ...cutoffExamEntries,
    ...dbCollegePages,
    ...comparisonPages,
    ...blogPages,
    ...cutoffIndexPage,
    ...cutoffPages,
    ...examPages,
    ...dbExamEntries,
    ...mbaExamPages,
    ...courseDetailPages,
    ...careerPathPages,
  ]
    // Pune-only pages were folded into pan-India listing pages: never list a URL that now redirects, and list each URL once
    .filter((e) => !retired.has(e.url) && !isNoindexPath(new URL(e.url).pathname) && !REDIRECTED_PUNE.has(new URL(e.url).pathname.split("/")[1]))
    // A /colleges/*-colleges-in-* or *-accepting-* listing is listed only when it has enough colleges to be indexed
    // (hand-written entries above included), so the sitemap never points Google at a noindex page
    .filter((e) => {
      const m = new URL(e.url).pathname.match(/^\/colleges\/([a-z0-9-]*colleges-(?:in|accepting)-[a-z0-9-]+)$/)
      return !m || indexableListings.has(m[1])
    })
    .filter((e, i, all) => all.findIndex((x) => x.url === e.url) === i)
}
