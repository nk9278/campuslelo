import type { SourceRef } from "./mba/types"

// ─────────────────────────────────────────────────────────────────────────────
// CAT 2025 minimum percentiles for the IIM PGP/MBA 2026–28 shortlist (General category).
//
// Rule: a figure is added only when at least two independent sources report it identically.
// Where sources disagreed (sectionals for IIM Calcutta and Indore, every reserved category
// except IIM Ahmedabad EWS), the figure is left out. These are eligibility FLOORS for the
// interview shortlist, not the score of the last admitted candidate: actual calls go much higher.
// Confirm on each institute's own admissions page before relying on a figure.
// ─────────────────────────────────────────────────────────────────────────────

const ACCESSED = "2026-11-30"

export interface SeedCutoff {
  exam: string
  examCycle: string
  admissionYear: number
  collegeName: string
  collegeSlug?: string
  city: string
  state: string
  stream: string
  program: string
  category: string
  kind: "closing" | "minimum"
  measure: "percentile" | "rank" | "score" | "composite"
  value: number | null
  valueText?: string
  sectional: { name: string; value: number }[]
  sources: SourceRef[]
  note?: string
}

const sec = (varc: number, dilr: number, qa: number) => [
  { name: "VARC", value: varc }, { name: "DILR", value: dilr }, { name: "QA", value: qa },
]

const iim = (o: Omit<SeedCutoff, "exam" | "examCycle" | "admissionYear" | "stream" | "program" | "kind" | "measure">): SeedCutoff => ({
  exam: "cat", examCycle: "CAT 2025", admissionYear: 2026, stream: "MBA", program: "PGP / MBA 2026–28",
  kind: "minimum", measure: "percentile", ...o,
})

const src = (label: string, url: string): SourceRef => ({ label, url, type: "secondary", accessed: ACCESSED })

export const seedCutoffs2026: SeedCutoff[] = [
  ...["General", "EWS"].map((category) => iim({
    collegeName: "Indian Institute of Management (IIM) Ahmedabad", city: "Ahmedabad", state: "Gujarat", category,
    value: 95, sectional: sec(85, 85, 85),
    note: "Positive raw score needed in every section. Up from 80 overall / 70 sectional for the 2025–27 batch.",
    sources: [
      src("InsideIIM: IIM Ahmedabad selection criteria 2026–28", "https://insideiim.com/iim-ahmedabad-selection-criteria-2026-28-cat-2025"),
      src("Careers360: IIM Ahmedabad CAT 2025 cutoff", "https://bschool.careers360.com/articles/iim-ahmedabad-cat-2025-cutoff-gen-sc-st-pwd-obc-mba-admission-2026-28"),
      src("Career Launcher: IIM Ahmedabad selection criteria 2026", "https://www.careerlauncher.com/blogs/cat-mba/iim-ahmedabad-selection-criteria/"),
    ],
  })),
  iim({
    collegeName: "Indian Institute of Management (IIM) Bangalore", city: "Bengaluru", state: "Karnataka", category: "General",
    value: 85, sectional: sec(80, 75, 75),
    note: "Positive raw score needed in every section.",
    sources: [
      src("Collegedunia: CAT cutoff for IIMs", "https://collegedunia.com/exams/cat/cutoff"),
      src("MyCollegePath: IIM cutoff 2026, all IIMs", "https://mycollegepath.in/iim-cat-cutoff-2026.html"),
    ],
  }),
  iim({
    collegeName: "Indian Institute of Management (IIM) Calcutta", city: "Kolkata", state: "West Bengal", category: "General",
    value: 85, sectional: [],
    note: "Sources disagree on the sectional minimums, so only the overall figure is shown. IIM Calcutta notes actual cut-offs may be much higher.",
    sources: [
      src("Careers360: IIM Calcutta admission criteria 2026", "https://www.careers360.com/mba/articles/iim-calcutta-admission-criteria-2026-cat-2025-cut-off-iim-c-selection-criteria-2026-28"),
      src("Quantifiers: IIM Calcutta selection criteria 2026", "https://quantifiers.in/iim-calcutta-selection-criteria-2026/"),
    ],
  }),
  iim({
    collegeName: "Indian Institute of Management (IIM) Lucknow", city: "Lucknow", state: "Uttar Pradesh", category: "General",
    value: 90, sectional: sec(85, 85, 85),
    sources: [
      src("LPT: CAT cut-off, sectional and overall IIM cut-offs", "https://lptedtech.com/blog/cat/cut-off/"),
      src("IIMHQ: IIM cutoffs explained", "https://iimhq.com/guides/iim-cutoffs-explained/"),
    ],
  }),
  iim({
    collegeName: "Indian Institute of Management (IIM) Kozhikode", city: "Kozhikode", state: "Kerala", category: "General",
    value: 85, sectional: sec(75, 75, 75),
    note: "Also needs 60% in Class X, XII and graduation for General, OBC-NCL and EWS.",
    sources: [
      src("LPT: CAT cut-off, sectional and overall IIM cut-offs", "https://lptedtech.com/blog/cat/cut-off/"),
      src("MyCollegePath: IIM cutoff 2026, all IIMs", "https://mycollegepath.in/iim-cat-cutoff-2026.html"),
    ],
  }),
  iim({
    collegeName: "Indian Institute of Management (IIM) Indore", city: "Indore", state: "Madhya Pradesh", category: "General",
    value: 90, sectional: [],
    note: "Sectional minimums were not consistent across sources, so only the overall figure is shown.",
    sources: [
      src("MyCollegePath: IIM cutoff 2026, all IIMs", "https://mycollegepath.in/iim-cat-cutoff-2026.html"),
      src("IIMHQ: IIM cutoffs explained", "https://iimhq.com/guides/iim-cutoffs-explained/"),
    ],
  }),
]
