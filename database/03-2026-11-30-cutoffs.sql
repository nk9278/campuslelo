-- Migration: cutoffs for every exam and college in India, editable at /admin/cutoffs
-- Run in the Supabase SQL editor. Safe to run more than once.
-- Every row should carry a source. Rows without a source_url are shown as "unverified".

CREATE TABLE IF NOT EXISTS cutoffs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam           text NOT NULL,          -- exam slug: cat, xat, cmat, snap, nmat, mat, mah-cet, jee-main, neet, mht-cet ...
  exam_cycle     text,                   -- e.g. "CAT 2025"
  admission_year integer NOT NULL,       -- year the cutoff was used for admission, e.g. 2026
  college_name   text NOT NULL,
  college_slug   text,                   -- links to /colleges/<slug> when set
  city           text,
  state          text,
  stream         text,                   -- MBA, Engineering, Medical, Law ...
  program        text,                   -- e.g. "PGP / MBA", "B.Tech CSE"
  category       text NOT NULL DEFAULT 'General',  -- General, EWS, NC-OBC, SC, ST, PwD, Open, OBC ...
  round          text,                   -- e.g. "CAP Round 1", "Final"
  kind           text NOT NULL DEFAULT 'closing',   -- closing (last admitted) | minimum (eligibility floor for shortlisting)
  measure        text NOT NULL DEFAULT 'percentile', -- percentile | rank | score | composite
  value          numeric,                -- overall figure; NULL when not comparable
  value_text     text,                   -- shown when value is NULL or needs words
  sectional      jsonb DEFAULT '[]'::jsonb, -- [{ "name": "VARC", "value": 85 }]
  source_label   text,
  source_url     text,
  source_type    text,                   -- official | secondary
  accessed       date,
  note           text,
  status         text DEFAULT 'published',
  created_at     timestamptz DEFAULT now(),
  updated_at     timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cutoffs_exam_year_idx ON cutoffs (exam, admission_year);
CREATE INDEX IF NOT EXISTS cutoffs_status_idx ON cutoffs (status);
ALTER TABLE cutoffs ENABLE ROW LEVEL SECURITY;
