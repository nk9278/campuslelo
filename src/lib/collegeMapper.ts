import type { College } from "@/types"

/**
 * Map a `colleges` table row to the College shape used by the site.
 * India-wide: nothing defaults to Pune/Maharashtra. City and state are carried explicitly
 * so city, state and filter pages work for any location.
 */
export function mapRowToCollege(db: Record<string, unknown>, index = 0): College {
  const city = ((db.city as string) || "").trim()
  const state = ((db.state as string) || "").trim()
  const place = [city, state].filter(Boolean).join(", ")
  return {
    id:               (db.id as number) ?? index,
    slug:             db.slug as string,
    name:             db.name as string,
    shortName:        (db.short_name as string) ?? (db.name as string),
    type:             ((db.type as College["type"]) ?? "Private"),
    established:      (db.established as number) ?? 0,
    affiliation:      (db.affiliation as string) ?? "",
    naac:             ((db.naac_grade as College["naac"]) ?? ("" as College["naac"])),
    nirfRank:         (db.nirf_rank as number | null) ?? null,
    location:         place || ((db.location as string) ?? ""),
    city:             city || undefined,
    state:            state || undefined,
    address:          (db.address as string) ?? place,
    stream:           ((db.stream as College["stream"]) ?? ("" as College["stream"])),
    courses:          (db.courses as string[]) ?? [],
    specializations:  (db.specializations as string[]) ?? [],
    feesRange:        { min: (db.fees_min as number) ?? 0, max: (db.fees_max as number) ?? 0 },
    avgPlacement:     (db.avg_placement as number) ?? 0,
    highestPlacement: (db.highest_pkg as number) ?? 0,
    topRecruiters:    (db.top_recruiters as string[]) ?? [],
    entranceExams:    (db.entrance_exams as string[]) ?? [],
    hostel:           (db.hostel as boolean) ?? false,
    rating:           (db.rating as number) ?? 0,
    reviewCount:      (db.review_count as number) ?? 0,
    reviews:          [],
    tags:             (db.tags as string[]) ?? [],
    description:      (db.description as string) ?? "",
    highlights:       (db.highlights as string[]) ?? [],
    website:          (db.website as string) ?? "",
    phone:            (db.phone as string) ?? "",
    email:            (db.email as string) ?? "",
    image:            (db.cover_url as string | undefined) ?? (db.image_url as string | undefined) ?? undefined,
    logo:             (db.logo_url as string | undefined) ?? undefined,
  }
}
