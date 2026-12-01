// Local file storage for admin image uploads (replaces Supabase Storage).
// Files live in UPLOAD_DIR (default: ~/campuslelo-uploads in production, <project>/uploads in development),
// outside /public so new uploads work after a build, and are served by /api/uploads/<folder>/<file>.
import os from "os"
import path from "path"

export const UPLOAD_FOLDERS = ["logos", "covers", "misc", "blogs"] as const

export function uploadRoot(): string {
  if (process.env.UPLOAD_DIR) return path.resolve(process.env.UPLOAD_DIR)
  // In production keep uploads outside the app folder: hosts that rebuild the app on every
  // deploy (Git auto-deploy) would otherwise wipe the images added from the admin panel.
  if (process.env.NODE_ENV === "production") return path.join(os.homedir(), "campuslelo-uploads")
  return path.join(process.cwd(), "uploads")
}

/** Absolute path for a relative upload path, or null if it would escape the upload folder. */
export function resolveUpload(rel: string): string | null {
  const root = uploadRoot()
  const full = path.resolve(root, rel)
  return full.startsWith(root + path.sep) ? full : null
}

export const uploadUrl = (rel: string) => `/api/uploads/${rel.split(path.sep).join("/")}`

export const MIME: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", avif: "image/avif",
}
