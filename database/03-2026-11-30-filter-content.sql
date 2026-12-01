-- Migration: per-filter SEO content for the /colleges listing (one row per filter combination)
-- Run in the Supabase SQL editor. Safe to run more than once.
--
-- filter_key looks like:  stream=engineering|city=pune|type=government   (or 'all' for no filter)
-- Facet order in a key is always: stream, course, city, area, state, exam, type, fees, naac, hostel.
-- Manage rows at /admin/filter-content.

CREATE TABLE IF NOT EXISTS filter_content (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filter_key       text UNIQUE NOT NULL,
  h1               text,
  meta_title       text,
  meta_description text,
  intro            text,                       -- shown collapsed with "Read More" (markdown-lite)
  body             text,                       -- markdown-lite, "## " sections
  faqs             jsonb DEFAULT '[]'::jsonb,  -- [{ "q": "...", "a": "..." }]
  updated_by       text,
  status           text DEFAULT 'published',   -- draft | published
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS filter_content_status_idx ON filter_content (status);
ALTER TABLE filter_content ENABLE ROW LEVEL SECURITY;
