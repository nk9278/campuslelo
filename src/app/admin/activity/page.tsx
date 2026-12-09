import { requireSuperAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import { actionLabel, timeAgo, ACTION_LABELS, type ActivityRow } from '@/lib/activity'

export const revalidate = 0
const PAGE = 100

export default async function AdminActivityPage({ searchParams }: { searchParams: Promise<{ action?: string; page?: string }> }) {
  await requireSuperAdmin()
  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page ?? '1') || 1)
  let q = createAdminClient().from('activity_log').select('*', { count: 'exact' }).order('created_at', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1)
  if (sp.action) q = q.eq('action', sp.action)
  const { data, error, count } = await q
  const rows = (data ?? []) as ActivityRow[]
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE))
  const link = (p: number) => `/admin/activity?${new URLSearchParams({ ...(sp.action ? { action: sp.action } : {}), page: String(p) })}`

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Activity log</h1>
      <p className="text-gray-500 text-sm mt-1 mb-6">Sign-ins, failed sign-ins and every change made in the admin. {count ?? 0} entries.</p>
      {error && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">The activity table is missing. Import <code>database/mysql/upgrade-gallery-media-settings.sql</code> in phpMyAdmin. ({error.message})</div>}

      <form className="mb-4 flex gap-2">
        <select name="action" defaultValue={sp.action ?? ''} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" aria-label="Filter by action">
          <option value="">All actions</option>
          {Object.entries(ACTION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold">Filter</button>
      </form>

      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr><th className="px-4 py-3">Who</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th><th className="px-4 py-3">IP</th><th className="px-4 py-3 text-right">When</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={r.id} className={r.action === 'login.failed' ? 'bg-red-50/50' : ''}>
                <td className="px-4 py-3 font-medium text-gray-900">{r.actor_email || 'System'}</td>
                <td className="px-4 py-3 text-gray-700">{actionLabel(r.action)}</td>
                <td className="px-4 py-3 text-gray-500 max-w-md truncate" title={[r.target, r.details].filter(Boolean).join(' · ')}>{[r.target, r.details].filter(Boolean).join(' · ')}</td>
                <td className="px-4 py-3 text-gray-400 font-mono text-xs">{r.ip}</td>
                <td className="px-4 py-3 text-right text-gray-400 whitespace-nowrap" title={new Date(r.created_at).toLocaleString('en-IN')}>{timeAgo(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && !error && <p className="p-6 text-sm text-gray-400">Nothing logged yet.</p>}
      </div>
      {pages > 1 && (
        <div className="mt-4 flex justify-between text-sm">
          {page > 1 ? <a href={link(page - 1)} className="text-blue-600">← Newer</a> : <span />}
          <span className="text-gray-400">Page {page} of {pages}</span>
          {page < pages ? <a href={link(page + 1)} className="text-blue-600">Older →</a> : <span />}
        </div>
      )}
    </div>
  )
}
