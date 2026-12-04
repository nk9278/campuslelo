# CampusLelo on MySQL

The site no longer uses Supabase. Everything (colleges, blogs, leads, admin logins, online universities, cutoffs and the rest) lives in one MySQL database.

## 1. Create the tables

Import `campuslelo.sql` into the database once:

- **phpMyAdmin / cPanel:** open the `Campuslelo` database → **Import** → choose `database/mysql/campuslelo.sql` → **Go**
- **Command line:** `mysql -u Campuslelo -p Campuslelo < database/mysql/campuslelo.sql`

It is safe to import again later; existing tables are left alone.

## 2. Settings (`.env.local` on the server)

```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=Campuslelo
DB_USER=Campuslelo
DB_PASSWORD="your password"     # keep the quotes: a # would otherwise start a comment
AUTH_SECRET=<64 random hex characters>   # signs admin login cookies
# UPLOAD_DIR=/home/you/campuslelo-uploads   # optional, default ./uploads
```

## 3. Check the connection

```
npm run db:check
```

It connects, confirms all 18 tables exist and shows how many admin logins there are.

Once the site is running, open **/api/health** in the browser. It says whether the database is connected and which tables are missing, without showing any password.

## 4. Create your admin login

```
npm run create-admin -- you@example.com "a-strong-password" "Your Name"
```

Run it again with the same email to reset the password. Agents can be added later from **Admin → Agents**.

## 5. Build and start

```
npm install
npm run build
npm start
```

## 6. Daily jobs (Hostinger cron)

In hPanel → Advanced → Cron Jobs, add a daily job:

```
cd /home/<user>/<app-folder> && node scripts/run-cron.mjs auto-blog
```

It calls `/api/cron/auto-blog` with `CRON_SECRET` from `.env.local`. Test it first with `node scripts/run-cron.mjs auto-blog --dry`.

## Notes

- **Image uploads** from the admin are saved in `uploads/` (or `UPLOAD_DIR`) and served from `/api/uploads/...`. Back this folder up with the database.
- **Existing Supabase data** is not moved automatically. To bring it over, export each table from Supabase as CSV and import it into the matching MySQL table in phpMyAdmin (column names are the same; list columns such as `courses` and `tags` must be JSON arrays like `["BTech","MBA"]`).
- The old Postgres files in `database/*.sql` are kept for reference only; do not run them on MySQL.
