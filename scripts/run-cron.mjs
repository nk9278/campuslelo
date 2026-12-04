// Call a scheduled job route with the secret, for hosts without built-in cron for Next.js (Hostinger, cPanel).
//
//   node scripts/run-cron.mjs auto-blog            (daily comparison guide)
//   node scripts/run-cron.mjs auto-blog --dry      (show what would be written)
//
// Hostinger: hPanel → Advanced → Cron Jobs → add a daily job (e.g. 06:00 IST) with the command
//   cd /home/<user>/<app-folder> && node scripts/run-cron.mjs auto-blog
// It reads CRON_SECRET and the site address (CRON_BASE_URL, else NEXT_PUBLIC_BASE_URL) from .env.local / .env.
import nextEnv from "@next/env"

nextEnv.loadEnvConfig(process.cwd())

const JOBS = { "auto-blog": "/api/cron/auto-blog", "seed-guides": "/api/cron/seed-guides", "daily-digest": "/api/cron/daily-digest" }
const job = process.argv[2]
const dry = process.argv.includes("--dry")
if (!job || !JOBS[job]) {
  console.error(`Usage: node scripts/run-cron.mjs <${Object.keys(JOBS).join("|")}> [--dry]`)
  process.exit(1)
}
const secret = process.env.CRON_SECRET
const base = (process.env.CRON_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/$/, "")
if (!secret || !base) {
  console.error("Set CRON_SECRET and NEXT_PUBLIC_BASE_URL (or CRON_BASE_URL) in .env.local first.")
  process.exit(1)
}

const url = `${base}${JOBS[job]}${dry ? "?dry=1" : ""}`
try {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${secret}` }, signal: AbortSignal.timeout(120_000) })
  const text = await res.text()
  console.log(`${new Date().toISOString()} ${job} → HTTP ${res.status}: ${text.slice(0, 500)}`)
  if (!res.ok) process.exitCode = 1
} catch (e) {
  console.error(`${new Date().toISOString()} ${job} failed: ${e.message}`)
  process.exitCode = 1
}
