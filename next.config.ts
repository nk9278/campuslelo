import puneRedirects from "./src/data/puneRedirects.json"
import type { NextConfig } from "next";
import { collegeRedirects } from "./src/data/collegeRedirects"
import { retiredPages } from "./src/data/retiredPages"
import { noindexExact, noindexPrefixes } from "./src/data/noindexPages"
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig: NextConfig = {
  // Shared modules imported by client components contain lazy, server-only database calls:
  // give browser bundles an empty stand-in for the Node-only MySQL driver
  turbopack: {
    resolveAlias: {
      mysql2: { browser: "./src/lib/db/browser-stub.js" },
      "mysql2/promise": { browser: "./src/lib/db/browser-stub.js" },
    },
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve = config.resolve ?? {}
      config.resolve.alias = { ...(config.resolve.alias ?? {}), mysql2: false, "mysql2/promise": false }
    }
    return config
  },
  // Low-memory hosts and machines: NEXT_BUILD_CPUS=2 npm run build limits parallel page generation
  ...(process.env.NEXT_BUILD_CPUS ? { experimental: { cpus: Number(process.env.NEXT_BUILD_CPUS) } } : {}),
  // MySQL driver and bcrypt run on the server only; keep them out of the bundle
  serverExternalPackages: ["mysql2", "bcryptjs"],
  images: {
    formats: ["image/webp", "image/avif"],
    qualities: [75, 85, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image-static.collegedunia.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.collegedunia.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        // Supabase Storage — college logos & cover images
        protocol: "https",
        hostname: "tfdcpljbozadshhmvhfk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      // Pune-only landing pages folded into the pan-India listing pages (src/data/puneRedirects.json)
      ...puneRedirects,
      // ─── SEO keyword slug aliases → canonical pages ───────────────────────
      { source: "/engineering-colleges-in-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      // NOTE: /mba-colleges-in-pune now has its own page — removed redirect
      // Old BTech slug → new canonical keyword slug
      { source: "/btech-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/best-btech-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/top-btech-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/top-engineering-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/btech-admission-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/engineering-admission-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/btech-fees-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/engineering-colleges-pune-fees", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/best-engineering-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/best-mba-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/arts-and-science-colleges-pune", destination: "/colleges/arts-and-science-colleges-in-pune", permanent: true },
      // NOTE: /science-colleges-pune, /commerce-colleges-pune, /bcom-colleges-pune, /bsc-colleges-pune have standalone pages — do NOT redirect
      { source: "/ba-colleges-pune", destination: "/colleges/arts-and-science-colleges-in-pune", permanent: true },
      { source: "/bsc-computer-science-colleges-pune", destination: "/colleges/science-colleges-in-pune", permanent: true },
      { source: "/computer-science-colleges-pune", destination: "/colleges/science-colleges-in-pune", permanent: true },
      // CAT city page consolidated (duplicate intent) — 2026-10-04
      { source: "/cat-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      // Architecture aliases
      { source: "/architecture-college-pune", destination: "/colleges/architecture-colleges-in-pune", permanent: true },
      { source: "/b-arch-colleges-pune", destination: "/colleges/architecture-colleges-in-pune", permanent: true },
      { source: "/arch-colleges-pune", destination: "/colleges/architecture-colleges-in-pune", permanent: true },
      // BBA aliases
      { source: "/bba-college-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/bachelor-business-administration-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      // Hostel aliases
      { source: "/pune-colleges-with-hostel", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/engineering-colleges-pune-hostel", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/pharmacy-colleges-in-pune", destination: "/colleges/pharmacy-colleges-in-pune", permanent: true },
      { source: "/bpharm-colleges-pune", destination: "/colleges/pharmacy-colleges-in-pune", permanent: true },
      { source: "/government-college-pune", destination: "/colleges/government-colleges-in-pune", permanent: true },
      { source: "/govt-colleges-pune", destination: "/colleges/government-colleges-in-pune", permanent: true },
      { source: "/admissions", destination: "/counselling", permanent: true },
      { source: "/admission", destination: "/counselling", permanent: true },
      { source: "/contact", destination: "/counselling", permanent: true },

      // ─── /colleges-in-pune/[slug] virtual pages → correct destinations ────
      { source: "/colleges-in-pune/deemed-colleges-pune", destination: "/colleges?type=Deemed", permanent: true },
      { source: "/colleges-in-pune/snap-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/cat-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/set-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/mat-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/cmat-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/neet-ug-colleges-pune", destination: "/colleges/medical-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/neet-pg-colleges-pune", destination: "/colleges/medical-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/jee-main-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/mht-cet-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/arts---science-colleges-pune", destination: "/colleges?stream=Arts+%26+Science", permanent: true },
      { source: "/colleges-in-pune/arts-and-science-colleges-pune", destination: "/colleges?stream=Arts+%26+Science", permanent: true },
      { source: "/colleges-in-pune/class----merit-colleges-pune", destination: "/colleges", permanent: true },
      { source: "/colleges-in-pune/government-colleges-pune", destination: "/colleges?type=Government", permanent: true },
      { source: "/colleges-in-pune/private-colleges-pune", destination: "/colleges?type=Private", permanent: true },
      { source: "/colleges-in-pune/autonomous-colleges-pune", destination: "/colleges", permanent: true },
      { source: "/colleges-in-pune/naac-a-colleges-pune", destination: "/colleges-in-pune/naac-a-plus-colleges-pune", permanent: true },

      // ─── Wrong /colleges/[slug] → correct slug (all 404s from broken-link audit) ──
      // SIBM
      { source: "/colleges/sibm-pune-symbiosis-institute-of-business-management", destination: "/colleges/sibm-symbiosis-institute-business-management-pune", permanent: true },
      { source: "/colleges/sibm-pune-symbiosis-institute-business-management", destination: "/colleges/sibm-symbiosis-institute-business-management-pune", permanent: true },
      { source: "/colleges/sibm-pune", destination: "/colleges/sibm-symbiosis-institute-business-management-pune", permanent: true },
      // MIT World Peace University
      { source: "/colleges/mit-world-peace-university", destination: "/colleges/mit-wpu-mit-world-peace-university", permanent: true },
      { source: "/colleges/mit-wpu-pune", destination: "/colleges/mit-wpu-mit-world-peace-university", permanent: true },
      // MIT School of Management
      { source: "/colleges/mit-som-school-of-management-pune", destination: "/colleges/mit-school-of-management-pune", permanent: true },
      { source: "/colleges/mit-som-pune", destination: "/colleges/mit-school-of-management-pune", permanent: true },
      { source: "/colleges/mit-college-of-management-pune", destination: "/colleges/mit-school-of-management-pune", permanent: true },
      // BIMM
      { source: "/colleges/bimm-balaji-institute-pune", destination: "/colleges/balaji-institute-of-modern-management-pune", permanent: true },
      { source: "/colleges/bimm-balaji-institute-modern-management-pune", destination: "/colleges/balaji-institute-of-modern-management-pune", permanent: true },
      { source: "/colleges/bimm-pune", destination: "/colleges/balaji-institute-of-modern-management-pune", permanent: true },
      // SCMHRD
      { source: "/colleges/scmhrd-symbiosis-centre-management-hrd-pune", destination: "/colleges/scmhrd-symbiosis-centre-management-hrd", permanent: true },
      { source: "/colleges/scmhrd-pune", destination: "/colleges/scmhrd-symbiosis-centre-management-hrd", permanent: true },
      { source: "/colleges/symbiosis-centre-management-studies-pune", destination: "/colleges/scmhrd-symbiosis-centre-management-hrd", permanent: true },
      { source: "/colleges/symbiosis-centre-management-pune", destination: "/colleges/scmhrd-symbiosis-centre-management-hrd", permanent: true },
      // DY Patil
      { source: "/colleges/dpu-dr-dy-patil-vidyapeeth", destination: "/colleges/dr-dy-patil-vidyapeeth-pune", permanent: true },
      { source: "/colleges/dy-patil-engineering-college-pune", destination: "/colleges/dy-patil-college-engineering-akurdi-pune", permanent: true },
      { source: "/colleges/dy-patil-engineering-college-akurdi", destination: "/colleges/dy-patil-college-engineering-akurdi-pune", permanent: true },
      // PCCOE
      { source: "/colleges/pccoe-pimpri-chinchwad-college-pune", destination: "/colleges/pccoer-pimpri-chinchwad-college-of-engineering", permanent: true },
      { source: "/colleges/pccoe-pune", destination: "/colleges/pccoer-pimpri-chinchwad-college-of-engineering", permanent: true },
      // Suryadatta
      // IIMM (no page exists → fallback)
      { source: "/colleges/iimm-pune-indian-institute-materials-management", destination: "/colleges/pumba-pune-university-mba", permanent: true },
      { source: "/colleges/iimm-pune-indian-institute-management-commerce", destination: "/colleges/pumba-pune-university-mba", permanent: true },
      { source: "/colleges/iimm-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges/iimc-pune-indian-institute", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      // SCIT
      { source: "/colleges/scit-symbiosis-centre-information-technology-pune", destination: "/colleges/siib-symbiosis-institute-of-international-business-pune", permanent: true },
      { source: "/colleges/scit-pune", destination: "/colleges/siib-symbiosis-institute-of-international-business-pune", permanent: true },
      // Bharati Vidyapeeth
      { source: "/colleges/bharati-vidyapeeth-institute-pune", destination: "/colleges/bharati-vidyapeeth-college-engineering-pune", permanent: true },
      // BATU School
      // /colleges-in-pune/* topic pages that duplicate a standalone page
      { source: "/colleges-in-pune/cat-mba-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/colleges-in-kothrud-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/colleges-in-hinjewadi-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/colleges-in-hadapsar-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/hostel-facility-colleges-pune", destination: "/colleges/colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/mba-finance-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/mba-marketing-colleges-pune", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/colleges-in-pune/btech-computer-science-colleges-pune", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      // Comparison URLs that used a wrong SIBM slug (never resolved)
      { source: "/compare/mit-wpu-mit-world-peace-university-vs-symbiosis-institute-of-business-management-sibm", destination: "/compare/mit-wpu-mit-world-peace-university-vs-sibm-symbiosis-institute-business-management-pune", permanent: true },
      { source: "/compare/symbiosis-institute-of-business-management-sibm-vs-mit-wpu-mit-world-peace-university", destination: "/compare/mit-wpu-mit-world-peace-university-vs-sibm-symbiosis-institute-business-management-pune", permanent: true },
      { source: "/compare/flame-university-pune-vs-symbiosis-institute-of-business-management-sibm", destination: "/compare/flame-university-pune-vs-sibm-symbiosis-institute-business-management-pune", permanent: true },
      // Templated college sub-pages (fees, cutoff, admission, scholarship, placements) used generic or invented figures
      { source: "/colleges/:slug/:sub(fees|cutoff|admission|scholarship|placements)", destination: "/colleges/:slug", permanent: true },
      // Placement-figure pages retired (see src/data/retiredPages.ts)
      ...retiredPages.map((r) => ({ source: r.source, destination: r.destination, permanent: true })),
      // Guessed college slugs linked from landing pages (see src/data/collegeRedirects.ts)
      ...Object.entries(collegeRedirects).map(([slug, destination]) => ({ source: `/colleges/${slug}`, destination, permanent: true })),
      { source: "/colleges/colleges", destination: "/colleges", permanent: true },
      // Same intent as /mba-colleges-noida; the old page had unsourced fees and packages
      { source: "/mba-in-noida", destination: "/mba-colleges-noida", permanent: true },
      // Same pair already has a standalone page; avoid two near-identical comparisons
      { source: "/compare/coep-college-of-engineering-pune-vs-pict-pune-institute-of-computer-technology", destination: "/compare", permanent: true },
      { source: "/colleges/pccoe-pimpri-chinchwad-college-of-engineering/:path*", destination: "/colleges?search=pccoe", permanent: true },
      // /city/pune/[stream] duplicates the stream landing pages and is not linked anywhere
      { source: "/city/pune/engineering", destination: "/colleges/engineering-colleges-in-pune", permanent: true },
      { source: "/city/pune/mba", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/city/pune/management", destination: "/colleges/mba-colleges-in-pune", permanent: true },
      { source: "/city/pune/medical", destination: "/colleges/medical-colleges-in-pune", permanent: true },
      { source: "/city/pune/law", destination: "/colleges/law-colleges-in-pune", permanent: true },
      { source: "/city/pune/commerce", destination: "/colleges/commerce-colleges-in-pune", permanent: true },
      { source: "/city/pune/arts-science", destination: "/colleges/arts-and-science-colleges-in-pune", permanent: true },
      { source: "/city/pune/architecture", destination: "/colleges/architecture-colleges-in-pune", permanent: true },
    ]
  },
  async headers() {
    return [
      // Security headers — applied site-wide
      {
        source: "/((?!embed/).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            // Content-Security-Policy — prevents XSS from user-submitted content
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://vercel.live https://www.googletagmanager.com https://tagmanager.google.com https://www.google-analytics.com https://ssl.google-analytics.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://tagmanager.google.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http: https://www.googletagmanager.com https://www.google-analytics.com https://ssl.gstatic.com",
              "connect-src 'self' https://api.anthropic.com https://va.vercel-scripts.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com",
              "frame-src 'self' https://vercel.live https://www.googletagmanager.com",
              "object-src 'none'",
              "frame-ancestors 'self'",
              "base-uri 'self'",
            ].join("; "),
          },
        ],
      },
      // Tell Google to index all public pages
      {
        source: "/((?!admin|api|embed/).*)",
        headers: [
          { key: "X-Robots-Tag", value: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
        ],
      },
      // Thin pages: keep out of search until enriched (see src/data/noindexPages.ts). Must come after the rule above.
      ...noindexExact.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] })),
      ...noindexPrefixes.map((p) => ({ source: `${p}:slug+`, headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] })),
      // Embeddable widgets (/embed/*): may be framed by other sites; noindex; minimal CSP
      {
        source: "/embed/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Robots-Tag", value: "noindex, follow" },
          { key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; img-src data:; frame-ancestors *; base-uri 'none'; form-action 'none'" },
        ],
      },
      // Block indexing of admin
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      // NOTE: /_next/static cache headers intentionally omitted — Vercel sets
      // immutable cache-control on /_next/static automatically. Adding it here
      // triggers a Next.js warning and can break dev HMR.
      // Cache college & blog pages with ISR
      {
        source: "/colleges/:path*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=600" },
        ],
      },
      {
        source: "/blog/:path*",
        headers: [
          { key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=600" },
        ],
      },
    ]
  },
};

export default withPWA(nextConfig);
