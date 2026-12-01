// Create (or reset) an admin login in the MySQL profiles table.
//
//   npm run create-admin -- you@example.com "a-strong-password" "Your Name" [super_admin|agent]
//
// Reads DB_* settings from .env.local / .env like the app does. Running it again for the same email
// resets that user's password and re-activates the account.
import nextEnv from "@next/env"
import mysql from "mysql2/promise"
import bcrypt from "bcryptjs"
import { randomUUID } from "crypto"

nextEnv.loadEnvConfig(process.cwd())

const [email, password, fullName = null, role = "super_admin"] = process.argv.slice(2)
if (!email || !password) {
  console.error('Usage: npm run create-admin -- you@example.com "password" "Full Name" [super_admin|agent]')
  process.exit(1)
}
if (password.length < 10) {
  console.error("Use a password of at least 10 characters.")
  process.exit(1)
}
if (!["super_admin", "agent"].includes(role)) {
  console.error("Role must be super_admin or agent.")
  process.exit(1)
}

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env
if (!DB_HOST || !DB_NAME || !DB_USER) {
  console.error("Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD in .env.local first.")
  process.exit(1)
}

const conn = await mysql.createConnection({ ...(process.env.DB_SOCKET ? { socketPath: process.env.DB_SOCKET } : { host: DB_HOST.toLowerCase() === "localhost" ? "127.0.0.1" : DB_HOST }), port: Number(DB_PORT || 3306), database: DB_NAME, user: DB_USER, password: DB_PASSWORD ?? "", charset: "utf8mb4" })
try {
  const hash = await bcrypt.hash(password, 12)
  const normalised = email.trim().toLowerCase()
  await conn.execute(
    `INSERT INTO profiles (id, email, password_hash, full_name, role, is_active)
     VALUES (?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), full_name = COALESCE(VALUES(full_name), full_name), role = VALUES(role), is_active = 1`,
    [randomUUID(), normalised, hash, fullName, role],
  )
  console.log(`Admin ready: ${normalised} (${role}). Sign in at /admin/login`)
} catch (e) {
  console.error("Could not create the admin:", e.sqlMessage || e.message)
  if (e.code === "ER_NO_SUCH_TABLE") console.error("Import database/mysql/campuslelo.sql first.")
  process.exitCode = 1
} finally {
  await conn.end()
}
