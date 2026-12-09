import Link from "next/link"
import { Mail, Phone, MapPin } from "lucide-react"
import { getSiteSettings, telHref } from "@/lib/siteSettings"

// ── Social links ──────────────────────────────────────────────────────────
const socialLinks = [
  {
    label: "Facebook",
    key: "facebook",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    key: "instagram",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    key: "youtube",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="#011B40" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    key: "whatsapp",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.978-1.413A9.953 9.953 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" fillOpacity=".15" />
        <path d="M12 3.5C7.313 3.5 3.5 7.313 3.5 12c0 1.744.503 3.37 1.372 4.74L3.5 20.5l3.87-1.356A8.462 8.462 0 0 0 12 20.5c4.687 0 8.5-3.813 8.5-8.5S16.687 3.5 12 3.5z" fillOpacity=".1" />
      </svg>
    ),
  },
]

// ── Footer link columns (4 cols to match brand col-span-2 in 6-col grid) ──
const footerLinks = {
  "Top Colleges": [
    { label: "Amity University Noida", href: "/colleges/amity-university-noida" },
    { label: "Bennett University", href: "/colleges/bennett-university-noida" },
    { label: "Sharda University", href: "/colleges/sharda-university-noida" },
    { label: "JIIT Noida", href: "/colleges/jaypee-institute-noida" },
    { label: "COEP Pune", href: "/colleges/coep-college-of-engineering-pune" },
    { label: "SIBM Pune", href: "/colleges/sibm-symbiosis-institute-business-management-pune" },
    { label: "KIET Ghaziabad", href: "/colleges/kiet-ghaziabad" },
    { label: "Galgotias University", href: "/colleges/galgotias-university-noida" },
  ],
  "Engineering & MBA": [
    { label: "Engineering Colleges India", href: "/colleges/engineering-colleges-in-india" },
    { label: "Government Engineering",   href: "/colleges/government-engineering-colleges-in-india" },
    { label: "JEE Main Cutoffs",          href: "/cutoffs/jee" },
    { label: "MBA Colleges India",        href: "/colleges/mba-colleges-in-india" },
    { label: "MBA Colleges Delhi NCR",    href: "/mba-colleges-in-delhi-ncr" },
    { label: "IIM CAT Cutoffs 2026",      href: "/cutoffs/cat" },
    { label: "MBA Without CAT",           href: "/mba-colleges-in-delhi-ncr-without-cat" },
  ],
  "Other Streams": [
    { label: "Medical Colleges India",    href: "/colleges/medical-colleges-in-india" },
    { label: "Arts & Science Colleges",     href: "/colleges/arts-and-science-colleges-in-india" },
    { label: "Law Colleges India",        href: "/colleges/law-colleges-in-india" },
    { label: "Courses after 12th",        href: "/courses" },
    { label: "Design Colleges India",     href: "/colleges/design-colleges-in-india" },
    { label: "Pharmacy Colleges India",   href: "/colleges/pharmacy-colleges-in-india" },
    { label: "Government Colleges India", href: "/colleges/government-colleges-in-india" },
    { label: "Colleges with Hostel",      href: "/colleges?hostel=1" },
  ],
  "Tools & Resources": [
    { label: "All Free Tools",              href: "/tools" },
    { label: "MBA Admission by College",    href: "/mba-admission" },
    { label: "College Predictor",           href: "/predictor" },
    { label: "Compare Colleges",            href: "/compare" },
    { label: "ROI Calculator",              href: "/roi-calculator" },
    { label: "Cutoffs 2026",                href: "/cutoffs" },
    { label: "Scholarships 2026",           href: "/scholarships" },
    { label: "Alumni Q&A",                  href: "/qa" },
    { label: "Free Counselling",            href: "/counselling" },
    { label: "Photo Gallery",               href: "/gallery" },
  ],
}

// ── SEO anchor links ───────────────────────────────────────────────────────
const seoLinks = [
  { label: "Colleges in India",               href: "/colleges/colleges-in-india" },
  { label: "Colleges in Delhi NCR",           href: "/mba-colleges-in-delhi-ncr" },
  { label: "Colleges in Noida",                href: "/colleges/colleges-in-noida" },
  { label: "Colleges in Greater Noida",        href: "/colleges/colleges-in-greater-noida" },
  { label: "Colleges in India",                 href: "/colleges/colleges-in-india" },
  { label: "Medical Colleges India",    href: "/colleges/medical-colleges-in-india" },
  { label: "MBA Colleges in Lucknow",          href: "/mba-colleges-in-lucknow" },
  { label: "MBA Colleges in Dehradun",         href: "/mba-colleges-in-dehradun" },
  { label: "MBA Colleges in Uttar Pradesh",    href: "/mba-colleges-in-uttar-pradesh" },
  { label: "Engineering Cutoffs (MHT-CET)",    href: "/cutoffs/mht-cet" },
  { label: "NEET Cutoffs",                     href: "/cutoffs/neet" },
  { label: "Cutoff Finder",                    href: "/cutoff-finder" },
  { label: "Entrance Exams 2026",              href: "/exams" },
  { label: "Scholarships 2026",                href: "/scholarships" },
  { label: "MHT-CET College Predictor",          href: "/predictor" },
  { label: "Cutoffs 2026: All Exams",           href: "/cutoffs" },
  { label: "ROI Calculator",                   href: "/roi-calculator" },
  { label: "Government Colleges India", href: "/colleges/government-colleges-in-india" },
  { label: "Law Colleges India",        href: "/colleges/law-colleges-in-india" },
  { label: "Design Colleges India",     href: "/colleges/design-colleges-in-india" },
  { label: "Arts & Science Colleges India",    href: "/colleges/arts-and-science-colleges-in-india" },
]

export default async function Footer() {
  const s = await getSiteSettings()
  const hrefFor = (key: string) => (key === "whatsapp" ? (s.whatsapp ? `https://wa.me/${s.whatsapp}` : "") : s[key] || "")
  const socials = socialLinks.map((l) => ({ ...l, href: hrefFor(l.key) })).filter((l) => l.href)
  return (
    <footer style={{ backgroundColor: "var(--color-navy)" }} className="bg-rich-navy text-gray-300">

      {/* ── Main grid ─────────────────────────────────────────────────── */}
      <div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-12">
        {/* Brand full width on mobile, then 2-col tablet, then 6-col desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-8">

          {/* Brand + contact */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            {/* Logo */}
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <span className="text-white font-extrabold text-2xl tracking-tight">
                Campus<span style={{ color: "var(--color-accent)" }}>Lelo</span>
              </span>
            </Link>

            <p className="text-sm text-gray-400 leading-relaxed mb-5 max-w-xs">
              {s.footer_about}
            </p>

            <div className="space-y-1 text-sm mb-5">
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: "var(--color-accent)" }} />
                {s.address}
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Mail className="w-4 h-4 shrink-0" style={{ color: "var(--color-accent)" }} />
                <a href={`mailto:${s.support_email}`} className="inline-block py-1.5 hover:text-white transition-colors">
                  {s.support_email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Phone className="w-4 h-4 shrink-0" style={{ color: "var(--color-accent)" }} />
                <a href={telHref(s.phone)} className="inline-block py-1.5 hover:text-white transition-colors">
                  {s.phone}
                </a>
              </div>
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-2.5">
              {socials.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`CampusLelo on ${label}`}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors text-gray-300 hover:text-white bg-white/10 hover:bg-accent"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="col-span-1 min-w-0">
              <h3 className="text-white font-bold text-sm mb-4 border-b border-white/10 pb-2">
                {title}
              </h3>
              <ul className="space-y-0.5">
                {links.map((link) => (
                  <li key={link.label + link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1.5 text-xs text-gray-300 hover:text-white transition-colors leading-snug sm:py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>
      </div>

      {/* ── SEO keyword strip ──────────────────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-5">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {seoLinks.map((link, i) => (
              <Link
                key={i}
                href={link.href}
                className="inline-block py-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ─────────────────────────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="max-w-[calc(var(--container-7xl)+6rem)] mx-auto px-5 sm:px-8 lg:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} {s.footer_copyright}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-400">
            <Link href="/privacy"    className="inline-block py-1.5 hover:text-gray-200 transition-colors">Privacy Policy</Link>
            <Link href="/terms"      className="inline-block py-1.5 hover:text-gray-200 transition-colors">Terms of Use</Link>
            <Link href="/editorial-policy" className="inline-block py-1.5 hover:text-gray-200 transition-colors">Editorial Policy</Link>
            <Link href="/mba-exam-calendar" className="inline-block py-1.5 hover:text-gray-200 transition-colors">MBA Exam Calendar</Link>
            <Link href="/mba-counselling" className="inline-block py-1.5 hover:text-gray-200 transition-colors">MBA Counselling</Link>
            <Link href="/about" className="inline-block py-1.5 hover:text-gray-200 transition-colors">About Us</Link>
            <Link href="/press" className="inline-block py-1.5 hover:text-gray-200 transition-colors">Press &amp; Media Kit</Link>
            <Link href="/site-map" className="inline-block py-1.5 hover:text-gray-200 transition-colors">Site Map</Link>
            <Link href="/sitemap.xml" className="inline-block py-1.5 hover:text-gray-200 transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>

    </footer>
  )
}
