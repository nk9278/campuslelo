// Pages kept out of search (X-Robots-Tag: noindex) and out of the sitemap until they carry enough sourced content.
// They stay reachable for visitors. To bring one back, delete it from this list and add real, sourced detail first.
// Reasons: very short after unsourced figures were removed, or one template repeated for many items.
const HAND_PICKED_NOINDEX: string[] = [
  "/colleges/colleges-in-pune",
  "/colleges/colleges-in-pune",
  "/colleges/engineering-colleges-in-pune",
  "/colleges/commerce-colleges-in-pune",
  "/colleges/colleges-in-pune",
  "/colleges/colleges-in-pune",
  "/colleges/engineering-colleges-in-pune",
  "/colleges/engineering-colleges-in-pune",
  "/colleges/colleges-in-pune",
  "/compare",
  "/compare",
  "/compare",
  "/cutoffs/neet",
  "/colleges/design-colleges-in-pune",
  "/colleges/science-colleges-in-pune",
  "/career-paths",
  "/colleges/engineering-colleges-in-pune",
  // Added 28 Nov 2026: a content-similarity check found these share more than 60% of their wording with a stronger page
  // (one template, only the keyword swapped). Kept out of search so Google sees one page per topic, not many copies.
  "/mba-colleges-in-delhi-ncr-accepting-cat",
  "/mba-colleges-in-delhi-ncr-accepting-gmat",
  "/pgdm-colleges-in-delhi-ncr",
  "/mba-colleges-in-delhi-ncr-accepting-cmat",
  "/mba-colleges-in-delhi-accepting-cat",
  "/pgdm-colleges-in-delhi",
  "/mba-colleges-in-delhi-accepting-gmat",
  "/pgdm-colleges-in-uttar-pradesh",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/cutoffs/mht-cet/sit-pune-symbiosis-institute-of-technology",
  "/cutoffs/mht-cet/pict-pune-institute-computer-technology",
  "/cutoffs/mht-cet/jspm-narhe-technical-campus-pune",
  "/cutoffs/jee/mit-wpu-mit-world-peace-university",
  "/cutoffs/jee/coep-college-of-engineering-pune",
  "/cutoffs/neet/afmc-armed-forces-medical-college-pune",
  "/cutoffs/neet/bj-government-medical-college-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/cutoffs/cat",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/cutoffs/cat",
  "/cutoffs/cat",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  // Added 28 Nov 2026 (step 2 of the duplicate-content plan, docs/DUPLICATE-CONTENT-PLAN.md): template groups where pages share
  // over 50% of their wording. The pages with the most wording of their own stay indexed; these stay open to visitors.
  "/blog/iit-delhi-dms-vs-lbsim-delhi-admission-compared",
  "/blog/fms-delhi-vs-imi-delhi-admission-compared",
  "/blog/iit-delhi-dms-vs-imi-delhi-admission-compared",
  "/blog/fiib-delhi-vs-fms-delhi-admission-compared",
  "/blog/iift-delhi-vs-lbsim-delhi-admission-compared",
  "/blog/fore-delhi-vs-iit-delhi-dms-admission-compared",
  "/blog/fore-delhi-vs-imi-delhi-admission-compared",
  "/blog/fore-delhi-vs-iift-delhi-admission-compared",
  "/blog/iift-delhi-vs-imi-delhi-admission-compared",
  "/blog/fms-delhi-vs-fore-delhi-admission-compared",
  "/blog/fiib-delhi-vs-lbsim-delhi-admission-compared",
  "/blog/fiib-delhi-vs-imi-delhi-admission-compared",
  "/blog/fiib-delhi-vs-iit-delhi-dms-admission-compared",
  "/blog/fiib-delhi-vs-iift-delhi-admission-compared",
  "/blog/fiib-delhi-vs-fore-delhi-admission-compared",
  "/blog/iift-delhi-vs-iit-delhi-dms-admission-compared",
  "/blog/fore-delhi-vs-lbsim-delhi-admission-compared",
  "/blog/fms-delhi-vs-lbsim-delhi-admission-compared",
  "/blog/fms-delhi-vs-iift-delhi-admission-compared",
  "/blog/fms-delhi-vs-iit-delhi-dms-admission-compared",
  "/blog/pgdm-mba-colleges-greater-noida-exams-accepted",
  "/blog/mba-colleges-noida-exams-accepted",
  "/blog/mba-admission-process-noida-greater-noida",
  "/blog/mba-colleges-delhi-ncr-accepting-cmat",
  "/blog/mba-colleges-accepting-nmat",
  "/blog/mba-colleges-delhi-ncr-accepting-xat",
  "/exams/cmat/score-vs-percentile",
  "/exams/mat/score-vs-percentile",
  "/exams/atma/score-vs-percentile",
  "/exams/gmat/score-vs-percentile",
  "/exams/mat/colleges",
  "/exams/gmat/colleges",
  "/exams/cmat/colleges",
  "/colleges/mba-colleges-in-pune",
  "/colleges/mba-colleges-in-pune",
  "/cutoffs/cat/iim-pune",
  "/cutoffs/snap/scmhrd-symbiosis-centre-management-human-resource-pune",
  "/cutoffs/mht-cet/coep-college-of-engineering-pune",
  "/cutoffs/mht-cet/mit-wpu-mit-world-peace-university",
  "/blog/mba-colleges-dehradun-uttarakhand-exams-accepted",
  "/blog/mba-entrance-exam-dates-2026-27-what-to-register-for-first",
  "/blog/how-to-shortlist-delhi-mba-pgdm-in-five-steps",
  "/blog/mba-pgdm-institutes-accepting-five-or-more-exams-ncr",
  "/exams/snap/colleges",
  "/exams/nmat/colleges",
  "/exams/atma/colleges",
  // Step 8 of the duplicate-content plan: fee, loan-rate and scholarship tables on these pages are not sourced from the colleges or banks;
  // kept out of search until each figure is verified.
  "/colleges/mba-colleges-in-pune",
  "/colleges/engineering-colleges-in-pune",
]

/**
 * Listing pages under /colleges/*-colleges-in-* are no longer on the hand-picked list: whether one is indexed now
 * depends on how many colleges it shows (fewer than MIN_INDEXABLE, currently 6, gets noindex from the page itself
 * and stays out of the sitemap; see src/lib/filterPages.ts). Everything else on the list is unchanged.
 */
export const noindexExact: string[] = HAND_PICKED_NOINDEX.filter((p) => !/^\/colleges\/[a-z0-9-]*colleges-in-[a-z0-9-]+$/.test(p))

/** Every URL under these prefixes (the index pages /courses, /compare and /career-paths themselves stay indexed). */
export const noindexPrefixes: string[] = ["/courses/", "/compare/", "/career-paths/"]

export function isNoindexPath(pathname: string): boolean {
  return noindexExact.includes(pathname) || noindexPrefixes.some((p) => pathname.startsWith(p) && pathname.length > p.length)
}
