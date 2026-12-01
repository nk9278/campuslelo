// Pages retired because their content was placement packages or rankings that we cannot source.
// Each 308-redirects to the nearest page that stays. Wired into next.config.ts and filtered out of the sitemap.
// The old page files are archived in docs/archive/retired-placement-pages-2026-10-09.
export const retiredPages: { source: string; destination: string }[] = [
  { source: "/placements", destination: "/colleges" },
  { source: "/mba-colleges-pune-placement", destination: "/colleges/mba-colleges-in-pune" },
  { source: "/pune-college-placement-comparator", destination: "/colleges" },
  { source: "/engineering-colleges-pune-placement", destination: "/colleges/engineering-colleges-in-pune" },
  { source: "/mba-colleges-in-pune-highest-package", destination: "/colleges/mba-colleges-in-pune" },
  { source: "/top-placement-colleges-pune", destination: "/colleges" },
  { source: "/colleges/colleges-in-pune", destination: "/colleges" },
  { source: "/mba-colleges-in-pune-with-100-placement", destination: "/colleges/mba-colleges-in-pune" },
  { source: "/btech-colleges-in-pune-with-placement", destination: "/colleges/engineering-colleges-in-pune" },
  { source: "/mba-colleges-in-pune-average-package", destination: "/colleges/mba-colleges-in-pune" },
  { source: "/mba-placements-pune", destination: "/colleges/mba-colleges-in-pune" },
  { source: "/nirf-insights", destination: "/colleges" },
  { source: "/colleges/colleges-in-pune", destination: "/colleges/colleges-in-pune" },
]
