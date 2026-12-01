-- Migration: online universities and their online programs
-- Run in the Supabase SQL editor. Safe to run more than once.
-- Managed at /admin/online-universities. Public pages:
--   /online-universities                      listing with filters
--   /online-universities/<slug>               university page
--   /online-universities/<slug>/<program>     program page at that university
--   /online-degrees/<program-type>            all universities offering a program
--   /online-universities/compare?u=a,b,c      compare up to 3

CREATE TABLE IF NOT EXISTS online_universities (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                 text UNIQUE NOT NULL,          -- e.g. amity-university-online
  name                 text NOT NULL,                 -- e.g. Amity University Online
  short_name           text,
  logo_url             text,
  city                 text,
  state                text,
  established          integer,
  naac_grade           text,                          -- e.g. A+
  nirf_rank            integer,                       -- only with a source
  approvals            text[] DEFAULT '{}',           -- UGC-DEB, AICTE, NAAC A+, WES, AIU ...
  website_url          text,                          -- official online portal
  brochure_url         text,
  college_slug         text,                          -- campus college on this site (/colleges/<slug>), optional
  tagline              text,                          -- one line under the name
  about                text,                          -- markdown-lite; "## Heading" makes sections
  highlights           text[] DEFAULT '{}',
  admission_process    text,                          -- markdown-lite
  exam_pattern         text,                          -- markdown-lite
  lms_details          text,                          -- markdown-lite
  placement_support    text,                          -- markdown-lite
  placement_partners   text[] DEFAULT '{}',
  emi_available        boolean DEFAULT false,
  emi_details          text,
  sample_certificate_url text,
  exam_mode            text,                          -- e.g. Online proctored
  faqs                 jsonb DEFAULT '[]'::jsonb,     -- [{ "q": "...", "a": "..." }]
  source_url           text,                          -- where the facts were checked
  verified_on          date,
  status               text NOT NULL DEFAULT 'draft', -- draft | published
  sort_order           integer DEFAULT 100,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS online_programs (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id        uuid NOT NULL REFERENCES online_universities(id) ON DELETE CASCADE,
  slug                 text NOT NULL,                 -- unique within the university, e.g. online-mba
  name                 text NOT NULL,                 -- e.g. Online MBA
  program_type         text,                          -- groups programs across universities: online-mba, online-bca ...
  level                text DEFAULT 'PG',             -- UG | PG | Diploma | Certificate
  duration             text,                          -- e.g. 2 Years (4 semesters)
  total_fees           integer,                       -- rupees, full program
  fee_per_semester     integer,
  emi_from             integer,                       -- rupees per month
  eligibility          text,
  specializations      text[] DEFAULT '{}',
  about                text,                          -- markdown-lite
  syllabus             text,                          -- markdown-lite ("## Semester 1" ...)
  career_scope         text,                          -- markdown-lite: job roles, salaries with sources
  status               text NOT NULL DEFAULT 'published',
  sort_order           integer DEFAULT 100,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now(),
  UNIQUE (university_id, slug)
);

CREATE INDEX IF NOT EXISTS online_universities_status_idx ON online_universities (status, sort_order);
CREATE INDEX IF NOT EXISTS online_programs_univ_idx ON online_programs (university_id, sort_order);
CREATE INDEX IF NOT EXISTS online_programs_type_idx ON online_programs (program_type);

ALTER TABLE online_universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_programs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'online_universities' AND policyname = 'online_universities_public_read') THEN
    CREATE POLICY online_universities_public_read ON online_universities FOR SELECT USING (status = 'published');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'online_programs' AND policyname = 'online_programs_public_read') THEN
    CREATE POLICY online_programs_public_read ON online_programs FOR SELECT USING (status = 'published');
  END IF;
END $$;
