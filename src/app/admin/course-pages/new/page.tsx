import Link from 'next/link'
import CoursePageForm from '@/components/admin/CoursePageForm'
import { createCoursePageAction } from '../actions'

export default function NewCoursePage() {
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/course-pages" className="text-gray-400 hover:text-gray-600 text-lg">←</Link>
        <h1 className="text-2xl font-extrabold text-gray-900">New Course Page</h1>
      </div>
      <CoursePageForm action={createCoursePageAction} />
    </div>
  )
}
