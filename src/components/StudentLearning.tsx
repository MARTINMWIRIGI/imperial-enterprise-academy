import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Enrollment = { course_id: string; status: string; courses: { id: string; title: string; description: string } | null }
type Module = { id: string; title: string; description: string; position: number }
type Lesson = { id: string; module_id: string; title: string; content: string; video_url: string | null; position: number; duration_minutes: number }

export function StudentLearning() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [activeCourse, setActiveCourse] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.from('course_enrollments').select('course_id,status,courses(id,title,description)')
      .in('status', ['active','completed']).then(({data,error: loadError}) => {
        if (!active) return
        if (loadError) setError(loadError.message)
        else setEnrollments((data ?? []) as unknown as Enrollment[])
      })
    return () => { active = false }
  }, [])

  async function openCourse(courseId: string) {
    if (!supabase) return
    setBusy(true); setError(''); setActiveCourse(courseId)
    const { data, error: loadError } = await supabase.from('course_modules').select('id,title,description,position,course_lessons(id,module_id,title,content,video_url,position,duration_minutes)')
      .eq('course_id', courseId).order('position')
    if (loadError) setError(loadError.message)
    else {
      const rows = (data ?? []) as unknown as (Module & {course_lessons: Lesson[]})[]
      setModules(rows.map(({course_lessons:_lessons,...module}) => module))
      setLessons(rows.flatMap(row => row.course_lessons ?? []).sort((a,b) => a.position-b.position))
    }
    setBusy(false)
  }

  return <div className="mt-5 space-y-3">
    {enrollments.length === 0 && <div className="rounded-2xl bg-[#f7f5ef] p-5"><p className="font-bold text-[#101a32]">No active enrolments yet</p><p className="mt-2 text-sm leading-6 text-slate-500">Your courses and lessons will appear here when access is granted.</p></div>}
    {enrollments.map(item => item.courses && <div key={item.course_id} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center gap-2"><BookOpen size={17} className="text-[#a77925]"/><p className="font-bold text-[#101a32]">{item.courses.title}</p></div><p className="mt-1 text-xs text-slate-500">{item.status}</p><button onClick={() => openCourse(item.course_id)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#101a32] px-4 py-2 text-xs font-bold text-white">Open course <ArrowRight size={13}/></button></div>)}
    {error && <p className="text-xs text-red-700">{error}</p>}
    {activeCourse && <div className="rounded-2xl border border-[#d2ad60]/40 p-4"><div className="flex items-center justify-between"><h3 className="font-extrabold text-[#101a32]">Learning content</h3><button onClick={() => setActiveCourse(null)} className="text-xs font-bold text-slate-500">Close</button></div>
      {busy ? <p className="mt-3 text-xs text-slate-500">Loading course…</p> : modules.map(module => <section key={module.id} className="mt-4"><h4 className="font-bold text-sm text-[#101a32]">{module.position}. {module.title}</h4>{module.description && <p className="mt-1 text-xs text-slate-500">{module.description}</p>}{lessons.filter(lesson => lesson.module_id === module.id).map(lesson => <article key={lesson.id} className="mt-2 rounded-xl bg-[#f7f5ef] p-3"><p className="text-sm font-bold text-[#101a32]">{lesson.title}</p><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-600">{lesson.content}</p>{lesson.video_url && <a href={lesson.video_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-[#9b742b]">Watch lesson video</a>}</article>)}</section>)}
    </div>}
  </div>
}
