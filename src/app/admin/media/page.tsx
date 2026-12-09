import { requireAdmin } from '@/lib/server-auth'
import { createAdminClient } from '@/lib/db/client'
import DeleteButton from '@/components/admin/DeleteButton'
import MediaUploader from './MediaUploader'
import CopyUrl from './CopyUrl'
import { deleteMediaAction, saveAltTextAction, syncMediaFromDiskAction } from './actions'

export const revalidate = 0

type Media = { id: string; url: string; file_name: string; folder: string; size_bytes: number | null; alt_text: string | null; created_at: string }

const size = (b: number | null) => (b == null ? '' : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

export default async function AdminMediaPage({ searchParams }: { searchParams: Promise<{ folder?: string }> }) {
  await requireAdmin()
  const { folder } = await searchParams
  let q = createAdminClient().from('media_files').select('*').order('created_at', { ascending: false }).limit(300)
  if (folder) q = q.eq('folder', folder)
  const { data, error } = await q
  const files = (data ?? []) as Media[]
  const folders = ['', 'misc', 'gallery', 'covers', 'logos', 'blogs']

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Media Library</h1>
          <p className="text-gray-500 text-sm mt-1">Every image uploaded from the admin. Copy a link to use it in a blog, banner or college page.</p>
        </div>
        <form action={syncMediaFromDiskAction}><button className="px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Find older uploads</button></form>
      </div>

      {error && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">The media table is missing. Import <code>database/mysql/upgrade-gallery-media-settings.sql</code> in phpMyAdmin, then reload. ({error.message})</div>}

      <MediaUploader />

      <div className="flex flex-wrap gap-2 mt-6 mb-4">
        {folders.map((f) => (
          <a key={f || 'all'} href={f ? `/admin/media?folder=${f}` : '/admin/media'}
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${(folder ?? '') === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {f || 'All'}
          </a>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {files.map((m) => (
          <div key={m.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.url} alt={m.alt_text ?? m.file_name} loading="lazy" className="w-full h-28 object-cover bg-gray-100" />
            <div className="p-2.5 space-y-2">
              <p className="text-[11px] text-gray-500 truncate" title={m.file_name}>{m.folder} · {size(m.size_bytes)}</p>
              <form action={saveAltTextAction.bind(null, m.id)} className="flex gap-1">
                <input name="alt_text" defaultValue={m.alt_text ?? ''} placeholder="Alt text" aria-label="Alt text" className="min-w-0 flex-1 border border-gray-200 rounded px-2 py-1 text-xs" />
                <button className="px-2 text-xs text-blue-600">Save</button>
              </form>
              <div className="flex items-center justify-between gap-1">
                <CopyUrl url={m.url} />
                <DeleteButton action={deleteMediaAction.bind(null, m.id)} label="Delete" />
              </div>
            </div>
          </div>
        ))}
      </div>
      {files.length === 0 && !error && <p className="text-sm text-gray-400 mt-4">No images yet. Upload above, or use “Find older uploads” to list images added before the library existed.</p>}
    </div>
  )
}
