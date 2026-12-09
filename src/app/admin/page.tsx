import Link from 'next/link'
import {
  Users, TrendingUp, PhoneCall, CheckCircle2, AlertTriangle, Building2, FileText, Laptop, Target, Database,
  ArrowRight, Plus, ShieldCheck, Clock, FolderOpen, Images, History, Inbox,
} from 'lucide-react'
import { createAdminClient, getPool, isDbConfigured } from '@/lib/db/client'
import { createClient } from '@/lib/db/server'
import { scoreLead } from '@/lib/leadsServer'
import { LEAD_STATUSES, sourceLabel, statusLabel, statusStyle } from '@/lib/leadMeta'
import CountUp from '@/components/admin/CountUp'
import { actionLabel, timeAgo, type ActivityRow } from '@/lib/activity'

export const revalidate = 0

type LeadRow = { id: string; name: string; phone: string | null; stream: string | null; status: string; source: string | null; created_at: string; message: string | null; budget: string | null; email: string | null; course_interest: string | null; college_interest: string | null }

const DAY = 86_400_000
const dayKey = (d: Date) => d.toISOString().slice(0, 10)
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} h ago`
  return `${Math.round(m / 1440)} d ago`
}

async function dbHealthy(): Promise<boolean> {
  if (!isDbConfigured()) return false
  try { await getPool().query('SELECT 1'); return true } catch { return false }
}

export default async function AdminDashboard() {
  const admin = createAdminClient()
  const authDb = await createClient()
  const { data: { user } } = await authDb.auth.getUser()
  const { data: profile } = await admin.from('profiles').select('role, full_name').eq('id', user!.id).single()
  const isSuperAdmin = profile?.role === 'super_admin'
  const since30 = new Date(Date.now() - 30 * DAY).toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const count = async (table: string, f?: (q: any) => any) => {
    let q = admin.from(table).select('*', { count: 'exact', head: true })
    if (f) q = f(q)
    try { return (await q).count ?? 0 } catch { return 0 }
  }

  const [healthy, colleges, blogs, onlineUnis, cutoffs, pendingBlogs, pendingReviews, pendingQa, leadsRes, draftBlogs, mediaCount, galleryCount, totalLeads, newLeadsAll, activityRes] = await Promise.all([
    dbHealthy(),
    count('colleges', (q) => q.eq('status', 'published')),
    count('blogs', (q) => q.eq('status', 'published')),
    count('online_universities', (q) => q.eq('status', 'published')),
    count('cutoffs', (q) => q.eq('status', 'published')),
    count('blogs', (q) => q.eq('status', 'pending')),
    count('reviews', (q) => q.eq('status', 'pending')),
    count('qa_questions', (q) => q.eq('status', 'pending')),
    isSuperAdmin
      ? admin.from('leads').select('id,name,phone,stream,status,source,created_at,message,budget,email,course_interest,college_interest').gte('created_at', since30).order('created_at', { ascending: false }).limit(5000)
      : Promise.resolve({ data: [] as LeadRow[] }),
    count('blogs', (q) => q.eq('status', 'draft')),
    count('media_files'),
    count('gallery_items', (q) => q.eq('is_active', true)),
    isSuperAdmin ? count('leads') : Promise.resolve(0),
    isSuperAdmin ? count('leads', (q) => q.eq('status', 'new')) : Promise.resolve(0),
    isSuperAdmin
      ? Promise.resolve(admin.from('activity_log').select('*').order('created_at', { ascending: false }).limit(8)).catch(() => ({ data: [] }))
      : Promise.resolve({ data: [] }),
  ])
  const activity = (((activityRes as { data: unknown }).data ?? []) as ActivityRow[])
  const leads = ((leadsRes as { data: LeadRow[] | null }).data ?? []) as LeadRow[]
  const pendingTotal = pendingBlogs + pendingReviews + pendingQa

  // ── Lead numbers (last 30 days)
  const now = Date.now()
  const inLast = (ms: number, from = 0) => leads.filter((l) => { const t = now - new Date(l.created_at).getTime(); return t >= from && t < ms })
  const today = leads.filter((l) => dayKey(new Date(l.created_at)) === dayKey(new Date())).length
  const last7 = inLast(7 * DAY).length
  const prev7 = inLast(14 * DAY, 7 * DAY).length
  const trend = prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : last7 ? 100 : 0
  const converted = leads.filter((l) => l.status === 'converted').length
  const convRate = leads.length ? Math.round((converted / leads.length) * 100) : 0
  const waiting = leads.filter((l) => l.status === 'new' && now - new Date(l.created_at).getTime() > 30 * 60000)

  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(now - (29 - i) * DAY); return { key: dayKey(d), label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), n: 0 } })
  for (const l of leads) { const d = days.find((x) => x.key === dayKey(new Date(l.created_at))); if (d) d.n++ }
  const maxDay = Math.max(1, ...days.map((d) => d.n))

  const bySource = Object.entries(leads.reduce<Record<string, number>>((m, l) => { const k = l.source ?? 'website'; m[k] = (m[k] ?? 0) + 1; return m }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const maxSource = Math.max(1, ...bySource.map(([, n]) => n))
  const funnel = LEAD_STATUSES.map((s) => ({ ...s, n: leads.filter((l) => l.status === s.value).length }))
  const hot = leads.map((l) => ({ l, s: scoreLead(l as unknown as Record<string, unknown>) })).filter((x) => x.l.status === 'new' || x.l.status === 'contacted').sort((a, b) => b.s.score - a.s.score).slice(0, 6)

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'
  const card = 'rounded-2xl border border-gray-200 bg-white shadow-sm'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="admin-rise flex flex-wrap items-end justify-between gap-3" style={{ '--i': 0 } as React.CSSProperties}>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{greeting}{profile?.full_name ? `, ${String(profile.full_name).split(' ')[0]}` : ''}</h1>
          <p className="mt-1 text-sm text-gray-500">{isSuperAdmin ? 'Here is how leads and content are doing today.' : 'Your content work at a glance.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/colleges/new" className="inline-flex items-center gap-1.5 rounded-xl bg-[#012858] px-4 py-2 text-sm font-semibold text-white hover:bg-[#024692]"><Plus className="h-4 w-4" aria-hidden="true" />Add college</Link>
          <Link href="/admin/blogs/new" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"><Plus className="h-4 w-4" aria-hidden="true" />Write blog</Link>
        </div>
      </div>

      {!healthy && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div><strong>The database is not reachable.</strong> Numbers below are empty and forms cannot save leads. Open <a href="/api/health" className="font-semibold underline">/api/health</a> for the reason, or run <code>npm run db:check</code> on the server.</div>
        </div>
      )}

      {/* KPI tiles */}
      {isSuperAdmin && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Leads today', value: today, icon: Users, tone: 'text-blue-700 bg-blue-50', sub: `${leads.length} in the last 30 days` },
            { label: 'Last 7 days', value: last7, icon: TrendingUp, tone: 'text-violet-700 bg-violet-50', sub: `${trend >= 0 ? '▲' : '▼'} ${Math.abs(trend)}% vs the week before` },
            { label: 'Waiting for a call', value: waiting.length, icon: PhoneCall, tone: waiting.length ? 'text-red-700 bg-red-50' : 'text-emerald-700 bg-emerald-50', sub: 'New for more than 30 minutes' },
            { label: 'Converted (30 days)', value: convRate, suffix: '%', icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-50', sub: `${converted} of ${leads.length} leads` },
          ].map((k, i) => (
            <div key={k.label} className={`${card} admin-rise p-4`} style={{ '--i': i + 1 } as React.CSSProperties}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{k.label}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${k.tone}`}><k.icon className="h-4 w-4" aria-hidden="true" /></span>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-gray-900"><CountUp value={k.value} suffix={k.suffix} /></p>
              <p className="mt-1 text-xs text-gray-500">{k.sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ...(isSuperAdmin ? [{ label: 'Total leads', value: totalLeads, icon: Inbox, sub: `${newLeadsAll} new · need follow-up`, href: '/admin/leads' }] : []),
          { label: 'Articles live', value: blogs, icon: FileText, sub: `${draftBlogs} draft · ${pendingBlogs} waiting approval`, href: '/admin/blogs' },
          { label: 'Media files', value: mediaCount, icon: FolderOpen, sub: `${galleryCount} in gallery`, href: '/admin/media' },
          { label: 'Colleges live', value: colleges, icon: Building2, sub: `${onlineUnis} online universities`, href: '/admin/colleges' },
          ...(!isSuperAdmin ? [{ label: 'Gallery photos', value: galleryCount, icon: Images, sub: 'Shown on /gallery', href: '/admin/gallery' }] : []),
        ].map((k, i) => (
          <Link key={k.label} href={k.href} className={`${card} admin-rise block p-4 hover:border-gray-300`} style={{ '--i': i + 5 } as React.CSSProperties}>
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500"><k.icon className="h-3.5 w-3.5" aria-hidden="true" />{k.label}</span>
            <p className="mt-2 text-3xl font-extrabold text-gray-900"><CountUp value={k.value} /></p>
            <p className="mt-1 text-xs text-gray-500">{k.sub}</p>
          </Link>
        ))}
      </div>

      {isSuperAdmin && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 14-day chart */}
          <section className={`${card} p-5 lg:col-span-2`} aria-labelledby="trend-h">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="trend-h" className="font-bold text-gray-900">Leads per day</h2>
              <span className="text-xs text-gray-500">Last 30 days · {leads.length} total</span>
            </div>
            <div className="flex h-44 items-end gap-1" role="img" aria-label={`Leads per day for the last 30 days, highest ${maxDay}`}>
              {days.map((d, i) => (
                <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[10px] font-semibold text-gray-500 opacity-0 transition-opacity group-hover:opacity-100">{d.n}</span>
                  <div className="admin-bar w-full rounded-t-md bg-gradient-to-t from-[#012858] to-[#2F6FD0]" style={{ height: `${Math.max(3, (d.n / maxDay) * 100)}%`, '--i': i } as React.CSSProperties} title={`${d.label}: ${d.n}`} />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-gray-400"><span>{days[0].label}</span><span>{days[10].label}</span><span>{days[20].label}</span><span>Today</span></div>
          </section>

          {/* Funnel */}
          <section className={`${card} p-5`} aria-labelledby="funnel-h">
            <h2 id="funnel-h" className="mb-4 font-bold text-gray-900">Lead pipeline</h2>
            <ul className="space-y-2.5">
              {funnel.map((f, i) => (
                <li key={f.value}>
                  <Link href={`/admin/leads?status=${f.value}`} className="block">
                    <div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-gray-700">{f.label}</span><span className="tabular-nums text-gray-500">{f.n}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className={`admin-bar-x h-full rounded-full ${f.style.split(' ')[0]}`} style={{ width: `${leads.length ? Math.max(2, (f.n / leads.length) * 100) : 0}%`, '--i': i } as React.CSSProperties} /></div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Needs you now */}
        <section className={`${card} p-5`} aria-labelledby="now-h">
          <h2 id="now-h" className="mb-3 flex items-center gap-2 font-bold text-gray-900"><Clock className="h-4 w-4 text-[#C90D11]" aria-hidden="true" />Needs you now</h2>
          <ul className="space-y-2 text-sm">
            {isSuperAdmin && (
              <li><Link href="/admin/leads?status=new" className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 hover:bg-gray-100"><span>Leads waiting for a call</span><strong className={waiting.length ? 'text-red-700' : 'text-gray-500'}>{waiting.length}</strong></Link></li>
            )}
            <li><Link href="/admin/approvals" className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 hover:bg-gray-100"><span>Blogs to approve</span><strong className={pendingBlogs ? 'text-amber-700' : 'text-gray-500'}>{pendingBlogs}</strong></Link></li>
            <li><Link href="/admin/reviews" className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 hover:bg-gray-100"><span>Reviews to moderate</span><strong className={pendingReviews ? 'text-amber-700' : 'text-gray-500'}>{pendingReviews}</strong></Link></li>
            <li><Link href="/admin/qa" className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 hover:bg-gray-100"><span>Questions to answer</span><strong className={pendingQa ? 'text-amber-700' : 'text-gray-500'}>{pendingQa}</strong></Link></li>
          </ul>
          {pendingTotal === 0 && waiting.length === 0 && <p className="mt-3 text-xs text-emerald-700">All clear.</p>}
        </section>

        {/* Lead sources */}
        {isSuperAdmin && (
          <section className={`${card} p-5`} aria-labelledby="src-h">
            <h2 id="src-h" className="mb-3 font-bold text-gray-900">Where leads come from</h2>
            {bySource.length === 0 ? <p className="text-sm text-gray-500">No leads in the last 30 days yet.</p> : (
              <ul className="space-y-2.5">
                {bySource.map(([src, n], i) => (
                  <li key={src}>
                    <div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-gray-700">{sourceLabel(src)}</span><span className="tabular-nums text-gray-500">{n}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="admin-bar-x h-full rounded-full bg-[#E0170F]" style={{ width: `${(n / maxSource) * 100}%`, '--i': i } as React.CSSProperties} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Site health */}
        <section className={`${card} p-5`} aria-labelledby="health-h">
          <h2 id="health-h" className="mb-3 flex items-center gap-2 font-bold text-gray-900"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />Site content</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {[
              { label: 'Database', value: healthy ? 'Connected' : 'Down', icon: Database, href: '/api/health', ok: healthy },
              { label: 'Colleges', value: colleges, icon: Building2, href: '/admin/colleges' },
              { label: 'Online universities', value: onlineUnis, icon: Laptop, href: '/admin/online-universities' },
              { label: 'Cutoffs', value: cutoffs, icon: Target, href: '/admin/cutoffs' },
              { label: 'Blogs', value: blogs, icon: FileText, href: '/admin/blogs' },
            ].map((h) => (
              <li key={h.label}>
                <Link href={h.href} className="flex h-full flex-col rounded-xl bg-gray-50 px-3 py-2.5 hover:bg-gray-100">
                  <span className="flex items-center gap-1.5 text-xs text-gray-500"><h.icon className="h-3.5 w-3.5" aria-hidden="true" />{h.label}</span>
                  <span className={`font-bold ${'ok' in h ? (h.ok ? 'text-emerald-700' : 'text-red-700') : 'text-gray-900'}`}>{typeof h.value === 'number' ? h.value.toLocaleString('en-IN') : h.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Hottest open leads */}
      {isSuperAdmin && (
        <section className={`${card} overflow-hidden`} aria-labelledby="hot-h">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 id="hot-h" className="font-bold text-gray-900">Call these first</h2>
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">All leads <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          </div>
          {hot.length === 0 ? <p className="p-6 text-center text-sm text-gray-500">No open leads right now.</p> : (
            <ul className="divide-y divide-gray-100">
              {hot.map(({ l, s }) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{l.name}<span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${s.band === 'hot' ? 'bg-red-100 text-red-700' : s.band === 'warm' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'}`}>{s.band} {s.score}</span></p>
                    <p className="truncate text-xs text-gray-500">{[l.stream || l.course_interest, l.college_interest, sourceLabel(l.source)].filter(Boolean).join(' · ')} · {ago(l.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyle(l.status)}`}>{statusLabel(l.status)}</span>
                    {l.phone && <a href={`tel:${l.phone}`} className="rounded-lg bg-[#012858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#024692]">Call</a>}
                    {l.phone && <a href={`https://wa.me/91${l.phone}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white">WhatsApp</a>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Recent activity */}
      {isSuperAdmin && (
        <section className={`${card} overflow-hidden`} aria-labelledby="act-h">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 id="act-h" className="flex items-center gap-2 font-bold text-gray-900"><History className="h-4 w-4 text-gray-500" aria-hidden="true" />Recent activity</h2>
            <Link href="/admin/activity" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">Full log <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          </div>
          {activity.length === 0 ? <p className="p-6 text-center text-sm text-gray-500">No activity recorded yet.</p> : (
            <ul className="divide-y divide-gray-100 text-sm">
              {activity.map((a) => (
                <li key={a.id} className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-5 py-3 sm:grid-cols-[180px_minmax(0,1fr)_auto] ${a.action === 'login.failed' ? 'bg-red-50/40' : ''}`}>
                  <span className="truncate font-semibold text-gray-900">{a.actor_email || 'System'}</span>
                  <span className="order-3 col-span-2 truncate text-gray-600 sm:order-none sm:col-span-1">{actionLabel(a.action)}{a.target || a.details ? <span className="text-gray-400"> · {[a.target, a.details].filter(Boolean).join(' · ')}</span> : null}</span>
                  <span className="text-right text-xs text-gray-400">{timeAgo(a.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
