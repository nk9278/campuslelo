import { requireAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import ImageUpload from '@/components/admin/ImageUpload'
import DeleteButton from '@/components/admin/DeleteButton'
import { saveGalleryItemAction, toggleGalleryItemAction, deleteGalleryItemAction } from './actions'

export const revalidate = 0

const cls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

type Item = { id: string; title: string; caption: string | null; image_url: string; category: string | null; is_active: boolean; sort_order: number }

export default async function AdminGalleryPage() {
  await requireAdmin()
  const { data, error } = await createAdminClient().from('gallery_items').select('*').order('sort_order').order('created_at', { ascending: false })
  const items = (data ?? []) as Item[]

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-gray-900">Gallery</h1>
      <p className="text-gray-500 text-sm mt-1 mb-6">{items.length} photo{items.length !== 1 ? 's' : ''}. Active photos appear on the public <a href="/gallery" target="_blank" className="text-blue-600 hover:underline">/gallery</a> page.</p>

      {error && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">The gallery table is missing. Import <code>database/mysql/upgrade-gallery-media-settings.sql</code> in phpMyAdmin, then reload. ({error.message})</div>}

      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">
        <h2 className="text-base font-bold text-gray-900 mb-4">+ Add photo</h2>
        <form key={items.length} action={saveGalleryItemAction} className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><ImageUpload label="Image *" name="image_url" folder="gallery" aspectClass="h-32" hint="JPG, PNG or WebP, up to 5 MB" /></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Title *</label><input name="title" required className={cls} placeholder="Campus annual fest" /></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label><input name="category" className={cls} placeholder="Events, Campus, Students…" /></div>
          <div className="md:col-span-2"><label className="block text-xs font-medium text-gray-600 mb-1">Caption</label><input name="caption" className={cls} /></div>
          <div><label className="block text-xs font-medium text-gray-600 mb-1">Sort order</label><input name="sort_order" type="number" defaultValue={0} className={cls} /></div>
          <label className="flex items-center gap-2 text-sm text-gray-700 md:pt-6"><input name="is_active" type="checkbox" defaultChecked /> Show on site</label>
          <div className="md:col-span-2"><button className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Add to gallery</button></div>
        </form>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => (
          <details key={it.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden group">
            <summary className="cursor-pointer list-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.image_url} alt={it.title} className="w-full h-40 object-cover bg-gray-100" loading="lazy" />
              <div className="p-3 flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-gray-900 truncate">{it.title}</p>
                  <p className="text-xs text-gray-400 truncate">{it.category || 'No category'}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${it.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{it.is_active ? 'Live' : 'Hidden'}</span>
              </div>
            </summary>
            <div className="p-4 border-t border-gray-100 space-y-3">
              <form action={saveGalleryItemAction} className="space-y-3">
                <input type="hidden" name="id" value={it.id} />
                <ImageUpload label="Image" name="image_url" defaultValue={it.image_url} folder="gallery" aspectClass="h-20" />
                <input name="title" required defaultValue={it.title} className={cls} aria-label="Title" />
                <input name="category" defaultValue={it.category ?? ''} className={cls} placeholder="Category" aria-label="Category" />
                <input name="caption" defaultValue={it.caption ?? ''} className={cls} placeholder="Caption" aria-label="Caption" />
                <div className="flex items-center gap-3">
                  <input name="sort_order" type="number" defaultValue={it.sort_order} className={cls + ' !w-24'} aria-label="Sort order" />
                  <label className="flex items-center gap-2 text-sm text-gray-700"><input name="is_active" type="checkbox" defaultChecked={it.is_active} /> Show</label>
                </div>
                <button className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Save</button>
              </form>
              <div className="flex gap-2">
                <form action={toggleGalleryItemAction.bind(null, it.id, !it.is_active)}><button className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">{it.is_active ? 'Hide' : 'Show'}</button></form>
                <DeleteButton action={deleteGalleryItemAction.bind(null, it.id)} label="Delete" />
              </div>
            </div>
          </details>
        ))}
      </div>
      {items.length === 0 && !error && <p className="text-sm text-gray-400">No photos yet. Add the first one above.</p>}
    </div>
  )
}
