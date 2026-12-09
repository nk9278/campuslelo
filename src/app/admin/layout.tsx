import Sidebar from '@/components/admin/Sidebar'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/db/server'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const client = await createClient()
  const { data: { user } } = await client.auth.getUser()

  // No user — middleware will redirect to /admin/login.
  // Render bare children so the login page can display without a sidebar.
  if (!user) {
    return <>{children}</>
  }

  const { data: profile } = await client
    .from('profiles')
    .select('role, is_active, full_name')
    .eq('id', user.id)
    .single()

  // Inactive / no profile — let middleware handle the redirect, just render children
  if (!profile || !profile.is_active) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      <Sidebar
        role={profile.role as 'super_admin' | 'agent'}
        userEmail={user.email ?? ''}
      />
      <div className="min-w-0 flex-1">
        {/* Desktop top bar: who is signed in, and sign out */}
        <div className="sticky top-0 z-30 hidden items-center justify-end gap-3 border-b border-gray-200 bg-white/90 px-8 py-3 backdrop-blur lg:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#012858] text-sm font-bold uppercase text-white" aria-hidden="true">{String(profile.full_name || user.email || '?').charAt(0)}</span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-gray-900">{profile.full_name || user.email}</p>
            <p className="text-xs text-gray-500">{profile.role === 'super_admin' ? 'Super Admin' : 'Agent'}</p>
          </div>
          <form action="/api/admin/logout" method="POST">
            <button aria-label="Sign out" title="Sign out" className="ml-1 rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-gray-900"><LogOut className="h-4 w-4" /></button>
          </form>
        </div>
        <div className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  )
}
