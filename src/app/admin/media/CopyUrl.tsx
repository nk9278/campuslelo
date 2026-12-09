'use client'
import { useState } from 'react'

export default function CopyUrl({ url }: { url: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(new URL(url, window.location.origin).toString()).catch(() => {})
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className="px-2.5 py-1 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
    >
      {done ? 'Copied' : 'Copy link'}
    </button>
  )
}
