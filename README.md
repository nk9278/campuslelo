# CampusLelo (AI powered)

College and MBA/PGDM admissions guide for Pune, Noida, Greater Noida and Delhi NCR: compare colleges, check entrance-exam dates and cut-offs, shortlist with a counsellor. Live at https://campuslelo.com.

Every fee, exam date, cut-off and rank on the site comes from an official page and is shown with its source. Facts we cannot source are left out.

## Stack
- Next.js 16 (App Router, Turbopack), React, Tailwind CSS v4, TypeScript
- Supabase (Postgres) for colleges, leads and blog posts, with static data in `src/data` as the fallback
- Claude API for the AI counsellor, college finder and recommenders
- Vercel for hosting (cron and scheduled publishing)

## Run it
```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:5000
npx tsc --noEmit               # type check
npm run build                  # production build
```

## Environment
See `.env.example`. Needed: `NEXT_PUBLIC_BASE_URL` (https://campuslelo.com), the Supabase URL and keys, `ANTHROPIC_API_KEY`, `SMTP_*` and `LEAD_EMAIL` for lead emails (use a campuslelo.com mailbox), `CRON_SECRET` for the scheduled jobs.

## Folders
| Path | What it holds |
|---|---|
| `src/app` | Pages, API routes, sitemap and robots |
| `src/components` | UI: home sections, college cards, MBA pages, forms, SEO blocks |
| `src/data` | Static data: colleges, exams, blogs, and `data/mba/` (verified admissions, cut-offs, NIRF, fees) |
| `src/data/noindexPages.ts` | Pages kept out of search and the sitemap |
| `src/lib` | Metadata and schema helpers, database access, mailer |
| `src/proxy.ts` | Request handling (Next.js 16 replacement for middleware) |
| `public` | Images, icons, search-engine key file |
| `database` | SQL to create and update the Supabase schema, run in numbered order |
| `docs` | Current SEO reports and plans |
| `.github/workflows` | Scheduled redeploy that publishes scheduled guides |

## Rules for content
1. No figure goes on a page without an official source and a date.
2. Pages that repeat another page's wording stay out of the sitemap until they have their own content (`noindexPages.ts`).
3. Check `docs/DUPLICATE-CONTENT-PLAN.md` before adding a new family of similar pages.

## Not included on purpose
Unused components and data, one-off clean-up scripts, the local leads database (personal data), build output, editor and assistant settings, screenshots, and old audit documents. The previous full project is still in `D:\collegepune\campuslelo-web`.

## Database
Open the Supabase SQL editor and run the files in `database/` in order. `01-full-schema.sql` seeds one admin user: replace `CHANGE_ME_BEFORE_USE` with a strong password before running it.

# newcampuslelo
