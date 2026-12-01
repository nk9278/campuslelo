// Local file storage for admin image uploads (replaces Supabase Storage).
// Files live in UPLOAD_DIR (default: <project>/uploads), outside /public so new uploads work after a
// build, and are served by /api/uploads/<folder>/<file>.
import path from "path"

export const UPLOAD_FOLDERS = ["logos", "covers", "misc", "blogs"] as const

export function uploadRoot(): string {
  // turbopackIgnore: a runtime folder, not source code; without it the build traces the whole project
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads"))
}

/** Absolute path for a relative upload path, or null if it would escape the upload folder. */
export function resolveUpload(rel: string): string | null {
  const root = uploadRoot()
  const full = path.resolve(/*turbopackIgnore: true*/ root, rel)
  return full.startsWith(root + path.sep) ? full : null
}

export const uploadUrl = (rel: string) => `/api/uploads/${rel.split(path.sep).join("/")}`

export const MIME: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", avif: "image/avif",
}
