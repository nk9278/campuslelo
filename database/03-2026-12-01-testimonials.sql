-- Migration: student / parent testimonials for the homepage, moderated at /admin/testimonials
-- Run in the Supabase SQL editor. Safe to run more than once.
-- Visitors submit from the homepage (status = 'pending'); only 'published' rows are shown.

CREATE TABLE IF NOT EXISTS testimonials (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  role        text,                 -- e.g. "MBA aspirant, CAT 2025" or "Parent"
  city        text,
  college     text,                 -- college joined, if any
  quote       text NOT NULL,
  rating      integer CHECK (rating BETWEEN 1 AND 5),
  source      text DEFAULT 'website', -- website | counselling call | whatsapp | google review
  consent     boolean NOT NULL DEFAULT false, -- permission to show name and words publicly
  status      text NOT NULL DEFAULT 'pending', -- pending | published | rejected
  sort_order  integer DEFAULT 100,
  created_at  timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS testimonials_status_idx ON testimonials (status, sort_order);
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
