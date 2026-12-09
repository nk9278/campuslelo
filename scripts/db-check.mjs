// Check the MySQL connection and that every table the site needs exists.
//   npm run db:check
import nextEnv from "@next/env"
import mysql from "mysql2/promise"

nextEnv.loadEnvConfig(process.cwd())

const NEEDED = [
  "profiles", "colleges", "college_courses", "blogs", "leads", "reviews", "qa_questions", "qa_answers", "alumni",
  "hero_banners", "featured_items", "exams", "course_pages", "filter_content", "cutoffs", "testimonials",
  "online_universities", "online_programs",
]

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env
console.log(`Connecting to ${DB_USER}@${DB_HOST}:${DB_PORT || 3306}/${DB_NAME} ...`)
let conn
try {
  conn = await mysql.createConnection({ ...(process.env.DB_SOCKET ? { socketPath: process.env.DB_SOCKET } : { host: DB_HOST.toLowerCase() === "localhost" ? "127.0.0.1" : DB_HOST }), port: Number(DB_PORT || 3306), database: DB_NAME, user: DB_USER, password: DB_PASSWORD ?? "", connectTimeout: 10000 })
  const [[v]] = await conn.query("SELECT VERSION() AS v")
  console.log(`Connected. Server version ${v.v}`)
  const [rows] = await conn.query("SHOW TABLES")
  const have = new Set(rows.map((r) => Object.values(r)[0]))
  const missing = NEEDED.filter((t) => !have.has(t))
  if (missing.length) {
    console.log(`Missing tables: ${missing.join(", ")}\nImport database/mysql/campuslelo.sql, then run this again.`)
    process.exitCode = 1
  } else {
    const [[a]] = await conn.query("SELECT COUNT(*) AS n FROM profiles WHERE password_hash IS NOT NULL AND is_active = 1")
    console.log(`All ${NEEDED.length} tables present. Active admin logins: ${a.n}${a.n ? "" : '  →  create one: npm run create-admin -- you@example.com "password" "Name"'}`)
  }
} catch (e) {
  console.error(`Connection failed: ${e.code || ""} ${e.sqlMessage || e.message}`)
  process.exitCode = 1
} finally {
  await conn?.end()
}
