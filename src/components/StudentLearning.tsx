import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, PlayCircle, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Enrollment = { course_id: string; status: string; courses: { id: string; title: string; description: string } | null }
type Module = { id: string; title: string; description: string; position: number }
type Lesson = { id: string; module_id: string; title: string; content: string; video_url: string | null; position: number; duration_minutes: number }

export function StudentLearning() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [activeCourse, setActiveCourse] = useState<string | null>(null)
  const [activeLesson, setActiveLesson] = useState<string | null>(null)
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
    setBusy(true); setError(''); setActiveCourse(courseId); setActiveLesson(null)
    const { data, error: loadError } = await supabase.from('course_modules').select('id,title,description,position,course_lessons(id,module_id,title,content,video_url,position,duration_minutes)')
      .eq('course_id', courseId).order('position')
    if (loadError) setError(loadError.message)
    else {
      const rows = (data ?? []) as unknown as (Module & {course_lessons: Lesson[]})[]
      const orderedModules = rows.sort((a,b) => a.position-b.position)
      const orderedLessons = orderedModules.flatMap(row => row.course_lessons ?? []).sort((a,b) => a.position-b.position)
      setModules(orderedModules.map(({course_lessons:_lessons,...module}) => module))
      setLessons(orderedLessons)
      setActiveLesson(orderedLessons[0]?.id ?? null)
    }
    setBusy(false)
  }

  const currentLesson = useMemo(() => lessons.find(item => item.id === activeLesson) ?? null, [lessons, activeLesson])
  const currentIndex = lessons.findIndex(item => item.id === activeLesson)
  const activeCourseInfo = enrollments.find(item => item.course_id === activeCourse)?.courses

  if (activeCourse) return <div className="mt-4 space-y-4">
    <button onClick={() => {setActiveCourse(null);setActiveLesson(null)}} className="inline-flex min-h-10 items-center gap-2 text-xs font-bold text-[#9b742b]"><ArrowLeft size={15}/> Back to my library</button>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="bg-[#101a32] p-5 text-white sm:p-7"><p className="text-[10px] font-black tracking-[0.2em] text-[#e4c47c]">YOUR CLASSROOM</p><h2 className="mt-2 text-xl font-black sm:text-2xl">{activeCourseInfo?.title || 'Course learning space'}</h2><p className="mt-2 text-xs leading-5 text-slate-300">Work through each lesson at your own pace.</p></div>
        <div className="p-4 sm:p-6">
          {busy ? <p className="py-8 text-center text-sm text-slate-500">Preparing your classroom…</p> : currentLesson ? <>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-[#f7f0df] px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#9b742b]">LESSON {currentIndex+1} OF {lessons.length}</span><span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={13}/>{currentLesson.duration_minutes || 10} min</span></div>
            <h3 className="mt-4 text-xl font-black leading-tight text-[#101a32] sm:text-2xl">{currentLesson.title}</h3>
            <div className="prose prose-sm mt-5 max-w-none whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">{currentLesson.content || 'Lesson notes will be added soon.'}</div>
            {currentLesson.video_url && <a href={currentLesson.video_url} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#f7f5ef] px-4 text-xs font-bold text-[#101a32]"><PlayCircle size={17} className="text-[#a77925]"/> Watch lesson video <ArrowRight size={14}/></a>}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-4"><button disabled={currentIndex<=0} onClick={() => setActiveLesson(lessons[currentIndex-1]?.id ?? null)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 px-4 text-xs font-bold text-slate-600 disabled:opacity-40"><ArrowLeft size={14}/> Previous</button><button disabled={currentIndex<0 || currentIndex>=lessons.length-1} onClick={() => setActiveLesson(lessons[currentIndex+1]?.id ?? null)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#101a32] px-4 text-xs font-bold text-white disabled:opacity-40">Next lesson <ArrowRight size={14}/></button></div>
          </> : <div className="py-10 text-center"><BookOpen size={28} className="mx-auto text-[#a77925]"/><p className="mt-3 font-bold text-[#101a32]">Course content is being prepared</p><p className="mt-1 text-xs text-slate-500">Check back soon for the first lesson.</p></div>}
        </div>
      </section>
      <aside className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><BookOpen size={17} className="text-[#a77925]"/><h3 className="font-extrabold text-[#101a32]">Course contents</h3></div><p className="mt-1 text-[10px] text-slate-400">{modules.length} modules · {lessons.length} lessons</p><div className="mt-4 space-y-3">{modules.map(module => <div key={module.id}><p className="mb-2 text-[10px] font-black uppercase tracking-wider text-slate-400">{module.position}. {module.title}</p><div className="space-y-1">{lessons.filter(lesson => lesson.module_id === module.id).map(lesson => <button key={lesson.id} onClick={() => setActiveLesson(lesson.id)} className={`flex min-h-11 w-full items-start gap-2 rounded-xl p-2.5 text-left text-xs transition ${activeLesson === lesson.id ? 'bg-[#f7f0df] font-bold text-[#101a32]' : 'text-slate-600 hover:bg-slate-50'}`}><span className="mt-0.5 shrink-0">{activeLesson === lesson.id ? <PlayCircle size={15} className="text-[#9b742b]"/> : <CheckCircle2 size={15} className="text-slate-300"/>}</span><span className="min-w-0 leading-5">{lesson.title}</span></button>)}</div></div>)}</div></aside>
    </div>
    {error && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
  </div>

  return <div className="mt-4">
    {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
    {enrollments.length === 0 ? <div className="rounded-2xl border border-dashed border-[#d2ad60]/60 bg-[#fbfaf7] p-6 text-center sm:p-10"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7f0df] text-[#9b742b]"><Sparkles size={22}/></div><h3 className="mt-4 font-extrabold text-[#101a32]">Your learning journey starts here</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">When you are enrolled in a programme, it will appear in this library with its lessons and learning materials.</p></div> : <div className="grid gap-3 sm:grid-cols-2">{enrollments.map(item => item.courses && <article key={item.course_id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5"><div className="flex items-start justify-between bg-[#101a32] p-4 text-white"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d2ad60] text-[#101a32]"><BookOpen size={19}/></div><span className="rounded-full border border-white/20 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#f2d58d]">{item.status}</span></div><div className="p-4"><h3 className="font-extrabold leading-snug text-[#101a32]">{item.courses.title}</h3><p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">{item.courses.description}</p><button onClick={() => openCourse(item.course_id)} className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#101a32] px-4 text-xs font-bold text-white transition hover:bg-[#263b60]">Enter classroom <ArrowRight size={14}/></button></div></article>)}</div>}
  </div>
}
