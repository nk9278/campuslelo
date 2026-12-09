# CampusLelo bulk import: field guide

Upload JSON in **Admin → Bulk Import**. Files can be any size: the browser sends them in small batches.
The sample files in this folder use a made-up college ("Example Institute of Technology") so they are safe to test with. Replace every value with real, checked data before importing for the live site.

## How the review works

1. New items are saved as **drafts awaiting review** (status `pending`). They are not on the website yet.
2. Open **Admin → Approvals**, check each draft ("Check & edit"), then **Approve** (goes live) or **Reject**. "Approve all" publishes a whole group at once.
3. If an item with the same `slug` already exists you choose: **Skip** it, or **Update** it. An updated page keeps its current status, so live pages stay live.
4. Super admins can tick "Publish straight away" to skip review.

## File shapes

- A list of one type: `[ { … }, { … } ]`. Pick the type in the "What is in the file?" menu.
- Everything in one file: `{ "colleges": [ … ], "courses": [ … ], "exams": [ … ], "blogs": [ … ], "college_courses": [ … ], "cutoffs": [ … ] }`.
  Colleges are imported first, so `college_courses` rows can find their college.

## Rules for values

- Leave out anything you don't know. Don't write 0 or "N/A" for unknown numbers; leave the field out or use `null`.
- Money is rupees as a plain number: 1.65 lakh = `165000`. Packages are per year: 5.5 LPA = `550000`.
- Lists can be JSON arrays (`["BTech", "MBA"]`) or comma-separated text (`"BTech, MBA"`).
- `slug` is the page address (`/colleges/<slug>`). It's made from the name if you leave it out. Use lowercase words joined by hyphens.

## Required fields

| Type | Required | Page |
|---|---|---|
| colleges | `name` | /colleges/&lt;slug&gt; |
| courses | `name` (`full_name` defaults to it) | /courses/&lt;slug&gt; |
| exams | `name` | /exams/&lt;slug&gt; |
| blogs | `title`, `content` (Markdown) | /blog/&lt;slug&gt; |
| college_courses | `college_slug`, `course_name` | fees table on the college page |
| cutoffs | `exam`, `admission_year`, `college_name` | /cutoff-finder |

## SEO, AEO and GEO (`details.seo`)

Colleges, courses and exams accept a `details.seo` block. When present it is used for the page's search title and description:

| Field | Use |
|---|---|
| `meta_title` | Search title, at most 60 characters |
| `meta_description` | Search description, 140–155 characters |
| `focus_keyword`, `keywords` | Main phrase and related searches |
| `question_keywords` | Questions students type (AEO) |
| `answer_snippet` | 40–60 word direct answer (AEO) |
| `geo_summary` | 2–3 factual sentences defining the college, course or exam, for AI search (GEO) |
| `key_facts` | Short quotable facts (GEO) |

Put FAQs in `details.faqs` as `[ { "q": "…", "a": "…" } ]`. They are shown on the page and added as FAQ structured data.

## Import from a link

**Admin → Import from Link** reads official pages and writes these same fields for you (in CampusLelo's own words, with facts only from the page). It needs `ANTHROPIC_API_KEY` set on the server. The drafts go to the same review queue.
