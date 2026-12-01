"use client"
import { collegeHref } from "@/lib/collegeHref"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import {
  Menu, X, ChevronDown, Sparkles, PhoneCall,
  Search, Calculator, BarChart3, BookOpen, Award, Compass,
  Building2, TrendingUp, Star, MessageCircle, LineChart, Gift,
  GraduationCap, Newspaper, MapPin, Headphones, Laptop, ShieldCheck,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ONLINE_PROGRAMS } from "@/data/onlinePrograms"

// ── Mega-menu data ────────────────────────────────────────────
const streams = [
  {
    label: "Engineering", href: "/colleges?stream=Engineering", apiStream: "Engineering",
    staticLinks: [
      { name: "Engineering Colleges in India →",   href: "/colleges/engineering-colleges-in-india" },
      { name: "Government Engineering Colleges →", href: "/colleges/government-engineering-colleges-in-india" },
      { name: "JEE Main Cutoffs 2026 →",           href: "/cutoffs/jee" },
      { name: "All Engineering Colleges →",         href: "/colleges?stream=Engineering" },
    ],
    courses: [
      { name: "B.Tech Computer Engineering", href: "/courses/btech-computer-engineering" },
      { name: "B.Tech Mechanical",           href: "/courses/btech-mechanical-engineering" },
      { name: "All Engineering Courses →",   href: "/courses" },
    ],
    exams: [
      { name: "MHT-CET",     href: "/exams/mht-cet" },
      { name: "JEE Main",    href: "/exams/jee-main" },
      { name: "JEE Advanced",href: "/exams/jee-advanced" },
    ],
  },
  {
    label: "MBA", href: "/colleges/mba-colleges-in-india", apiStream: "MBA",
    staticLinks: [
      { name: "MBA Colleges in India →",      href: "/colleges/mba-colleges-in-india" },
      { name: "IIM CAT Cutoffs 2026 →",       href: "/cutoffs/cat" },
      { name: "MBA Colleges Accepting CAT →", href: "/colleges/mba-colleges-accepting-cat" },
      { name: "MBA Colleges in India →",       href: "/colleges/mba-colleges-in-pune" },
      { name: "MBA Colleges Bangalore →",     href: "/colleges?stream=MBA&search=Bangalore" },
      { name: "All MBA guides →",             href: "/mba" },
      { name: "MBA Counselling (free) →",      href: "/mba-counselling" },
      { name: "MBA Colleges Delhi NCR →",     href: "/mba-colleges-in-delhi-ncr" },
      { name: "MBA Colleges Delhi →",         href: "/mba-colleges-in-delhi" },
      { name: "MBA Colleges Greater Noida →", href: "/mba-colleges-in-greater-noida" },
      { name: "MBA vs PGDM →",              href: "/mba-vs-pgdm" },
      { name: "MBA Cutoff Delhi NCR →",     href: "/mba-cutoff-delhi-ncr" },
      { name: "MBA Cutoff Mumbai →",        href: "/mba-cutoff-mumbai" },
      { name: "MBA Colleges Uttar Pradesh →", href: "/mba-colleges-in-uttar-pradesh" },
      { name: "MBA Colleges Lucknow →",     href: "/mba-colleges-in-lucknow" },
      { name: "MBA Colleges Dehradun →",    href: "/mba-colleges-in-dehradun" },
      { name: "MBA Colleges Uttarakhand →", href: "/mba-colleges-in-uttarakhand" },
      { name: "MBA Cutoff Noida & UP →",    href: "/mba-cutoff-uttar-pradesh" },
      { name: "MBA Cutoff Uttarakhand →",   href: "/mba-cutoff-uttarakhand" },
      { name: "All MBA Colleges →",         href: "/colleges?stream=MBA" },
    ],
    courses: [
      { name: "MBA: Master of Business Administration", href: "/courses/mba-master-business-administration" },
      { name: "All Management Courses →",               href: "/courses" },
    ],
    exams: [
      { name: "CAT",  href: "/exams/cat" },
      { name: "MAH MBA CET", href: "/exams/mah-mba-cet" },
      { name: "SNAP", href: "/exams/snap" },
      { name: "XAT",  href: "/exams/xat" },
      { name: "CMAT", href: "/exams/cmat" },
      { name: "MAT",  href: "/exams/mat" },
      { name: "NMAT", href: "/exams/nmat" },
    ],
  },
  {
    label: "Medical", href: "/colleges?stream=Medical", apiStream: "Medical",
    staticLinks: [
      { name: "Medical Colleges Guide →", href: "/colleges/medical-colleges-in-india" },
      { name: "All Medical Colleges →",   href: "/colleges?stream=Medical" },
    ],
    courses: [
      { name: "MBBS",                  href: "/courses/mbbs-bachelor-medicine-surgery" },
      { name: "All Medical Courses →", href: "/courses" },
    ],
    exams: [{ name: "NEET", href: "/exams/neet" }],
  },
  {
    label: "Arts & Science", href: "/colleges?stream=Arts+%26+Science", apiStream: "Arts & Science",
    staticLinks: [
      { name: "Arts & Science Colleges →",     href: "/colleges/arts-and-science-colleges-in-india" },
      { name: "All Arts & Science Colleges →", href: "/colleges?stream=Arts+%26+Science" },
    ],
    courses: [
      { name: "BCA",                    href: "/courses/bca-bachelor-computer-applications" },
      { name: "All Science Courses →",  href: "/courses" },
    ],
    exams: [
      { name: "MHT-CET",   href: "/exams/mht-cet" },
      { name: "All Exams →",href: "/exams" },
    ],
  },
  {
    label: "Law", href: "/colleges/law-colleges-in-india", apiStream: "Law",
    staticLinks: [
      { name: "Law Colleges Guide →", href: "/colleges/law-colleges-in-india" },
      { name: "All Law Colleges →",   href: "/colleges?stream=Law" },
    ],
    courses: [
      { name: "LLB: Bachelor of Laws", href: "/courses" },
      { name: "BA LLB (5-year)",        href: "/courses" },
    ],
    exams: [
      { name: "CLAT",       href: "/exams" },
      { name: "MH-CET Law", href: "/exams" },
    ],
  },
  {
    label: "Design", href: "/colleges/design-colleges-in-india", apiStream: "Design",
    staticLinks: [
      { name: "Design Colleges Guide →", href: "/colleges/design-colleges-in-india" },
      { name: "All Design Colleges →",   href: "/colleges?stream=Design" },
    ],
    courses: [
      { name: "B.Des: Bachelor of Design", href: "/courses" },
      { name: "B.Arch",                     href: "/courses" },
    ],
    exams: [
      { name: "NATA",    href: "/exams" },
      { name: "NID DAT", href: "/exams" },
    ],
  },
]

const tools = [
  { label: "All Free Tools",     href: "/tools",                                  icon: Sparkles,      desc: "Test, quiz, plan and more",     color: "text-red-600 bg-red-50" },
  { label: "Psychometric Test",  href: "/psychometric-test",                      icon: GraduationCap, desc: "Work style and reasoning, 10 min", color: "text-purple-600 bg-purple-50" },
  { label: "Career Quiz",          href: "/career-quiz",                            icon: Compass,       desc: "Which study path fits you",      color: "text-orange-600 bg-orange-50" },
  { label: "My Admission Plan",    href: "/my-admission-plan",                      icon: Award,         desc: "Dates and colleges, with sources", color: "text-emerald-600 bg-emerald-50" },
  { label: "MBA Cut-off Checker",  href: "/mba-cutoff-checker",                     icon: BarChart3,     desc: "Your CAT percentile vs published", color: "text-red-600 bg-red-50" },
  { label: "Exam Acceptance Table", href: "/mba-exam-acceptance",                    icon: Compass,       desc: "Which colleges take your exam",  color: "text-blue-600 bg-blue-50" },
  { label: "College Predictor",    href: "/predictor",                              icon: GraduationCap, desc: "Find colleges by your score",   color: "text-orange-600 bg-orange-50" },
  { label: "Compare Colleges",     href: "/compare",                                icon: BarChart3,     desc: "Side-by-side comparison",        color: "text-blue-600 bg-blue-50" },
  { label: "ROI Calculator",       href: "/roi-calculator",                         icon: Calculator,    desc: "Calculate education returns",     color: "text-green-600 bg-green-50" },
  { label: "Fees Calculator",      href: "/college-fees-calculator",           icon: Calculator,    desc: "Total course fee estimator",      color: "text-yellow-600 bg-yellow-50" },
  { label: "Placement Comparator", href: "/colleges",      icon: TrendingUp,    desc: "Compare placement data",          color: "text-indigo-600 bg-indigo-50" },
  { label: "Admission Deadlines",  href: "/admission-deadline-tracker-2026",   icon: Star,          desc: "2026 deadline tracker",           color: "text-red-600 bg-red-50" },
  { label: "AI College Finder",    href: "/ai-finder",                              icon: Sparkles,      desc: "AI-powered matching",             color: "text-pink-600 bg-pink-50" },
  { label: "AI Career Counselor",  href: "/ai-counselor",                           icon: Sparkles,      desc: "Chat with Aarav AI",              color: "text-orange-600 bg-orange-50" },
  { label: "Free Counselling",     href: "/counselling",                            icon: PhoneCall,     desc: "Talk to an expert",               color: "text-teal-600 bg-teal-50" },
]

const explore = [
  { label: "News & Updates", href: "/news",         icon: Newspaper },
  { label: "Cutoffs 2026",   href: "/cutoffs",      icon: LineChart },
  { label: "Scholarships",   href: "/scholarships", icon: Gift },
  { label: "Community Q&A",  href: "/qa",           icon: MessageCircle },
  { label: "Career Paths",   href: "/career-paths", icon: TrendingUp },
  { label: "Blog & Guides",  href: "/blog",         icon: BookOpen },
  { label: "Entrance Exams", href: "/exams",        icon: Compass },
  { label: "Events",         href: "/events",       icon: Star },
  { label: "Admission Guide", href: "/admission-guide", icon: GraduationCap },
  { label: "All Courses",    href: "/courses",      icon: Star },
  { label: "All Colleges",   href: "/colleges",     icon: Building2 },
]

type CollegeLink = { name: string; href: string }

// ── Component ──────────────────────────────────────────────────
export default function Header() {
  const [mobileOpen,     setMobileOpen]     = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [scrolled,       setScrolled]       = useState(false)
  const [progress,       setProgress]       = useState(0)
  const [searchQuery,    setSearchQuery]    = useState("")
  const [liveColleges,   setLiveColleges]   = useState<Record<string, CollegeLink[]>>({})
  const fetchedStreams = useRef<Set<string>>(new Set())
  const pathname  = usePathname()
  const router    = useRouter()
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => { setMobileOpen(false); setActiveDropdown(null) }, [pathname])
  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = "hidden"
    else document.body.style.overflow = ""
    return () => { document.body.style.overflow = "" }
  }, [mobileOpen])

  const fetchStreamColleges = async (label: string, apiStream: string) => {
    if (fetchedStreams.current.has(label)) return
    fetchedStreams.current.add(label)
    try {
      const res = await fetch(`/api/colleges?stream=${encodeURIComponent(apiStream)}&limit=5`)
      if (!res.ok) return
      const data = await res.json()
      const cols: CollegeLink[] = (data.colleges ?? []).slice(0, 5).map((c: { name: string; shortName?: string; slug: string }) => ({
        name: c.shortName ?? c.name, href: collegeHref(c.slug),
      }))
      if (cols.length) setLiveColleges(prev => ({ ...prev, [label]: cols }))
    } catch {}
  }

  const open  = (id: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setActiveDropdown(id)
    const s = streams.find(x => x.label === id)
    if (s) fetchStreamColleges(s.label, s.apiStream)
  }
  const close = () => { timerRef.current = setTimeout(() => setActiveDropdown(null), 130) }
  const keep  = () => { if (timerRef.current) clearTimeout(timerRef.current) }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) router.push(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`)
  }

  const navTabCls = (id: string) => cn(
    "h-full px-2.5 text-sm font-medium flex items-center gap-1 border-b-2 transition-colors whitespace-nowrap",
    activeDropdown === id
      ? "text-orange-500 border-orange-500"
      : "text-[#012858] hover:text-orange-500 border-transparent"
  )

  return (
    <>
      <header style={{ top: "var(--leadbar-h, 0px)" }} className={cn(
        "fixed left-0 right-0 z-50 header-glass transition-[box-shadow,top] duration-200",
        scrolled ? "shadow-md" : "border-b border-gray-100"
      )}>
        {/* Scroll progress: a thin red line that grows as you read */}
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[#E0170F]" style={{ transform: `scaleX(${progress})`, transition: "transform 80ms linear" }} />

        <div className="mx-auto flex h-14 max-w-[calc(var(--container-7xl)+6rem)] items-center gap-3 px-5 sm:px-8 lg:px-12">
          {/* Logo */}
          <Link href="/" className="mr-1 flex-shrink-0 transition-transform duration-200 hover:scale-[1.03]">
            <Image src="/logo.webp" alt="CampusLelo: Pehle Dekho. Samjho. Phir Choose Karo." height={52} width={172} className="h-10 w-auto" priority unoptimized />
          </Link>

          {/* Main navigation (desktop): one row, streams then tools */}
          <nav aria-label="Main navigation" className="hidden h-full items-center xl:flex">
            {streams.map(stream => (
              <div key={stream.label} onMouseEnter={() => open(stream.label)} onMouseLeave={close} className="relative flex h-full items-center">
                <button className={navTabCls(stream.label)} aria-expanded={activeDropdown === stream.label}>
                  {stream.label}
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === stream.label && "rotate-180")} />
                </button>

                {activeDropdown === stream.label && (
                  <div onMouseEnter={keep} onMouseLeave={close}
                    className="nav-drop absolute left-0 top-full z-50 mt-0 w-[min(580px,calc(100vw-2rem))] rounded-b-2xl bg-white p-5 shadow-2xl"
                    style={{ border: "1px solid #E5E9F0", borderTop: "2px solid #E0170F" }}>
                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "#64748B" }}>
                          <Building2 className="h-3 w-3" /> Top Colleges
                        </p>
                        <ul className="space-y-1">
                          {(liveColleges[stream.label] ?? []).map((c, i) => (
                            <li key={i}><Link href={c.href} className="block truncate py-1 text-sm font-medium transition-colors hover:text-orange-500" style={{ color: "#012858" }}>{c.name}</Link></li>
                          ))}
                          {!liveColleges[stream.label] && (
                            <li>{[1,2,3].map(i => <div key={i} className="mb-2 h-4 w-4/5 animate-pulse rounded bg-gray-100" />)}</li>
                          )}
                          {(liveColleges[stream.label]?.length ?? 0) > 0 && <li className="my-2 border-t border-gray-100" />}
                          {stream.staticLinks.slice(0, 8).map((c, i) => (
                            <li key={i}><Link href={c.href} className="block py-0.5 text-xs transition-colors hover:text-orange-500" style={{ color: "#64748B" }}>{c.name}</Link></li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "#64748B" }}>
                          <BookOpen className="h-3 w-3" /> Courses
                        </p>
                        <ul className="space-y-1">
                          {stream.courses.map((c, i) => (
                            <li key={i}><Link href={c.href} className="block py-1 text-sm transition-colors hover:text-orange-500" style={{ color: "#012858" }}>{c.name}</Link></li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "#64748B" }}>
                          <Compass className="h-3 w-3" /> Exams
                        </p>
                        <ul className="space-y-1">
                          {stream.exams.map(e => (
                            <li key={e.name}><Link href={e.href} className="block py-1 text-sm transition-colors hover:text-orange-500" style={{ color: "#012858" }}>{e.name}</Link></li>
                          ))}
                        </ul>
                        <Link href="/predictor" className="mt-3 block rounded-lg px-3 py-2 text-xs font-semibold transition-colors hover:bg-orange-100" style={{ background: "#FFF4F2", color: "#C90D11" }}>
                          Predict your college →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Online degrees */}
            <div onMouseEnter={() => open("online")} onMouseLeave={close} className="relative flex h-full items-center">
              {/* Clicking the tab opens the online university listing; hovering still shows the menu */}
              <Link href="/online-universities" className={navTabCls("online")} aria-haspopup="true" aria-expanded={activeDropdown === "online"} onFocus={() => open("online")}>
                Online <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === "online" && "rotate-180")} />
              </Link>
              {activeDropdown === "online" && (
                <div onMouseEnter={keep} onMouseLeave={close}
                  className="nav-drop absolute left-0 top-full z-50 mt-0 w-[min(560px,calc(100vw-2rem))] rounded-b-2xl bg-white p-5 shadow-2xl"
                  style={{ border: "1px solid #E5E9F0", borderTop: "2px solid #E0170F" }}>
                  <div className="grid grid-cols-[1.4fr_1fr] gap-5">
                    <div>
                      <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: "#64748B" }}>
                        <Laptop className="h-3 w-3" /> Online degree programs
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {ONLINE_PROGRAMS.map(p => (
                          <Link key={p.slug} href={`/online-degrees/${p.slug}`} className="group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-gray-50" style={{ color: "#012858" }}>
                            <span className="group-hover:text-orange-500">{p.label}</span>
                            <span className={cn("rounded px-1.5 py-0.5 text-[9px] font-bold", p.level === "PG" ? "bg-rose-50 text-[#C90D11]" : "bg-blue-50 text-[#024692]")}>{p.level}</span>
                          </Link>
                        ))}
                      </div>
                      <Link href="/online-degrees" className="mt-2 block px-2.5 text-xs font-semibold text-[#C90D11] hover:underline">All online degrees →</Link>
                    </div>
                    <div className="space-y-2.5">
                      <Link href="/online-universities" className="block rounded-xl p-3 transition-colors hover:bg-gray-50" style={{ background: "#F5F8FC" }}>
                        <p className="flex items-center gap-1.5 text-sm font-bold" style={{ color: "#012858" }}><Building2 className="h-4 w-4 text-[#024692]" />Online universities</p>
                        <p className="mt-0.5 text-xs" style={{ color: "#64748B" }}>Filter by program, fees and approvals</p>
                      </Link>
                      <Link href="/online-universities/compare" className="block rounded-xl p-3 transition-colors hover:bg-gray-50" style={{ background: "#FFF7F5" }}>
                        <p className="flex items-center gap-1.5 text-sm font-bold" style={{ color: "#012858" }}><BarChart3 className="h-4 w-4 text-[#E0170F]" />Compare universities</p>
                        <p className="mt-0.5 text-xs" style={{ color: "#64748B" }}>Fees, EMI and approvals side by side</p>
                      </Link>
                      <Link href="/online-degrees#check-ugc" className="block rounded-xl p-3 transition-colors hover:bg-gray-50" style={{ background: "#F2FBF6" }}>
                        <p className="flex items-center gap-1.5 text-sm font-bold" style={{ color: "#012858" }}><ShieldCheck className="h-4 w-4 text-emerald-600" />Is it UGC-approved?</p>
                        <p className="mt-0.5 text-xs" style={{ color: "#64748B" }}>How to check on the UGC-DEB portal</p>
                      </Link>
                      <Link href="/counselling" className="block rounded-lg px-3 py-2 text-xs font-semibold transition-colors hover:bg-orange-100" style={{ background: "#FFF4F2", color: "#C90D11" }}>
                        Free online degree counselling →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tools: the three signature tools get a badge */}
            <div onMouseEnter={() => open("tools")} onMouseLeave={close} className="relative flex h-full items-center">
              <button className={navTabCls("tools")} aria-expanded={activeDropdown === "tools"}>
                Tools <span className="rounded-full bg-[#E0170F] px-1.5 py-0.5 text-[9px] font-extrabold uppercase leading-none text-white">New</span>
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === "tools" && "rotate-180")} />
              </button>
              {activeDropdown === "tools" && (
                <div onMouseEnter={keep} onMouseLeave={close}
                  className="nav-drop absolute left-0 top-full z-50 mt-0 w-[min(440px,calc(100vw-2rem))] rounded-b-2xl bg-white p-4 shadow-2xl"
                  style={{ border: "1px solid #E5E9F0", borderTop: "2px solid #E0170F" }}>
                  <div className="grid grid-cols-2 gap-2">
                    {tools.map(t => (
                      <Link key={t.href} href={t.href} className="group flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-gray-50">
                        <div className={cn("flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg", t.color)}>
                          <t.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold transition-colors group-hover:text-orange-500" style={{ color: "#012858" }}>{t.label}</p>
                          <p className="text-xs" style={{ color: "#64748B" }}>{t.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Explore */}
            <div onMouseEnter={() => open("explore")} onMouseLeave={close} className="relative flex h-full items-center">
              <button className={navTabCls("explore")} aria-expanded={activeDropdown === "explore"}>
                Explore <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", activeDropdown === "explore" && "rotate-180")} />
              </button>
              {activeDropdown === "explore" && (
                <div onMouseEnter={keep} onMouseLeave={close}
                  className="nav-drop absolute left-0 top-full z-50 mt-0 w-72 rounded-b-2xl bg-white p-2 shadow-2xl"
                  style={{ border: "1px solid #E5E9F0", borderTop: "2px solid #E0170F" }}>
                  <div className="grid grid-cols-2 gap-0.5">
                    {explore.map(e => (
                      <Link key={e.href} href={e.href}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-orange-50 hover:text-orange-500"
                        style={{ color: "#012858" }}>
                        <e.icon className="h-4 w-4 flex-shrink-0" style={{ color: "#64748B" }} />
                        {e.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right side: compact search, counselling, mobile buttons */}
          <div className="ml-auto flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden 2xl:block">
              <div className="group flex w-44 items-center rounded-full bg-gray-100 pl-3 pr-1 ring-1 ring-transparent transition-all duration-300 focus-within:w-64 focus-within:bg-white focus-within:ring-[#024692]/40 lg:w-40 xl:w-52 xl:focus-within:w-72">
                <Search className="h-4 w-4 flex-shrink-0" style={{ color: "#64748B" }} aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  aria-label="Search colleges, courses, exams and locations"
                  placeholder="Search colleges, exams"
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none"
                  style={{ color: "#0F172A" }}
                />
              </div>
            </form>

            <Link href="/counselling" className="hidden items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-95 md:flex" style={{ background: "#E0170F" }}>
              <Headphones className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Free Counselling</span>
            </Link>

            <button type="button" aria-label="Search colleges" className="rounded-lg p-2 hover:bg-gray-100 2xl:hidden" style={{ color: "#012858" }} onClick={() => router.push("/colleges")}>
              <Search className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Open menu" aria-expanded={mobileOpen} className="rounded-lg p-2 hover:bg-gray-100 xl:hidden" style={{ color: "#012858" }} onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ══ MOBILE SLIDE-OVER ═════════════════════════════════ */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[200] xl:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-0 left-0 h-full w-[320px] max-w-full bg-white flex flex-col shadow-2xl">

            {/* Mobile header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <Image src="/logo.webp" alt="CampusLelo" height={44} width={146} className="h-10 w-auto" priority unoptimized />
              </Link>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100" style={{ color: "#012858" }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile search */}
            <form onSubmit={handleSearch} className="p-3 border-b border-gray-100">
              <div className="flex rounded-xl overflow-hidden" style={{ border: "1.5px solid #E5E9F0" }}>
                <div className="flex items-center pl-3"><Search className="w-4 h-4" style={{ color: "#94A3B8" }} /></div>
                <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search colleges, courses..." className="flex-1 px-2 py-2.5 text-sm outline-none bg-white" />
                <button type="submit" className="px-4 text-sm font-semibold text-white" style={{ background: "#E0170F" }}>Go</button>
              </div>
            </form>

            {/* Nav items */}
            <div className="flex-1 overflow-y-auto">
              <Link href="/" onClick={() => setMobileOpen(false)}
                className="flex items-center px-4 py-3 text-sm font-semibold border-b border-gray-100 transition-colors"
                style={{ color: pathname === "/" ? "#E0170F" : "#012858" }}>Home</Link>

              {streams.map(stream => (
                <div key={stream.label} className="border-b border-gray-100">
                  <button
                    onClick={() => {
                      const next = mobileExpanded === stream.label ? null : stream.label
                      setMobileExpanded(next)
                      if (next) fetchStreamColleges(stream.label, stream.apiStream)
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-gray-50"
                    style={{ color: "#012858" }}
                  >
                    {stream.label}
                    <ChevronDown className={cn("w-4 h-4 transition-transform", mobileExpanded === stream.label && "rotate-180")} style={{ color: "#94A3B8" }} />
                  </button>
                  {mobileExpanded === stream.label && (
                    <div className="bg-gray-50 px-4 pb-3 space-y-1">
                      {(liveColleges[stream.label] ?? []).map((c, i) => (
                        <Link key={i} href={c.href} onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-sm font-medium truncate hover:text-orange-500" style={{ color: "#012858" }}>{c.name}</Link>
                      ))}
                      {!liveColleges[stream.label] && <div className="space-y-1.5 py-1">{[1,2,3].map(i => <div key={i} className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />)}</div>}
                      {stream.staticLinks.map((c, i) => (
                        <Link key={i} href={c.href} onClick={() => setMobileOpen(false)}
                          className="block py-1 text-xs hover:text-orange-500" style={{ color: "#64748B" }}>{c.name}</Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Online degrees accordion */}
              <div className="border-b border-gray-100">
                <button onClick={() => setMobileExpanded(mobileExpanded === "online" ? null : "online")}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-gray-50" style={{ color: "#012858" }}>
                  Online Degrees
                  <ChevronDown className={cn("w-4 h-4 transition-transform", mobileExpanded === "online" && "rotate-180")} style={{ color: "#94A3B8" }} />
                </button>
                {mobileExpanded === "online" && (
                  <div className="bg-gray-50 px-4 pb-3 grid grid-cols-2 gap-x-3">
                    <Link href="/online-universities" onClick={() => setMobileOpen(false)}
                      className="col-span-2 mb-1 mt-1 rounded-lg bg-[#012858] px-3 py-2 text-center text-sm font-bold text-white">All online universities</Link>
                    {ONLINE_PROGRAMS.map(p => (
                      <Link key={p.slug} href={`/online-degrees/${p.slug}`} onClick={() => setMobileOpen(false)}
                        className="py-1.5 text-sm font-medium hover:text-orange-500" style={{ color: "#012858" }}>{p.label}</Link>
                    ))}
                    <Link href="/online-universities/compare" onClick={() => setMobileOpen(false)}
                      className="col-span-2 py-1.5 text-sm font-semibold" style={{ color: "#012858" }}>Compare universities →</Link>
                    <Link href="/online-degrees" onClick={() => setMobileOpen(false)}
                      className="col-span-2 py-1.5 text-xs font-semibold text-[#C90D11]">All online degrees →</Link>
                  </div>
                )}
              </div>

              {/* Tools accordion */}
              <div className="border-b border-gray-100">
                <button onClick={() => setMobileExpanded(mobileExpanded === "tools" ? null : "tools")}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-gray-50" style={{ color: "#012858" }}>
                  Tools
                  <ChevronDown className={cn("w-4 h-4 transition-transform", mobileExpanded === "tools" && "rotate-180")} style={{ color: "#94A3B8" }} />
                </button>
                {mobileExpanded === "tools" && (
                  <div className="bg-gray-50 px-4 pb-3 space-y-0.5">
                    {tools.map(t => (
                      <Link key={t.href} href={t.href} onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 py-2 text-sm hover:text-orange-500" style={{ color: "#012858" }}>
                        <t.icon className="w-4 h-4" style={{ color: "#94A3B8" }} /> {t.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Static links */}
              {[
                { label: "Blogs",           href: "/blog",            icon: Newspaper },
                { label: "Events",          href: "/events",          icon: Star },
                { label: "Placements",      href: "/colleges",      icon: TrendingUp },
                { label: "Admission Guide", href: "/admission-guide", icon: BookOpen },
                { label: "Scholarships",    href: "/scholarships",    icon: Gift },
                { label: "Community Q&A",   href: "/qa",              icon: MessageCircle },
              ].map(e => (
                <Link key={e.href} href={e.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium border-b border-gray-100 hover:bg-gray-50 hover:text-orange-500"
                  style={{ color: "#012858" }}>
                  <e.icon className="w-4 h-4" style={{ color: "#94A3B8" }} /> {e.label}
                </Link>
              ))}
            </div>

            {/* Bottom CTAs */}
            <div className="p-3 border-t border-gray-100 grid grid-cols-2 gap-2">
              <Link href="/ai-finder" onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: "#E0170F" }}>
                <Sparkles className="w-4 h-4" /> AI Finder
              </Link>
              <Link href="/counselling" onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: "#012858" }}>
                <Headphones className="w-4 h-4" /> Counselling
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
