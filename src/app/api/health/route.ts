import { NextResponse } from 'next/server'
import { getPool, isDbConfigured } from '@/lib/db/client'

// Open /api/health on the live site to see whether the database is connected.
// Reports only the status and a short reason; never the host, user or password.
export const dynamic = 'force-dynamic'

const TABLES = [
  'profiles', 'colleges', 'college_courses', 'blogs', 'leads', 'reviews', 'qa_questions', 'qa_answers', 'alumni',
  'hero_banners', 'featured_items', 'exams', 'course_pages', 'filter_content', 'cutoffs', 'testimonials',
  'online_universities', 'online_programs', 'gallery_items', 'media_files', 'site_settings', 'activity_log',
]

const HINTS: Record<string, string> = {
  ECONNREFUSED: 'The database server refused the connection. Check DB_HOST and DB_PORT, and that MySQL is running.',
  ENOTFOUND: 'DB_HOST was not found. Check the host name.',
  ETIMEDOUT: 'The database did not answer in time. Check DB_HOST, DB_PORT and any firewall.',
  ER_ACCESS_DENIED_ERROR: 'The database user or password was rejected. Check DB_USER and DB_PASSWORD (quote the password in .env if it contains #).',
  ER_BAD_DB_ERROR: 'The database name does not exist. Check DB_NAME.',
  ER_DBACCESS_DENIED_ERROR: 'This user is not allowed to use that database. Grant it access in your hosting panel.',
}

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, database: 'not configured', hint: 'Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD in the environment, then restart the app.' }, { status: 503 })
  }
  try {
    const pool = getPool()
    const [rows] = await pool.query('SHOW TABLES')
    const have = new Set((rows as Record<string, string>[]).map((r) => Object.values(r)[0]))
    const missing = TABLES.filter((t) => !have.has(t))
    const body = {
      ok: missing.length === 0,
      database: 'connected',
      tables: `${TABLES.length - missing.length} of ${TABLES.length} present`,
      ...(missing.length ? { missing, hint: 'Import database/mysql/campuslelo.sql into this database.' } : {}),
    }
    return NextResponse.json(body, { status: body.ok ? 200 : 503 })
  } catch (e) {
    const code = (e as { code?: string }).code ?? 'UNKNOWN'
    return NextResponse.json({ ok: false, database: 'not connected', code, hint: HINTS[code] ?? 'Run npm run db:check on the server for details.' }, { status: 503 })
  }
}
