-- Migration: DB-backed course pages (/courses/[slug]) editable from /admin/course-pages
-- Run in the Supabase SQL editor. Safe to run more than once.
-- (Separate from college_courses, which holds per-college course rows.)

CREATE TABLE IF NOT EXISTS course_pages (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text UNIQUE NOT NULL,
  name          text NOT NULL,                 -- short name, e.g. "B.Tech"
  full_name     text NOT NULL,                 -- e.g. "Bachelor of Technology in Computer Engineering"
  level         text,                          -- UG | PG | Diploma | PhD
  stream        text,
  duration      text,
  description   text,
  eligibility   text,
  entrance_exams text[],
  avg_fees_min  integer DEFAULT 0,
  avg_fees_max  integer DEFAULT 0,
  avg_salary    integer DEFAULT 0,
  top_colleges  text[],
  career_options text[],
  skills        text[],
  subjects      text[],
  details       jsonb DEFAULT '{}'::jsonb,     -- long-form content (info_content, fees_content, faqs ...)
  status        text DEFAULT 'draft',          -- draft | published
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS course_pages_status_idx ON course_pages (status);
ALTER TABLE course_pages ENABLE ROW LEVEL SECURITY;
