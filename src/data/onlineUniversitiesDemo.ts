import type { OnlineUniversity, OnlineProgram } from "@/lib/onlineUniversities"

// DEMO DATA, DEVELOPMENT ONLY. Fictional universities used to preview the online pages
// before real rows are added at /admin/online-universities. Never shown in production
// (see getOnlineUniversities). All names, numbers and text here are made up.

const prog = (u: string, i: number, p: Partial<OnlineProgram> & { slug: string; name: string }): OnlineProgram => ({
  id: `${u}-p${i}`, university_id: u, program_type: p.slug, level: "PG", duration: "2 Years", total_fees: null, fee_per_semester: null,
  emi_from: null, eligibility: null, specializations: [], about: null, syllabus: null, career_scope: null, status: "published", sort_order: i, ...p,
})

const base = (id: string): Omit<OnlineUniversity, "slug" | "name" | "programs"> => ({
  id, short_name: null, logo_url: null, city: null, state: null, established: null, naac_grade: null, nirf_rank: null, approvals: [],
  website_url: null, brochure_url: null, college_slug: null, tagline: null, about: null, highlights: [], admission_process: null,
  exam_pattern: null, lms_details: null, placement_support: null, placement_partners: [], emi_available: false, emi_details: null,
  sample_certificate_url: null, exam_mode: null, faqs: [], source_url: null, verified_on: null, status: "published", sort_order: 100, demo: true,
})

const SYLLABUS = "## Semester 1\n- Management principles\n- Business communication\n- Accounting for managers\n\n## Semester 2\n- Marketing management\n- Human resource management\n- Business analytics basics"

export const DEMO_ONLINE_UNIVERSITIES: OnlineUniversity[] = [
  {
    ...base("demo-1"), slug: "demo-university-online", name: "Demo University Online", short_name: "Demo Univ", city: "New Delhi", state: "Delhi",
    established: 2001, naac_grade: "A+", approvals: ["UGC-DEB", "AICTE", "NAAC A+", "WES"], emi_available: true, emi_details: "No-cost EMI on selected programs (demo text).",
    exam_mode: "Online proctored", tagline: "Demo row: replace with a real university from the admin panel.",
    about: "This is demo text so you can see the layout. Add a real online university in Admin → Online Universities and this demo disappears.\n\n## Learning experience\nLive weekend classes, recorded lectures and an app-based learning platform (demo).",
    highlights: ["UGC-DEB entitled (demo)", "Weekend live classes (demo)", "Placement support (demo)"],
    admission_process: "1. Fill the online application\n2. Upload documents\n3. Pay the first semester fee\n4. Get your student login",
    exam_pattern: "Semester-end exams are online and proctored. Assignments carry 30% and the final exam 70% (demo).",
    lms_details: "Mobile and web learning platform with recorded lectures, e-books and discussion forums (demo).",
    placement_support: "Resume workshops, mock interviews and a job portal (demo).", placement_partners: ["Demo Corp", "Sample Bank", "Example Tech"],
    faqs: [{ q: "Is this a real university?", a: "No. This is demo data shown only on the development site." }],
    programs: [
      prog("demo-1", 1, { slug: "online-mba", name: "Online MBA", total_fees: 180000, fee_per_semester: 45000, emi_from: 7500, eligibility: "Graduation in any stream with 50%", specializations: ["Finance", "Marketing", "HR", "Business Analytics", "Operations", "IT Management", "International Business"], about: "Two-year online MBA (demo).", syllabus: SYLLABUS, career_scope: "Roles such as business analyst, marketing manager and HR manager (demo)." }),
      prog("demo-1", 2, { slug: "online-mca", name: "Online MCA", total_fees: 160000, fee_per_semester: 40000, emi_from: 6700, eligibility: "BCA, B.Sc or B.Com with mathematics", specializations: ["Data Science", "Cloud Computing", "Cyber Security"] }),
      prog("demo-1", 3, { slug: "online-bba", name: "Online BBA", level: "UG", duration: "3 Years", total_fees: 150000, fee_per_semester: 25000, eligibility: "10+2 in any stream", specializations: ["General Management"] }),
      prog("demo-1", 4, { slug: "online-bca", name: "Online BCA", level: "UG", duration: "3 Years", total_fees: 135000, fee_per_semester: 22500, eligibility: "10+2 in any stream", specializations: ["Cloud Computing", "Data Analytics"] }),
    ],
  },
  {
    ...base("demo-2"), slug: "sample-institute-online", name: "Sample Institute Online", short_name: "Sample Inst", city: "Bengaluru", state: "Karnataka",
    established: 1995, naac_grade: "A++", approvals: ["UGC-DEB", "NAAC A++", "AIU"], emi_available: true, exam_mode: "Online proctored",
    tagline: "Demo row: replace with a real university from the admin panel.",
    about: "Demo text for the layout preview.", highlights: ["Demo highlight one", "Demo highlight two"],
    programs: [
      prog("demo-2", 1, { slug: "online-mba", name: "Online MBA", total_fees: 240000, fee_per_semester: 60000, emi_from: 10000, eligibility: "Graduation with 50%", specializations: ["Finance", "Marketing", "Data Science"] }),
      prog("demo-2", 2, { slug: "online-mcom", name: "Online M.Com", total_fees: 110000, eligibility: "B.Com or BBA", specializations: ["Accounting", "Finance"] }),
      prog("demo-2", 3, { slug: "online-bcom", name: "Online B.Com", level: "UG", duration: "3 Years", total_fees: 95000, eligibility: "10+2 in any stream" }),
    ],
  },
  {
    ...base("demo-3"), slug: "example-global-university-online", name: "Example Global University Online", short_name: "Example Global", city: "Dehradun", state: "Uttarakhand",
    established: 2008, naac_grade: "A", approvals: ["UGC-DEB", "NAAC A"], exam_mode: "Online proctored",
    tagline: "Demo row: replace with a real university from the admin panel.", about: "Demo text for the layout preview.",
    programs: [
      prog("demo-3", 1, { slug: "online-mba", name: "Online MBA", total_fees: 120000, fee_per_semester: 30000, eligibility: "Graduation in any stream", specializations: ["Marketing", "HR"] }),
      prog("demo-3", 2, { slug: "online-ma", name: "Online MA", total_fees: 70000, eligibility: "Graduation in any stream", specializations: ["English", "Psychology"] }),
      prog("demo-3", 3, { slug: "online-ba", name: "Online BA", level: "UG", duration: "3 Years", total_fees: 60000, eligibility: "10+2 in any stream" }),
    ],
  },
]
