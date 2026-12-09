import { requireSuperAdmin } from '@/lib/server-auth'
import { SETTING_FIELDS, getSiteSettings } from '@/lib/siteSettings'
import { saveSettingsAction } from './actions'

export const revalidate = 0

const cls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
const GROUPS = ['Brand & contact', 'Social links', 'Footer'] as const

export default async function AdminSettingsPage() {
  await requireSuperAdmin()
  const settings = await getSiteSettings()

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold text-gray-900">Site Settings</h1>
      <p className="text-gray-500 text-sm mt-1 mb-6">Contact details, social links and footer text. Saved changes show on every page of the site straight away. Leave a field empty to use the built-in default.</p>

      <form action={saveSettingsAction} className="space-y-6">
        {GROUPS.map((group) => (
          <section key={group} className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4">{group}</h2>
            <div className="space-y-4">
              {SETTING_FIELDS.filter((f) => f.group === group).map((f) => (
                <div key={f.key}>
                  <label htmlFor={f.key} className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  {f.type === 'textarea' ? (
                    <textarea id={f.key} name={f.key} rows={3} defaultValue={settings[f.key]} className={cls} />
                  ) : (
                    <input id={f.key} name={f.key} type={f.type === 'email' ? 'email' : 'text'} defaultValue={settings[f.key]} placeholder={f.placeholder} className={cls} />
                  )}
                  {f.hint && <p className="text-xs text-gray-400 mt-1">{f.hint}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save settings</button>
      </form>
    </div>
  )
}
