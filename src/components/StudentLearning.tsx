import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Award, BookOpen, CalendarDays, CheckCircle2, ChevronDown, Clock3, Download, FileText, LibraryBig, PlayCircle, Search, Sparkles, Video, Maximize2, Minimize2, Bookmark, LockKeyhole, WandSparkles, BriefcaseBusiness, Target, Users, Trophy, Volume2, Pause, Minus, Plus, Sun, Moon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { AIChallenge } from './AIChallenge'
import { StkCheckout } from './StkCheckout'
import { QuizPlayer } from './QuizPlayer'
import { FinalProjectSubmission } from './FinalProjectSubmission'
import { LearnerResourceLibrary } from './LearnerResourceLibrary'
import { LearnerGrowthHub } from './LearnerGrowthHub'
import { CourseResourceHub } from './CourseResourceHub'
import { LessonPractice } from './LessonPractice' 

type Enrollment = { course_id: string; status: string; courses: { id: string; title: string; description: string; price_kes?: number } | null }
type Module = { id: string; title: string; description: string; position: number }
type Lesson = { id: string; module_id: string; title: string; content: string; video_url: string | null; resource_path: string | null; position: number; duration_minutes: number; is_preview?: boolean }
type Progress = { lesson_id: string; completed_at: string }
type LibraryLesson = { id: string; course_id: string; title: string; resource_path: string | null }
type LiveSession = { id: string; course_id: string; title: string; description: string; starts_at: string; meeting_url: string | null; status: string }
type Certificate = { id: string; course_id: string; certificate_code: string; issued_at: string }
const ALL_COURSE_BUNDLE_IDS = ["55d9d3fe-4ddd-4efa-a729-5f035f79c1ae","498546fc-e547-4f7c-8539-1731cc520b93","cb46031f-65f1-49bb-9927-1d0b40503b80","2d3e4037-3021-4709-9e1e-f398ac632311","f5693bc8-5d80-4e6b-82c1-99d85d27be4b","2c9685c8-c49a-4241-9d94-67d7aabb7eff","40809cc7-84bd-42c5-85ef-574f672f9384"]
const ALL_COURSE_BUNDLE_CODE = 'all_courses_2026'
const ALL_COURSE_BUNDLE_PRICE = 8499

type CertificateEligibility = { course_id:string; lessons_total:number; lessons_completed:number; lessons_complete:boolean; quizzes_required:number; quizzes_passed:number; quizzes_complete:boolean; project_required:boolean; project_passed:boolean; eligible:boolean }

function getLearnerLessonContent(raw: string) {
  if (!raw) return ''
  let learnerContent = raw
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.format === 'academy-lesson-v1') learnerContent = typeof parsed.learner === 'string' ? parsed.learner : ''
  } catch { /* Legacy plain-text lesson content is supported. */ }

  // Keep learner material while suppressing production and facilitation directions.
  const lines = learnerContent.replace(/\r/g, '').split('\n')
  const visible: string[] = []
  let hidingInstructorSection = false
  const isSectionHeading = (line: string) => {
    const value = line.trim().replace(/^#{1,3}\s*/, '')
    return /^[A-Z0-9][A-Z0-9 &’'—–-]{2,}$/.test(value)
  }
  const isInstructorHeading = (line: string) => {
    const value = line.trim().replace(/^#{1,3}\s*/, '')
    return /^(INSTRUCTOR|FACILITATOR|TEACHER)(?:\b|\s|—|–|-)/i.test(value)
      || /^(?:BEFORE YOU START|DEMONSTRATION GOAL|ON[- ]SCREEN CUES|RECORDING NOTES|PRESENTER NOTES|DELIVERY NOTES|FACILITATOR NOTES)\b/i.test(value)
      || /^(?:INSTRUCTOR VIDEO SCRIPT|VIDEO RECORDING SCRIPT)\b/i.test(value)
  }

  for (const line of lines) {
    if (isSectionHeading(line)) {
      if (isInstructorHeading(line)) {
        hidingInstructorSection = true
        continue
      }
      hidingInstructorSection = false
    }
    if (!hidingInstructorSection) visible.push(line)
  }

  return visible.join('\n')
    .replace(/^\s*#{0,3}\s*INSTRUCTOR RECORDING NOTES\s*[—–-]\s*CONCEPT EXPLAINER\s*[\s\S]*?(?=^\s*#{1,3}\s+|^[A-Z][A-Z0-9 &’'-]{2,}\s*$|$)/gim, '')
    .replace(/INSTRUCTOR RECORDING NOTES\s*[—–-]\s*CONCEPT EXPLAINER/gi, '')
    .trim()
}

function renderLessonInline(value: string, prefix: string) {
  return value.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\x60[^\x60]+\x60)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={prefix + index} className="font-extrabold text-slate-950">{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={prefix + index}>{part.slice(1, -1)}</em>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={prefix + index} className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] font-semibold text-sky-900">{part.slice(1, -1)}</code>
    return part
  })
}

function LessonMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r/g, '').split('\n')
  const blocks: JSX.Element[] = []
  let index = 0
  while (index < lines.length) {
    const line = lines[index].trim()
    if (!line) { index++; continue }
    const key = 'lesson-block-' + index
    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    const legacyHeading = !heading && /^[A-Z0-9][A-Z0-9 &'-]{2,}$/.test(line)
    if (heading || legacyHeading) {
      const level = heading ? heading[1].length : 2
      const title = heading ? heading[2] : line
      const classes = level === 1 ? 'mt-8 mb-4 text-2xl font-black tracking-tight text-slate-950' : level === 2 ? 'mt-7 mb-3 text-xl font-extrabold text-slate-950' : 'mt-5 mb-2 text-base font-extrabold text-sky-950'
      blocks.push(<h4 key={key} className={classes}>{renderLessonInline(title, key)}</h4>)
      index++; continue
    }
    if (/^(---|\*\*\*)$/.test(line)) { blocks.push(<hr key={key} className="my-6 border-slate-200"/>); index++; continue }
    if (line.startsWith('> ')) { blocks.push(<blockquote key={key} className="my-4 border-l-4 border-yellow-400 bg-yellow-50 px-4 py-3 text-slate-700">{renderLessonInline(line.slice(2), key)}</blockquote>); index++; continue }
    if (/^[-*]\s+/.test(line)) {
      const list: string[] = []
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) { list.push(lines[index].trim().replace(/^[-*]\s+/, '')); index++ }
      blocks.push(<ul key={key} className="my-3 list-disc space-y-2 pl-6 marker:text-sky-600">{list.map((item,i)=><li key={key+'-'+i} className="pl-1">{renderLessonInline(item,key+'-'+i)}</li>)}</ul>)
      continue
    }
    if (/^\d+[.)]\s+/.test(line)) {
      const list: string[] = []
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) { list.push(lines[index].trim().replace(/^\d+[.)]\s+/, '')); index++ }
      blocks.push(<ol key={key} className="my-3 list-decimal space-y-2 pl-6 marker:font-bold marker:text-sky-700">{list.map((item,i)=><li key={key+'-'+i} className="pl-1">{renderLessonInline(item,key+'-'+i)}</li>)}</ol>)
      continue
    }
    blocks.push(<p key={key} className="my-3 leading-8 text-slate-700">{renderLessonInline(line,key)}</p>)
    index++
  }
  return <div className="lesson-rich-content">{blocks}</div>
}

export function StudentLearning({ section = 'overview', onNavigate, basePath = '/learner' }: { section?: string; onNavigate?: (section: string) => void; basePath?: string }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [availableCourses, setAvailableCourses] = useState<{id:string;title:string;description:string;price_kes:number;category:string}[]>([])
  const [modules, setModules] = useState<Module[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [progress, setProgress] = useState<Progress[]>([])
  const [libraryLessons, setLibraryLessons] = useState<LibraryLesson[]>([])
  const [learnerName, setLearnerName] = useState('Learner')
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [certificateEligibility, setCertificateEligibility] = useState<CertificateEligibility[]>([])
  const [payments, setPayments] = useState<{id:string;course_id:string;amount_kes:number;mpesa_reference:string|null;status:string;submitted_at:string}[]>([])
  const [activeCourse, setActiveCourse] = useState<string | null>(null)
  const [previewCourseInfo, setPreviewCourseInfo] = useState<{id:string;title:string;description:string;price_kes:number;category:string} | null>(null)
  const [detailsCourse, setDetailsCourse] = useState<{id:string;title:string;description:string;price_kes:number;category:string} | null>(null)
  const [courseOutline, setCourseOutline] = useState<{id:string;title:string;description:string;lessonCount:number;minutes:number}[]>([])
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [previewCourseIds, setPreviewCourseIds] = useState<string[]>([])
  const [isPreview, setIsPreview] = useState(false)
  const [activeLesson, setActiveLesson] = useState<string | null>(null)
  const [activeCourseTab, setActiveCourseTab] = useState<'lessons' | 'resources'>('lessons')
  const [immersive, setImmersive] = useState(false)
  const [readerFontSize, setReaderFontSize] = useState(19)
  const [readerTheme, setReaderTheme] = useState<'paper'|'night'|'warm'>('paper')
  const [autoRead, setAutoRead] = useState(false)
  const [bookmarks, setBookmarks] = useState<string[]>([])
  const [readerProgress, setReaderProgress] = useState<Record<string, number>>({})
  const [readerNotes, setReaderNotes] = useState<{id:string;lesson_id:string;quote:string;body:string;kind:'highlight'|'note';created_at:string}[]>([])
  const [selectedQuote, setSelectedQuote] = useState('')
  const [noteDraft, setNoteDraft] = useState('')
  const [showReaderNotes, setShowReaderNotes] = useState(false)
  const [readerDataReady, setReaderDataReady] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const readerSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const readerPageRef = useRef<HTMLElement | null>(null)
  const [openModules, setOpenModules] = useState<string[]>([])
  const [paymentCourse, setPaymentCourse] = useState<string | null>(null)
  useEffect(() => {
    if (!paymentCourse) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [paymentCourse])
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) { setInitialLoading(false); setError('Learning services are temporarily unavailable. Please refresh and try again.'); return }
    let active = true
    async function load() {
      try {
      const { data: userData, error: userError } = await supabase!.auth.getUser()
      if (userError) throw userError
      const user = userData.user
      if (!active) return
      if (!user) { setError('Your sign-in session could not be confirmed. Please sign in again.'); return }
      setUserId(user.id)
      const { data: readerData } = await supabase!.from('learner_reader_data').select('*').eq('user_id', user.id).maybeSingle()
      if (readerData) {
        setReaderFontSize(readerData.font_size || 19)
        setReaderTheme((readerData.theme || 'paper') as 'paper'|'warm'|'night')
        setReaderProgress((readerData.reading_progress || {}) as Record<string,number>)
        setBookmarks((readerData.bookmarks || []) as string[])
        setReaderNotes((readerData.notes || []) as typeof readerNotes)
      }
      setReaderDataReady(true)
      const [e,c,p,s,cert,pay,profile] = await Promise.all([
        supabase!.from('course_enrollments').select('course_id,status,courses(id,title,description,price_kes)').eq('user_id',user.id).in('status',['active','completed']),
        supabase!.from('courses').select('id,title,description,price_kes,category').eq('status','published').order('created_at',{ascending:false}),
        supabase!.from('lesson_progress').select('lesson_id,completed_at').eq('user_id',user.id),
        supabase!.from('live_sessions').select('*').eq('status','scheduled').order('starts_at'),
        supabase!.from('certificates').select('*').order('issued_at',{ascending:false}),
        supabase!.from('payments').select('id,course_id,amount_kes,mpesa_reference,status,submitted_at').eq('user_id',user.id).order('submitted_at',{ascending:false}),
        supabase!.from('profiles').select('full_name').eq('id',user.id).maybeSingle(),
      ])
      if (!active) return
      if ([e,c,p,s,cert,pay,profile].some(result => result.error)) setError('Some learning information could not be loaded. Your saved work is not being deleted. Use Retry to reload your learning space.')
      setEnrollments((e.data ?? []) as unknown as Enrollment[])
      setAvailableCourses((c.data ?? []) as typeof availableCourses)
      const publishedCourseIds = (c.data ?? []).map((course:any) => course.id)
      if (publishedCourseIds.length) {
        const { data: previewRows, error: previewError } = await supabase!.from('course_modules')
          .select('course_id,course_lessons!inner(id)')
          .in('course_id', publishedCourseIds)
          .eq('course_lessons.is_preview', true)
        if (active && !previewError) setPreviewCourseIds([...new Set((previewRows ?? []).map((row:any) => row.course_id))])
      }
      setProgress((p.data ?? []) as Progress[])
      setSessions((s.data ?? []) as LiveSession[])
      setCertificates((cert.data ?? []) as Certificate[])
      const eligibilityRows = await Promise.all((e.data ?? []).map(async (item:any) => {
        const { data } = await supabase!.rpc('get_certificate_eligibility', { p_course_id:item.course_id, p_user_id:user.id })
        return data as CertificateEligibility | null
      }))
      if (active) setCertificateEligibility(eligibilityRows.filter(Boolean) as CertificateEligibility[])
      setPayments((pay.data ?? []) as typeof payments)
      setLearnerName(profile.data?.full_name || user.email || 'Learner')
      const courseIds = (e.data ?? []).map((item:any)=>item.course_id)
      if (courseIds.length) {
        const {data: moduleRows, error: moduleError} = await supabase!.from('course_modules').select('id,course_id,course_lessons(id,title,resource_path)').in('course_id',courseIds)
        if (moduleError && active) setError('Your course list loaded, but lesson totals are temporarily unavailable. Retry to refresh.')
        if (active) setLibraryLessons((moduleRows ?? []).flatMap((module:any)=>(module.course_lessons ?? []).map((lesson:any)=>({...lesson,course_id:module.course_id}))))
      }
      } catch (loadError) {
        if (active) setError('We could not load your learning space. Please check your connection and retry.')
      } finally {
        if (active) setInitialLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [])

  async function openCourse(courseId: string, resume = false, lessonId?: string) {
    if (!supabase) return
    setBusy(true); setError(''); setNotice(''); setIsPreview(false); setPreviewCourseInfo(null); setActiveCourse(courseId); setActiveLesson(null); setActiveCourseTab('lessons'); if (!lessonId) { const coursePath = `${basePath}/course/${courseId}`; if (window.location.pathname !== coursePath) window.history.pushState({ academyWorkspace: true }, '', coursePath) }
    const { data, error: loadError } = await supabase.from('course_modules')
      .select('id,title,description,position,course_lessons(id,module_id,title,content,video_url,resource_path,position,duration_minutes,is_preview)')
      .eq('course_id', courseId).order('position')
    if (loadError) setError('We could not load this course content. Please try again.')
    else {
      const rows = (data ?? []) as unknown as (Module & {course_lessons: Lesson[]})[]
      const orderedModules = rows.sort((a,b) => a.position-b.position)
      const orderedLessons = orderedModules.flatMap(row => [...(row.course_lessons ?? [])].sort((a,b) => a.position-b.position))
      setModules(orderedModules.map(({course_lessons:_lessons,...module}) => module))
      setLessons(orderedLessons)
      const completed = new Set(progress.map(item=>item.lesson_id))
      const inProgressLesson = orderedLessons.find(item => (readerProgress[item.id] || 0) > 0 && (readerProgress[item.id] || 0) < 100)
      const nextLesson = resume ? (inProgressLesson ?? orderedLessons.find(item=>!completed.has(item.id)) ?? orderedLessons[orderedLessons.length - 1]) : orderedLessons[0]
      setActiveLesson(lessonId && orderedLessons.some(item => item.id === lessonId) ? lessonId : (nextLesson ?? orderedLessons[0])?.id ?? null)
      setOpenModules(orderedModules.map(item=>item.id))
    }
    setBusy(false)
  }

  function selectLesson(lessonId: string | null) {
    setActiveLesson(lessonId)
    if (activeCourse && !isPreview && lessonId) {
      const lessonPath = `${basePath}/course/${activeCourse}/lesson/${lessonId}`
      if (window.location.pathname !== lessonPath) window.history.pushState({ academyWorkspace: true }, '', lessonPath)
    }
  }

  useEffect(() => {
    if (!userId) return
    const syncCourseRoute = () => {
      const parts = window.location.pathname.split('/').filter(Boolean)
      if (parts[0] === basePath.split('/').filter(Boolean)[0] && parts[1] === 'course' && parts[2]) {
        void openCourse(decodeURIComponent(parts[2]), true, parts[4] === 'lesson' && parts[5] ? decodeURIComponent(parts[5]) : undefined)
      } else {
        setActiveCourse(null)
        setActiveLesson(null)
        setIsPreview(false)
        setPreviewCourseInfo(null)
      }
    }
    syncCourseRoute()
    window.addEventListener('popstate', syncCourseRoute)
    return () => window.removeEventListener('popstate', syncCourseRoute)
  }, [userId, basePath])

  useEffect(() => {
    const leaveCourseForWorkspace = () => {
      setActiveCourse(null)
      setActiveLesson(null)
      setPreviewCourseInfo(null)
      setIsPreview(false)
      setImmersive(false)
    }
    window.addEventListener('academy-workspace-navigation', leaveCourseForWorkspace)
    return () => window.removeEventListener('academy-workspace-navigation', leaveCourseForWorkspace)
  }, [])

  async function showCourseDetails(course: {id:string;title:string;description:string;price_kes:number;category:string}) {
    setDetailsCourse(course); setCourseOutline([]); setDetailsLoading(true)
    if (supabase) {
      const { data, error: outlineError } = await supabase.from('course_modules')
        .select('id,title,description,course_lessons(id,duration_minutes)')
        .eq('course_id', course.id).order('position')
      if (!outlineError) setCourseOutline((data ?? []).map((module:any) => ({
        id: module.id, title: module.title, description: module.description || '',
        lessonCount: module.course_lessons?.length ?? 0,
        minutes: (module.course_lessons ?? []).reduce((sum:number, lesson:any) => sum + (lesson.duration_minutes || 0), 0),
      })))
    }
    setDetailsLoading(false)
  }

  async function openPreview(courseId: string) {
    if (!supabase) return
    const course = availableCourses.find(item => item.id === courseId)
    if (!course || !previewCourseIds.includes(courseId)) return
    setBusy(true); setError(''); setNotice(''); setIsPreview(true); setPreviewCourseInfo(course); setActiveCourse(courseId); setActiveLesson(null); setActiveCourseTab('lessons')
    const { data, error: loadError } = await supabase.from('course_modules')
      .select('id,title,description,position,course_lessons!inner(id,module_id,title,content,video_url,resource_path,position,duration_minutes,is_preview)')
      .eq('course_id', courseId).eq('course_lessons.is_preview', true).order('position')
    if (loadError) {
      setError('We could not load this course content. Please try again.'); setActiveCourse(null); setPreviewCourseInfo(null); setIsPreview(false)
    } else {
      const rows = (data ?? []) as unknown as (Module & {course_lessons: Lesson[]})[]
      const orderedModules = rows.sort((a,b) => a.position-b.position)
      const orderedLessons = orderedModules.flatMap(row => [...(row.course_lessons ?? [])].sort((a,b) => a.position-b.position))
      setModules(orderedModules.map(({course_lessons:_lessons,...module}) => module))
      setLessons(orderedLessons)
      setActiveLesson(orderedLessons[0]?.id ?? null)
      setOpenModules(orderedModules.map(item=>item.id))
    }
    setBusy(false)
  }

  const currentLesson = useMemo(() => lessons.find(item => item.id === activeLesson) ?? null, [lessons, activeLesson])

  useEffect(() => {
    if (!supabase || !userId || !readerDataReady) return
    if (readerSaveTimer.current) clearTimeout(readerSaveTimer.current)
    readerSaveTimer.current = setTimeout(async () => {
      await supabase!.from('learner_reader_data').upsert({
        user_id: userId, font_size: readerFontSize, theme: readerTheme,
        reading_progress: readerProgress, bookmarks, notes: readerNotes, updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
    }, 650)
    return () => { if (readerSaveTimer.current) clearTimeout(readerSaveTimer.current) }
  }, [userId, readerDataReady, readerFontSize, readerTheme, readerProgress, bookmarks, readerNotes])

  useEffect(() => {
    const update = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  useEffect(() => {
    if (!immersive || !currentLesson || !readerProgress[currentLesson.id]) return
    const timer = setTimeout(() => {
      const page = document.querySelector('[data-reader-page="true"]') as HTMLElement | null
      if (!page) return
      const top = page.getBoundingClientRect().top + window.scrollY
      const range = Math.max(0, page.offsetHeight - window.innerHeight)
      window.scrollTo({ top: top + range * (readerProgress[currentLesson.id] / 100), behavior: 'auto' })
    }, 300)
    return () => clearTimeout(timer)
  }, [immersive, currentLesson?.id])

  useEffect(() => {
    if (!immersive || !currentLesson || isPreview) return
    let lastSaved = 0
    const savePosition = () => {
      const now = Date.now()
      if (now - lastSaved < 700) return
      const page = document.querySelector('[data-reader-page="true"]') as HTMLElement | null
      if (!page) return
      const top = page.getBoundingClientRect().top + window.scrollY
      const range = Math.max(1, page.offsetHeight - window.innerHeight)
      const percent = Math.max(0, Math.min(100, Math.round(((window.scrollY - top) / range) * 100)))
      lastSaved = now
      setReaderProgress(previous => previous[currentLesson.id] === percent ? previous : { ...previous, [currentLesson.id]: percent })
    }
    window.addEventListener('scroll', savePosition, { passive: true })
    return () => window.removeEventListener('scroll', savePosition)
  }, [immersive, currentLesson?.id, isPreview])

  async function toggleReaderFullscreen() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch { setNotice('Fullscreen is not available in this browser. You can still use book mode.') }
  }

  function saveReaderAnnotation(kind: 'highlight'|'note') {
    const quote = selectedQuote.trim()
    if (!quote) { setNotice('Select a passage in the book first, then choose highlight or note.'); return }
    if (kind === 'note' && !noteDraft.trim()) { setNotice('Write a short personal note before saving.'); return }
    setReaderNotes(items => [{ id: String(Date.now()), lesson_id: currentLesson?.id || '', quote, body: kind === 'note' ? noteDraft.trim() : '', kind, created_at: new Date().toISOString() }, ...items])
    setSelectedQuote(''); setNoteDraft(''); setShowReaderNotes(true); setNotice(kind === 'highlight' ? 'Passage saved to your highlights.' : 'Personal note saved.')
    window.getSelection()?.removeAllRanges()
  }

  useEffect(() => {
    if (!immersive || !autoRead || !currentLesson || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const plainText = getLearnerLessonContent(currentLesson.content)
      .replace(/[#*_\x60]/g, '')
      .replace(/\\n+/g, '. ')
      .replace(/\\s+/g, ' ')
      .trim()
    if (!plainText) return
    const utterance = new SpeechSynthesisUtterance(plainText)
    utterance.rate = 0.92
    utterance.pitch = 1
    utterance.lang = 'en-KE'
    window.speechSynthesis.speak(utterance)
    return () => window.speechSynthesis.cancel()
  }, [immersive, autoRead, currentLesson?.id, currentLesson?.content])
  const currentIndex = lessons.findIndex(item => item.id === activeLesson)
  const currentModule = modules.find(item => item.id === currentLesson?.module_id)
  const chapterLessons = lessons.filter(item => item.module_id === currentLesson?.module_id)
  const chapterIndex = chapterLessons.findIndex(item => item.id === activeLesson)
  const activeCourseInfo = enrollments.find(item => item.course_id === activeCourse)?.courses ?? previewCourseInfo
  const completedSet = new Set(progress.map(item=>item.lesson_id))
  const quizReadyModuleIds = modules.filter(module => { const moduleLessons = lessons.filter(lesson => lesson.module_id === module.id); return moduleLessons.length > 0 && moduleLessons.every(lesson => completedSet.has(lesson.id)) }).map(module => module.id)
  const isLessonLocked = (lesson: Lesson) => { if (isPreview) return false; const index = lessons.findIndex(item => item.id === lesson.id); return index > 0 && lessons.slice(0, index).some(item => !completedSet.has(item.id)) }
  const totalLessons = lessons.length
  const completedLessons = lessons.filter(item=>completedSet.has(item.id)).length
  const resourceLessons = libraryLessons.filter(item=>item.resource_path)
  const learningDays = [...new Set(progress.map(item => { const date = new Date(item.completed_at); return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0') }))].sort().reverse()
  const learningStreak = (() => {
    if (!learningDays.length) return 0
    const today = new Date(); today.setHours(0,0,0,0)
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate()-1)
    const key = (date:Date) => date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')
    if (learningDays[0] !== key(today) && learningDays[0] !== key(yesterday)) return 0
    let streak = 0
    const cursor = new Date(learningDays[0]+'T00:00:00')
    for (const day of learningDays) {
      if (day !== key(cursor)) break
      streak++
      cursor.setDate(cursor.getDate()-1)
    }
    return streak
  })()
  const recentActivity = [...progress].sort((a,b)=>new Date(b.completed_at).getTime()-new Date(a.completed_at).getTime()).slice(0,5).map(item=>({ ...item, title: libraryLessons.find(lesson=>lesson.id===item.lesson_id)?.title || 'Lesson completed' }))
  const upcoming = sessions.filter(item=>new Date(item.starts_at).getTime()>=Date.now())
  const filteredAvailable = availableCourses.filter(course=>!enrollments.some(e=>e.course_id===course.id) && (search==='' || course.title.toLowerCase().includes(search.toLowerCase()) || course.category.toLowerCase().includes(search.toLowerCase())))
  const bundleReady = ALL_COURSE_BUNDLE_IDS.every(id=>availableCourses.some(course=>course.id===id))
  const ownsAllBundleCourses = ALL_COURSE_BUNDLE_IDS.every(id=>enrollments.some(item=>item.course_id===id))
  const isBundlePayment = paymentCourse === 'all-courses-bundle'
  const bundleAnchorCourseId = ALL_COURSE_BUNDLE_IDS[0]
  const recentLearningCourseId = [...progress].sort((a,b)=>new Date(b.completed_at).getTime()-new Date(a.completed_at).getTime()).map(item=>libraryLessons.find(lesson=>lesson.id===item.lesson_id)?.course_id).find(id=>id && enrollments.some(enrollment=>enrollment.course_id===id))
  const currentLearningCourse = enrollments.find(item=>item.course_id===recentLearningCourseId) ?? enrollments[0]
  const learnerInterestCategories = [...new Set(enrollments.map(item=>availableCourses.find(course=>course.id===item.course_id)?.category).filter(Boolean))]
  const recommendedCourses = availableCourses.filter(course=>!enrollments.some(item=>item.course_id===course.id)).sort((a,b)=>{
    const aMatch=learnerInterestCategories.includes(a.category)?1:0
    const bMatch=learnerInterestCategories.includes(b.category)?1:0
    return bMatch-aMatch
  }).slice(0,3)

  async function markComplete() {
    if (!supabase || !activeLesson || !userId || isPreview) return
    setBusy(true); setError('')
    const { error: saveError } = await supabase.from('lesson_progress').upsert({user_id:userId,lesson_id:activeLesson,completed_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'})
    if (saveError) setError('Your progress could not be saved right now. Please try again.')
    else {
      setProgress(items=>[...items.filter(p=>p.lesson_id!==activeLesson),{lesson_id:activeLesson,completed_at:new Date().toISOString()}])
      setNotice('Lesson marked complete. Great progress!')
    }
    setBusy(false)
  }

  async function downloadResource(lesson: Lesson) {
    if (!supabase || !lesson.resource_path) return
    const { data, error: fileError } = await supabase.storage.from('academy-private').createSignedUrl(lesson.resource_path,300)
    if (fileError) setError('This learning resource could not be opened. Please try again.')
    else if (data?.signedUrl) window.open(data.signedUrl,'_blank','noopener,noreferrer')
  }

  function printCertificate(cert: Certificate) {
    const course = [...enrollments.map(e=>e.courses).filter(Boolean),...availableCourses].find(c=>c?.id===cert.course_id)
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char] || char))
    const safeName = escapeHtml(learnerName)
    const safeCourse = escapeHtml(course?.title || 'Academy Programme')
    const safeCode = escapeHtml(cert.certificate_code)
    const issuedDate = escapeHtml(new Date(cert.issued_at).toLocaleDateString())
    const verifyUrl = window.location.origin + '/verify-certificate?code=' + encodeURIComponent(cert.certificate_code)
    const safeVerifyUrl = escapeHtml(verifyUrl)
    const w = window.open('','_blank','width=900,height=700')
    if (!w) { setError('Allow pop-ups to open your certificate for printing.'); return }
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Imperial Enterprise Academy Certificate</title><style>body{font-family:Georgia,serif;background:#eff9ff;margin:0;padding:40px;color:#071827}.paper{background:white;border:12px solid #071827;outline:4px solid #facc15;outline-offset:-24px;min-height:520px;padding:70px 45px;text-align:center}.brand{font:900 13px Arial;letter-spacing:5px;color:#0284c7}.title{font-size:42px;margin:35px 0 12px}.name{font-size:34px;border-bottom:2px solid #facc15;display:inline-block;padding:10px 35px}.course{font-size:22px;margin:22px}.code{font:12px Arial;color:#64748b;margin-top:35px}.verify{font:12px Arial;margin-top:12px}.verify a{color:#0369a1}@media print{button{display:none}body{background:white;padding:0}}</style></head><body><main class="paper"><p class="brand">IMPERIAL ENTERPRISE ACADEMY</p><h1 class="title">Certificate of Completion</h1><p>This certificate is proudly presented to</p><p class="name">${safeName}</p><p>for successfully completing</p><p class="course">${safeCourse}</p><p>Issued on ${issuedDate}</p><p class="code">Certificate ID: ${safeCode}</p><p class="verify">Verify this certificate: <a href="${safeVerifyUrl}">${safeVerifyUrl}</a></p><button onclick="window.print()">Print / Save as PDF</button></main></body></html>`)
    w.document.close()
  }

  if (activeCourse) return <div className={immersive ? 'fixed inset-0 z-[80] overflow-y-auto bg-[#071827] px-3 pb-8 pt-2 sm:px-8' : 'mt-4 space-y-4'}>
    <div className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-inherit py-2"><button onClick={()=>{setActiveCourse(null);setActiveLesson(null);setPreviewCourseInfo(null);setIsPreview(false);setImmersive(false);setNotice('');onNavigate?.('overview')}} className={`inline-flex min-h-10 items-center gap-2 text-xs font-black ${immersive?'text-sky-300':'text-sky-700'}`}><ArrowLeft size={15}/> Exit classroom</button><button onClick={()=>setImmersive(v=>!v)} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-xs font-black ${immersive?'bg-yellow-400 text-slate-950':'bg-slate-950 text-white'}`}>{immersive?<Minimize2 size={15}/>:<Maximize2 size={15}/>} {immersive?'Exit book mode':'Open immersive book'}</button></div>
    {!immersive && !isPreview && <nav aria-label="Course sections" className="grid grid-cols-2 gap-2 rounded-2xl border border-sky-100 bg-white p-2 shadow-sm">
      <button type="button" onClick={()=>setActiveCourseTab('lessons')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition ${activeCourseTab==='lessons'?'bg-slate-950 text-white shadow':'text-slate-600 hover:bg-sky-50'}`}><BookOpen size={15}/> Lessons</button>
      <button type="button" onClick={()=>setActiveCourseTab('resources')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition ${activeCourseTab==='resources'?'bg-blue-600 text-white shadow':'text-slate-600 hover:bg-sky-50'}`}><LibraryBig size={15}/> Course Resources</button>
    </nav>}
    {immersive && <style>{`
      @keyframes bookPageOpen { 0% { opacity: .25; transform: perspective(1800px) rotateY(-24deg) rotateX(2deg) translateX(34px) scale(.985); filter: blur(1.5px); box-shadow: -24px 12px 45px rgba(0,0,0,.18); } 55% { opacity: .9; transform: perspective(1800px) rotateY(5deg) translateX(-3px) scale(1.005); } 100% { opacity: 1; transform: perspective(1800px) rotateY(0) rotateX(0) translateX(0) scale(1); filter: blur(0); } }
      .book-page-open { animation: bookPageOpen .78s cubic-bezier(.2,.75,.25,1) both; transform-origin: left center; backface-visibility: hidden; transform-style: preserve-3d; }
      .reader-prose p, .reader-prose li { text-wrap: pretty; }
      .reader-prose p { margin-block: 1.2em; }
      .reader-prose h4 { letter-spacing: -.025em; }
      @media (prefers-reduced-motion: reduce) { .book-page-open { animation: none; } }
    `}</style>}
    {immersive && <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-white shadow-xl backdrop-blur-xl">
      <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-yellow-400 text-slate-950"><BookOpen size={18}/></span><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-200">Reader controls</p><p className="text-xs text-white/70">Make the page comfortable to read</p></div></div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1"><button type="button" onClick={()=>setReaderFontSize(v=>Math.max(15,v-1))} aria-label="Decrease font size" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Minus size={14}/></button><span className="min-w-12 text-center text-xs font-bold">{readerFontSize}px</span><button type="button" onClick={()=>setReaderFontSize(v=>Math.min(27,v+1))} aria-label="Increase font size" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><Plus size={14}/></button></div>
        <button type="button" onClick={()=>setReaderTheme(v=>v==='paper'?'warm':v==='warm'?'night':'paper')} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-bold hover:bg-white/10">{readerTheme==='night'?<Moon size={15}/>:<Sun size={15}/>} {readerTheme==='paper'?'Paper':readerTheme==='warm'?'Warm':'Night'}</button>
        <button type="button" onClick={()=>setAutoRead(v=>!v)} className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-black transition ${autoRead?'bg-yellow-400 text-slate-950':'bg-sky-500 text-white hover:bg-sky-400'}`}>{autoRead?<Pause size={15}/>:<Volume2 size={15}/>} {autoRead?'Stop reading':'Read aloud'}</button>
        <button type="button" onClick={toggleReaderFullscreen} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-bold hover:bg-white/10">{isFullscreen?<Minimize2 size={15}/>:<Maximize2 size={15}/>} {isFullscreen?'Exit full screen':'Full screen'}</button>
        <button type="button" onClick={()=>setShowReaderNotes(v=>!v)} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-bold hover:bg-white/10"><Bookmark size={15}/> Notes & highlights ({readerNotes.length})</button>
      </div>
      <div className="flex w-full flex-wrap items-center gap-2 border-t border-white/10 pt-3">
        <label className="text-[10px] font-bold uppercase tracking-wider text-sky-200">Chapter</label>
        <select aria-label="Jump to chapter" value={currentModule?.id || ''} onChange={event=>{const next=lessons.find(item=>item.module_id===event.target.value);if(next)selectLesson(next.id)}} className="min-h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-900 px-3 text-xs font-bold text-white">{modules.map((module,index)=><option key={module.id} value={module.id}>{index+1}. {module.title}</option>)}</select>
        <span className="text-[10px] text-white/60">Saved progress: {currentLesson ? Math.round(readerProgress[currentLesson.id] || 0) : 0}%</span>
      </div>
    </div>}
    <div className={`grid gap-4 ${immersive?'mx-auto max-w-4xl grid-cols-1':'xl:grid-cols-[minmax(0,1fr)_320px]'}`}>
      <section className={`min-w-0 overflow-hidden rounded-3xl border shadow-sm ${immersive?'border-white/10 bg-[#f8fbff]':'border-sky-100 bg-white'}`}>
        <div className={`relative overflow-hidden p-5 text-white sm:p-7 ${immersive?'min-h-56 bg-gradient-to-br from-sky-950 via-slate-950 to-[#071827] sm:p-10':'academy-course-learning-hero'}`}>{!immersive&&<><img src="/images/Gemini_Generated_Image (1).jpeg" alt="" aria-hidden="true" className="academy-course-learning-image"/><div className="academy-course-learning-shade"/></>}<div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-[24px] border-sky-400/15"/><div className="relative max-w-3xl"><p className="text-[10px] font-black tracking-[0.2em] text-sky-200">{isPreview?'PROGRAMME PREVIEW':immersive?`IMPERIAL LEARNING BOOK · CHAPTER ${currentModule?.position||1}`:'YOUR DIGITAL CLASSROOM'}</p><h2 className="mt-2 text-xl font-black sm:text-3xl">{activeCourseInfo?.title || 'Course learning space'}</h2><p className="mt-2 max-w-2xl text-xs leading-6 text-sky-100/85 sm:text-sm">{isPreview?'Explore the sample lessons available before enrolling.':immersive?currentModule?.title:'Read, watch, practise and complete each lesson at your own pace.'}</p></div>{immersive&&<div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-yellow-400 transition-all" style={{width:lessons.length?((currentIndex+1)/lessons.length*100)+'%':'0%'}}/></div>}</div>
        <div className={immersive?'px-5 py-8 sm:px-12 sm:py-12 lg:px-20':'p-4 sm:p-7'}>
          {activeCourseTab==='resources' && !isPreview ? <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-br from-[#10234B] to-[#2457E6] p-5 text-white sm:p-7"><p className="text-[10px] font-black tracking-[0.2em] text-blue-100">YOUR COURSE TOOLKIT</p><h3 className="mt-2 text-2xl font-black">Resources & assignments</h3><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-50/90">Everything you need to practise, complete your assignments and build evidence of your skills — gathered in one place.</p></div>
            {activeCourseInfo?.title && <CourseResourceHub courseTitle={activeCourseInfo.title}/>}
            <section className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><FileText size={19} className="text-blue-600"/><h4 className="font-black text-slate-950">Lesson downloads</h4></div><p className="mt-1 text-xs leading-5 text-slate-500">Download handouts and files attached to lessons in this programme.</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{lessons.filter(lesson=>lesson.resource_path).map(lesson=><button key={lesson.id} type="button" onClick={()=>downloadResource(lesson)} className="flex min-h-12 min-w-0 items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-left transition hover:bg-blue-100"><FileText size={17} className="shrink-0 text-blue-700"/><span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-800">{lesson.title}</span><Download size={15} className="shrink-0 text-blue-700"/></button>)}{!lessons.some(lesson=>lesson.resource_path)&&<p className="col-span-full rounded-xl border border-dashed border-slate-200 p-4 text-xs leading-5 text-slate-500">No separate lesson attachments have been added to this programme yet. Your workbook and practical assignments are available above.</p>}</div></section>
            {activeCourse && userId && <FinalProjectSubmission courseId={activeCourse} userId={userId}/>}
          </div> : busy&&!currentLesson ? <p className="py-8 text-center text-sm text-slate-500">Preparing your classroom…</p> : currentLesson ? <>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-sky-100 px-3 py-1 text-[10px] font-black tracking-wider text-sky-800">{immersive?`PAGE ${chapterIndex+1} OF ${chapterLessons.length}`:`LESSON ${currentIndex+1} OF ${lessons.length}`}</span><span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={13}/>{currentLesson.duration_minutes || 10} min</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sky-50"><div className="h-full rounded-full bg-yellow-400 transition-all duration-500" style={{width:totalLessons?(completedLessons/totalLessons*100)+'%':'0%'}}/></div>
            <div className="mt-6 flex items-center justify-between gap-2"><p className="text-[10px] font-black uppercase tracking-[0.18em] text-sky-700">{currentModule?.title||'Your lesson'}</p><button onClick={()=>setBookmarks(items=>items.includes(currentLesson.id)?items.filter(id=>id!==currentLesson.id):[...items,currentLesson.id])} className={`inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-[10px] font-black ${bookmarks.includes(currentLesson.id)?'bg-yellow-100 text-yellow-800':'bg-slate-100 text-slate-500'}`}><Bookmark size={13} fill={bookmarks.includes(currentLesson.id)?'currentColor':'none'}/>{bookmarks.includes(currentLesson.id)?'Bookmarked':'Bookmark page'}</button></div><h3 className={`mt-3 font-black leading-tight text-slate-950 ${immersive?'text-3xl sm:text-5xl':'text-xl sm:text-3xl'}`}>{currentLesson.title}</h3>
            {currentLesson.video_url&&<div className="mt-5 overflow-hidden rounded-2xl bg-slate-950"><a href={currentLesson.video_url} target="_blank" rel="noreferrer" className="flex min-h-40 items-center justify-center gap-3 bg-gradient-to-br from-slate-950 to-sky-950 p-6 text-sm font-bold text-white"><PlayCircle size={42} className="text-yellow-400"/> Open lesson video <ArrowRight size={16}/></a></div>}
            <article ref={readerPageRef} data-reader-page="true" onMouseUp={()=>{const quote=window.getSelection()?.toString().trim()||'';if(quote)setSelectedQuote(quote)}} key={immersive?currentLesson.id+'-reader-page':currentLesson.id} className={`mt-8 max-w-none break-words rounded-[28px] border px-5 py-7 shadow-sm sm:px-9 sm:py-10 ${immersive?'book-page-open mx-auto max-w-[820px] border-[#e8dfce] shadow-[0_24px_80px_rgba(0,0,0,.28)] '+(readerTheme==='night'?'bg-[#182333] text-slate-100':readerTheme==='warm'?'bg-[#f4ead8] text-[#463a2b]':'bg-[#fffdf7] text-[#293449]'):'border-transparent bg-transparent text-slate-700'} `} style={immersive?{fontSize:readerFontSize,lineHeight:1.95}:undefined}><div className={`mb-7 flex items-center justify-between gap-3 border-b pb-4 text-[10px] font-black uppercase tracking-[0.18em] ${immersive?'border-current/15 opacity-70':'border-sky-100 text-sky-700'}`}><span className="inline-flex items-center gap-2"><BookOpen size={15}/> {immersive?'Reading page':'What you will learn'}</span>{immersive&&<span className="font-semibold tracking-widest">PAGE {chapterIndex+1} / {chapterLessons.length}</span>}</div><div className={immersive?'reader-prose':''}><LessonMarkdown content={getLearnerLessonContent(currentLesson.content) || 'This lesson is being prepared. Please check back soon.'}/></div><LessonPractice lessonTitle={currentLesson.title}/>{immersive&&<div className="mt-10 flex items-center justify-between border-t border-current/15 pt-4 text-[10px] font-semibold tracking-widest opacity-55"><span>IMPERIAL ENTERPRISE ACADEMY</span><span>{currentModule?.title||'LESSON'}</span></div>}</article>
            {immersive && (
              <section className="mx-auto mt-5 w-full max-w-[820px] rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-sky-200">Your reading desk</p>
                    <p className="mt-1 text-xs text-white/70">Select a passage in the book to highlight it or attach a private note.</p>
                  </div>
                  <button type="button" onClick={() => setShowReaderNotes(v => !v)} className="rounded-full bg-white/10 px-3 py-2 text-[10px] font-bold">{showReaderNotes ? 'Hide saved items' : 'Show saved items'}</button>
                </div>
                {selectedQuote && (
                  <div className="mt-3 rounded-xl border border-yellow-300/30 bg-yellow-300/10 p-3">
                    <p className="text-xs italic leading-6 text-yellow-50">“{selectedQuote}”</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => saveReaderAnnotation('highlight')} className="rounded-full bg-yellow-400 px-4 py-2 text-[10px] font-black text-slate-950">Highlight passage</button>
                      <button type="button" onClick={() => setShowReaderNotes(true)} className="rounded-full bg-white/10 px-4 py-2 text-[10px] font-bold">Add personal note</button>
                    </div>
                    <textarea value={noteDraft} onChange={event => setNoteDraft(event.target.value)} placeholder="Write your own note about this passage…" rows={2} className="mt-3 w-full rounded-xl border border-white/10 bg-slate-900/70 p-3 text-xs text-white placeholder:text-slate-400" />
                    <button type="button" onClick={() => saveReaderAnnotation('note')} className="mt-2 rounded-full bg-sky-400 px-4 py-2 text-[10px] font-black text-slate-950">Save personal note</button>
                  </div>
                )}
                {showReaderNotes && (
                  <div className="mt-3 space-y-3">
                    <div>
                      <p className="mb-2 text-[9px] font-black uppercase tracking-wider text-sky-200">Bookmarks in this course</p>
                      <div className="flex flex-wrap gap-2">
                        {lessons.filter(lesson => bookmarks.includes(lesson.id)).map(lesson => <button key={lesson.id} type="button" onClick={() => selectLesson(lesson.id)} className={`rounded-full px-3 py-2 text-[10px] font-bold ${lesson.id === currentLesson.id ? 'bg-yellow-400 text-slate-950' : 'bg-white/10 text-white'}`}>{lesson.title}</button>)}
                        {!lessons.some(lesson => bookmarks.includes(lesson.id)) && <span className="text-[10px] text-white/50">No bookmarks in this course yet.</span>}
                      </div>
                    </div>
                    <div className="space-y-2">
                      {readerNotes.filter(item => item.lesson_id === currentLesson.id).map(item => (
                        <div key={item.id} className="rounded-xl bg-white/10 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9px] font-black uppercase tracking-wider text-yellow-300">{item.kind === 'highlight' ? 'Highlighted passage' : 'Personal note'}</span>
                            <button type="button" onClick={() => setReaderNotes(items => items.filter(note => note.id !== item.id))} className="text-[10px] text-white/60 underline">Remove</button>
                          </div>
                          <p className="mt-2 text-xs italic leading-5 text-white/90">“{item.quote}”</p>
                          {item.body && <p className="mt-2 border-l-2 border-sky-300 pl-3 text-xs leading-5 text-sky-100">{item.body}</p>}
                        </div>
                      ))}
                      {readerNotes.filter(item => item.lesson_id === currentLesson.id).length === 0 && <p className="rounded-xl bg-white/5 p-3 text-xs text-white/60">No saved highlights or notes for this lesson yet.</p>}
                    </div>
                  </div>
                )}
              </section>
            )}
            {!isPreview && currentLesson.resource_path&&<button onClick={()=>downloadResource(currentLesson)} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-sky-50 px-4 text-xs font-black text-sky-800"><Download size={16}/> Download lesson resource</button>}
            <div className="sticky bottom-20 z-20 mt-8 flex items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-white/95 p-3 shadow-lg shadow-sky-950/10 backdrop-blur"><button disabled={currentIndex<=0} onClick={()=>selectLesson(lessons[currentIndex-1]?.id??null)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 px-3 text-xs font-bold text-slate-600 disabled:opacity-40"><ArrowLeft size={14}/> Previous</button>{isPreview?<span className="rounded-full bg-sky-50 px-3 py-2 text-[10px] font-bold text-sky-700">Preview only · enrol to track progress</span>:<button onClick={markComplete} disabled={busy||completedSet.has(currentLesson.id)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-yellow-400 px-3 text-xs font-black text-slate-950 disabled:opacity-60">{completedSet.has(currentLesson.id)?<CheckCircle2 size={15}/>:<CheckCircle2 size={15}/>} {completedSet.has(currentLesson.id)?'Completed':'Mark complete'}</button>}<button disabled={currentIndex<0||currentIndex>=lessons.length-1||(!isPreview&&!completedSet.has(currentLesson.id))} title={!isPreview&&!completedSet.has(currentLesson.id)?"Mark this lesson complete to continue":"Next lesson"} onClick={()=>selectLesson(lessons[currentIndex+1]?.id??null)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-950 px-3 text-xs font-bold text-white disabled:opacity-40">Next <ArrowRight size={14}/></button></div>
          </> : <div className="py-10 text-center"><BookOpen size={30} className="mx-auto text-sky-600"/><p className="mt-3 font-bold text-slate-950">Course content is being prepared</p><p className="mt-1 text-xs text-slate-500">Check back soon for your first lesson.</p></div>}
        </div>
      </section>
      <aside className={`min-w-0 rounded-3xl border border-sky-100 bg-white p-4 sm:p-5 ${immersive?'hidden':''}`}><div className="flex items-center justify-between"><div><h3 className="font-black text-slate-950">Course curriculum</h3><p className="mt-1 text-[10px] text-slate-400">{modules.length} modules · {lessons.length} lessons</p></div><LibraryBig className="text-sky-600"/></div><div className="mt-4 space-y-3">{modules.map(module=><div key={module.id} className="overflow-hidden rounded-2xl border border-slate-100"><button onClick={()=>setOpenModules(items=>items.includes(module.id)?items.filter(id=>id!==module.id):[...items,module.id])} className="flex min-h-12 w-full items-center justify-between gap-2 bg-sky-50 px-3 text-left"><span className="text-xs font-black text-slate-900">{module.position}. {module.title}</span><ChevronDown size={16} className={`shrink-0 transition ${openModules.includes(module.id)?'rotate-180':''}`}/></button>{openModules.includes(module.id)&&<div className="space-y-1 p-2">{lessons.filter(l=>l.module_id===module.id).map(lesson=><button key={lesson.id} onClick={()=>{if(!isLessonLocked(lesson))selectLesson(lesson.id)}} disabled={isLessonLocked(lesson)} title={isLessonLocked(lesson)?"Complete earlier lessons to unlock this lesson":lesson.title} className={"flex min-h-11 w-full items-start gap-2 rounded-xl p-2.5 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-40 "+(activeLesson===lesson.id?"bg-yellow-100 font-black text-slate-950":"text-slate-600 hover:bg-sky-50")}><span className="mt-0.5 shrink-0">{isLessonLocked(lesson)?<LockKeyhole size={15} className="text-slate-400"/>:completedSet.has(lesson.id)?<CheckCircle2 size={15} className="text-emerald-600"/>:<PlayCircle size={15} className="text-sky-600"/>}</span><span className="min-w-0 leading-5">{lesson.title}</span></button>)}</div>}</div>)}</div></aside>
    </div>
    {!isPreview && <QuizPlayer moduleIds={quizReadyModuleIds}/>}
    {notice&&<p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}

    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">COURSES AVAILABLE TO YOU</p><h3 className="mt-1 text-lg font-black text-slate-950">Find your next skill</h3></div><label className="relative"><Search size={15} className="absolute left-3 top-3.5 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses" className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-3 text-xs sm:w-64"/></label></div><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filteredAvailable.map((course,index)=><article key={course.id} className="overflow-hidden rounded-2xl border border-sky-100"><div className="h-28"><img src={['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80','https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=700&q=80','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=700&q=80'][index%3]} alt="" className="h-full w-full object-cover"/></div><div className="p-4"><p className="text-[9px] font-black tracking-wider text-sky-700">{course.category}</p><h4 className="mt-1 min-h-10 text-sm font-black text-slate-950">{course.title}</h4><p className="mt-2 line-clamp-3 min-h-12 text-xs leading-5 text-slate-600">{course.description||'Explore practical lessons and build a useful new skill.'}</p><p className="mt-2 text-xs font-bold text-slate-600"><span>KSh {course.price_kes.toLocaleString('en-KE')}</span></p><div className="mt-3 grid grid-cols-2 gap-2"><button onClick={()=>showCourseDetails(course)} className="min-h-10 rounded-full border border-sky-200 bg-sky-50 px-2 text-[10px] font-black text-sky-800">Course details</button><button onClick={()=>setPaymentCourse(course.id)} className="min-h-10 rounded-full bg-yellow-400 px-2 text-[10px] font-black text-slate-950">Enrol with M-Pesa</button></div></div></article>)}{filteredAvailable.length===0&&<p className="text-xs text-slate-500">No additional published courses found.</p>}</div></section>
  </div>

  const completedInProgrammes = progress.filter(item=>libraryLessons.some(lesson=>lesson.id===item.lesson_id)).length
  const totalProgrammeLessons = libraryLessons.length
  const overallProgress = totalProgrammeLessons ? Math.round(completedInProgrammes/totalProgrammeLessons*100) : 0
  const growthSections: Record<string, { tab: 'studio' | 'portfolio' | 'challenge' | 'peer' | 'badges'; title: string; description: string }> = {
    practice: { tab: 'studio', title: 'Practice Studio', description: 'Build confidence by applying what you learn to realistic everyday, work and business tasks.' },
    portfolio: { tab: 'portfolio', title: 'Practice Portfolio', description: 'Save examples of your work, the skills you used and the outcomes you achieved. Your evidence stays linked to your learner account.' },
    mission: { tab: 'challenge', title: 'Weekly Mission', description: 'Choose one focused task, complete it in the real world and record your progress for this week.' },
    peer: { tab: 'peer', title: 'Peer Circle', description: 'Share ideas, ask questions and learn with other Academy learners in a respectful community.' },
    badges: { tab: 'badges', title: 'Skill Badges', description: 'See the milestones you have earned through lessons, practice, portfolio work and weekly missions.' },
  }
  const growthPage = growthSections[section]
  if (initialLoading) return <section className="learner-dashboard-v2 mt-4 space-y-5" aria-live="polite" aria-busy="true">
    <div className="rounded-[28px] bg-[#10234B] p-7 text-white sm:p-10"><p className="text-xs font-bold tracking-widest text-blue-200">IMPERIAL ENTERPRISE ACADEMY</p><h1 className="mt-3 text-2xl font-black sm:text-3xl">Preparing your learning space</h1><p className="mt-2 text-sm text-blue-100">We are securely loading your courses and saved progress.</p><div className="mt-6 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full w-1/3 animate-pulse rounded-full bg-[#FFD66B]"/></div></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(item=><div key={item} className="h-32 animate-pulse rounded-2xl border border-slate-100 bg-white"/>)}</div>
  </section>
  const loadNotice = error ? <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"><p>{error}</p><button type="button" onClick={()=>window.location.reload()} className="min-h-10 shrink-0 rounded-full bg-[#1746D1] px-5 text-xs font-bold text-white">Retry learning space</button></div> : null
  const learnerPageImages: Record<string, string> = {
    practice: '/images/Gemini_Generated_Image (1).jpeg',
    portfolio: '/images/Gemini_Generated_Image (2).jpeg',
    mission: '/images/Gemini_Generated_Image (3).jpeg',
    peer: '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
    badges: '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg',
  }
  if (growthPage) return <div className="learner-dashboard-v2 mt-4 space-y-5">
    {loadNotice}
    <header className="academy-learner-page-intro">
      <img src={learnerPageImages[section] || '/images/Gemini_Generated_Image (2).jpeg'} alt="" aria-hidden="true" className="academy-learner-page-image"/>
      <div className="academy-learner-page-shade" aria-hidden="true"/>
      <div className="academy-learner-page-copy">
        <p className="text-[10px] font-black tracking-[0.2em]">IMPERIAL ENTERPRISE ACADEMY · LEARNER SPACE</p>
        <h1>{growthPage.title}</h1>
        <p>{growthPage.description}</p>
        <div className="academy-learner-page-points"><span><CheckCircle2 size={15}/> Practical learning</span><span><Sparkles size={15}/> Progress at your pace</span></div>
      </div>
      <span className="academy-learner-page-index">LEARN <i>•</i> APPLY <i>•</i> GROW</span>
    </header>
    <LearnerGrowthHub key={section} learnerName={learnerName} completedLessons={completedInProgrammes} totalLessons={totalProgrammeLessons} userId={userId} canParticipate={enrollments.length > 0} activeTab={growthPage.tab} showTabs={false}/>
  </div>
  return <div className="learner-dashboard-v2 mt-4 space-y-7">
    {loadNotice}
    <section className="learner-command-hero relative isolate overflow-hidden rounded-[30px] text-white">
      <img src="/images/Gemini_Generated_Image.jpeg" alt="African professionals learning and collaborating in a modern workspace" className="absolute inset-0 -z-20 h-full w-full object-cover" onError={(event)=>{event.currentTarget.onerror=null;event.currentTarget.src="/images/Gemini_Generated_Image%20(1).jpeg"}}/>
      <div className="learner-command-overlay absolute inset-0 -z-10"/>
      <div className="learner-command-orbit learner-command-orbit-one" aria-hidden="true"/>
      <div className="learner-command-orbit learner-command-orbit-two" aria-hidden="true"/>
      <div className="relative grid min-h-[330px] items-center gap-7 p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_260px] lg:p-11">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[9px] font-black tracking-[0.2em] text-blue-100 backdrop-blur"><Sparkles size={13}/> YOUR PERSONAL LEARNING SPACE</span>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FFD66B]">A little progress every day adds up</p>
          <h2 className="mt-2 max-w-xl text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-[46px]">Your next big thing starts with <span className="text-[#FFD66B]">one lesson.</span></h2>
          <p className="mt-3 max-w-lg text-xs leading-6 text-blue-50/80 sm:text-sm">{learnerName}, this is your space to learn, experiment and turn new knowledge into real-world confidence.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {enrollments.length>0 ? <button onClick={()=>openCourse((enrollments.find(item=>item.course_id===[...progress].sort((a,b)=>new Date(b.completed_at).getTime()-new Date(a.completed_at).getTime()).map(item=>libraryLessons.find(lesson=>lesson.id===item.lesson_id)?.course_id).find(Boolean))??enrollments[0]).course_id,true)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFD66B] px-5 text-xs font-black text-[#10234B] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-white">Continue learning <ArrowRight size={16}/></button> : <a href="/programmes" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFD66B] px-5 text-xs font-black text-[#10234B] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-white">Explore programmes <ArrowRight size={16}/></a>}
            <span className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-[10px] font-bold text-white backdrop-blur"><CheckCircle2 size={14} className="text-[#FFD66B]"/> Learn at your own pace</span>
          </div>
        </div>
        <div className="learner-hero-progress relative rounded-[24px] border border-white/20 bg-[#071827]/65 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between gap-2"><span className="text-[9px] font-black tracking-[0.18em] text-blue-100/75">YOUR MOMENTUM</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[8px] font-black text-emerald-200">IN MOTION</span></div>
          <div className="relative mx-auto mt-5 flex h-32 w-32 items-center justify-center rounded-full" style={{background:'conic-gradient(#FFD66B '+overallProgress+'%,rgba(255,255,255,.14) 0)'}}>
            <div className="flex h-[108px] w-[108px] flex-col items-center justify-center rounded-full bg-[#10234B]"><strong className="text-3xl font-black text-white">{overallProgress}%</strong><span className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-blue-100/65">Progress</span></div>
          </div>
          <p className="mt-4 text-center text-xs font-bold text-white">{completedInProgrammes} lessons completed</p>
          <p className="mt-1 text-center text-[10px] leading-5 text-blue-100/65">{totalProgrammeLessons>0 ? 'Keep building on the work you have started.' : 'Your first learning milestone is waiting.'}</p>
        </div>
      </div>
      <div className="learner-hero-footer relative grid grid-cols-3 border-t border-white/15 bg-[#071827]/45 backdrop-blur sm:grid-cols-4">
        <div className="px-4 py-4 text-center"><strong>{enrollments.length}</strong><span>Programmes</span></div>
        <div className="border-l border-white/10 px-3 py-4 text-center"><strong>{completedInProgrammes}</strong><span>Lessons done</span></div>
        <div className="border-l border-white/10 px-3 py-4 text-center"><strong>{certificates.length}</strong><span>Certificates</span></div>
        <div className="hidden border-l border-white/10 px-3 py-4 text-center sm:block"><strong>{upcoming.length}</strong><span>Live sessions</span></div>
      </div>
    </section>
    {notice&&<p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}{error&&<p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
    <AIChallenge />
    <section className="learner-quick-launch rounded-[28px] border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-[.2em] text-blue-700">YOUR NEXT MOVE</p><h3 className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">Learn it. Try it. Make it yours.</h3><p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500">Your personal toolkit for turning lessons into practical skills, visible progress and work you can be proud of.</p></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-black text-blue-700">LEARNER TOOLKIT</span></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {([{id:'practice',title:'Practice Studio',desc:'Experiment with guided activities.',icon:WandSparkles,accent:'blue'},{id:'portfolio',title:'Practice Portfolio',desc:'Save and showcase your work.',icon:BriefcaseBusiness,accent:'violet'},{id:'mission',title:'Weekly Mission',desc:'Put one skill into action.',icon:Target,accent:'amber'},{id:'peer',title:'Peer Circle',desc:'Share ideas and learn together.',icon:Users,accent:'emerald'},{id:'badges',title:'Skill Badges',desc:'Celebrate your milestones.',icon:Trophy,accent:'rose'}] as const).map(item=>{const Icon=item.icon;return <button key={item.id} type="button" onClick={()=>onNavigate?.(item.id)} className="learner-quick-card group flex min-h-[150px] flex-col rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 text-left transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white"><Icon size={19}/></span><span className="mt-4 text-sm font-black text-slate-900">{item.title}</span><span className="mt-1 text-[11px] leading-5 text-slate-500">{item.desc}</span><span className="mt-auto flex items-center gap-1 pt-3 text-[10px] font-black text-blue-700">Open page <ArrowRight size={13}/></span></button>})}
      </div>
    </section>
    <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">PICK UP WHERE YOU LEFT OFF</p><h3 className="mt-1 text-lg font-black text-slate-950">Continue learning</h3></div><div className="rounded-xl bg-yellow-100 p-2 text-yellow-700"><PlayCircle size={20}/></div></div>{enrollments.length>0?<div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center"><div className="h-28 w-full overflow-hidden rounded-2xl sm:w-36"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80" alt="Online learning on a laptop" className="h-full w-full object-cover"/></div><div className="min-w-0 flex-1"><p className="font-extrabold text-slate-950">{(enrollments.find(item=>item.course_id===[...progress].sort((a,b)=>new Date(b.completed_at).getTime()-new Date(a.completed_at).getTime()).map(item=>libraryLessons.find(lesson=>lesson.id===item.lesson_id)?.course_id).find(Boolean))??enrollments[0]).courses?.title||'Your active course'}</p><p className="mt-1 text-xs text-slate-500">Resume the programme where you most recently completed a lesson.</p><button onClick={()=>openCourse((enrollments.find(item=>item.course_id===[...progress].sort((a,b)=>new Date(b.completed_at).getTime()-new Date(a.completed_at).getTime()).map(item=>libraryLessons.find(lesson=>lesson.id===item.lesson_id)?.course_id).find(Boolean))??enrollments[0]).course_id,true)} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-sky-500 px-4 text-xs font-black text-slate-950">Resume course <ArrowRight size={14}/></button></div></div>:<p className="mt-4 text-xs leading-6 text-slate-500">Your enrolled programmes will appear here. Explore the course library below to find your next skill.</p>}</div>
      <div className="grid gap-3"><div className="rounded-3xl bg-yellow-300 p-5 text-slate-950"><div className="flex items-center justify-between"><p className="text-[10px] font-black tracking-[0.18em]">YOUR MILESTONES</p><Award size={22}/></div><p className="mt-3 text-3xl font-black">{progress.filter(item=>libraryLessons.some(lesson=>lesson.id===item.lesson_id)).length}</p><p className="text-xs font-bold">Lessons completed in your programmes</p><p className="mt-3 text-[11px] leading-5 text-slate-800">Every completed lesson builds momentum. Keep going — your next milestone is closer than you think.</p></div><div className="rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-5"><div className="flex items-center justify-between"><p className="text-[10px] font-black tracking-[0.18em] text-orange-800">LEARNING STREAK</p><Sparkles size={21} className="text-orange-600"/></div><p className="mt-2 text-3xl font-black text-slate-950">{learningStreak} <span className="text-sm">day{learningStreak===1?'':'s'}</span></p><p className="mt-1 text-[11px] leading-5 text-slate-600">{learningStreak ? 'You are building a learning habit. Complete a lesson tomorrow to keep it going.' : 'Complete a lesson today to start your learning streak.'}</p></div></div>
    </section>
    {bundleReady&&!ownsAllBundleCourses&&<section className="relative overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-[#101D36] via-[#172B4D] to-[#244A7D] p-5 text-white shadow-lg sm:p-7"><div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-300/10 blur-2xl"/><div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="max-w-2xl"><span className="inline-flex rounded-full bg-amber-300/15 px-3 py-1 text-[9px] font-black tracking-[0.18em] text-amber-200">BEST VALUE · COMPLETE LEARNING BUNDLE</span><h3 className="mt-3 text-2xl font-black sm:text-3xl">Unlock all 7 Academy courses</h3><p className="mt-2 text-sm leading-6 text-blue-100">One payment gives you access to every published self-paced course, from everyday AI skills and ChatGPT to digital marketing, website building and prompt engineering.</p><p className="mt-3 text-xs font-semibold text-blue-100">7 courses · Learn at your own pace · Automatic enrolment after verified payment</p><div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-3xl font-black text-amber-300">KSh 8,499</span><span className="text-xs text-blue-200 line-through">KSh 15,493 separately</span><span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-black text-emerald-200">SAVE KSh 6,994</span></div></div><div className="relative shrink-0"><button type="button" onClick={()=>setPaymentCourse('all-courses-bundle')} className="min-h-12 rounded-full bg-amber-300 px-6 py-3 text-sm font-black text-slate-950 shadow-md transition hover:bg-amber-200">Get the complete bundle <ArrowRight size={16} className="ml-2 inline"/></button><p className="mt-2 text-center text-[10px] text-blue-200">Secure M-Pesa checkout</p></div></div></section>}
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">YOUR NEXT LEARNING PATH</p><h3 className="mt-1 text-lg font-black text-slate-950">Recommended for you</h3><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">A few thoughtful next steps based on the programmes you are taking and the skills you have started building.</p></div>
        <span className="rounded-full bg-yellow-100 px-3 py-1.5 text-[10px] font-black text-yellow-900"><Sparkles size={12} className="mr-1 inline"/> PERSONAL LEARNING PICKS</span>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {currentLearningCourse&&<article className="overflow-hidden rounded-2xl border border-sky-200 bg-sky-50/70">
          <div className="relative h-32 overflow-hidden"><img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" alt="Learner continuing an online course" className="h-full w-full object-cover"/><span className="absolute left-3 top-3 rounded-full bg-yellow-300 px-2.5 py-1 text-[9px] font-black text-slate-950">YOUR CURRENT PATH</span></div>
          <div className="p-4"><p className="text-[9px] font-black tracking-wider text-sky-700">KEEP YOUR MOMENTUM</p><h4 className="mt-1 text-sm font-black text-slate-950">{currentLearningCourse.courses?.title||'Your active programme'}</h4><p className="mt-2 min-h-10 text-xs leading-5 text-slate-600">Pick up from your latest learning activity and keep moving towards your next milestone.</p><button onClick={()=>openCourse(currentLearningCourse.course_id,true)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 text-xs font-black text-white">Continue learning <ArrowRight size={14}/></button></div>
        </article>}
        {recommendedCourses.map((course,index)=><article key={course.id} className="overflow-hidden rounded-2xl border border-sky-100 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-sky-950/5">
          <div className="relative h-32 overflow-hidden"><img src={['https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80','https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80'][index%3]} alt={course.title+' learning programme'} className="h-full w-full object-cover"/><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-black text-sky-800">{learnerInterestCategories.includes(course.category)?'BUILDS ON YOUR INTERESTS':'EXPLORE A NEW SKILL'}</span></div>
          <div className="p-4"><p className="text-[9px] font-black tracking-wider text-sky-700">{course.category}</p><h4 className="mt-1 min-h-10 text-sm font-black text-slate-950">{course.title}</h4><p className="mt-2 min-h-10 text-xs leading-5 text-slate-600">{course.description||'Explore practical lessons and build a useful new skill.'}</p><p className="mt-3 text-xs font-black text-slate-800">KSh {course.price_kes.toLocaleString('en-KE')}</p><div className="mt-3 grid grid-cols-2 gap-2"><button onClick={()=>showCourseDetails(course)} className="min-h-10 rounded-full border border-sky-200 bg-sky-50 px-2 text-[10px] font-black text-sky-800">Course details</button><button onClick={()=>setPaymentCourse(course.id)} className="min-h-10 rounded-full bg-yellow-400 px-2 text-[10px] font-black text-slate-950">Enrol with M-Pesa</button></div></div>
        </article>)}
        {!currentLearningCourse&&recommendedCourses.length===0&&<p className="col-span-full rounded-2xl border border-dashed border-sky-200 bg-sky-50 p-5 text-xs leading-6 text-slate-600">New programme recommendations will appear here as courses are published.</p>}
      </div>
    </section>
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">RECENT ACTIVITY</p><h3 className="mt-1 text-lg font-black text-slate-950">Your learning timeline</h3></div><CalendarDays className="text-sky-600"/></div><div className="mt-4 space-y-3">{recentActivity.map(item=><div key={item.lesson_id} className="flex items-start gap-3"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 size={16}/></span><div className="min-w-0 flex-1 border-b border-slate-100 pb-3"><p className="text-xs font-bold text-slate-900">{item.title}</p><p className="mt-1 text-[10px] text-slate-500">Lesson completed · {new Date(item.completed_at).toLocaleString()}</p></div></div>)}{recentActivity.length===0&&<p className="rounded-2xl bg-sky-50 p-4 text-xs leading-6 text-slate-500">Your completed lessons will appear here as you make progress.</p>}</div></section>
    <section><div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">YOUR PROGRAMMES</p><h3 className="mt-1 text-lg font-black text-slate-950">My course library</h3></div><span className="rounded-full bg-sky-100 px-3 py-1 text-[10px] font-black text-sky-800">{enrollments.length} enrolled</span></div><div className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3">{enrollments.map((item,index)=>{const courseLessons=libraryLessons.filter(l=>l.course_id===item.course_id);const pct=courseLessons.length?Math.round(courseLessons.filter(l=>completedSet.has(l.id)).length/courseLessons.length*100):0;return <article key={item.course_id} className="w-[270px] shrink-0 snap-start overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm"><div className="relative h-32"><img src={['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80','https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=700&q=80','https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=700&q=80'][index%3]} alt="" className="h-full w-full object-cover"/><span className="absolute right-3 top-3 rounded-full bg-yellow-400 px-2 py-1 text-[9px] font-black uppercase text-slate-950">{item.status}</span></div><div className="p-4"><h4 className="line-clamp-2 min-h-10 text-sm font-black text-slate-950">{item.courses?.title||'Course'}</h4><div className="mt-3 flex justify-between text-[10px] font-bold text-slate-500"><span>Learning progress</span><span>{pct}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-sky-50"><div className="h-full rounded-full bg-sky-500 transition-all" style={{width:pct+'%'}}/></div><button onClick={()=>openCourse(item.course_id,true)} className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-xs font-black text-white">Resume learning <ArrowRight size={14}/></button></div></article>})}{enrollments.length===0&&<div className="w-full rounded-2xl border border-dashed border-sky-200 bg-white p-6 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1746D1]"><BookOpen size={22}/></div><h4 className="mt-3 text-sm font-black text-slate-950">Your learning journey starts here</h4><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-500">You do not have an active programme yet. Explore the Academy catalogue and choose a practical course to get started.</p><a href="/programmes" className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1746D1] px-5 text-xs font-black text-white">Explore programmes <ArrowRight size={14}/></a></div>}</div></section>
    <section className="grid gap-5 xl:grid-cols-2">
      <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><CalendarDays className="text-sky-600"/><h3 className="font-black text-slate-950">Upcoming live sessions</h3></div><div className="mt-4 space-y-3">{upcoming.map(item=><div key={item.id} className="rounded-2xl bg-sky-50 p-4"><p className="font-bold text-slate-950">{item.title}</p><p className="mt-1 text-xs text-slate-500">{new Date(item.starts_at).toLocaleString()}</p><p className="mt-1 text-xs text-slate-500">{enrollments.find(e=>e.course_id===item.course_id)?.courses?.title}</p>{item.meeting_url&&<a href={item.meeting_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-full bg-sky-500 px-4 text-[10px] font-black text-slate-950"><Video size={14}/> Join session</a>}</div>)}{upcoming.length===0&&<p className="py-4 text-xs text-slate-500">No upcoming live sessions have been scheduled for your courses yet.</p>}</div></div>
      <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center gap-2"><Award className="text-yellow-600"/><h3 className="font-black text-slate-950">My certificates</h3></div><div className="mt-4 space-y-3">{certificateEligibility.filter(item=>!certificates.some(cert=>cert.course_id===item.course_id)).map(item=><div key={item.course_id} className="rounded-2xl border border-sky-100 bg-sky-50 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-black text-slate-950">{availableCourses.find(c=>c.id===item.course_id)?.title||enrollments.find(e=>e.course_id===item.course_id)?.courses?.title||'Your programme'}</p><span className={item.eligible?'rounded-full bg-emerald-100 px-3 py-1 text-[9px] font-black text-emerald-800':'rounded-full bg-amber-100 px-3 py-1 text-[9px] font-black text-amber-800'}>{item.eligible?'READY FOR REVIEW':'IN PROGRESS'}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-600">Lessons {item.lessons_completed}/{item.lessons_total} · Quizzes {item.quizzes_passed}/{item.quizzes_required}{item.project_required?' · Final project '+(item.project_passed?'approved':'pending'):''}</p><p className="mt-1 text-[10px] text-slate-500">{item.eligible?'All learning requirements are complete. The Academy team can now review certificate issuance.':'Complete the outstanding requirements to qualify for your certificate.'}</p></div>)}{certificates.map(cert=><div key={cert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-yellow-50 p-4"><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-950">{availableCourses.find(c=>c.id===cert.course_id)?.title||enrollments.find(e=>e.course_id===cert.course_id)?.courses?.title||'Academy programme'}</p><p className="mt-1 text-[10px] text-slate-500">{cert.certificate_code}</p><a href={`/verify-certificate?code=${encodeURIComponent(cert.certificate_code)}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-[10px] font-bold text-sky-700 underline">Public verification link</a></div><button onClick={()=>printCertificate(cert)} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-yellow-400 px-3 text-[10px] font-black text-slate-950"><Download size={13}/> Print</button></div>)}{certificates.length===0&&<p className="py-4 text-xs text-slate-500">Certificates issued by the Academy will appear here.</p>}</div></div>
    </section>
    <LearnerResourceLibrary />
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">DOWNLOADS & HANDOUTS</p><h3 className="mt-1 font-black text-slate-950">Resource library</h3></div><LibraryBig className="text-sky-600"/></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{resourceLessons.map(lesson=><button key={lesson.id} onClick={()=>{const match=lessons.find(l=>l.id===lesson.id); if(match) downloadResource(match); else if(supabase && lesson.resource_path) supabase.storage.from('academy-private').createSignedUrl(lesson.resource_path,300).then(({data,error})=>{if(error)setError('This resource could not be opened right now. Please try again.');else if(data?.signedUrl)window.open(data.signedUrl,'_blank','noopener,noreferrer')})}} className="flex min-h-12 min-w-0 items-center gap-3 rounded-xl bg-sky-50 p-3 text-left hover:bg-sky-100"><FileText size={18} className="shrink-0 text-sky-700"/><span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-800">{lesson.title}</span><Download size={15} className="shrink-0 text-sky-700"/></button>)}{resourceLessons.length===0&&<p className="py-3 text-xs text-slate-500">Downloadable resources will appear here when attached to your lessons.</p>}</div></section>
    {payments.length>0&&<section className="rounded-3xl border border-sky-100 bg-white p-5"><h3 className="font-black text-slate-950">My payment submissions</h3><div className="mt-3 space-y-2">{payments.map(p=><div key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-sky-50 p-3"><div><p className="text-xs font-bold text-slate-950">{availableCourses.find(c=>c.id===p.course_id)?.title||'Course payment'}</p><p className="text-[10px] text-slate-500">{p.mpesa_reference||'No M-Pesa code'} · KSh {p.amount_kes.toLocaleString('en-KE')}</p></div><span className="rounded-full bg-white px-2 py-1 text-[9px] font-black uppercase text-slate-600">{p.status}</span></div>)}</div></section>}
    {detailsCourse&&createPortal(<div className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Course details"><div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-3"><div><span className="rounded-full bg-sky-100 px-3 py-1 text-[9px] font-black tracking-wider text-sky-800">{detailsCourse.category}</span><h3 className="mt-3 text-2xl font-black text-slate-950">{detailsCourse.title}</h3></div><button type="button" onClick={()=>setDetailsCourse(null)} className="rounded-full bg-slate-100 px-3 py-2 text-slate-600" aria-label="Close course details">×</button></div><p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">{detailsCourse.description||'A practical learning programme designed to help you build useful skills through guided lessons and real-world activities.'}</p><div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50 p-4"><div className="flex items-center justify-between gap-3"><h4 className="text-sm font-black text-slate-950">What you'll learn</h4><span className="text-[10px] font-bold text-sky-700">{courseOutline.reduce((sum,item)=>sum+item.lessonCount,0)} lessons</span></div>{detailsLoading?<p className="mt-3 text-xs text-slate-500">Loading course outline…</p>:courseOutline.length>0?<div className="mt-3 space-y-2">{courseOutline.map((module,index)=><div key={module.id} className="rounded-xl bg-white p-3"><p className="text-xs font-bold text-slate-900">{index+1}. {module.title}</p>{module.description&&<p className="mt-1 text-[10px] leading-5 text-slate-500">{module.description}</p>}<p className="mt-1 text-[10px] font-semibold text-sky-700">{module.lessonCount} lessons{module.minutes>0?' · '+module.minutes+' min':''}</p></div>)}</div>:<p className="mt-3 text-xs leading-5 text-slate-500">The course outline is being prepared. You can still enrol to access the published learning material.</p>}</div><div className="mt-5 rounded-2xl bg-slate-950 p-4 text-white"><p className="text-[9px] font-black tracking-widest text-sky-200">COURSE INVESTMENT</p><p className="mt-1 text-2xl font-black text-yellow-300">KSh {detailsCourse.price_kes.toLocaleString('en-KE')}</p><p className="mt-1 text-[10px] text-slate-300">Secure checkout through M-Pesa. Your course unlocks after payment confirmation.</p></div><div className="mt-5 grid gap-2 sm:grid-cols-2">{previewCourseIds.includes(detailsCourse.id)&&<button onClick={()=>{const id=detailsCourse.id;setDetailsCourse(null);openPreview(id)}} className="min-h-12 rounded-full border border-sky-200 bg-sky-50 px-4 text-xs font-black text-sky-800">Preview sample lessons</button>}<button onClick={()=>{const id=detailsCourse.id;setDetailsCourse(null);setPaymentCourse(id)}} className="min-h-12 rounded-full bg-yellow-400 px-4 text-xs font-black text-slate-950">Enrol with M-Pesa</button></div></div></div>,document.body)}
    {paymentCourse && createPortal(
      <div className="fixed inset-0 z-[9999] grid place-items-center overflow-y-auto bg-slate-950/75 p-3 backdrop-blur-sm [padding-top:max(12px,env(safe-area-inset-top))] [padding-bottom:max(12px,env(safe-area-inset-bottom))]" role="dialog" aria-modal="true" aria-label="Secure M-Pesa checkout">
        <div className="my-auto max-h-[min(92dvh,760px)] w-full max-w-md overflow-y-auto overscroll-contain rounded-[28px] bg-white p-5 shadow-2xl sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-[9px] font-black tracking-wider text-emerald-800">SECURE CHECKOUT</span>
              <h3 className="mt-3 text-xl font-black text-slate-950">{isBundlePayment ? 'Unlock your complete Academy bundle' : "You're one step away."}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">{isBundlePayment ? 'All 7 published self-paced courses' : availableCourses.find(c => c.id === paymentCourse)?.title}</p>
            </div>
            <button type="button" onClick={() => setPaymentCourse(null)} className="rounded-full bg-slate-100 p-2 text-slate-600" aria-label="Close checkout">×</button>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-950 p-4 text-white">
            <div>
              <p className="text-[9px] font-black tracking-widest text-sky-200">{isBundlePayment ? 'COMPLETE BUNDLE PRICE' : "TODAY'S COURSE PRICE"}</p>
              <p className="mt-1 text-2xl font-black text-yellow-300">KSh {(isBundlePayment ? ALL_COURSE_BUNDLE_PRICE : (availableCourses.find(c => c.id === paymentCourse)?.price_kes ?? 0)).toLocaleString('en-KE')}</p>
            </div>
          </div>
          <StkCheckout
            courseId={isBundlePayment ? bundleAnchorCourseId : (paymentCourse ?? bundleAnchorCourseId)}
            amount={isBundlePayment ? ALL_COURSE_BUNDLE_PRICE : (availableCourses.find(c => c.id === paymentCourse)?.price_kes ?? 0)}
            bundleCode={isBundlePayment ? ALL_COURSE_BUNDLE_CODE : undefined}
            onPaid={async () => {
              const { data } = await supabase!.from('course_enrollments').select('course_id,status,courses(id,title,description,price_kes)').eq('user_id', userId).in('status', ['active', 'completed'])
              setEnrollments((data ?? []) as unknown as Enrollment[])
              const { data: paymentData } = await supabase!.from('payments').select('id,course_id,amount_kes,mpesa_reference,status,submitted_at').eq('user_id', userId).order('submitted_at', { ascending: false })
              setPayments((paymentData ?? []) as typeof payments)
            }}
            onOpenCourse={() => {
              const id = isBundlePayment ? bundleAnchorCourseId : paymentCourse
              setPaymentCourse(null)
              if (id) openCourse(id)
            }}
          />
        </div>
      </div>,
      document.body
    )}
  </div>
}
