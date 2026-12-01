"use client"
import { useMemo } from "react"
import type { Course } from "@/types"
import { courseCandidateKeys, coursePageSlug, generateCourseContent, type CoursePart } from "@/lib/courseFilters"
import ListingContent from "@/components/listing/ListingContent"

/** Content box for the course listing (admin record → broader record → generated text). */
export default function CourseFilterContent({ parts, matched }: { parts: CoursePart[]; matched: Course[] }) {
  const keys = useMemo(() => courseCandidateKeys(parts), [parts])
  const auto = useMemo(() => generateCourseContent(parts, matched), [parts, matched])
  const slug = coursePageSlug(parts)
  return <ListingContent candidateKeys={keys} auto={auto} pageHref={slug && matched.length > 0 ? `/courses/${slug}` : null} label="About these courses" />
}
