import { useEffect, useState, type FormEvent } from 'react'
import { FileUp, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Course = { id: string; title: string }
type Module = { id: string; course_id: string; title: string; description: string; position: number }
type Lesson = { id: string; module_id: string; title: string; content: string; video_url: string | null; resource_path: string | null; position: number; duration_minutes: number; is_preview: boolean }

export function LearningManager({ courses }: { courses: Course[] }) {
  const [courseId, setCourseId] = useState('')
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [moduleTitle, setModuleTitle] = useState('')
  const [moduleDescription, setModuleDescription] = useState('')
  const [moduleId, setModuleId] = useState('')
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonContent, setLessonContent] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [duration, setDuration] = useState('10')
  const [preview, setPreview] = useState(false)
  const [selectedLessonId, setSelectedLessonId] = useState('')
  const [resourceBusy, setResourceBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!supabase || !courseId) { setModules([]); setLessons([]); return }
    let active = true
    Promise.all([
      supabase.from('course_modules').select('*').eq('course_id', courseId).order('position'),
      supabase.from('course_lessons').select('*,course_modules!inner(course_id)').eq('course_modules.course_id', courseId).order('position')
    ]).then(([m, l]) => {
      if (!active) return
      if (m.error) setMessage(m.error.message)
      else setModules((m.data ?? []) as Module[])
      if (l.error) setMessage(l.error.message)
      else setLessons((l.data ?? []) as unknown as Lesson[])
    })
    return () => { active = false }
  }, [courseId])

  async function addModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !courseId) return
    setBusy(true); setMessage('')
    const { data, error } = await supabase.from('course_modules')
      .insert({ course_id: courseId, title: moduleTitle.trim(), description: moduleDescription.trim(), position: modules.length + 1 })
      .select('*').single()
    if (error) setMessage(error.message)
    else { setModules(items => [...items, data as Module]); setModuleTitle(''); setModuleDescription(''); setMessage('Module saved.') }
    setBusy(false)
  }

  async function uploadResource(file: File | undefined) {
    if (!supabase || !file || !selectedLessonId) return
    setResourceBusy(true); setMessage('')
    const path = selectedLessonId + '/' + Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const { error: uploadError } = await supabase.storage.from('academy-private').upload(path, file, { upsert: false })
    if (uploadError) setMessage(uploadError.message)
    else {
      const { error: updateError } = await supabase.from('course_lessons').update({ resource_path: path, updated_at: new Date().toISOString() }).eq('id', selectedLessonId)
      if (updateError) setMessage('File uploaded but lesson link failed: ' + updateError.message)
      else { setLessons(items => items.map(item => item.id === selectedLessonId ? { ...item, resource_path: path } : item)); setMessage('Resource uploaded and attached to the lesson.') }
    }
    setResourceBusy(false)
  }

  async function addLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !moduleId) return
    setBusy(true); setMessage('')
    const position = lessons.filter(item => item.module_id === moduleId).length + 1
    const { data, error } = await supabase.from('course_lessons')
      .insert({ module_id: moduleId, title: lessonTitle.trim(), content: lessonContent.trim(), video_url: videoUrl.trim() || null, duration_minutes: Number(duration), position, is_preview: preview })
      .select('*').single()
    if (error) setMessage(error.message)
    else { setLessons(items => [...items, data as Lesson]); setLessonTitle(''); setLessonContent(''); setVideoUrl(''); setDuration('10'); setPreview(false); setMessage('Lesson saved.') }
    setBusy(false)
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-4">
    <h3 className="font-extrabold text-[#101a32]">Course content builder</h3>
    <p className="mt-1 text-xs text-slate-500">Build modules and lessons. Lesson content is restricted to enrolled learners unless marked as a preview.</p>
    <select value={courseId} onChange={e => { setCourseId(e.target.value); setModuleId('') }} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm">
      <option value="">Choose a course</option>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
    </select>
    {courseId && <>
      <form onSubmit={addModule} className="mt-4 space-y-2">
        <p className="text-xs font-bold text-[#101a32]">Add module</p>
        <input required value={moduleTitle} onChange={e => setModuleTitle(e.target.value)} placeholder="Module title" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/>
        <input value={moduleDescription} onChange={e => setModuleDescription(e.target.value)} placeholder="Short description (optional)" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/>
        <button disabled={busy} className="rounded-full border border-[#101a32]/20 px-4 py-2 text-xs font-bold">Add module</button>
      </form>
      <div className="mt-3 space-y-2">{modules.map(module => <div key={module.id} className="rounded-xl bg-[#f7f5ef] p-3"><p className="text-sm font-bold text-[#101a32]">{module.position}. {module.title}</p><p className="text-xs text-slate-500">{lessons.filter(item => item.module_id === module.id).length} lessons</p></div>)}</div>
      <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/60 p-4"><p className="text-xs font-black text-slate-950">Attach a downloadable resource</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Upload a PDF, workbook or other handout to the private Academy library. Only enrolled learners can download it.</p><select value={selectedLessonId} onChange={e=>setSelectedLessonId(e.target.value)} className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option value="">Choose lesson</option>{lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.title}{lesson.resource_path?' · resource attached':''}</option>)}</select><label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-bold text-white"><FileUp size={16}/>{resourceBusy?'Uploading…':'Choose and upload file'}<input type="file" className="hidden" disabled={!selectedLessonId||resourceBusy} onChange={e=>{uploadResource(e.target.files?.[0]);e.currentTarget.value=''}}/></label></div>
      <form onSubmit={addLesson} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
        <p className="text-xs font-bold text-[#101a32]">Add lesson</p>
        <select required value={moduleId} onChange={e => setModuleId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Choose module</option>{modules.map(module => <option key={module.id} value={module.id}>{module.title}</option>)}</select>
        <input required value={lessonTitle} onChange={e => setLessonTitle(e.target.value)} placeholder="Lesson title" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/>
        <textarea required rows={4} value={lessonContent} onChange={e => setLessonContent(e.target.value)} placeholder="Lesson notes and teaching content" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/>
        <input type="url" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="Optional video URL" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/>
        <div className="flex items-center gap-3"><input type="number" min="0" value={duration} onChange={e => setDuration(e.target.value)} className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm"/><label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={preview} onChange={e => setPreview(e.target.checked)}/> Free preview</label></div>
        <button disabled={busy || !moduleId} className="rounded-full bg-[#101a32] px-4 py-3 text-xs font-bold text-white">Save lesson</button>
      </form>
    </>}
    {message && <p className="mt-3 flex items-center gap-2 text-xs text-slate-600"><CheckCircle2 size={14} className="text-sky-600"/>{message}</p>}
  </section>
}
