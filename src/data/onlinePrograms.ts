// Online degree programs shown in the "Online" menu and on /online-degrees.
// Durations and eligibility are the standard UGC norms for each degree; fees come only
// from each university's own entry in the admin (never typed here).

export interface OnlineProgramType {
  slug: string
  label: string        // "Online MBA"
  degree: string       // "MBA"
  level: "UG" | "PG"
  duration: string
  eligibility: string
  about: string
  match: RegExp        // matches a university's program name
}

export const ONLINE_PROGRAMS: OnlineProgramType[] = [
  { slug: "online-mba", label: "Online MBA", degree: "MBA", level: "PG", duration: "2 years", eligibility: "A bachelor's degree in any stream (most universities ask for 50%)",
    about: "A two-year management degree for working professionals and graduates, with specialisations such as finance, marketing, HR, operations and business analytics.",
    match: /\bmba\b|master of business admin/i },
  { slug: "online-mca", label: "Online MCA", degree: "MCA", level: "PG", duration: "2 years", eligibility: "A bachelor's degree, usually BCA, B.Sc or B.Com with mathematics at 10+2 or graduation",
    about: "A two-year postgraduate computing degree covering programming, data structures, databases, cloud computing and software engineering.",
    match: /\bmca\b|master of computer app/i },
  { slug: "online-bba", label: "Online BBA", degree: "BBA", level: "UG", duration: "3 years", eligibility: "10+2 in any stream from a recognised board",
    about: "A three-year undergraduate business degree covering management, accounting, marketing and economics.",
    match: /\bbba\b|bachelor of business admin/i },
  { slug: "online-bca", label: "Online BCA", degree: "BCA", level: "UG", duration: "3 years", eligibility: "10+2 in any stream; some universities ask for mathematics",
    about: "A three-year undergraduate computing degree covering programming, web development, databases and networking.",
    match: /\bbca\b|bachelor of computer app/i },
  { slug: "online-bcom", label: "Online B.Com", degree: "B.Com", level: "UG", duration: "3 years", eligibility: "10+2 in any stream; commerce is preferred by some universities",
    about: "A three-year commerce degree covering accounting, taxation, business law and finance.",
    match: /\bb\.?\s?com\b|bachelor of commerce/i },
  { slug: "online-mcom", label: "Online M.Com", degree: "M.Com", level: "PG", duration: "2 years", eligibility: "A bachelor's degree, usually B.Com or BBA",
    about: "A two-year postgraduate commerce degree with advanced accounting, finance and taxation.",
    match: /\bm\.?\s?com\b|master of commerce/i },
  { slug: "online-msc", label: "Online M.Sc", degree: "M.Sc", level: "PG", duration: "2 years", eligibility: "A bachelor's degree in a related science subject, or in any stream for some subjects",
    about: "A two-year master's degree in subjects such as data science, mathematics, psychology or computer science.",
    match: /\bm\.?\s?sc\b|master of science/i },
  { slug: "online-ma", label: "Online MA", degree: "MA", level: "PG", duration: "2 years", eligibility: "A bachelor's degree in any stream",
    about: "A two-year master's degree in subjects such as English, economics, psychology, political science or journalism.",
    match: /\bm\.?a\.?\b(?!\w)|master of arts/i },
  { slug: "online-ba", label: "Online BA", degree: "BA", level: "UG", duration: "3 years", eligibility: "10+2 in any stream",
    about: "A three-year arts degree in subjects such as English, economics, psychology, sociology or political science.",
    match: /\bb\.?a\.?\b(?!\w)|bachelor of arts/i },
]

export const onlineProgramBySlug = (slug: string) => ONLINE_PROGRAMS.find((p) => p.slug === slug)
