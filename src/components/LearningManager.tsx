import { useEffect, useState, type FormEvent } from 'react'
import {
  BookOpen, CheckCircle2, ChevronDown, ChevronUp, Clock3, FileText,
  FileUp, Layers3, Pencil, Plus, Save, Trash2, Video, X
} from 'lucide-react'
import { supabase } from '../lib/supabase'

type Course = { id: string; title: string }
type Module = { id: string; course_id: string; title: string; description: string; position: number }
type Lesson = {
  id: string; module_id: string; title: string; content: string
  video_url: string | null; resource_path: string | null; position: number
  duration_minutes: number; is_preview: boolean
}

const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
const actionClass = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-bold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 disabled:opacity-40'

export function LearningManager({ courses }: { courses: Course[] }) {
  const [courseId, setCourseId] = useState('')
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [expanded, setExpanded] = useState<string[]>([])
  const [showModuleForm, setShowModuleForm] = useState(false)
  const [addingLessonTo, setAddingLessonTo] = useState('')
  const [editingModule, setEditingModule] = useState<string | null>(null)
  const [editingLesson, setEditingLesson] = useState<string | null>(null)
  const [moduleTitle, setModuleTitle] = useState('')
  const [moduleDescription, setModuleDescription] = useState('')
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonContent, setLessonContent] = useState('')
  const [instructorNotes, setInstructorNotes] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [duration, setDuration] = useState('10')
  const [preview, setPreview] = useState(false)
  const [selectedLessonId, setSelectedLessonId] = useState('')
  const [resourceBusy, setResourceBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadCurriculum(id: string) {
    if (!supabase || !id) return
    setBusy(true); setError('')
    const [moduleResult, lessonResult] = await Promise.all([
      supabase.from('course_modules').select('*').eq('course_id', id).order('position'),
      supabase.from('course_lessons').select('*,course_modules!inner(course_id)').eq('course_modules.course_id', id).order('position'),
    ])
    if (moduleResult.error) setError('We could not load the course sections. Please try again.')
    else setModules((moduleResult.data ?? []) as Module[])
    if (lessonResult.error) setError('We could not load the course lessons. Please try again.')
    else setLessons((lessonResult.data ?? []) as unknown as Lesson[])
    setExpanded((moduleResult.data ?? []).map((item: any) => item.id))
    setBusy(false)
  }

  useEffect(() => {
    if (!courseId) { setModules([]); setLessons([]); setExpanded([]); return }
    void loadCurriculum(courseId)
  }, [courseId])

  function resetLessonForm() {
    setLessonTitle(''); setLessonContent(''); setInstructorNotes(''); setVideoUrl(''); setDuration('10'); setPreview(false)
    setEditingLesson(null); setAddingLessonTo('')
  }

  function beginEditModule(module: Module) {
    setEditingModule(module.id); setModuleTitle(module.title); setModuleDescription(module.description || '')
    setShowModuleForm(true)
  }

  function beginEditLesson(lesson: Lesson) {
    setEditingLesson(lesson.id); setAddingLessonTo(lesson.module_id); setLessonTitle(lesson.title)
    let learnerText = lesson.content || ''
    let instructorText = ''
    try {
      const parsed = JSON.parse(lesson.content || '')
      if (parsed?.format === 'academy-lesson-v1') {
        learnerText = typeof parsed.learner === 'string' ? parsed.learner : ''
        instructorText = typeof parsed.instructor === 'string' ? parsed.instructor : ''
      }
    } catch { /* Existing plain-text lessons remain learner-facing. */ }
    setLessonContent(learnerText); setInstructorNotes(instructorText); setVideoUrl(lesson.video_url || '')
    setDuration(String(lesson.duration_minutes || 10)); setPreview(lesson.is_preview)
    setExpanded(items => items.includes(lesson.module_id) ? items : [...items, lesson.module_id])
  }

  async function saveModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !courseId || !moduleTitle.trim()) return
    setBusy(true); setError(''); setMessage('')
    if (editingModule) {
      const { data, error: saveError } = await supabase.from('course_modules')
        .update({ title: moduleTitle.trim(), description: moduleDescription.trim(), updated_at: new Date().toISOString() })
        .eq('id', editingModule).select('*').single()
      if (saveError) setError('We could not save these changes. Please try again.')
      else { setModules(items => items.map(item => item.id === editingModule ? data as Module : item)); setMessage('Section updated.') }
    } else {
      const position = Math.max(0, ...modules.map(item => item.position)) + 1
      const { data, error: saveError } = await supabase.from('course_modules')
        .insert({ course_id: courseId, title: moduleTitle.trim(), description: moduleDescription.trim(), position })
        .select('*').single()
      if (saveError) setError('We could not save these changes. Please try again.')
      else { setModules(items => [...items, data as Module]); setExpanded(items => [...items, data.id]); setMessage('Section added to the curriculum.') }
    }
    setModuleTitle(''); setModuleDescription(''); setEditingModule(null); setShowModuleForm(false); setBusy(false)
  }

  async function saveLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !addingLessonTo || !lessonTitle.trim() || !lessonContent.trim()) return
    setBusy(true); setError(''); setMessage('')
    const values = {
      title: lessonTitle.trim(), content: JSON.stringify({ format: 'academy-lesson-v1', learner: lessonContent.trim(), instructor: instructorNotes.trim() }), video_url: videoUrl.trim() || null,
      duration_minutes: Math.max(1, Number(duration) || 10), is_preview: preview,
      updated_at: new Date().toISOString(),
    }
    if (editingLesson) {
      const { data, error: saveError } = await supabase.from('course_lessons')
        .update(values).eq('id', editingLesson).select('*').single()
      if (saveError) setError('We could not save these changes. Please try again.')
      else { setLessons(items => items.map(item => item.id === editingLesson ? data as Lesson : item)); setMessage('Lesson updated.') }
    } else {
      const position = Math.max(0, ...lessons.filter(item => item.module_id === addingLessonTo).map(item => item.position)) + 1
      const { data, error: saveError } = await supabase.from('course_lessons')
        .insert({ ...values, module_id: addingLessonTo, position }).select('*').single()
      if (saveError) setError('We could not save these changes. Please try again.')
      else { setLessons(items => [...items, data as Lesson]); setMessage('Lesson added to the section.') }
    }
    resetLessonForm(); setBusy(false)
  }

  async function uploadResource(file: File | undefined) {
    if (!supabase || !file || !selectedLessonId) return
    setResourceBusy(true); setError(''); setMessage('')
    const path = selectedLessonId + '/' + Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const { error: uploadError } = await supabase.storage.from('academy-private').upload(path, file, { upsert: false })
    if (uploadError) setError('We could not upload this file. Please try again.')
    else {
      const { error: updateError } = await supabase.from('course_lessons')
        .update({ resource_path: path, updated_at: new Date().toISOString() }).eq('id', selectedLessonId)
      if (updateError) setError('File uploaded but lesson link failed: ' + 'The file was uploaded, but could not be attached to the lesson. Please try again.')
      else { setLessons(items => items.map(item => item.id === selectedLessonId ? { ...item, resource_path: path } : item)); setMessage('Downloadable resource attached to lesson.') }
    }
    setResourceBusy(false)
  }

  async function moveModule(module: Module, direction: -1 | 1) {
    if (!supabase || busy) return
    const ordered = [...modules].sort((a,b) => a.position-b.position)
    const index = ordered.findIndex(item => item.id === module.id)
    const target = ordered[index + direction]
    if (!target) return
    setBusy(true); setError('')
    const temporary = Math.max(...ordered.map(item => item.position), 0) + 1000
    const first = await supabase.from('course_modules').update({ position: temporary }).eq('id', module.id)
    const second = first.error ? null : await supabase.from('course_modules').update({ position: module.position }).eq('id', target.id)
    const third = second?.error ? null : await supabase.from('course_modules').update({ position: target.position }).eq('id', module.id)
    if (first.error || second?.error || third?.error) { setError('We could not reorder the sections. Please try again.'); await loadCurriculum(courseId) }
    else { setModules(items => items.map(item => item.id === module.id ? {...item,position:target.position} : item.id === target.id ? {...item,position:module.position} : item).sort((a,b)=>a.position-b.position)) }
    setBusy(false)
  }

  async function moveLesson(lesson: Lesson, direction: -1 | 1) {
    if (!supabase || busy) return
    const ordered = lessons.filter(item => item.module_id === lesson.module_id).sort((a,b) => a.position-b.position)
    const index = ordered.findIndex(item => item.id === lesson.id)
    const target = ordered[index + direction]
    if (!target) return
    setBusy(true); setError('')
    const temporary = Math.max(...ordered.map(item => item.position), 0) + 1000
    const first = await supabase.from('course_lessons').update({ position: temporary }).eq('id', lesson.id)
    const second = first.error ? null : await supabase.from('course_lessons').update({ position: lesson.position }).eq('id', target.id)
    const third = second?.error ? null : await supabase.from('course_lessons').update({ position: target.position }).eq('id', lesson.id)
    if (first.error || second?.error || third?.error) { setError('We could not reorder the lessons. Please try again.'); await loadCurriculum(courseId) }
    else { setLessons(items => items.map(item => item.id === lesson.id ? {...item,position:target.position} : item.id === target.id ? {...item,position:lesson.position} : item)) }
    setBusy(false)
  }

  async function removeEmptyModule(module: Module) {
    if (!supabase || lessons.some(item => item.module_id === module.id)) {
      setError('Move or remove the lessons in this section before deleting it.')
      return
    }
    if (!window.confirm('Delete this empty section?')) return
    setBusy(true); setError('')
    const { error: deleteError } = await supabase.from('course_modules').delete().eq('id', module.id)
    if (deleteError) setError('We could not delete this section. Please try again.')
    else { setModules(items => items.filter(item => item.id !== module.id)); setMessage('Empty section deleted.') }
    setBusy(false)
  }

  const selectedCourse = courses.find(item => item.id === courseId)
  const totalMinutes = lessons.reduce((sum, lesson) => sum + (lesson.duration_minutes || 0), 0)

  return <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
    <div className="bg-slate-950 p-5 text-white sm:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-yellow-400 text-slate-950"><Layers3 size={22}/></div>
        <div><p className="text-[10px] font-black tracking-[0.2em] text-yellow-300">COURSE CONTENT</p><h3 className="mt-1 text-lg font-black">Course curriculum builder</h3></div>
      </div>
      <p className="mt-3 max-w-2xl text-xs leading-5 text-slate-300">Build your course like a clear course structure: organise sections, add lessons, attach videos and downloads, set free previews, and arrange the learning path.</p>
    </div>

    <div className="space-y-4 p-4 sm:p-6">
      <label className="block text-[10px] font-black tracking-wider text-slate-500">SELECT COURSE
        <select value={courseId} onChange={event => { setCourseId(event.target.value); resetLessonForm(); setShowModuleForm(false); setMessage(''); setError('') }} className={fieldClass + ' mt-2'}>
          <option value="">Choose a course to manage</option>
          {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
        </select>
      </label>

      {selectedCourse && <>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-sky-50 p-3"><p className="text-[9px] font-black tracking-wider text-sky-700">SECTIONS</p><p className="mt-1 text-2xl font-black text-slate-950">{modules.length}</p></div>
          <div className="rounded-2xl bg-violet-50 p-3"><p className="text-[9px] font-black tracking-wider text-violet-700">LESSONS</p><p className="mt-1 text-2xl font-black text-slate-950">{lessons.length}</p></div>
          <div className="rounded-2xl bg-amber-50 p-3"><p className="text-[9px] font-black tracking-wider text-amber-700">LEARNING TIME</p><p className="mt-1 text-2xl font-black text-slate-950">{Math.floor(totalMinutes/60)}h {totalMinutes%60}m</p></div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h4 className="font-black text-slate-950">Course content</h4><p className="mt-1 text-[11px] text-slate-500">Sections contain lessons, just like course topics in an LMS.</p></div>
          <button type="button" onClick={() => { setEditingModule(null); setModuleTitle(''); setModuleDescription(''); setShowModuleForm(value => !value) }} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-slate-950 px-4 text-xs font-black text-white"><Plus size={15}/> Add section</button>
        </div>

        {showModuleForm && <form onSubmit={saveModule} className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="flex items-center justify-between"><p className="text-xs font-black text-slate-900">{editingModule ? 'Edit section' : 'New course section'}</p><button type="button" onClick={() => {setShowModuleForm(false);setEditingModule(null)}} aria-label="Close section form"><X size={17}/></button></div>
          <input required value={moduleTitle} onChange={event => setModuleTitle(event.target.value)} placeholder="Section title e.g. Getting started" className={fieldClass}/>
          <textarea rows={2} value={moduleDescription} onChange={event => setModuleDescription(event.target.value)} placeholder="What learners will cover in this section" className={fieldClass}/>
          <button disabled={busy} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-yellow-400 px-4 text-xs font-black text-slate-950 disabled:opacity-50"><Save size={14}/>{busy ? 'Saving…' : editingModule ? 'Save section' : 'Create section'}</button>
        </form>}

        {busy && modules.length === 0 ? <p className="py-8 text-center text-xs text-slate-500">Loading course curriculum…</p> : modules.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center"><BookOpen size={30} className="mx-auto text-sky-600"/><p className="mt-3 text-sm font-black text-slate-900">Your course is ready for its first section</p><p className="mt-1 text-xs text-slate-500">Create a section, then add lessons inside it.</p></div> : <div className="space-y-3">
          {[...modules].sort((a,b)=>a.position-b.position).map((module,index) => {
            const sectionLessons = lessons.filter(item => item.module_id === module.id).sort((a,b)=>a.position-b.position)
            const isOpen = expanded.includes(module.id)
            return <article key={module.id} className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="flex items-start gap-2 bg-slate-50 p-3 sm:p-4">
                <button type="button" onClick={() => setExpanded(items => isOpen ? items.filter(id=>id!==module.id) : [...items,module.id])} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-yellow-300">{index+1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-black text-slate-950">{module.title}</span><span className="mt-1 block text-[11px] text-slate-500">{module.description || 'No section description'} · {sectionLessons.length} {sectionLessons.length===1?'lesson':'lessons'}</span></span>
                  {isOpen ? <ChevronUp size={17} className="mt-1 shrink-0 text-slate-400"/> : <ChevronDown size={17} className="mt-1 shrink-0 text-slate-400"/>}
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" disabled={index===0||busy} onClick={()=>moveModule(module,-1)} className={actionClass} aria-label="Move section up"><ChevronUp size={14}/></button>
                  <button type="button" disabled={index===modules.length-1||busy} onClick={()=>moveModule(module,1)} className={actionClass} aria-label="Move section down"><ChevronDown size={14}/></button>
                  <button type="button" onClick={()=>beginEditModule(module)} className={actionClass} aria-label="Edit section"><Pencil size={13}/></button>
                  <button type="button" onClick={()=>removeEmptyModule(module)} className={actionClass} aria-label="Delete empty section"><Trash2 size={13}/></button>
                </div>
              </div>
              {isOpen && <div className="space-y-2 p-3 sm:p-4">
                {sectionLessons.map((lesson,lessonIndex) => <div key={lesson.id} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">{lesson.video_url ? <Video size={15}/> : <FileText size={15}/>}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-900">{lessonIndex+1}. {lesson.title}</p><p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1"><Clock3 size={11}/>{lesson.duration_minutes} min</span>{lesson.is_preview && <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">Free preview</span>}{lesson.resource_path && <span className="text-sky-700">Resource attached</span>}</p></div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" disabled={lessonIndex===0||busy} onClick={()=>moveLesson(lesson,-1)} className={actionClass} aria-label="Move lesson up"><ChevronUp size={13}/></button>
                    <button type="button" disabled={lessonIndex===sectionLessons.length-1||busy} onClick={()=>moveLesson(lesson,1)} className={actionClass} aria-label="Move lesson down"><ChevronDown size={13}/></button>
                    <button type="button" onClick={()=>beginEditLesson(lesson)} className={actionClass} aria-label="Edit lesson"><Pencil size={13}/></button>
                  </div>
                </div>)}
                <button type="button" onClick={() => { resetLessonForm(); setAddingLessonTo(module.id) }} className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 text-xs font-black text-sky-800"><Plus size={14}/> Add lesson to this section</button>
                {addingLessonTo===module.id && <form onSubmit={saveLesson} className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/50 p-4">
                  <div className="flex items-center justify-between"><p className="text-xs font-black text-slate-900">{editingLesson ? 'Edit lesson' : 'New lesson'}</p><button type="button" onClick={resetLessonForm} aria-label="Close lesson form"><X size={17}/></button></div>
                  <input required value={lessonTitle} onChange={event=>setLessonTitle(event.target.value)} placeholder="Lesson title" className={fieldClass}/>
                  <div className="rounded-2xl border border-sky-200 bg-white p-3">
                    <p className="text-xs font-black text-slate-950">Learner-facing lesson</p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">This is what enrolled learners will read. Use Markdown formatting: # Heading, ## Subheading, **bold**, - bullet, and 1. numbered steps.</p>
                    <textarea required rows={12} value={lessonContent} onChange={event=>setLessonContent(event.target.value)} placeholder={"# Lesson title\n\n## What you will learn\nWrite the lesson explanation in clear, learner-friendly language.\n\n## Example\nAdd a practical example.\n\n## Try it yourself\n- Step one\n- Step two"} className={fieldClass+' mt-3 font-mono text-xs leading-6'}/>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
                    <p className="text-xs font-black text-amber-950">Instructor-only notes</p>
                    <p className="mt-1 text-[11px] leading-5 text-amber-900/80">Private delivery guidance for instructors. This field is not displayed in the learner classroom.</p>
                    <textarea rows={5} value={instructorNotes} onChange={event=>setInstructorNotes(event.target.value)} placeholder="Teaching approach, facilitation tips, timing, likely misconceptions, discussion prompts and assessment guidance…" className={fieldClass+' mt-3'}/>
                  </div>
                  <input type="url" value={videoUrl} onChange={event=>setVideoUrl(event.target.value)} placeholder="Optional video URL (YouTube, Vimeo, etc.)" className={fieldClass}/>
                  <div className="grid grid-cols-2 gap-2"><label className="text-[10px] font-bold text-slate-600">ESTIMATED MINUTES<input type="number" min="1" value={duration} onChange={event=>setDuration(event.target.value)} className={fieldClass+' mt-1'}/></label><label className="flex items-center gap-2 self-end rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-700"><input type="checkbox" checked={preview} onChange={event=>setPreview(event.target.checked)} className="accent-emerald-600"/> Free preview</label></div>
                  <div className="flex flex-wrap gap-2"><button disabled={busy} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-slate-950 px-4 text-xs font-black text-white disabled:opacity-50"><Save size={14}/>{busy?'Saving…':editingLesson?'Update lesson':'Save lesson'}</button><button type="button" onClick={resetLessonForm} className={actionClass}>Cancel</button></div>
                </form>}
              </div>}
            </article>
          })}
        </div>}

        {lessons.length>0 && <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
          <p className="text-xs font-black text-slate-900">Lesson resources library</p>
          <p className="mt-1 text-[11px] leading-5 text-slate-500">Attach PDFs, workbooks, templates and other downloadable files to individual lessons. Files stay in the private Academy library.</p>
          <select value={selectedLessonId} onChange={event=>setSelectedLessonId(event.target.value)} className={fieldClass+' mt-3'}><option value="">Choose a lesson</option>{lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.title}{lesson.resource_path?' · resource attached':''}</option>)}</select>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-xs font-bold text-white"><FileUp size={16}/>{resourceBusy?'Uploading…':'Upload lesson resource'}<input type="file" className="hidden" disabled={!selectedLessonId||resourceBusy} onChange={event=>{void uploadResource(event.target.files?.[0]);event.currentTarget.value=''}}/></label>
        </div>}
      </>}

      {message && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 size={15}/>{message}</p>}
      {error && <p className="rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700">{error}</p>}
    </div>
  </section>
}
