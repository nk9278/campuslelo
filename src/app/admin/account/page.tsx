import { changePasswordAction } from './actions'

export const revalidate = 0

const inputClass =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const { ok, error } = await searchParams

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-extrabold text-gray-900">My Account</h1>
      <p className="text-gray-500 text-sm mt-0.5 mb-6">Change the password you use to sign in to the admin panel.</p>

      {ok && <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{ok}</div>}
      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form action={changePasswordAction} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current password</label>
          <input name="current_password" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
          <input name="new_password" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
          <p className="text-xs text-gray-500 mt-1">At least 10 characters.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Confirm new password</label>
          <input name="confirm_password" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
        </div>
        <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
          Change Password
        </button>
      </form>
    </div>
  )
}
