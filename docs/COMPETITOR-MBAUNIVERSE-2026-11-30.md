# MBAUniverse.com: reverse-engineering notes (30 Nov 2026)

Method: public pages only. I read robots.txt, the full sitemap (6,723 URLs) and about 16 sampled pages (exam hub, exam sub-pages, city and college pages, articles, group-discussion pages). Page counts, sizes and titles below are measured. "Why it works" lines are my interpretation, not measured. No traffic, ranking or backlink data was available, so nothing here says how well each part performs.

## What they have (measured)
| Fact | Number |
|---|---|
| URLs in sitemap | 6,723 |
| College pages (`/college/...`) | 2,477 |
| News and article pages (`/article`, `/articles`) | 3,528 |
| Group-discussion pages (`/group-discussion`) | 193 |
| Pages per exam section | CAT 35, XAT 30, CMAT 23, SNAP 23, MAT 22, NMAT 22, IBSAT 20, MAH-MBA-CET 20, ATMA 19 |
| Size of exam pages | 3,500 to 8,500 words |
| Size of college and city pages | 1,200 to 1,700 words |
| Links on one page | 340 to 540 (mega-menus and footers) |
| Structured data (JSON-LD) on sampled pages | none |
| `<h1>` on home page | none (8 `<h2>` sections instead) |
| Canonical tag | present on every sampled page |

**CAT section has 35 pages**, one per search intent: dates, date-and-timings, notification, application-form, registration, admit-card, centre, analysis, answer-key, results, cut-off, accepting-colleges, eligibility, pattern, syllabus, preparation, preparation-books, previous-question-papers, sample-paper, mocktest, score-vs-percentile, percentile-predictor, IIM call predictor, coaching, topper, and one page per section (DI, LR, RC, quant, verbal).

**Titles carry the year and the current stage of the exam**, for example "CAT Admit Card 2026 Released: How to Download, Direct Link" and "CAT Application Form 2026: Edit Window Closed, Last Date Oct 6". The H1 is a long live-status sentence ("Exam Held on Nov 29, Analysis Out…").

**City pages** follow one pattern: "Top MBA Colleges in Ahmedabad 2026: Fees, Placements, Admissions". Weak spots: on the sampled college sub-pages, the alumni page repeated the main page's text, and the home page has no heading or structured data.

## Why they likely rank (interpretation)
1. **Age and links.** The article IDs and archive go back many years. Years of links is the biggest factor and cannot be copied.
2. **Depth per exam.** One strong page for each question a candidate asks, so one site answers every query.
3. **Freshness.** Titles and headings change as the exam moves through its stages.
4. **Tools and downloads.** Percentile and call predictors, mock tests and PDFs attract links and return visits.
5. **Crawl paths.** Hundreds of links per page keep every page close to the home page.

## What not to copy
- Fee, placement and cut-off claims without sources. This site's rule is sourced facts only, and that is also what lets us stand apart from sites that quote conflicting figures.
- Near-identical sub-pages (their alumni page repeats the main page). We just spent a week removing exactly that.

## Plan for CampusLelo (status)
| # | Action | Status |
|---|---|---|
| 1 | Exam titles show the exam's current stage, from our sourced dates, refreshed hourly. Live for CAT ("Exam Held 29 Nov") and XAT ("Registration Open"). Multi-session exams (SNAP, MAT, NMAT) keep the plain title until their dates are read reliably | Done in code (not deployed) |
| 2 | Add the missing exam sub-pages that people search for, one at a time and only from official sources: admit card, result and answer-key (dates and how to check), eligibility, registration steps. Each page must have its own content, not a template | Not started |
| 3 | Write a group-discussion and personal-interview section (MBAUniverse has 193 such pages). Original guides and topic lists carry no data-accuracy risk | Not started |
| 4 | A "live exam update" block on each exam hub, edited by a person when the exam body publishes news | Not started |
| 5 | Tools: we have the cut-off checker and acceptance table. Add a percentile-to-colleges tool using the verified cut-offs | Not started |
| 6 | More internal links per page: a compact footer of exam, city and guide links on every page (we average far fewer than their 340 to 540) | Not started |
| 7 | Home page: keep one H1 and structured data, which they lack | Already in place |
| 8 | Links from other sites: the one factor code cannot fix. See docs/LINK-OUTREACH.md | Owner |

## Caveat
These steps close gaps in depth and freshness. They do not replace a decade of links, so page-1 rankings on broad terms will take months, and I can't promise any particular rank.
