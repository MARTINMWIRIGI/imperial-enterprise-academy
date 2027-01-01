import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowRight, BarChart3, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Clock3, CreditCard, GraduationCap, LayoutDashboard, LibraryBig, LogIn, LogOut, Menu, PlayCircle, ShieldCheck, Sparkles, Eye, EyeOff, UserRound, Users, Settings, BookOpenCheck, X, WandSparkles, BriefcaseBusiness, Target, Trophy } from 'lucide-react'
import { supabase } from './lib/supabase'
import './learner-portal-theme.css'
import './learner-page-redesign.css'
import './learner-responsive-fixes.css'
import { MarketingPages } from './components/MarketingPages'
import { PublicFooter } from './components/PublicFooter'
const LearningManager = lazy(() => import('./components/LearningManager').then(m => ({ default: m.LearningManager })))
const AssessmentManager = lazy(() => import('./components/AssessmentManager').then(m => ({ default: m.AssessmentManager })))
const StudentLearning = lazy(() => import('./components/StudentLearning').then(m => ({ default: m.StudentLearning })))
const EnrollmentManager = lazy(() => import('./components/EnrollmentManager').then(m => ({ default: m.EnrollmentManager })))
const AdminWorkspace = lazy(() => import('./components/AdminWorkspace').then(m => ({ default: m.AdminWorkspace })))
const AdminChallengeManager = lazy(() => import('./components/AdminChallengeManager').then(m => ({ default: m.AdminChallengeManager })))
const LearningPathFinder = lazy(() => import('./components/LearningPathFinder').then(m => ({ default: m.LearningPathFinder })))
const ProjectReviewManager = lazy(() => import('./components/ProjectReviewManager').then(m => ({ default: m.ProjectReviewManager })))
const CertificateVerification = lazy(() => import('./components/CertificateVerification').then(m => ({ default: m.CertificateVerification })))
const CommunityHub = lazy(() => import('./components/CommunityHub').then(m => ({ default: m.CommunityHub })))
const FeatureFallback = () => <div className="rounded-2xl border border-blue-100 bg-white p-6 text-center text-xs font-semibold text-slate-500">Preparing your workspace…</div>

type Course = {
  category: string
  title: string
  description: string
  price: string
  format: string
  duration: string
  tag?: string
  icon: 'sparkles' | 'book' | 'marketing'
}

type Profile = { full_name: string; phone: string | null }
type Role = 'student' | 'admin'
type ManagedCourse = { id: string; title: string; slug: string; description: string; category: string; price_kes: number; delivery_type: string; status: 'draft' | 'published' | 'archived' }

const courses: Course[] = []

const programmeImageByTitle: Record<string, string> = {
  'AI Skills for Everyday Life, Work & Business': '/images/Gemini_Generated_Image.jpeg',
  'AI Productivity for Professional Work': '/images/Gemini_Generated_Image%20(1).jpeg',
  'Prompt Engineering Masterclass': '/images/Gemini_Generated_Image%20(2).jpeg',
  'AI for Entrepreneurs & SMEs': '/images/Gemini_Generated_Image%20(3).jpeg',
  'Build Websites with AI': '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
  'AI-Powered Digital Marketing for Small Business': '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg',
  'ChatGPT Mastery for Kenyan Small Business Owners': '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
}
const getProgrammeImage = (title: string) => programmeImageByTitle[title] ?? '/images/Gemini_Generated_Image.jpeg'

function CourseIcon({ type }: { type: Course['icon'] }) {
  if (type === 'book') return <BookOpen size={21} />
  if (type === 'marketing') return <GraduationCap size={21} />
  return <Sparkles size={21} />
}

function App() {
  const programmeTrackRef = useRef<HTMLDivElement | null>(null)
  const programmePauseRef = useRef(false)

  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(() => /^\/(learner|admin)(?:\/|$)/.test(window.location.pathname) ? 'signin' : null)
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<Profile>({ full_name: '', phone: '' })
  const [role, setRole] = useState<Role>('student')
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [dashboardTab, setDashboardTab] = useState('overview')
  const workspaceBasePath = role === 'admin' ? '/admin' : '/learner'
  const openWorkspace = (section = 'overview') => {
    setDashboardTab(section)
    setDashboardOpen(true)
    setAdminMenuOpen(false)
    const nextPath = `${workspaceBasePath}/${section}`
    if (window.location.pathname !== nextPath) window.history.pushState({ academyWorkspace: true }, '', nextPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const navigateWorkspace = (section: string) => { openWorkspace(section); window.dispatchEvent(new CustomEvent('academy-workspace-navigation', { detail: { section } })) }
  const [sidebarCollapsed] = useState(false)
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const [courseSearch, setCourseSearch] = useState('')
  const [courseStatus, setCourseStatus] = useState('all')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const submitNewPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password.length < 8) { setError('Your new password must be at least 8 characters.'); return }
    setAuthBusy(true)
    setError('')
    setNotice('')
    try {
      if (!supabase) throw new Error('Authentication is temporarily unavailable. Please try again later.')
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setRecoveryMode(false)
      setPassword('')
      setAuthMode(null)
      setNotice('Your password has been updated. You can now sign in with your new password.')
    } catch (err) {
      setError('We could not update your password. Please check the link and try again.')
    } finally {
      setAuthBusy(false)
    }
  }
  const sendPasswordReset = async () => {
    if (!email.trim()) {
      setError('Enter your account email address first, then choose Forgot password.')
      setNotice('')
      return
    }
    setResetBusy(true)
    setError('')
    setNotice('')
    try {
      if (!supabase) throw new Error('Authentication is temporarily unavailable. Please try again later.')
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
      if (resetError) throw resetError
      setNotice('If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.')
    } catch (err) {
      setError('We could not send the password reset email. Check the address and try again.')
    } finally {
      setResetBusy(false)
    }
  }
  const [managedCourses, setManagedCourses] = useState<ManagedCourse[]>([])
  const [publishedCourses, setPublishedCourses] = useState<{id:string;slug:string;title:string;description:string;price_kes:number;category:string;delivery_type:string}[]>([])
  useEffect(() => {
    const track = programmeTrackRef.current
    if (!track) return
    const cards = track.querySelectorAll<HTMLElement>('.academy-programme-card')
    if (cards.length < 2) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return

    const interval = window.setInterval(() => {
      if (programmePauseRef.current || document.hidden) return
      const firstCard = track.querySelector<HTMLElement>('.academy-programme-card')
      if (!firstCard) return
      const styles = window.getComputedStyle(track)
      const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0
      const step = firstCard.getBoundingClientRect().width + gap
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - step * 0.6
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' })
      }
    }, 3600)

    return () => window.clearInterval(interval)
  }, [publishedCourses.length])
  const [priceDrafts, setPriceDrafts] = useState<Record<string,string>>({})
  const [learners, setLearners] = useState<{id:string;full_name:string;phone:string|null}[]>([])
  const [courseBusy, setCourseBusy] = useState(false)
  const [courseDraft, setCourseDraft] = useState({title:'',description:'',category:'AI & DIGITAL SKILLS',price_kes:'500',delivery_type:'live'})

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.from('courses').select('id,slug,title,description,price_kes,category,delivery_type').eq('status','published').order('created_at',{ascending:false}).then(({data}) => { if(active) setPublishedCourses((data ?? []) as typeof publishedCourses) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!supabase) { setAuthReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true) }).catch(() => { setSession(null); setAuthReady(true); setError('We could not confirm your sign-in session. Please sign in again.') })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
      if (event === 'PASSWORD_RECOVERY') { setRecoveryMode(true); setAuthMode('signin'); setPassword(''); setError(''); setNotice('Choose a new password for your account.') }
      if (!nextSession) {
        setDashboardOpen(false)
        if (window.location.pathname.startsWith('/learner') || window.location.pathname.startsWith('/admin')) window.history.replaceState({}, '', '/')
        setRole('student')
        setProfile({ full_name: '', phone: '' })
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!authReady) return
    const syncWorkspaceRoute = () => {
      const parts = window.location.pathname.split('/').filter(Boolean)
      if (!['learner', 'admin'].includes(parts[0] || '')) { setDashboardOpen(false); return }
      if (!session) { window.history.replaceState({}, '', '/'); setDashboardOpen(false); setAuthMode('signin'); setNotice('Sign in to continue to your learning space.'); return }
      setDashboardTab(parts[1] === 'course' ? 'overview' : (parts[1] || 'overview'))
      setDashboardOpen(true)
    }
    syncWorkspaceRoute()
    window.addEventListener('popstate', syncWorkspaceRoute)
    return () => window.removeEventListener('popstate', syncWorkspaceRoute)
  }, [session, role, authReady])

  useEffect(() => {
    if (!dashboardOpen || !session) return
    const expectedPath = `${workspaceBasePath}/${dashboardTab}`
    if (window.location.pathname.startsWith(`${workspaceBasePath}/course/`)) return
    if (window.location.pathname !== expectedPath) window.history.replaceState({ academyWorkspace: true }, '', expectedPath)
  }, [dashboardOpen, dashboardTab, role, session])

  useEffect(() => {
    if (!supabase || !session?.user) return
    let active = true
    Promise.all([
      supabase.from('profiles').select('full_name, phone').eq('id', session.user.id).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', session.user.id).maybeSingle(),
    ]).then(([profileResult, roleResult]) => {
      if (!active) return
      if (profileResult.data) setProfile({ full_name: profileResult.data.full_name ?? '', phone: profileResult.data.phone ?? '' })
      if (roleResult.data?.role === 'admin') setRole('admin')
      else setRole('student')
      if (profileResult.error) setError('We could not load your account details. Please refresh and try again.')
      if (roleResult.error) setError('We could not load your account access. Please refresh and try again.')
    })
    return () => { active = false }
  }, [session])


  useEffect(() => {
    if (!supabase || role !== 'admin' || !session?.user) return
    let active = true
    Promise.all([
      supabase.from('courses').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, phone').order('created_at', { ascending: false }),
    ]).then(([courseResult, learnerResult]) => {
      if (!active) return
      if (courseResult.error) setError('We could not load the course list. Please try again.')
      else setManagedCourses((courseResult.data ?? []) as ManagedCourse[])
      if (learnerResult.error) setError('We could not load learner details. Please try again.')
      else setLearners(learnerResult.data ?? [])
    })
    return () => { active = false }
  }, [role, session])

  async function createCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setCourseBusy(true); setError(''); setNotice('')
    const slug = courseDraft.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const { data, error: createError } = await supabase.from('courses').insert({
      title: courseDraft.title.trim(), slug, description: courseDraft.description.trim(),
      category: courseDraft.category.trim(), price_kes: Number(courseDraft.price_kes),
      delivery_type: courseDraft.delivery_type, status: 'draft',
    }).select('*').single()
    if (createError) setError('We could not save this course. Please try again.')
    else {
      setManagedCourses(items => [data as ManagedCourse, ...items])
      setCourseDraft({title:'',description:'',category:'AI & DIGITAL SKILLS',price_kes:'500',delivery_type:'live'})
      setNotice('Course saved as a draft. Publish it when its content is ready.')
    }
    setCourseBusy(false)
  }

  async function saveCoursePrice(course: ManagedCourse) {
    if (!supabase) return
    const raw = priceDrafts[course.id] ?? String(course.price_kes)
    const amount = Number(raw)
    if (!Number.isInteger(amount) || amount < 0) { setError('Enter a valid whole-number price in KES.'); return }
    setCourseBusy(true); setError(''); setNotice('')
    const {error:saveError} = await supabase.from('courses').update({price_kes:amount,updated_at:new Date().toISOString()}).eq('id',course.id)
    if (saveError) setError('Your changes could not be saved. Please try again.')
    else { setManagedCourses(items=>items.map(item=>item.id===course.id?{...item,price_kes:amount}:item)); setPriceDrafts(items=>({...items,[course.id]:String(amount)})); setNotice('Course price saved. The programme remains in its current publishing status.') }
    setCourseBusy(false)
  }

  async function changeCourseStatus(course: ManagedCourse) {
    if (!supabase) return
    const next = course.status === 'published' ? 'draft' : 'published'
    if (next === 'published') {
      if (course.price_kes === 0 && !window.confirm('This course is priced at KSh 0. Publish it as a free programme?')) return
      const {data:moduleRows,error:moduleError} = await supabase.from('course_modules').select('id').eq('course_id',course.id)
      if (moduleError) { setError('We could not load the course content. Please try again.'); return }
      const moduleIds = (moduleRows ?? []).map(row=>row.id)
      if (!moduleIds.length) { setError('Add course modules and lessons before publishing.'); return }
      const {data:lessonRows,error:lessonError} = await supabase.from('course_lessons').select('id,module_id').in('module_id',moduleIds)
      if (lessonError) { setError('We could not load the lessons. Please try again.'); return }
      if (!lessonRows?.length || moduleIds.some(id=>!lessonRows.some(lesson=>lesson.module_id===id))) { setError('Every module needs at least one completed teaching lesson before publishing.'); return }
      const {data:quizRows,error:quizError} = await supabase.from('course_quizzes').select('id,module_id').in('module_id',moduleIds)
      if (quizError) { setError('We could not load the quiz. Please try again.'); return }
      if (!quizRows?.length) { setError('Add at least one assessment before publishing this course.'); return }
      const {data:questionRows,error:questionError} = await supabase.from('quiz_questions').select('id,quiz_id').in('quiz_id',quizRows.map(row=>row.id))
      if (questionError) { setError('We could not load the quiz questions. Please try again.'); return }
      if (quizRows.some(quiz=>!questionRows?.some(question=>question.quiz_id===quiz.id))) { setError('Every assessment needs at least one question before publishing.'); return }
      const questionIds = (questionRows ?? []).map(question=>question.id)
      const {data:answerRows,error:answerError} = await supabase.from('quiz_answer_keys').select('question_id').in('question_id',questionIds)
      if (answerError) { setError('We could not load the quiz answers. Please try again.'); return }
      if (questionIds.some(id=>!answerRows?.some(answer=>answer.question_id===id))) { setError('Every assessment question needs a verified answer key before publishing.'); return }
      const {error:publishQuizError} = await supabase.from('course_quizzes').update({is_published:true,updated_at:new Date().toISOString()}).in('module_id',moduleIds)
      if (publishQuizError) { setError('We could not update the quiz. Please try again.'); return }
    } else {
      const {data:moduleRows} = await supabase.from('course_modules').select('id').eq('course_id',course.id)
      const moduleIds = (moduleRows ?? []).map(row=>row.id)
      if (moduleIds.length) {
        const {error:unpublishQuizError} = await supabase.from('course_quizzes').update({is_published:false,updated_at:new Date().toISOString()}).in('module_id',moduleIds)
        if (unpublishQuizError) { setError('We could not update the quiz. Please try again.'); return }
      }
    }
    const { error: updateError } = await supabase.from('courses').update({status:next,updated_at:new Date().toISOString()}).eq('id',course.id)
    if (updateError) setError('We could not update this course. Please try again.')
    else {
      setManagedCourses(items => items.map(item => item.id === course.id ? {...item,status:next} : item))
      setNotice(next==='published'?'Course published. Its assessments are now available to eligible learners.':'Course moved back to draft and its assessments were unpublished.')
      if(next==='published') setPublishedCourses(items=>[{id:course.id,slug:course.slug,title:course.title,description:course.description,price_kes:course.price_kes,category:course.category,delivery_type:course.delivery_type},...items.filter(item=>item.id!==course.id)])
      else setPublishedCourses(items=>items.filter(item=>item.id!==course.id))
    }
  }

  const closeMenu = () => setMenuOpen(false)

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      setError('Sign-in is temporarily unavailable. Please try again shortly.')
      return
    }
    setAuthBusy(true)
    setError('')
    setNotice('')
    try {
      if (authMode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: window.location.origin },
        })
        if (signupError) throw signupError
        if (data.session) {
          setAuthMode(null)
          openWorkspace()
          setNotice('Your account is ready. Welcome to the Academy.')
        } else {
          setNotice('Account created. Check your email to confirm your address, then sign in.')
        }
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (signinError) throw signinError
        setAuthMode(null)
        openWorkspace()
        setNotice('You are signed in.')
      }
    } catch (caught) {
      setError(authMode === 'signup' ? 'We could not create your account. Check your details and try again.' : 'We could not sign you in. Check your email and password, then try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !session?.user) return
    setProfileBusy(true)
    setError('')
    setNotice('')
    const { error: saveError } = await supabase.from('profiles').update({
      full_name: profile.full_name.trim(),
      phone: profile.phone?.trim() || null,
      updated_at: new Date().toISOString(),
    }).eq('id', session.user.id)
    if (saveError) setError('Your changes could not be saved. Please try again.')
    else setNotice('Your profile has been updated.')
    setProfileBusy(false)
  }

  async function signOut() {
    if (!supabase) return
    const { error: signoutError } = await supabase.auth.signOut()
    if (signoutError) setError('We could not sign you out. Please try again.')
    else setNotice('You have signed out.')
  }

  if (window.location.pathname === '/verify-certificate') return <Suspense fallback={<FeatureFallback />}><CertificateVerification /></Suspense>

  const catalogueCourses: Course[] = [...courses,...publishedCourses.filter(item=>!courses.some(existing=>existing.title===item.title)).map(item=>({category:item.category,title:item.title,description:item.description,price:item.price_kes===0?'Free':'KSh '+item.price_kes.toLocaleString('en-KE'),format:item.delivery_type==='self_paced'?'Self-paced learning':item.delivery_type.replace('_',' '),duration:'Structured modules',tag:'ACADEMY PROGRAMME',icon:(item.category.toLowerCase().includes('marketing')?'marketing':'sparkles') as Course['icon']}))]
  const currentPath = window.location.pathname
  const normalizedCurrentPath = currentPath.length > 1 && currentPath.endsWith('/') ? currentPath.slice(0, -1) : currentPath
  const currentPage = !session && /^\/(learner|admin)(?:\/|$)/.test(normalizedCurrentPath) ? '/' : normalizedCurrentPath

  if (dashboardOpen && session) {
    const adminTabs = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'courses', label: 'Courses', icon: LibraryBig },
      { id: 'content', label: 'Content Studio', icon: BookOpenCheck },
      { id: 'learners', label: 'Learners', icon: Users },
      { id: 'enrolments', label: 'Enrolments', icon: ShieldCheck },
      { id: 'projects', label: 'Project Reviews', icon: BookOpenCheck },
      { id: 'payments', label: 'Payments', icon: CreditCard },
      { id: 'reports', label: 'Reports', icon: BarChart3 },
      { id: 'challenge', label: 'Challenge & Certificates', icon: Sparkles },
      { id: 'community', label: 'Community', icon: Users },
      { id: 'settings', label: 'My profile', icon: Settings },
    ]
    const studentTabs = [
      { id: 'overview', label: 'My learning', icon: BookOpenCheck },
      { id: 'practice', label: 'Practice Studio', icon: WandSparkles },
      { id: 'portfolio', label: 'Practice Portfolio', icon: BriefcaseBusiness },
      { id: 'mission', label: 'Weekly Mission', icon: Target },
      { id: 'peer', label: 'Peer Circle', icon: Users },
      { id: 'badges', label: 'Skill Badges', icon: Trophy },
      { id: 'settings', label: 'My profile', icon: Settings },
    ]
    const workspaceTabs = role === 'admin' ? adminTabs : studentTabs
    const visibleCourses = managedCourses.filter(course =>
      (courseStatus === 'all' || course.status === courseStatus) &&
      (courseSearch.trim() === '' || course.title.toLowerCase().includes(courseSearch.toLowerCase()) || course.category.toLowerCase().includes(courseSearch.toLowerCase()))
    )
    return (
      <div className="academy-dashboard min-h-screen bg-blue-50 text-slate-950">
        <header className="academy-site-header sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
            <a href="/" className="flex items-center gap-3" aria-label="Imperial Enterprise Academy home">
              <span className="academy-footer-mark academy-header-mark"><GraduationCap size={25}/></span>
              <div className="academy-brand-wordmark"><div className="academy-brand-primary">IMPERIAL<span className="academy-brand-accent">.</span></div><div className="academy-brand-secondary">ENTERPRISE <span className="academy-brand-academy">ACADEMY</span></div></div>
            </a>
            <nav className="academy-main-nav hidden items-center gap-2 text-sm font-semibold text-slate-600 md:flex" aria-label="Main navigation">
              <a className="academy-nav-link" href="/">Home</a>
              <div className="academy-nav-group"><a className="academy-nav-link academy-nav-trigger" href="/programmes">Learn <span aria-hidden="true">⌄</span></a>
                <div className="academy-nav-dropdown">
                  <a href="/programmes"><strong>All programmes</strong><small>Explore practical courses and learning paths</small></a>
                  <a href="/how-it-works"><strong>How learning works</strong><small>Your journey from start to progress</small></a>
                  <a href="/ai-challenge"><strong>28-Day AI Challenge</strong><small>Build confidence with AI, one day at a time</small></a>
                </div>
              </div>
              <div className="academy-nav-group"><a className="academy-nav-link academy-nav-trigger" href="/about">Academy <span aria-hidden="true">⌄</span></a>
                <div className="academy-nav-dropdown academy-nav-dropdown-right">
                  <a href="/about"><strong>About us</strong><small>Our purpose and learning philosophy</small></a>
                  <a href="/how-it-works"><strong>Our approach</strong><small>Practical, guided and accessible learning</small></a>
                </div>
              </div>
            </nav>
            <div className="hidden items-center gap-3 md:flex">
              <button onClick={signOut} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#1746D1]/20 bg-white px-4 text-xs font-bold text-[#1746D1] transition hover:border-[#FFD400] hover:bg-[#F1F4FF]"><LogOut size={15}/><span>Sign out</span></button>
              <a href="/programmes" className="rounded-full bg-[#2457E6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#facc15] hover:text-[#080B16]">Explore learning <ArrowRight className="ml-1 inline" size={16} /></a>
            </div>
            <button type="button" className="academy-mobile-menu flex h-11 w-11 items-center justify-center rounded-2xl border border-[#2457E6]/25 bg-white text-[#1746D1] shadow-sm transition hover:bg-[#EAF0FC] lg:hidden" onClick={() => setAdminMenuOpen(true)} aria-label="Open workspace navigation" aria-controls="academy-portal-navigation" aria-expanded={adminMenuOpen}><Menu size={21}/></button>
          </div>
        </header>
        {adminMenuOpen && <div id="academy-portal-navigation" className="academy-portal-drawer fixed inset-0 z-[9999] isolate lg:hidden" role="dialog" aria-modal="true" aria-label="Workspace navigation">
          <button type="button" className="academy-drawer-scrim absolute inset-0 z-0 h-full w-full bg-[#080B16]/35 backdrop-blur-sm" onClick={() => setAdminMenuOpen(false)} aria-label="Close navigation menu"/>
          <aside className="academy-portal-panel pointer-events-auto absolute inset-y-0 left-0 z-10 flex w-[min(88vw,390px)] flex-col overflow-y-auto border-r border-[#1746D1]/10 bg-white text-slate-950 shadow-2xl">
            <div className="relative overflow-hidden border-b border-slate-100 px-5 pb-6 pt-6">
              <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border-[18px] border-[#2457E6]/10"/>
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="academy-footer-mark academy-drawer-brand-mark"><GraduationCap size={25}/></span>
                  <div><p className="text-xs font-black tracking-[0.14em] text-white">IMPERIAL ENTERPRISE</p><p className="mt-1 text-[10px] font-black tracking-[0.2em] text-[#FFD66B]">ACADEMY</p><p className="mt-1 text-[9px] tracking-[0.16em] text-slate-400">{role === 'admin' ? 'ADMIN CONTROL ROOM' : 'LEARNER PORTAL'}</p></div>
                </div>
                <button onClick={() => setAdminMenuOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#FFD400] hover:bg-[#FFFBE5] hover:text-[#1746D1]" aria-label="Close workspace menu"><X size={18}/></button>
              </div>
              <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2"><span className="h-2 w-2 rounded-full bg-emerald-500"/><span className="text-[10px] font-bold tracking-[0.15em] text-emerald-800">WORKSPACE ONLINE</span><span className="ml-auto text-[10px] text-slate-500">{role === 'admin' ? 'ADMIN' : 'LEARNER'}</span></div>
            </div>
            <div className="px-4 pt-5">
              <p className="px-3 text-[9px] font-black tracking-[0.22em] text-slate-400">{role === 'admin' ? 'MANAGE YOUR ACADEMY' : 'YOUR LEARNING SPACE'}</p>
              <nav className="relative z-10 mt-3 space-y-1.5">
                {workspaceTabs.map((item, index) => { const Icon = item.icon; return <button type="button" key={item.id} onClick={(event) => { event.preventDefault(); event.stopPropagation(); navigateWorkspace(item.id) }} className={`academy-portal-navitem group flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 text-left transition duration-200 ${dashboardTab === item.id ? 'is-active bg-[#F1F4FF] text-[#1746D1]' : 'text-slate-600 hover:bg-slate-50 hover:text-[#080B16]'}`}>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${dashboardTab === item.id ? 'bg-[#1746D1] text-white' : 'bg-slate-100 text-[#1746D1] group-hover:bg-[#E7EDFF]'}`}><Icon size={17}/></span>
                  <span className="flex-1 text-[13px] font-bold">{item.label}</span>
                  {dashboardTab === item.id ? <span className="h-2 w-2 rounded-full bg-[#FFD400]"/> : <span className="text-[9px] font-bold text-slate-300">0{index + 1}</span>}
                </button> })}
              </nav>
            </div>
            <div className="mt-auto p-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#1746D1]/10 bg-[#F1F4FF] p-4">
                <div className="relative flex items-center gap-2 text-[#1746D1]"><Sparkles size={16}/><span className="text-[9px] font-black tracking-[0.18em]">THE IMPERIAL EDGE</span></div>
                <p className="relative mt-3 text-sm font-extrabold text-[#080B16]">{role === 'admin' ? 'Build something that moves people forward.' : 'Every lesson moves you forward.'}</p>
                <p className="relative mt-1 text-[11px] leading-5 text-slate-500">Learn. Build. Grow.</p>
              </div>
              <button onClick={signOut} className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"><LogOut size={16}/> Sign out of Academy</button>
            </div>
          </aside>
        </div>}
        <div className={sidebarCollapsed ? "mx-auto grid max-w-[1600px] lg:grid-cols-[84px_minmax(0,1fr)]" : "mx-auto grid max-w-[1600px] lg:grid-cols-[252px_minmax(0,1fr)]"}>
          <aside className="sticky top-[65px] hidden h-[calc(100vh-65px)] overflow-y-auto border-r border-blue-100 bg-white px-4 py-7 lg:block">
            <p className="px-3 text-[10px] font-black tracking-[0.2em] text-slate-400">{role === 'admin' ? 'ACADEMY WORKSPACE' : 'YOUR LEARNING SPACE'}</p>
            <nav className="mt-4 space-y-1">
              {workspaceTabs.map(item => {
                const Icon = item.icon
                return <button key={item.id} onClick={() => navigateWorkspace(item.id)} aria-current={dashboardTab === item.id ? 'page' : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${dashboardTab === item.id ? 'bg-[#2457E6] text-white shadow-md shadow-[#2457E6]/25' : 'text-slate-600 hover:bg-blue-50 hover:text-slate-950'}`}><Icon size={17}/>{!sidebarCollapsed && item.label}{dashboardTab === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-yellow-400"/>}</button>
              })}
            </nav>
            <div className={sidebarCollapsed ? "mt-8 flex justify-center" : "mt-10 overflow-hidden rounded-2xl bg-slate-950 p-4 text-white"}>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow-400 text-slate-950"><Sparkles size={18}/></div>
              {!sidebarCollapsed && <p className="mt-4 text-sm font-extrabold">Make your next move count.</p>}
              {!sidebarCollapsed && <><div className="mt-4 h-px bg-white/10"/><p className="mt-3 text-[10px] tracking-wider text-blue-300">IMPERIAL ENTERPRISE KENYA</p></>}
            </div>
            <button onClick={signOut} className="mt-5 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-700"><LogOut size={16}/> Sign out of Academy</button>
          </aside>
          <main className="min-w-0 px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-9 lg:pb-10">
            <div className={role !== 'admin' ? "learner-dashboard-shell-intro academy-learner-page-intro mb-6" : "mb-6 flex items-end justify-between gap-4"}>
              <div className="min-w-0">
                <p className="text-[10px] font-black tracking-[0.22em] text-blue-700">{role === 'admin' ? 'ACADEMY CONTROL CENTRE' : 'YOUR LEARNING JOURNEY'}</p>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{role === 'admin' ? (adminTabs.find(t => t.id === dashboardTab)?.label || 'Overview') : (studentTabs.find(t => t.id === dashboardTab)?.label || 'My learning')}</h1>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm">{role === 'admin' ? 'Your courses, learners, content and business operations in one place.' : (({overview:'Your learning progress, programmes and next steps — all in one place.',practice:'Experiment, practise new skills and turn ideas into useful work.',portfolio:'Your growing collection of practical work and learning evidence.',mission:'A focused weekly task to turn learning into action.',peer:'Connect, share ideas and learn alongside the Academy community.',badges:'Track the skills and milestones you are building.',settings:'Keep your learner profile and contact details up to date.'} as Record<string,string>)[dashboardTab] || 'Every lesson is a step towards something bigger.')}</p>
              </div>
              {role === 'admin' && <div className="hidden rounded-xl border border-blue-200 bg-white px-4 py-2 text-right sm:block"><p className="text-[10px] font-bold tracking-wider text-slate-400">WORKSPACE STATUS</p><p className="mt-1 flex items-center gap-2 text-xs font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Active</p></div>}
            </div>
            {notice && <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0"/><p>{notice}</p></div>}
            {error && <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
            {role === 'admin' ? <>
              {dashboardTab === 'overview' && <div className="space-y-6">
                <section className="relative min-h-[250px] overflow-hidden rounded-[30px] bg-slate-950 text-white">
                  <img src="/images/Gemini_Generated_Image.jpeg" alt="Learners collaborating in a modern classroom" className="absolute inset-0 h-full w-full object-cover opacity-30"/>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/20"/>
                  <div className="relative max-w-2xl p-6 sm:p-9"><span className="inline-flex rounded-full border border-blue-300/40 bg-blue-300/10 px-3 py-1 text-[10px] font-black tracking-[0.18em] text-blue-200">YOUR ACADEMY. YOUR IMPACT.</span><h2 className="mt-4 text-2xl font-black leading-tight sm:text-4xl">Turn knowledge into a learning experience people remember.</h2><p className="mt-3 max-w-xl text-xs leading-6 text-blue-50/75 sm:text-sm">Manage programmes, publish practical lessons and help more learners build real-world skills.</p><button onClick={() => setDashboardTab('courses')} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-yellow-400 px-5 text-xs font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-yellow-300">Explore course manager <ArrowRight size={15}/></button></div>
                </section>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  {[{label:'Learners',value:learners.length,icon:Users},{label:'Courses',value:managedCourses.length,icon:LibraryBig},{label:'Published',value:managedCourses.filter(c=>c.status==='published').length,icon:CheckCircle2},{label:'Drafts',value:managedCourses.filter(c=>c.status==='draft').length,icon:BookOpen}].map(item=>{const Icon=item.icon;return <div key={item.label} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-sm shadow-blue-950/[0.03] sm:p-5"><div className="flex items-center justify-between"><p className="text-[10px] font-bold tracking-wider text-slate-400">{item.label.toUpperCase()}</p><Icon size={17} className="text-blue-600"/></div><p className="mt-2 text-3xl font-black text-slate-950">{item.value}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-50"><div className="h-full w-2/3 rounded-full bg-yellow-400"/></div></div>})}
                </div>
                <section className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6"><div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-[0.18em] text-blue-700">THE LEARNING CATALOGUE</p><h3 className="mt-1 text-lg font-black text-slate-950">Your programmes</h3></div><button onClick={()=>setDashboardTab('courses')} className="text-xs font-bold text-blue-700">Manage all <ArrowRight size={14} className="ml-1 inline"/></button></div><div className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3">{managedCourses.map((course,index)=><article key={course.id} className="w-[250px] shrink-0 snap-start overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/60"><div className="relative h-32 overflow-hidden"><img src={['/images/Gemini_Generated_Image.jpeg','/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg','/images/Gemini_Generated_Image%20(1).jpeg'][index%3]} alt="" className="h-full w-full object-cover transition duration-500 hover:scale-105"/><span className="absolute left-3 top-3 rounded-full bg-yellow-400 px-2 py-1 text-[9px] font-black uppercase text-slate-950">{course.status}</span></div><div className="p-4"><h4 className="line-clamp-2 text-sm font-extrabold text-slate-950">{course.title}</h4><p className="mt-2 text-xs text-slate-500">KSh {course.price_kes.toLocaleString('en-KE')}</p></div></article>)}{managedCourses.length===0&&<p className="py-5 text-sm text-slate-500">Create your first course to populate this collection.</p>}</div></section>
                <section className="grid gap-4 xl:grid-cols-2"><div className="rounded-3xl border border-blue-100 bg-white p-5"><h3 className="font-black text-slate-950">Quick actions</h3><div className="mt-4 grid gap-2 sm:grid-cols-2">{[{id:'courses',label:'Create a course',icon:LibraryBig},{id:'content',label:'Build lessons',icon:BookOpenCheck},{id:'enrolments',label:'Grant access',icon:ShieldCheck},{id:'payments',label:'Review payments',icon:CreditCard}].map(item=>{const Icon=item.icon;return <button key={item.id} onClick={()=>setDashboardTab(item.id)} className="flex min-h-12 items-center gap-3 rounded-xl border border-blue-100 px-3 text-left text-xs font-bold text-slate-800 hover:border-blue-400 hover:bg-blue-50"><Icon size={17} className="text-blue-600"/>{item.label}<ChevronRight size={15} className="ml-auto"/></button>})}</div></div><div className="rounded-3xl bg-yellow-300 p-5 text-slate-950"><p className="text-[10px] font-black tracking-[0.18em]">THE IMPERIAL STANDARD</p><h3 className="mt-2 text-xl font-black">Practical knowledge. Real progress.</h3><p className="mt-2 text-xs leading-5 text-slate-800">Make every course useful, clear and actionable. Your next great learning experience starts here.</p></div></section>
              </div>}
              {dashboardTab === 'courses' && <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]"><section className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6"><h2 className="text-lg font-black text-slate-950">Create a course</h2><p className="mt-1 text-xs leading-5 text-slate-500">Start with a clear promise and practical outcome.</p><form onSubmit={createCourse} className="mt-5 grid gap-3"><input required value={courseDraft.title} onChange={e=>setCourseDraft(v=>({...v,title:e.target.value}))} placeholder="Course title" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"/><textarea required value={courseDraft.description} onChange={e=>setCourseDraft(v=>({...v,description:e.target.value}))} placeholder="Short course description" rows={4} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"/><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><input required value={courseDraft.category} onChange={e=>setCourseDraft(v=>({...v,category:e.target.value}))} placeholder="Category" className="min-w-0 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><input required type="number" min="0" value={courseDraft.price_kes} onChange={e=>setCourseDraft(v=>({...v,price_kes:e.target.value}))} placeholder="Price (KES)" className="min-w-0 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/></div><select value={courseDraft.delivery_type} onChange={e=>setCourseDraft(v=>({...v,delivery_type:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"><option value="live">Live training</option><option value="self_paced">Self-paced course</option><option value="digital_product">Digital product</option><option value="workshop">Workshop</option></select><button disabled={courseBusy} className="min-h-12 rounded-full bg-slate-950 px-5 text-sm font-bold text-white disabled:opacity-50">{courseBusy?'Saving…':'Save course draft'}</button></form></section><section className="min-w-0 rounded-3xl border border-blue-100 bg-white p-5 sm:p-6"><h2 className="text-lg font-black text-slate-950">Course library</h2><div className="mt-4 flex flex-col gap-2 sm:flex-row"><input value={courseSearch} onChange={e=>setCourseSearch(e.target.value)} placeholder="Search courses or categories" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm"/><select value={courseStatus} onChange={e=>setCourseStatus(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option><option value="archived">Archived</option></select></div><div className="mt-4 space-y-3">{visibleCourses.map(course=><div key={course.id} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-blue-100 p-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold text-slate-950">{course.title}</p><p className="mt-1 text-xs text-slate-500">{course.category} · {course.delivery_type.replace('_',' ')}</p><span className="mt-2 inline-flex rounded-full bg-blue-50 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-700">{course.status}</span></div><button onClick={()=>changeCourseStatus(course)} className="min-h-10 shrink-0 rounded-full border border-blue-200 px-4 text-xs font-bold hover:border-yellow-400">{course.status==='published'?'Unpublish':'Publish'}</button></div><div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3"><label className="text-[10px] font-bold text-slate-500">PRICE (KES)<input type="number" min="0" step="1" value={priceDrafts[course.id]??String(course.price_kes)} onChange={event=>setPriceDrafts(items=>({...items,[course.id]:event.target.value}))} className="ml-2 min-h-9 w-28 rounded-lg border border-slate-200 px-2 text-xs text-slate-900"/></label><button disabled={courseBusy} onClick={()=>saveCoursePrice(course)} className="min-h-9 rounded-lg bg-slate-950 px-3 text-[10px] font-bold text-white disabled:opacity-50">Save price</button><span className="text-[10px] text-slate-400">Set the approved price before publishing.</span></div></div>)}{visibleCourses.length===0&&<p className="py-8 text-center text-xs text-slate-500">No courses match this search.</p>}</div></section></div>}
              {dashboardTab === 'content' && <div className="space-y-5"><section className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-6"><div className="mb-4"><h2 className="text-lg font-black text-slate-950">Content studio</h2><p className="mt-1 text-xs text-slate-500">Build modules, lessons and attach downloadable resources.</p></div><Suspense fallback={<FeatureFallback />}><LearningManager courses={managedCourses}/></Suspense><Suspense fallback={<FeatureFallback />}><AssessmentManager courses={managedCourses}/></Suspense></section><Suspense fallback={<FeatureFallback />}><AdminWorkspace section="sessions" courses={managedCourses} learners={learners}/></Suspense></div>}
              {dashboardTab === 'learners' && <section className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-black text-slate-950">Learner directory</h2><p className="mt-1 text-xs text-slate-500">{learners.length} registered accounts</p></div><Users className="text-blue-600"/></div><div className="mt-5 grid gap-2 sm:grid-cols-2">{learners.map((learner,i)=><div key={learner.id} className="flex min-w-0 items-center gap-3 rounded-xl bg-blue-50 p-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-yellow-400">{(learner.full_name || 'L').slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-950">{learner.full_name||'Learner '+(i+1)}</p><p className="truncate text-xs text-slate-500">{learner.phone||'No phone added'}</p></div><span className="text-[9px] font-bold tracking-wider text-emerald-700">ACTIVE</span></div>)}</div></section>}
              {dashboardTab === 'enrolments' && <div className="space-y-4"><div className="rounded-3xl bg-slate-950 p-5 text-white"><h2 className="font-black">Enrolment management</h2><p className="mt-1 text-xs leading-5 text-blue-100/70">Grant complimentary access or manage learner access. Verified M-Pesa submissions also activate enrolment.</p></div><Suspense fallback={<FeatureFallback />}><EnrollmentManager courses={managedCourses} learners={learners}/></Suspense></div>}
              {dashboardTab === 'projects' && <Suspense fallback={<FeatureFallback />}><ProjectReviewManager/></Suspense>}
              {dashboardTab === 'payments' && <Suspense fallback={<FeatureFallback />}><AdminWorkspace section="payments" courses={managedCourses} learners={learners}/></Suspense>}
              {dashboardTab === 'reports' && <Suspense fallback={<FeatureFallback />}><AdminWorkspace section="reports" courses={managedCourses} learners={learners}/></Suspense>}
              {dashboardTab === 'challenge' && <Suspense fallback={<FeatureFallback />}><AdminChallengeManager/></Suspense>}
              {dashboardTab === 'community' && <Suspense fallback={<FeatureFallback />}><CommunityHub userId={session.user.id} isAdmin/></Suspense>}
              {dashboardTab === 'settings' && <section className="max-w-2xl rounded-3xl border border-blue-100 bg-white p-5 sm:p-7"><h2 className="text-lg font-black text-slate-950">Your profile</h2><p className="mt-1 text-xs text-slate-500">Signed in as {session.user.email}</p><form onSubmit={saveProfile} className="mt-6 space-y-4"><label className="block text-xs font-bold text-slate-600">Full name<input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Your full name"/></label><label className="block text-xs font-bold text-slate-600">Phone number<input value={profile.phone ?? ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="e.g. 07xx xxx xxx"/></label><button disabled={profileBusy} className="min-h-11 rounded-full bg-slate-950 px-6 text-sm font-bold text-white">{profileBusy?'Saving…':'Save profile'}</button></form></section>}
            </> : dashboardTab === 'settings' ? <section className="max-w-2xl rounded-3xl border border-blue-100 bg-white p-5 sm:p-7"><h2 className="text-lg font-black text-slate-950">Your profile</h2><p className="mt-1 text-xs text-slate-500">Signed in as {session.user.email}</p><form onSubmit={saveProfile} className="mt-6 space-y-4"><label className="block text-xs font-bold text-slate-600">Full name<input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Your full name"/></label><label className="block text-xs font-bold text-slate-600">Phone number<input value={profile.phone ?? ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="e.g. 07xx xxx xxx"/></label><button disabled={profileBusy} className="min-h-11 rounded-full bg-slate-950 px-6 text-sm font-bold text-white">{profileBusy?'Saving…':'Save profile'}</button></form></section> : <Suspense fallback={<FeatureFallback />}><StudentLearning section={dashboardTab} onNavigate={navigateWorkspace} basePath={workspaceBasePath}/></Suspense>}
            <p className="mt-8 hidden text-[10px] text-slate-400 sm:block">Your account details are kept private and secure.</p>
          </main>
        </div>

      </div>
    )
  }

  return (
    <div className="academy-public min-h-screen bg-[#F1F4FF] text-[#172033]">
      <header className="academy-site-header sticky top-0 z-30 border-b border-slate-200/70 bg-[#F1F4FF]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="Imperial Enterprise Academy home">
            <span className="academy-footer-mark academy-header-mark"><GraduationCap size={25}/></span>
            <div className="academy-brand-wordmark"><div className="academy-brand-primary">IMPERIAL<span className="academy-brand-accent">.</span></div><div className="academy-brand-secondary">ENTERPRISE <span className="academy-brand-academy">ACADEMY</span></div></div>
          </a>
          <nav className="academy-main-nav hidden items-center gap-2 text-sm font-semibold text-slate-600 md:flex" aria-label="Main navigation">
            <a className="academy-nav-link" href="/">Home</a>
            <div className="academy-nav-group"><a className="academy-nav-link academy-nav-trigger" href="/programmes">Learn <span aria-hidden="true">⌄</span></a>
              <div className="academy-nav-dropdown">
                <a href="/programmes"><strong>All programmes</strong><small>Explore practical courses and learning paths</small></a>
                <a href="/how-it-works"><strong>How learning works</strong><small>Your journey from start to progress</small></a>
                <a href="/ai-challenge"><strong>28-Day AI Challenge</strong><small>Build confidence with AI, one day at a time</small></a>
              </div>
            </div>
            <div className="academy-nav-group"><a className="academy-nav-link academy-nav-trigger" href="/about">Academy <span aria-hidden="true">⌄</span></a>
              <div className="academy-nav-dropdown academy-nav-dropdown-right">
                <a href="/about"><strong>About us</strong><small>Our purpose and learning philosophy</small></a>
                <a href="/how-it-works"><strong>Our approach</strong><small>Practical, guided and accessible learning</small></a>
              </div>
            </div>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {session ? <button onClick={() => { openWorkspace(); setNotice('') }} className="rounded-full bg-[#1746D1] px-5 py-3 text-sm font-bold text-white"><UserRound className="mr-1 inline" size={15} /> My dashboard</button> : <button onClick={() => { setAuthMode('signin'); setError(''); setNotice('') }} className="rounded-full border border-[#080B16]/20 px-5 py-3 text-sm font-bold text-[#080B16]"><LogIn className="mr-1 inline" size={15} /> Sign in</button>}
            <a href="/programmes" className="rounded-full bg-[#2457E6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#facc15] hover:text-[#080B16]">Explore learning <ArrowRight className="ml-1 inline" size={16} /></a>
          </div>
          <button type="button" className="academy-mobile-menu flex h-11 w-11 items-center justify-center rounded-2xl border border-[#2457E6]/25 bg-white text-[#1746D1] shadow-sm transition hover:bg-[#EAF0FC] md:hidden" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-controls="academy-mobile-navigation" aria-expanded={menuOpen}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        </div>
      </header>
        {menuOpen && <div id="academy-mobile-navigation" className="academy-public-drawer fixed inset-0 z-[100] md:hidden" role="dialog" aria-modal="true" aria-label="Main navigation">
          <button type="button" className="academy-drawer-scrim absolute inset-0 h-full w-full bg-[#101D36]/35 backdrop-blur-sm" onClick={closeMenu} aria-label="Close navigation"/>
          <aside className="academy-portal-panel academy-public-panel pointer-events-auto absolute inset-y-0 left-0 z-10 flex w-[min(88vw,390px)] flex-col overflow-y-auto border-r border-white/10 bg-[#080B16] text-white shadow-2xl">
            <div className="relative overflow-hidden border-b border-white/10 px-5 pb-6 pt-6">
              <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full border-[18px] border-[#FFD400]/10"/>
              <div className="relative flex items-start justify-between gap-3">
                <a href="/" onClick={closeMenu} className="flex items-center gap-3">
                  <span className="academy-footer-mark academy-drawer-brand-mark"><GraduationCap size={25}/></span>
                  <span className="block">
                    <span className="block text-xs font-black tracking-[0.14em] text-white">IMPERIAL ENTERPRISE</span>
                    <span className="mt-1 block text-[10px] font-black tracking-[0.2em] text-[#FFD400]">ACADEMY</span>
                    <span className="mt-1 block text-[9px] tracking-[0.16em] text-slate-400">LEARN · BUILD · GROW</span>
                  </span>
                </a>
                <button onClick={closeMenu} className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#FFD400] hover:bg-[#FFD400]/10 hover:text-[#FFD400]" aria-label="Close menu"><X size={18}/></button>
              </div>
              <div className="relative mt-5 flex items-center gap-2 rounded-xl border border-[#FFD400]/20 bg-white/[0.05] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[#FFD400]"/>
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#FFD400]">ACADEMY ONLINE</span>
                <span className="ml-auto text-[10px] text-slate-400">PUBLIC LEARNING</span>
              </div>
            </div>
            <div className="px-4 pt-5">
              <p className="px-3 text-[9px] font-black tracking-[0.22em] text-slate-400">START LEARNING</p>
              <nav className="relative z-10 mt-3 space-y-1.5" aria-label="Mobile main navigation">
                <a href="/" onClick={closeMenu} className="academy-drawer-link"><span className="academy-drawer-icon"><GraduationCap size={18}/></span><span><strong>Home</strong><small>Discover the Academy</small></span><ArrowRight size={16}/></a>
                <div className="academy-mobile-subgroup">
                  <p>LEARN</p>
                  <a href="/programmes" onClick={closeMenu} className="academy-drawer-link"><span className="academy-drawer-icon"><BookOpen size={18}/></span><span><strong>Programmes</strong><small>Browse courses and skills paths</small></span><ArrowRight size={16}/></a>
                  <a href="/how-it-works" onClick={closeMenu} className="academy-drawer-link"><span className="academy-drawer-icon"><Sparkles size={18}/></span><span><strong>How it works</strong><small>Your learning journey, step by step</small></span><ArrowRight size={16}/></a>
                  <a href="/ai-challenge" onClick={closeMenu} className="academy-drawer-link"><span className="academy-drawer-icon"><Sparkles size={18}/></span><span><strong>28-Day AI Challenge</strong><small>Build practical AI confidence</small></span><ArrowRight size={16}/></a>
                </div>
                <div className="academy-mobile-subgroup">
                  <p>DISCOVER THE ACADEMY</p>
                  <a href="/about" onClick={closeMenu} className="academy-drawer-link"><span className="academy-drawer-icon"><GraduationCap size={18}/></span><span><strong>About us</strong><small>Our mission and approach</small></span><ArrowRight size={16}/></a>
                </div>
              </nav>
            </div>
            <div className="mt-auto p-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#FFD400]/15 bg-gradient-to-br from-[#101D36] to-[#080B16] p-4">
                <div className="relative flex items-center gap-2 text-[#FFD400]"><Sparkles size={16}/><span className="text-[9px] font-black tracking-[0.18em]">THE IMPERIAL EDGE</span></div>
                <p className="relative mt-3 text-sm font-extrabold text-white">Turn curiosity into practical skills.</p>
                <p className="relative mt-1 text-[11px] leading-5 text-slate-400">Learn. Build. Grow — wherever you are.</p>
              </div>
              {session ? <button onClick={() => { openWorkspace(); closeMenu() }} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-5 text-xs font-extrabold text-[#080B16] transition hover:bg-white"><UserRound size={16}/> Open my dashboard <ArrowRight size={15}/></button> : <button onClick={() => { setAuthMode('signin'); setError(''); setNotice(''); closeMenu() }} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-5 text-xs font-extrabold text-[#080B16] transition hover:bg-white"><LogIn size={16}/> Sign in / Create account <ArrowRight size={15}/></button>}
              <p className="mt-4 text-center text-[9px] font-semibold tracking-[0.18em] text-white/35">IMPERIAL ENTERPRISE KENYA</p>
            </div>
          </aside>
        </div>}

      {notice && <div className="mx-auto max-w-7xl px-5 pt-4 text-sm text-emerald-700">{notice}</div>}
      {error && <div className="mx-auto max-w-7xl px-5 pt-4 text-sm text-red-700">{error}</div>}

      {currentPage !== '/' ? <MarketingPages page={currentPage} courses={publishedCourses} onSignup={() => { setAuthMode('signup'); setError(''); setNotice('') }} /> : <main>
        <section className="academy-hero-v4 relative overflow-hidden">
          <div className="academy-v4-orb academy-v4-orb-one" aria-hidden="true"/>
          <div className="academy-v4-orb academy-v4-orb-two" aria-hidden="true"/>
          <div className="academy-v4-inner mx-auto">
            <div className="academy-v4-copy">
              <div className="academy-v4-kicker"><span/><span>IMPERIAL ENTERPRISE ACADEMY</span><span className="academy-v4-kicker-line"/></div>
              <h1>Build practical <em>AI & digital skills</em> for the real world.</h1>
              <p className="academy-v4-intro">Explore online AI training, digital skills courses and practical business learning from anywhere in Kenya. Build skills you can put to work — whether you're starting out, growing a business or preparing for what's next.</p>
              <div className="academy-v4-actions">
                <a href="/programmes" className="academy-v4-primary">Explore programmes <ArrowRight size={18}/></a>
                {session ? <button onClick={() => openWorkspace()} className="academy-v4-secondary">Open my dashboard</button> : <button onClick={() => setAuthMode('signup')} className="academy-v4-secondary">Create a free account</button>}
              </div>
              <div className="academy-v4-trust">
                <span><CheckCircle2 size={17}/> Practical, guided learning</span>
                <span><CheckCircle2 size={17}/> Learn at your own pace</span>
              </div>
              <div className="academy-v4-scroll-note"><span>01</span><span className="academy-v4-scroll-rule"/><span>YOUR NEXT CHAPTER STARTS HERE</span></div>
            </div>
            <div className="academy-v4-visual">
              <div className="academy-v4-image-wrap">
                <img src="/images/homepage-classroom-hero.webp" alt="Learners working together on laptops in a bright classroom" loading="eager" fetchPriority="high" decoding="async" />
                <div className="academy-v4-image-wash"/>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-8 sm:grid-cols-3 lg:px-8">{[['Learn with purpose','Focused lessons built around real tasks.'],['Apply immediately','Exercises and resources you can use.'],['Grow at your pace','Join live sessions or learn independently.']].map(([title, copy]) => <div key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fef9c3] text-[#eab308]"><CheckCircle2 size={20} /></div><div><h3 className="font-bold text-[#080B16]">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{copy}</p></div></div>)}</section>

        <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-8 text-center text-xs text-slate-500">Loading learning paths…</div>}><LearningPathFinder onJoin={() => { if (!session) setAuthMode('signup'); else openWorkspace() }} /></Suspense>

        <section id="challenge-intro" className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="relative overflow-hidden rounded-[28px] bg-slate-950 p-6 text-white sm:p-9"><img src="/images/Gemini_Generated_Image_c60a30e809febccc.jpeg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" decoding="async"/>
            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[32px] border-blue-400/10"/>
            <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div><span className="inline-flex items-center gap-2 rounded-full bg-yellow-300 px-3 py-1.5 text-[10px] font-black tracking-wider text-slate-950"><Sparkles size={13}/> 28-DAY AI CHALLENGE</span><h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">Build a practical AI habit in 28 days.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100/75">Daily bite-sized lessons, hands-on activities and knowledge checks — from AI basics to business workflows and responsible use. Your progress is saved as you go.</p></div>
              <a href="/ai-challenge" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-blue-400 px-6 text-xs font-black text-slate-950 transition hover:bg-yellow-300">Discover the 28-Day AI Challenge <ArrowRight size={15}/></a>
            </div>
          </div>
        </section>

        <section id="programmes" className="academy-programmes-section mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8 lg:py-24">
          <div className="academy-programmes-heading">
            <div className="max-w-2xl">
              <p className="academy-programmes-eyebrow"><span/> YOUR NEXT SKILL STARTS HERE</p>
              <h2>Explore our <em>programmes.</em></h2>
              <p className="academy-programmes-lede">Practical learning experiences designed to help you turn new knowledge into real-world progress.</p>
            </div>
            <div className="academy-carousel-controls" aria-label="Programme carousel controls">
              <span className="academy-carousel-count">{catalogueCourses.length.toString().padStart(2,'0')} <i>/ PROGRAMMES</i></span>
              <button type="button" aria-label="Previous programmes" onClick={() => document.getElementById('academy-programme-track')?.scrollBy({left:-380,behavior:'smooth'})}><ChevronLeft size={20}/></button>
              <button type="button" aria-label="Next programmes" onClick={() => document.getElementById('academy-programme-track')?.scrollBy({left:380,behavior:'smooth'})}><ChevronRight size={20}/></button>
            </div>
          </div>
          <div id="academy-programme-track" ref={programmeTrackRef} className="academy-programme-track" role="region" aria-label="Available programmes" tabIndex={0} onMouseEnter={() => { programmePauseRef.current = true }} onMouseLeave={() => { programmePauseRef.current = false }} onFocusCapture={() => { programmePauseRef.current = true }} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) programmePauseRef.current = false }} onTouchStart={() => { programmePauseRef.current = true }} onTouchEnd={() => { window.setTimeout(() => { programmePauseRef.current = false }, 1800) }}>
            {catalogueCourses.length === 0 ? <p className="w-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Our programme catalogue is being updated. Please check back soon.</p> : catalogueCourses.map((course,index) => <article key={course.title} className="academy-programme-card group">
              <div className="academy-programme-art">
                <img src={getProgrammeImage(course.title)} alt={`Learners building practical skills in ${course.title}`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/Gemini_Generated_Image.jpeg" }}/>
                <div className="academy-programme-art-shade"/>
                <span className="academy-programme-number">0{index+1}<i> / IEA</i></span>
                <span className="academy-programme-category">{course.category}</span>
                <span className="academy-programme-icon"><CourseIcon type={course.icon}/></span>
                {course.tag && <span className="academy-programme-tag">{course.tag}</span>}
              </div>
              <div className="academy-programme-content">
                <div className="academy-programme-title-row"><span>THE LEARNING COLLECTION</span><span className="academy-programme-spark"><Sparkles size={15}/></span></div>
                <h3>{course.title}</h3>
                <p className="academy-programme-description">{course.description}</p>
                <div className="academy-programme-meta"><span><PlayCircle size={14}/>{course.format}</span><span><Clock3 size={14}/>{course.duration}</span></div>
                <div className="academy-programme-footer">
                  <div><span className="academy-programme-price-label">PROGRAMME FEE</span><strong>{course.price}</strong></div>
                  <button type="button" onClick={() => setSelectedCourse(course)}>Discover <ArrowRight size={16}/></button>
                </div>
              </div>
            </article>)}
          </div>
          <div className="academy-programmes-bottom"><span><i/> SWIPE TO EXPLORE</span><span>Choose a programme · Create your account · Start learning</span></div>
          <p className="mt-5 text-xs leading-5 text-slate-400">Choose a programme, create your free account and complete checkout securely with M-Pesa from your learner dashboard.</p>
        </section>

        <section id="complete-learning-bundle" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 lg:px-8 lg:py-14">
          <div className="relative isolate overflow-hidden rounded-[30px] border border-[#d7e2fb] bg-gradient-to-br from-[#101D36] via-[#17345D] to-[#244A7D] p-6 text-white shadow-xl sm:p-9 lg:p-11">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[34px] border-white/5"/>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-[#2457E6]/20 blur-3xl"/>
            <div className="relative grid gap-7 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full border border-amber-200/25 bg-amber-300/15 px-3 py-1.5 text-[10px] font-black tracking-[0.16em] text-amber-200">BEST VALUE · COMPLETE LEARNING BUNDLE</span>
                <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">Unlock all 7 Academy courses</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">One payment gives you access to every published self-paced course, from everyday AI skills and ChatGPT to digital marketing, website building and prompt engineering.</p>
                <p className="mt-4 text-xs font-semibold leading-6 text-blue-100 sm:text-sm">7 courses <span className="mx-1.5 text-amber-300">·</span> Learn at your own pace <span className="mx-1.5 text-amber-300">·</span> Automatic enrolment after verified payment</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <strong className="text-3xl font-black text-amber-300 sm:text-4xl">KSh 8,499</strong>
                  <span className="text-sm text-blue-200 line-through">KSh 15,493 separately</span>
                  <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[10px] font-black tracking-wide text-emerald-200">SAVE KSh 6,994</span>
                </div>
              </div>
              <div className="relative flex flex-col items-start gap-2 lg:items-center">
                <button type="button" onClick={() => { if (session) openWorkspace(); else { setAuthMode('signup'); setError(''); setNotice('') } }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-amber-300 px-6 py-3.5 text-sm font-black text-[#101D36] shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Get the complete bundle <ArrowRight size={17}/></button>
                <span className="text-[11px] font-semibold text-blue-200">Secure M-Pesa checkout</span>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="academy-journey-section scroll-mt-24 py-16 lg:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="max-w-2xl"><p className="text-xs font-extrabold tracking-[0.2em] text-[#2859b8]">SIMPLE BY DESIGN</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#132744] sm:text-4xl">A clear path from learning to doing.</h2><p className="mt-3 text-sm leading-7 text-slate-600">From your first digital skill to your next business breakthrough, take each step with confidence.</p></div><div className="academy-journey-grid mt-10 grid gap-6 md:grid-cols-3">{[['01','Choose your programme','Explore courses and practical resources that match your goals.','/images/Gemini_Generated_Image%20(2).jpeg'],['02','Learn and participate','Join a scheduled live class or work through self-paced material.','/images/Gemini_Generated_Image%20(3).jpeg'],['03','Put skills into action','Practise with guided activities and track your learning journey.','/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg']].map(([number,title,copy,image]) => <article key={number} className="academy-journey-card"><div className="academy-journey-image"><img src={image} alt={title+' in a modern African digital-learning environment'} loading="lazy" decoding="async" onError={(event) => {event.currentTarget.onerror=null;event.currentTarget.src='/images/Gemini_Generated_Image_c60a30e809febccc.jpeg'}}/><span>{number}</span></div><div className="academy-journey-copy"><h3>{title}</h3><p>{copy}</p></div></article>)}</div></div></section>

        <section id="about" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8 lg:py-24"><div className="academy-about-visual"><img src="/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg" alt="African entrepreneurs and technology professionals collaborating around a table" loading="lazy" decoding="async" onError={(event) => {event.currentTarget.onerror=null;event.currentTarget.src="/images/Gemini_Generated_Image_c60a30e809febccc.jpeg"}}/><div className="academy-about-overlay"><span><ShieldCheck size={18}/> THE IMPERIAL APPROACH</span><strong>Knowledge should create opportunity.</strong><small>Practical skills. Real confidence. New possibilities.</small></div></div><div><p className="text-xs font-extrabold tracking-[0.2em] text-[#1746D1]">ABOUT THE ACADEMY</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#080B16] sm:text-4xl">Built for curious minds and ambitious doers.</h2><p className="mt-5 text-base leading-8 text-slate-600">Imperial Enterprise Academy is a learning initiative by Imperial Enterprise Kenya. Our aim is to make practical digital knowledge easier to access through focused training, useful learning resources and skills-first experiences.</p><p className="mt-4 text-base leading-8 text-slate-600">Whether you are exploring AI, strengthening your business skills or learning how to navigate digital tools, start where you are and keep moving forward.</p></div></section>

        <section className="bg-[#080B16] px-5 py-16 text-center lg:py-20"><p className="text-xs font-extrabold tracking-[0.2em] text-[#facc15]">YOUR NEXT STEP STARTS HERE</p><h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Ready to learn something useful?</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">Create your account, choose a programme and complete your enrolment with M-Pesa.</p><button onClick={() => setAuthMode('signup')} className="mt-8 rounded-full bg-[#2457E6] px-7 py-4 text-sm font-extrabold text-[#080B16] hover:bg-[#fde047]">Create your free account</button></section>
      </main>}

      {currentPage === '/' && <section id="academy-faqs" className="relative overflow-hidden bg-[#F3F6FC] px-5 py-16 sm:py-20 lg:py-24" aria-labelledby="academy-faq-heading">
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-blue-200/35 blur-3xl"/>
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl"/>
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1746D1]/15 bg-white px-4 py-2 text-[10px] font-black tracking-[.2em] text-[#1746D1] shadow-sm"><Sparkles size={13}/> YOUR QUESTIONS, ANSWERED</span>
            <h2 id="academy-faq-heading" className="mt-5 text-3xl font-black tracking-tight text-[#101D36] sm:text-4xl lg:text-5xl">Imperial Enterprise Academy FAQs</h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">Find clear answers about online courses in Kenya, AI and digital skills training, enrolment, M-Pesa payments, learning access and course completion. Explore the links in each answer to find the next step.</p>
          </div>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
            <div className="space-y-3">
              {[
                {q:'What is Imperial Enterprise Academy?',a:<>Imperial Enterprise Academy is a digital learning initiative by Imperial Enterprise Kenya. It provides practical, online learning experiences focused on artificial intelligence, digital skills and business skills. The aim is to help learners understand useful tools, practise what they learn and apply new skills in everyday life, work or business. Read more <a className="font-bold text-[#1746D1] underline decoration-[#1746D1]/30 underline-offset-4" href="/about">about the Academy</a>.</>},
                {q:'Which AI and digital skills courses can I study?',a:<>The published catalogue includes programmes in everyday AI skills, ChatGPT for Kenyan small businesses, AI for entrepreneurs and SMEs, professional productivity, AI-powered digital marketing, building websites with AI and prompt engineering. Course availability and details are shown on the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/programmes">programmes page</a>; open an individual course to review its description and published curriculum.</>},
                {q:'Can I study online from anywhere in Kenya?',a:<>You can access the Academy online from anywhere with a reliable internet connection and a compatible phone, tablet or computer. The learner experience is designed to work on mobile devices as well as larger screens. Your course page and learner portal show the learning format and available activities. See <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/how-it-works">how online learning works</a>.</>},
                {q:'Are the courses self-paced or do I have to attend live classes?',a:<>Learning format depends on the specific programme. Published self-paced courses let you work through available lessons at a pace that suits your schedule. Where a programme includes scheduled or live learning, its listing should explain that format. Check the format displayed on the relevant <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/programmes">course listing</a> before enrolling.</>},
                {q:'How do I create an account and enrol in a course?',a:<>Choose a programme from the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/programmes">course catalogue</a>, then select the account or enrolment option and follow the on-screen instructions. After creating an account, sign in to your learner dashboard to view available programmes, continue enrolment and access courses assigned to your account. You can begin with the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/how-it-works">step-by-step learning guide</a>.</>},
                {q:'Can I pay for an Academy course using M-Pesa?',a:<>M-Pesa checkout is provided for course payments through the Academy enrolment flow. Follow the payment instructions shown at checkout and confirm the details on your own device. Access is updated after the payment has been successfully verified. Never share your M-Pesa PIN or one-time security codes with anyone. If a payment appears pending, contact the Academy team at <a className="font-bold text-[#1746D1] underline underline-offset-4" href="mailto:info@imperialenterprise.co.ke">info@imperialenterprise.co.ke</a>.</>},
                {q:'Is there a discount if I want to study all the courses?',a:<>The homepage currently features a complete learning bundle for the seven published self-paced courses at the displayed bundle price of KSh 8,499, compared with the displayed separate-course total of KSh 15,493. Confirm the current price and what is included on the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="#complete-learning-bundle">complete learning bundle</a> offer before checkout, as prices and availability may change.</>},
                {q:'What happens after I enrol and how do I access my lessons?',a:<>After your enrolment or payment is verified, sign in and open your learner dashboard. Your available courses and learning progress are managed in your learner space. Open a course to follow its modules and lessons, use the learning activities and knowledge checks where provided, and return later to continue. Visit <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/how-it-works">How it works</a> for an overview.</>},
                {q:'Do the courses include practical exercises, quizzes or learning resources?',a:<>Course features vary, but the Academy learning experience includes guided lessons and, where provided, practice activities, knowledge checks, quizzes and supporting resources. Review the course description and curriculum on its detail page to see what is included in that particular programme. Start from <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/programmes">all programmes</a>.</>},
                {q:'Will I receive a certificate when I finish a course?',a:<>Certificate availability and completion conditions depend on the programme. Where a course offers a certificate, you must meet the completion and assessment requirements stated for that course. Check the course information and your learner dashboard for your current eligibility; completing a lesson alone does not necessarily mean all certificate requirements have been met.</>},
                {q:'Who are the Academy courses designed for?',a:<>The programmes are intended for people who want practical knowledge they can use in their work, studies or businesses, including beginners, professionals, entrepreneurs and small-business teams. Check each course description for its intended audience and any recommended starting knowledge. You can also explore the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/ai-challenge">28-Day AI Challenge</a> for a structured way to build an everyday AI learning habit.</>},
                {q:'How can I get help with my account, enrolment or course access?',a:<>For help with account access, enrolment, payment verification or course availability, email <a className="font-bold text-[#1746D1] underline underline-offset-4" href="mailto:info@imperialenterprise.co.ke">info@imperialenterprise.co.ke</a> and include a brief description of the issue. Do not send passwords, M-Pesa PINs or one-time codes. You can also return to the <a className="font-bold text-[#1746D1] underline underline-offset-4" href="/">Academy homepage</a> to find the relevant programme and learning information.</>}
              ].map((item,index) => <details key={item.q} className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_5px_22px_rgba(16,29,54,.045)] transition open:border-[#1746D1]/25 open:shadow-[0_12px_32px_rgba(16,29,54,.08)]">
                <summary className="flex min-h-[66px] cursor-pointer list-none items-center gap-4 px-4 py-4 marker:hidden sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[10px] font-black text-[#1746D1]"> {(index+1).toString().padStart(2,'0')} </span>
                  <span className="min-w-0 flex-1 text-left text-sm font-extrabold leading-6 text-[#101D36] sm:text-[15px]">{item.q}</span>
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#101D36] text-lg font-medium text-white transition group-open:rotate-45 group-open:bg-[#1746D1]">+</span>
                </summary>
                <div className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-6 sm:pl-[4.5rem]">
                  <p className="text-sm leading-7 text-slate-600">{item.a}</p>
                </div>
              </details>)}
            </div>
            <aside className="relative overflow-hidden rounded-[26px] bg-[#101D36] p-6 text-white shadow-xl sm:p-7 lg:sticky lg:top-24">
              <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full border-[26px] border-white/5"/>
              <div className="relative">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD66B] text-[#101D36]"><GraduationCap size={23}/></span>
                <p className="mt-5 text-[10px] font-black tracking-[.2em] text-[#FFD66B]">READY TO BEGIN?</p>
                <h3 className="mt-2 text-2xl font-black leading-tight">Find the right learning path.</h3>
                <p className="mt-3 text-sm leading-7 text-blue-100/80">Compare practical AI and digital skills courses, review what each programme covers and choose a next step that fits your goals.</p>
                <a href="/programmes" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFD66B] px-5 text-sm font-black text-[#101D36] transition hover:bg-white">Explore all programmes <ArrowRight size={16}/></a>
                <a href="/how-it-works" className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 text-xs font-bold text-white transition hover:bg-white/10">How the Academy works <ArrowRight size={14}/></a>
                <p className="mt-6 border-t border-white/15 pt-5 text-xs leading-6 text-blue-100/65">Questions about your account or enrolment? <a href="mailto:info@imperialenterprise.co.ke" className="font-bold text-white underline underline-offset-4">Contact the Academy team.</a></p>
              </div>
            </aside>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
            '@context':'https://schema.org',
            '@type':'FAQPage',
            mainEntity:[
              {name:'What is Imperial Enterprise Academy?',acceptedAnswer:'Imperial Enterprise Academy is a digital learning initiative by Imperial Enterprise Kenya offering practical online learning in AI, digital and business skills.'},
              {name:'Which AI and digital skills courses can I study?',acceptedAnswer:'The published catalogue includes courses in everyday AI skills, ChatGPT for Kenyan small businesses, AI for entrepreneurs and SMEs, professional productivity, AI-powered digital marketing, building websites with AI and prompt engineering.'},
              {name:'Can I study online from anywhere in Kenya?',acceptedAnswer:'The Academy can be accessed online from anywhere with a reliable internet connection and a compatible phone, tablet or computer.'},
              {name:'Are the courses self-paced or do I have to attend live classes?',acceptedAnswer:'Learning format depends on the programme. Check each programme listing for its current delivery format.'},
              {name:'How do I create an account and enrol in a course?',acceptedAnswer:'Choose a programme, create an account or sign in, and follow the enrolment instructions in the learner dashboard.'},
              {name:'Can I pay for an Academy course using M-Pesa?',acceptedAnswer:'M-Pesa checkout is available through the Academy enrolment flow. Access is updated after successful payment verification.'},
              {name:'Is there a discount if I want to study all the courses?',acceptedAnswer:'The homepage currently displays a complete learning bundle for seven published self-paced courses. Confirm the current price and inclusions on the offer before checkout.'},
              {name:'What happens after I enrol and how do I access my lessons?',acceptedAnswer:'After enrolment or payment is verified, sign in to the learner dashboard to access available courses, lessons and progress.'},
              {name:'Do the courses include practical exercises, quizzes or learning resources?',acceptedAnswer:'Course features vary and may include guided lessons, practice activities, knowledge checks, quizzes and supporting resources. Review each course description.'},
              {name:'Will I receive a certificate when I finish a course?',acceptedAnswer:'Certificate availability and completion conditions depend on the programme. Meet the completion and assessment requirements stated for that course.'},
              {name:'Who are the Academy courses designed for?',acceptedAnswer:'Programmes are intended for learners, professionals, entrepreneurs and small-business teams seeking practical skills for work, study or business.'},
              {name:'How can I get help with my account, enrolment or course access?',acceptedAnswer:'Contact info@imperialenterprise.co.ke for help with account access, enrolment, payment verification or course availability.'}
            ].map(item=>({'@type':'Question',name:item.name,acceptedAnswer:{'@type':'Answer',text:item.acceptedAnswer}}))
          })}}/>
        </div>
      </section>}

      <section className="academy-prefooter-motto" aria-label="Academy motto"><span className="academy-prefooter-rule"/><p>PRACTICAL DIGITAL SKILLS <i>FOR A CHANGING WORLD</i></p><span className="academy-prefooter-subtitle">Learn with purpose. Build with confidence. Grow with every skill.</span><span className="academy-prefooter-rule"/></section>
      <PublicFooter onSignup={() => { setAuthMode("signup"); setError(""); setNotice("") }} />

      {authMode && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B16]/75 p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={() => setAuthMode(null)}>
        <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9" onClick={event => event.stopPropagation()}>
          <div className="flex items-start justify-between"><div><p className="text-xs font-extrabold tracking-[0.2em] text-[#1746D1]">IMPERIAL ENTERPRISE ACADEMY</p><h2 id="auth-title" className="mt-2 text-2xl font-extrabold text-[#080B16]">{recoveryMode ? 'Choose a new password' : authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h2><p className="mt-2 text-sm text-slate-500">{recoveryMode ? 'Set a new password to regain access to your learner account.' : authMode === 'signup' ? 'Join the Academy and prepare your learning space.' : 'Sign in to access your learner dashboard.'}</p></div><button onClick={() => { setAuthMode(null); setRecoveryMode(false); setShowPassword(false) }} className="rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="Close"><X size={20} /></button></div>
          <form onSubmit={recoveryMode ? submitNewPassword : submitAuth} className="mt-7 space-y-4">
            {!recoveryMode && authMode === 'signup' && <label className="block text-xs font-bold text-slate-600">Full name<input required value={fullName} onChange={e => setFullName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2457E6]" placeholder="Enter your full name" /></label>}
            {!recoveryMode && <label className="block text-xs font-bold text-slate-600">Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2457E6]" placeholder="you@example.com" autoComplete="email" /></label>}
            <div>
              <label htmlFor="academy-auth-password" className="block text-xs font-bold text-slate-600">Password</label>
              <div className="relative mt-2">
                <input id="academy-auth-password" required type={showPassword ? 'text' : 'password'} minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-[#2457E6]" placeholder="At least 8 characters" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} />
                <button type="button" onClick={() => setShowPassword(value => !value)} className="absolute inset-y-0 right-2 flex w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}><span className="sr-only">{showPassword ? 'Hide password' : 'Show password'}</span>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
              </div>
              {authMode === 'signin' && !recoveryMode && <div className="mt-2 text-right"><button type="button" onClick={sendPasswordReset} disabled={resetBusy} className="text-xs font-bold text-[#1746D1] underline-offset-4 hover:underline disabled:opacity-50">{resetBusy ? 'Sending reset link…' : 'Forgot password?'}</button></div>}
            </div>
            {error && <p className="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{error}</p>}{notice && <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">{notice}</p>}
            <button disabled={authBusy} className="w-full rounded-full bg-[#080B16] px-6 py-4 text-sm font-bold text-white disabled:opacity-50">{authBusy ? 'Please wait…' : recoveryMode ? 'Update password' : authMode === 'signup' ? 'Create account' : 'Sign in'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">{recoveryMode ? 'Remembered your password?' : authMode === 'signup' ? 'Already have an account?' : 'New to the Academy?'} <button onClick={() => { setRecoveryMode(false); setAuthMode(authMode === 'signup' ? 'signin' : 'signup'); setError(''); setNotice(''); setShowPassword(false) }} className="font-bold text-[#eab308]">{recoveryMode ? 'Return to sign in' : authMode === 'signup' ? 'Sign in' : 'Create an account'}</button></p>
        </div>
      </div>}

      {selectedCourse && <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#080B16]/70 p-4" role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" onClick={() => setSelectedCourse(null)}>
        <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl sm:p-9" onClick={event => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fef9c3] text-[#eab308]"><CourseIcon type={selectedCourse.icon} /></div><button onClick={() => setSelectedCourse(null)} className="rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="Close details"><X size={20} /></button></div><p className="mt-6 text-[10px] font-extrabold tracking-[0.17em] text-[#1746D1]">{selectedCourse.category}</p><h3 id="course-dialog-title" className="mt-2 text-2xl font-extrabold leading-tight text-[#080B16]">{selectedCourse.title}</h3><p className="mt-4 text-sm leading-7 text-slate-600">{selectedCourse.description}</p><div className="mt-6 flex items-center justify-between border-y border-slate-100 py-4"><div><p className="text-[10px] font-bold tracking-widest text-slate-400">LAUNCH PRICE</p><p className="text-2xl font-extrabold text-[#080B16]">{selectedCourse.price}</p></div><div className="text-right text-xs text-slate-500"><p>{selectedCourse.format}</p><p className="mt-1">{selectedCourse.duration}</p></div></div><p className="mt-5 rounded-xl bg-[#E7EDFF] p-4 text-xs leading-6 text-slate-600">Create your free account or sign in to continue to learner checkout. Pay securely with M-Pesa.</p><button onClick={() => { setSelectedCourse(null); if (!session) setAuthMode('signup'); else setDashboardOpen(true) }} className="mt-6 w-full rounded-full bg-[#080B16] px-6 py-4 text-sm font-bold text-white hover:bg-[#173BA8]">{session ? 'Continue to checkout' : 'Create an account'}</button></div>
      </div>}
    </div>
  )
}

export default App
