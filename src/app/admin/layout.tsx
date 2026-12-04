import Sidebar from '@/components/admin/Sidebar'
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
    .select('role, is_active')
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
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  )
}
