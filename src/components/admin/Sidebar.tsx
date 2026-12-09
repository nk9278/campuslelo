'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard, Building2, Laptop, BookOpen, GraduationCap, Compass, Target, FileText, Bot, Users, CheckCircle2,
  Star, MessageSquareQuote, HelpCircle, Image as ImageIcon, Upload, UserCog, KeyRound, Menu, X, LogOut, ExternalLink, Images, FolderOpen, Settings, History,
  ClipboardList, Link2,
} from 'lucide-react'

type NavLink = { href: string; label: string; icon: React.ElementType }
type NavGroup = { title: string; links: NavLink[] }

// Grouped by job: what an admin is trying to do, not which table it edits
const SUPER_ADMIN: NavGroup[] = [
  { title: 'Overview', links: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }] },
  { title: 'Sales', links: [
    { href: '/admin/leads', label: 'Leads', icon: Users },
  ] },
  { title: 'Content', links: [
    { href: '/admin/colleges', label: 'Colleges', icon: Building2 },
    { href: '/admin/online-universities', label: 'Online Universities', icon: Laptop },
    { href: '/admin/courses', label: 'College Courses & Fees', icon: BookOpen },
    { href: '/admin/course-pages', label: 'Course Pages', icon: GraduationCap },
    { href: '/admin/cutoffs', label: 'Cutoffs', icon: Target },
    { href: '/admin/exams', label: 'Exams', icon: ClipboardList },
    { href: '/admin/filter-content', label: 'Listing Content', icon: Compass },
    { href: '/admin/blogs', label: 'Articles & Blogs', icon: FileText },
    { href: '/admin/auto-blog', label: 'Auto-blog', icon: Bot },
    { href: '/admin/media', label: 'Media Library', icon: FolderOpen },
    { href: '/admin/gallery', label: 'Gallery', icon: Images },
    { href: '/admin/hero', label: 'Hero Banners', icon: ImageIcon },
    { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { href: '/admin/reviews', label: 'Reviews', icon: Star },
    { href: '/admin/qa', label: 'Q&A', icon: HelpCircle },
    { href: '/admin/settings', label: 'Site Settings', icon: Settings },
  ] },
  { title: 'Administration', links: [
    { href: '/admin/agents', label: 'Users & Roles', icon: UserCog },
    { href: '/admin/approvals', label: 'Approvals', icon: CheckCircle2 },
    { href: '/admin/activity', label: 'Activity Log', icon: History },
    { href: '/admin/import', label: 'Bulk Import', icon: Upload },
    { href: '/admin/import/link', label: 'Import from Link', icon: Link2 },
    { href: '/admin/account', label: 'My Account', icon: KeyRound },
  ] },
]

const AGENT: NavGroup[] = [
  { title: 'Overview', links: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }] },
  { title: 'Content', links: [
    { href: '/admin/colleges', label: 'Colleges', icon: Building2 },
    { href: '/admin/online-universities', label: 'Online Universities', icon: Laptop },
    { href: '/admin/courses', label: 'College Courses & Fees', icon: BookOpen },
    { href: '/admin/course-pages', label: 'Course Pages', icon: GraduationCap },
    { href: '/admin/cutoffs', label: 'Cutoffs', icon: Target },
    { href: '/admin/exams', label: 'Exams', icon: ClipboardList },
    { href: '/admin/filter-content', label: 'Listing Content', icon: Compass },
    { href: '/admin/blogs', label: 'Articles & Blogs', icon: FileText },
    { href: '/admin/media', label: 'Media Library', icon: FolderOpen },
    { href: '/admin/gallery', label: 'Gallery', icon: Images },
  ] },
  { title: 'My work', links: [{ href: '/admin/approvals', label: 'My Submissions', icon: CheckCircle2 }, { href: '/admin/account', label: 'My Account', icon: KeyRound }] },
]

interface SidebarProps {
  role: 'super_admin' | 'agent'
  userEmail: string
}

/** Admin navigation: a fixed column on large screens, a top bar with a slide-in menu on phones and tablets. */
export default function Sidebar({ role, userEmail }: SidebarProps) {
  const pathname = usePathname()
  const groups = role === 'super_admin' ? SUPER_ADMIN : AGENT
  const [open, setOpen] = useState(false)

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  const current = groups.flatMap((g) => g.links).find((l) => l.href === pathname || (l.href !== '/admin' && pathname.startsWith(l.href)))

  const nav = (
    <>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin sections">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-300/70">{g.title}</p>
            <div className="space-y-0.5">
              {g.links.map((link) => {
                const active = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(link.href))
                const Icon = link.icon
                return (
                  <Link key={link.href} href={link.href} aria-current={active ? 'page' : undefined}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${active ? 'bg-white/15 font-semibold text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}>
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#FFB59E]' : 'text-gray-400 group-hover:text-white'}`} aria-hidden="true" />
                    <span className="truncate">{link.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 px-5 py-4">
        <Link href="/" target="_blank" className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white">
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View site
        </Link>
        <p className="truncate text-xs text-gray-300">{userEmail}</p>
        <p className="mt-0.5 text-xs capitalize text-blue-300">{role.replace('_', ' ')}</p>
        <form action="/api/admin/logout" method="POST" className="mt-2">
          <button className="flex items-center gap-1.5 text-xs font-semibold text-red-300 transition-colors hover:text-red-200">
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </>
  )

  const brand = (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-black text-[#E0170F]">C</span>
      <div>
        <p className="text-sm font-extrabold leading-tight text-white">CampusLelo</p>
        <p className="text-[11px] text-blue-300">Admin</p>
      </div>
    </div>
  )

  return (
    <>
      {/* Phones and tablets: top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-[#011B40] px-4 py-3 lg:hidden">
        {brand}
        <span className="mx-3 min-w-0 flex-1 truncate text-right text-xs font-semibold text-blue-200">{current?.label}</span>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded-lg p-2 text-white hover:bg-white/10">
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="admin-fade absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="admin-slide absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#011B40] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              {brand}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-1.5 text-white hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      {/* Large screens: fixed column */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#011B40] lg:flex">
        <div className="border-b border-white/10 px-5 py-5">{brand}</div>
        {nav}
      </aside>
    </>
  )
}
