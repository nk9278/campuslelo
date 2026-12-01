import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/db/client'
import CoursePageForm from '@/components/admin/CoursePageForm'
import { updateCoursePageAction } from '../actions'

export const revalidate = 0

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: course } = await createAdminClient().from('course_pages').select('*').eq('id', id).single()
  if (!course) notFound()

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/course-pages" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-gray-900 truncate">{course.full_name}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-gray-400 text-xs font-mono">{course.slug}</span>
            <Link href={`/courses/${course.slug}`} target="_blank" className="text-xs text-blue-600 hover:underline">View page →</Link>
          </div>
        </div>
      </div>
      <CoursePageForm action={updateCoursePageAction.bind(null, id)} course={course} />
    </div>
  )
}
