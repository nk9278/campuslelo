import { Metadata } from "next"
import { aOrAn } from "@/lib/utils"
import { keywordsForPath } from "@/lib/mbaKeywords"

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://campuslelo.com"
const SITE_NAME = "CampusLelo"
const DEFAULT_OG_IMAGE = `${BASE_URL}/api/og`

/**
 * Search results cut titles at about 60 characters. Shorten in this order, keeping the words that win the click:
 * 1) drop trailing " | x" segments (the brand first); 2) trim the part after ": " word by word, so
 * "Online MBA in India 2027: Fees, UGC-DEB Approval & EMI" loses "& EMI", not everything after the colon;
 * 3) as a last resort cut at a word boundary.
 */
export function fitTitle(title: string, max = 60): string {
  if (title.length <= max) return title
  const bars = title.split(" | ")
  while (bars.length > 1 && bars.join(" | ").length > max) bars.pop()
  title = bars.join(" | ")
  if (title.length <= max) return title
  const i = title.indexOf(": ")
  if (i > 0 && i < max - 6) {
    const head = title.slice(0, i)
    const words = title.slice(i + 2).split(/\s+/)
    while (words.length && `${head}: ${words.join(" ")}`.length > max) words.pop()
    // never end on a dangling joiner such as "&", "and" or a comma
    while (words.length && /^(?:&|and|or|with|for|of|in|the|a|an)$/i.test(words[words.length - 1])) words.pop()
    const tail = words.join(" ").replace(/[,;:&\s]+$/, "")
    return tail ? `${head}: ${tail}` : head
  }
  return title.slice(0, max).replace(/\s+\S*$/, "").replace(/[,;:&\s]+$/, "")
}

/** Long institution names (e.g. "… Medical College & Sassoon General Hospital") use the short name in titles. */
export function titleName(c: { name: string; shortName?: string }, max = 34): string {
  return c.name.length > max && c.shortName ? c.shortName : c.name
}

// Figures we cannot source (fees, packages, ranks, cut-off numbers, seat counts). They are dropped from
// meta descriptions so search results never show a claim the page itself does not back up.
const UNSOURCED_FIGURE = /₹|\blpa\b|\d+\s?\+|%ile|percentile|\b\d{1,3}(\.\d+)?\s?%|\bnirf\b|\branked\b/i

export function cleanDescription(text: string): string {
  if (!UNSOURCED_FIGURE.test(text)) return text
  const sentences = text.split(/(?<=\.)\s+/).map((sentence) => {
    const parts = sentence.replace(/\.$/, "").split(/,\s+|;\s+/)
    // a sentence whose opening clause carries the figure would be left as a fragment: drop it whole
    if (UNSOURCED_FIGURE.test(parts[0])) return ""
    const kept = parts.filter((part) => !UNSOURCED_FIGURE.test(part))
    return kept.length ? kept.join(", ").replace(/^./, (c) => c.toUpperCase()) + "." : ""
  }).filter(Boolean)
  const out = sentences.join(" ").replace(/\s{2,}/g, " ").trim()
  return out.length >= 40 ? out : text
}

// Titles: drop NIRF and NAAC-grade tags we cannot source.
export function cleanTitle(title: string): string {
  return title
    .replace(/\s*\|\s*NIRF[ -]Ranked/i, "")
    .replace(/\s*\|\s*NAAC [A-C]\+*/i, "")
    .replace(/NIRF( Rankings?)?,\s*/i, "")
    .replace(/\s*[|:]\s*$/, "")
}

/** …and descriptions at ~160: cut at a sentence end if possible, else at a word. */
export function fitDescription(text: string, max = 155): string {
  text = cleanDescription(text)
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "))
  if (sentence > 90) return cut.slice(0, sentence + 1)
  const word = cut.lastIndexOf(" ")
  return cut.slice(0, word > 90 ? word : cut.length).replace(/[,;:\-–—]+$/, "") + "…"
}

export function generateMetadata({
  title,
  description,
  path = "",
  ogImage = DEFAULT_OG_IMAGE,
  keywords = [],
}: {
  title: string
  description: string
  path?: string
  ogImage?: string
  keywords?: string[]
}): Metadata {
  const canonicalUrl = `${BASE_URL}${path}`

  return {
    title: { absolute: fitTitle(cleanTitle(title)) },
    description: fitDescription(description),
    keywords: [
      "colleges in india",
      "college admission 2026",
      ...keywords,
      // Real queries from our MBA keyword clusters (src/data/mba/keywordClusters.ts)
      ...keywordsForPath(path),
    ],
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: {
      // Base <meta name="robots"> — read by ALL crawlers including AI bots
      index: true,
      follow: true,
      "max-snippet": -1,          // unlimited snippet extraction (key for AI answers)
      "max-image-preview": "large",
      "max-video-preview": -1,
      // Googlebot-specific <meta name="googlebot"> — belt-and-suspenders
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "en-IN": canonicalUrl,
        "x-default": canonicalUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      creator: "@campuslelo",
      site: "@campuslelo",
    },
  }
}

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: "CampusLelo",
    alternateName: ["Campus Lelo", "CampusLelo.com"],
    slogan: "Pehle Dekho. Samjho. Phir Choose Karo.",
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${BASE_URL}/logo.webp`,
      width: 200,
      height: 60,
    },
    image: `${BASE_URL}/og-image.png`,
    description: "College discovery across India, with a focus on Delhi NCR, Uttar Pradesh, Uttarakhand, Pune and Bengaluru. Compare colleges, courses, entrance exams and cutoffs, each figure with its source.",
    foundingDate: "2024",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Undri",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411060",
      addressCountry: "IN",
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "AdministrativeArea", name: "Delhi NCR" },
      { "@type": "State", name: "Uttar Pradesh", sameAs: "https://en.wikipedia.org/wiki/Uttar_Pradesh" },
      { "@type": "State", name: "Uttarakhand", sameAs: "https://en.wikipedia.org/wiki/Uttarakhand" },
      { "@type": "State", name: "Maharashtra", sameAs: "https://en.wikipedia.org/wiki/Maharashtra" },
      { "@type": "State", name: "Karnataka", sameAs: "https://en.wikipedia.org/wiki/Karnataka" },
    ],
    telephone: "+917753831118",
    email: "support@campuslelo.com",
    // knowsAbout — signals topical authority to AI models + knowledge graphs
    knowsAbout: [
      "College admissions in India 2026",
      "Colleges in Delhi NCR, Noida and Greater Noida",
      "Colleges in Uttar Pradesh and Uttarakhand",
      "Colleges in India and Bengaluru",
      "Engineering, MBA, medical, law and design colleges",
      "CAT, XAT, CMAT, SNAP and MAT cutoffs",
      "IIM admission criteria",
      "JEE Main, MHT-CET and NEET cutoffs",
      "Entrance exam dates and eligibility",
      "NAAC accreditation and NIRF rankings",
      "College fees and scholarships",
      "Courses after 12th",
    ],
    sameAs: [
      "https://twitter.com/campuslelo",
      "https://www.facebook.com/campuslelo",
      "https://www.instagram.com/campuslelo",
      "https://www.youtube.com/@campuslelo",
      "https://www.linkedin.com/company/campuslelo",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+917753831118",
      email: "support@campuslelo.com",
      contactType: "customer support",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi", "Marathi"],
    },
    // speakable — marks key content for voice assistants and AI audio responses
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "h2", ".speakable", "[data-speakable='true']"],
    },
  }
}

export function generateWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    name: "CampusLelo",
    url: BASE_URL,
    description: "Compare colleges, courses, entrance exams and cutoffs across India by fees, exams and NAAC grade. Exam dates, eligibility and cutoffs link to their sources and show the date we checked them.",
    inLanguage: "en-IN",
    publisher: { "@id": `${BASE_URL}/#organization` },
    about: {
      "@type": "Thing",
      name: "College admissions across India",
      description: "Colleges, entrance exams, MBA and PGDM cut-offs and admission routes for students, with sources and check dates.",
    },
    audience: {
      "@type": "Audience",
      audienceType: "Students and parents seeking college admission in India",
      geographicArea: { "@type": "Country", name: "India" },
    },
    // AI context endpoint — structured data for AI models and agents
    subjectOf: {
      "@type": "DataFeed",
      url: `${BASE_URL}/api/ai-context`,
      description: "Structured JSON context about CampusLelo for AI models",
    },
    potentialAction: [
      {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${BASE_URL}/colleges?search={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    ],
  }
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${BASE_URL}${item.url}`,
    })),
  }
}

export function generateCollegeSchema(college: {
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  established: number
  postalCode?: string
  city?: string
  state?: string
  location?: string
  naac?: string
  nirfRank?: number | null
  courses?: string[]
  feesMin?: number
  feesMax?: number
  avgPlacement?: number
  type?: string
  image?: string
  rating?: number
  reviewCount?: number
  slug?: string
  reviews?: { studentName: string; course: string; year: number; rating: number; title: string; body: string }[]
  updatedAt?: string
}) {
  const pageUrl = `${BASE_URL}/colleges/${college.slug ?? ''}`

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    "@id": `${pageUrl}#college`,
    name: college.name,
    description: college.description,
    image: college.image
      ? { "@type": "ImageObject", url: college.image, name: college.name, width: 1200, height: 630 }
      : { "@type": "ImageObject", url: `${BASE_URL}/college-default-banner.webp`, name: college.name },
    logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.webp`, width: 200, height: 60 },
    address: {
      "@type": "PostalAddress",
      streetAddress: college.address,
      addressLocality: college.city ?? college.location?.split(",").map((x: string) => x.trim()).filter(Boolean).slice(-1)[0] ?? undefined,
      ...(college.state ? { addressRegion: college.state } : {}),
      ...(college.postalCode ? { postalCode: college.postalCode } : {}),
      addressCountry: "IN",
    },
    telephone: college.phone,
    email: college.email,
    url: college.website || pageUrl,
    sameAs: [college.website, `https://en.wikipedia.org/wiki/${encodeURIComponent(college.name)}`].filter(Boolean),
    foundingDate: college.established.toString(),
    ...(college.updatedAt ? { dateModified: college.updatedAt } : {}),
    areaServed: { "@type": "Country", name: "India" },
    // Accreditation signals — key for Google AI Overview on education queries
    ...(college.naac ? {
      accreditedBy: {
        "@type": "Organization",
        name: "National Assessment and Accreditation Council (NAAC)",
        url: "https://www.naac.gov.in",
        sameAs: "https://en.wikipedia.org/wiki/National_Assessment_and_Accreditation_Council",
      },
    } : {}),
    // Fees as PriceSpecification — helps AI extract "how much does X cost"
    ...(college.feesMin && college.feesMax ? {
      tuitionFeeSpecification: {
        "@type": "MonetaryAmountDistribution",
        currency: "INR",
        minValue: college.feesMin,
        maxValue: college.feesMax,
        unitText: "per year",
      },
    } : {}),
    // Courses as educational credentials
    hasOfferCatalog: college.courses?.length ? {
      "@type": "OfferCatalog",
      name: `${college.name} Academic Programs`,
      itemListElement: college.courses.slice(0, 10).map((c, i) => ({
        "@type": "Offer",
        position: i + 1,
        itemOffered: {
          "@type": "Course",
          name: c,
          provider: { "@type": "CollegeOrUniversity", name: college.name },
          courseMode: "on-site",
          inLanguage: "en-IN",
          educationalCredentialAwarded: c,
        },
      })),
    } : undefined,
    // Speakable — marks content sections for Google AI Overview & voice assistants
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".college-overview", ".key-facts", "[data-speakable]"],
      xpath: [
        "/html/body//h1",
        "/html/body//*[contains(@class,'overview')]",
        "/html/body//*[contains(@class,'key-facts')]",
      ],
    },
    // mainEntityOfPage links the schema to the actual webpage
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
      name: college.name,
      url: pageUrl,
      inLanguage: "en-IN",
      isPartOf: { "@id": `${BASE_URL}/#website` },
      about: { "@id": `${pageUrl}#college` },
      ...(college.updatedAt ? { dateModified: college.updatedAt } : {}),
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Colleges", item: `${BASE_URL}/colleges` },
          { "@type": "ListItem", position: 3, name: college.name, item: pageUrl },
        ],
      },
    },
  }

  // NOTE: AggregateRating / Review are intentionally NOT emitted here.
  // college.rating / college.reviews are static editorial data, not verified user
  // reviews — marking them up violates Google's review-snippet guidelines.
  // Rating schema is emitted only from moderated DB reviews in ReviewSection.

  return schema
}

// ── WebPage schema for college pages — enables AI Overview entity linking ─────
export function generateCollegeWebPageSchema(college: {
  name: string
  shortName: string
  slug: string
  naac?: string
  nirfRank?: number | null
  type?: string
  feesMin?: number
  feesMax?: number
  location?: string
  avgPlacement?: number
  entranceExams?: string[]
  updatedAt?: string
}) {
  const pageUrl = `${BASE_URL}/colleges/${college.slug}`
  const feesText = college.feesMin ? `₹${(college.feesMin / 100000).toFixed(1)}L–₹${(college.feesMax! / 100000).toFixed(1)}L/yr` : ''
  const placText = college.avgPlacement ? `, avg placement ₹${(college.avgPlacement / 100000).toFixed(1)} LPA` : ''
  const naacText = college.naac ? `NAAC ${college.naac}` : ''
  const nirfText = college.nirfRank ? `, NIRF #${college.nirfRank}` : ''

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": pageUrl,
    url: pageUrl,
    name: `${college.name} 2026: Admission, Fees, Cutoff & Placement`,
    description: `${college.name} (${college.shortName}) is ${aOrAn(college.type ?? '')} ${college.type ?? ''} college in ${college.location ?? "India"}. ${naacText}${nirfText}. Fees ${feesText}${placText}. Admission via ${college.entranceExams?.slice(0, 2).join(' / ') ?? 'entrance exam'}.`,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${BASE_URL}/#website` },
    about: { "@type": "CollegeOrUniversity", "@id": `${pageUrl}#college`, name: college.name },
    ...(college.updatedAt ? { dateModified: college.updatedAt } : {}),
    // speakable tells Google AI which sections to use for AI Overview answers
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "h2", ".overview-intro", ".key-facts-table", ".faq-section"],
    },
    potentialAction: {
      "@type": "ReadAction",
      target: [pageUrl],
    },
  }
}

// ── ItemList schema for stream/listing pages — helps AI Overview list colleges ─
export function generateCollegeListSchema(colleges: { name: string; slug: string; description?: string }[], heading: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: heading,
    description: `Complete list of ${heading.toLowerCase()} 2026 with fees, NAAC grades, NIRF ranks, placements and admission details.`,
    numberOfItems: colleges.length,
    itemListElement: colleges.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: `${BASE_URL}/colleges/${c.slug}`,
      ...(c.description ? { description: c.description } : {}),
    })),
  }
}

// ── HowTo schema for admission process — surfaces in AI Overview step snippets ─
export function generateHowToSchema(title: string, steps: { step: number; title: string; description: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: title,
    description: `Step-by-step guide for ${title.toLowerCase()}`,
    step: steps.map(s => ({
      "@type": "HowToStep",
      position: s.step,
      name: s.title,
      text: s.description,
    })),
    inLanguage: "en-IN",
  }
}

export function generateItemListSchema(items: { name: string; url: string; description?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: `${BASE_URL}${item.url}`,
      description: item.description,
    })),
  }
}

export function generateLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "CampusLelo",
    description: "College discovery and free admission counselling for students across India. Compare colleges, courses, exams and cutoffs, each with its source.",
    url: BASE_URL,
    telephone: "+917753831118",
    email: "support@campuslelo.com",
    image: `${BASE_URL}/logo.webp`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Undri",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      postalCode: "411060",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 18.5204,
      longitude: 73.8567,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
      opens: "09:00",
      closes: "18:00",
    },
    priceRange: "Free",
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "AdministrativeArea", name: "Delhi NCR" },
      { "@type": "State", name: "Uttar Pradesh", sameAs: "https://en.wikipedia.org/wiki/Uttar_Pradesh" },
      { "@type": "State", name: "Uttarakhand", sameAs: "https://en.wikipedia.org/wiki/Uttarakhand" },
      { "@type": "State", name: "Maharashtra", sameAs: "https://en.wikipedia.org/wiki/Maharashtra" },
      { "@type": "State", name: "Karnataka", sameAs: "https://en.wikipedia.org/wiki/Karnataka" },
    ],
    knowsAbout: [
      "College admissions in India 2026",
      "Colleges in Delhi NCR, Noida and Greater Noida",
      "Colleges in Uttar Pradesh and Uttarakhand",
      "Colleges in India and Bengaluru",
      "Engineering, MBA, medical, law and design colleges",
      "CAT, XAT, CMAT, SNAP and MAT cutoffs",
      "IIM admission criteria",
      "JEE Main, MHT-CET and NEET cutoffs",
      "Entrance exam dates and eligibility",
      "NAAC accreditation and NIRF rankings",
      "College fees and scholarships",
      "Courses after 12th",
    ],
  }
}

export function generateArticleSchema(article: {
  title: string
  description: string
  author: string
  authorJobTitle?: string
  authorAffiliation?: string
  datePublished: string   // ISO 8601
  dateModified?: string
  url: string             // full path e.g. "/blog/my-slug"
  imageUrl?: string
  category?: string
  tags?: string[]
  wordCount?: number
}) {
  const isoPublished = (() => {
    try { return new Date(article.datePublished).toISOString() } catch { return new Date().toISOString() }
  })()
  const isoModified = article.dateModified
    ? (() => { try { return new Date(article.dateModified!).toISOString() } catch { return isoPublished } })()
    : isoPublished
  const pageUrl = `${BASE_URL}${article.url}`

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": pageUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    headline: article.title.slice(0, 110),
    description: article.description,
    author: {
      "@type": /team|campuslelo$/i.test(article.author ?? "") ? "Organization" : "Person",
      name: article.author,
      url: `${BASE_URL}/blog`,
      ...(article.authorJobTitle ? { jobTitle: article.authorJobTitle } : {}),
      ...(article.authorAffiliation ? {
        affiliation: { "@type": "Organization", name: article.authorAffiliation },
      } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: "CampusLelo",
      url: BASE_URL,
      logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.webp`, width: 200, height: 60 },
    },
    datePublished: isoPublished,
    dateModified: isoModified,
    url: pageUrl,
    image: {
      "@type": "ImageObject",
      url: article.imageUrl ?? `${BASE_URL}/og-image.png`,
      width: 1200,
      height: 630,
    },
    keywords: article.tags?.join(", "),
    articleSection: article.category,
    inLanguage: "en-IN",
    ...(article.wordCount ? { wordCount: article.wordCount } : {}),
    isPartOf: {
      "@type": "Blog",
      "@id": `${BASE_URL}/blog`,
      name: "CampusLelo Blog",
      publisher: { "@type": "Organization", name: "CampusLelo", url: BASE_URL },
    },
  }
}

export function generateCourseSchema(course: {
  name: string
  description: string
  provider: string
  duration: string
  url: string
  fees?: { min: number; max: number }
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.description,
    provider: {
      "@type": "CollegeOrUniversity",
      name: course.provider,
      sameAs: `${BASE_URL}`,
    },
    timeRequired: course.duration,
    url: `${BASE_URL}${course.url}`,
    offers: course.fees ? {
      "@type": "Offer",
      priceCurrency: "INR",
      price: course.fees.min,
      priceSpecification: {
        "@type": "PriceSpecification",
        minPrice: course.fees.min,
        maxPrice: course.fees.max,
        priceCurrency: "INR",
      },
    } : undefined,
  }
}
