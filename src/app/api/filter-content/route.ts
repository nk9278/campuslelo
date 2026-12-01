import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/db/client"

export const revalidate = 300

/**
 * GET /api/filter-content?keys=a,b,c
 * Returns the first published record that matches one of the keys (keys are ordered most specific first).
 */
export async function GET(req: Request) {
  const keys = (new URL(req.url).searchParams.get("keys") ?? "")
    .split(",").map((k) => k.trim()).filter(Boolean).slice(0, 12)
  if (keys.length === 0) return NextResponse.json({ record: null })
  try {
    const { data } = await createAdminClient()
      .from("filter_content")
      .select("filter_key,h1,meta_title,meta_description,intro,body,faqs,updated_by,updated_at")
      .in("filter_key", keys)
      .eq("status", "published")
    const byKey = new Map((data ?? []).map((r: { filter_key: string }) => [r.filter_key, r]))
    for (const k of keys) {
      const r = byKey.get(k) as Record<string, unknown> | undefined
      if (r) return NextResponse.json({ record: { ...r, exact: k === keys[0], updated_on: r.updated_at } })
    }
  } catch { /* table missing or DB down: the page falls back to generated text */ }
  return NextResponse.json({ record: null })
}
