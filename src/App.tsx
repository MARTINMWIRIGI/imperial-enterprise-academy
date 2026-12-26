import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock3, GraduationCap, LayoutDashboard, LibraryBig, LogIn, LogOut, Menu, PlayCircle, ShieldCheck, Sparkles, Star, UserRound, Users, Settings, BookOpenCheck, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import { LearningManager } from './components/LearningManager'
import { StudentLearning } from './components/StudentLearning'
import { EnrollmentManager } from './components/EnrollmentManager'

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

const courses: Course[] = [
  { category: 'AI & DIGITAL SKILLS', title: 'AI Skills for Everyday Life, Work & Business', description: 'Learn to use AI tools confidently for writing, research, productivity and practical business tasks.', price: 'KSh 500', format: 'Live online training', duration: '2 sessions', tag: 'FOUNDATION COURSE', icon: 'sparkles' },
  { category: 'BUSINESS TOOLKIT', title: '50 Practical ChatGPT Prompts', description: 'A practical digital guide with ready-to-adapt prompts for work, study, marketing and everyday tasks.', price: 'KSh 250', format: 'Digital e-book', duration: 'Instant access after launch', icon: 'book' },
  { category: 'BUSINESS & MARKETING', title: 'Digital Marketing for Beginners', description: 'Understand the foundations of online visibility, content planning and turning attention into enquiries.', price: 'KSh 750', format: 'Live online workshop', duration: '1 workshop', icon: 'marketing' },
]

function CourseIcon({ type }: { type: Course['icon'] }) {
  if (type === 'book') return <BookOpen size={21} />
  if (type === 'marketing') return <GraduationCap size={21} />
  return <Sparkles size={21} />
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile>({ full_name: '', phone: '' })
  const [role, setRole] = useState<Role>('student')
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [dashboardTab, setDashboardTab] = useState('overview')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [profileBusy, setProfileBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [managedCourses, setManagedCourses] = useState<ManagedCourse[]>([])
  const [learners, setLearners] = useState<{id:string;full_name:string;phone:string|null}[]>([])
  const [courseBusy, setCourseBusy] = useState(false)
  const [courseDraft, setCourseDraft] = useState({title:'',description:'',category:'AI & DIGITAL SKILLS',price_kes:'500',delivery_type:'live'})

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) {
        setDashboardOpen(false)
        setRole('student')
        setProfile({ full_name: '', phone: '' })
      }
    })
    return () => subscription.unsubscribe()
  }, [])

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
      if (profileResult.error) setError(profileResult.error.message)
      if (roleResult.error) setError(roleResult.error.message)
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
      if (courseResult.error) setError(courseResult.error.message)
      else setManagedCourses((courseResult.data ?? []) as ManagedCourse[])
      if (learnerResult.error) setError(learnerResult.error.message)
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
    if (createError) setError(createError.message)
    else {
      setManagedCourses(items => [data as ManagedCourse, ...items])
      setCourseDraft({title:'',description:'',category:'AI & DIGITAL SKILLS',price_kes:'500',delivery_type:'live'})
      setNotice('Course saved as a draft. Publish it when its content is ready.')
    }
    setCourseBusy(false)
  }

  async function changeCourseStatus(course: ManagedCourse) {
    if (!supabase) return
    const next = course.status === 'published' ? 'draft' : 'published'
    const { error: updateError } = await supabase.from('courses').update({status:next,updated_at:new Date().toISOString()}).eq('id',course.id)
    if (updateError) setError(updateError.message)
    else setManagedCourses(items => items.map(item => item.id === course.id ? {...item,status:next} : item))
  }

  const closeMenu = () => setMenuOpen(false)

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      setError('Authentication is not configured yet. Please try again shortly.')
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
          setDashboardOpen(true)
          setNotice('Your account is ready. Welcome to the Academy.')
        } else {
          setNotice('Account created. Check your email to confirm your address, then sign in.')
        }
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (signinError) throw signinError
        setAuthMode(null)
        setDashboardOpen(true)
        setNotice('You are signed in.')
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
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
    if (saveError) setError(saveError.message)
    else setNotice('Your profile has been updated.')
    setProfileBusy(false)
  }

  async function signOut() {
    if (!supabase) return
    const { error: signoutError } = await supabase.auth.signOut()
    if (signoutError) setError(signoutError.message)
    else setNotice('You have signed out.')
  }

  if (dashboardOpen && session) {
    const adminTabs = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'courses', label: 'Courses', icon: LibraryBig },
      { id: 'content', label: 'Content studio', icon: BookOpenCheck },
      { id: 'learners', label: 'Learners', icon: Users },
      { id: 'enrolments', label: 'Access & enrolments', icon: ShieldCheck },
      { id: 'settings', label: 'My profile', icon: Settings },
    ]
    return (
      <div className="academy-dashboard min-h-screen bg-[#f5f3ee] text-[#172033]">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101a32] text-white shadow-lg shadow-slate-950/10">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setDashboardOpen(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d2ad60] text-[#101a32]" aria-label="Back to Academy home"><GraduationCap size={23}/></button>
              <div className="min-w-0"><p className="truncate text-sm font-black tracking-[0.12em]">IMPERIAL <span className="text-[#e4c47c]">ACADEMY</span></p><p className="text-[10px] tracking-[0.18em] text-slate-400">LEARN. BUILD. GROW.</p></div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden max-w-[190px] truncate text-xs text-slate-300 sm:block">{session.user.email}</span>
              <span className="rounded-full border border-[#d2ad60]/40 bg-[#d2ad60]/10 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-[#f2d58d]">{role === 'admin' ? 'ADMIN' : 'LEARNER'}</span>
              <button onClick={signOut} className="flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-xs font-bold transition hover:bg-white/10"><LogOut size={15}/><span className="hidden sm:inline">Sign out</span></button>
            </div>
          </div>
        </header>
        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[248px_minmax(0,1fr)]">
          <aside className="hidden min-h-[calc(100vh-65px)] border-r border-slate-200/80 bg-white/75 px-4 py-7 lg:block">
            <p className="px-3 text-[10px] font-black tracking-[0.2em] text-slate-400">{role === 'admin' ? 'WORKSPACE' : 'YOUR SPACE'}</p>
            <nav className="mt-4 space-y-1">
              {(role === 'admin' ? adminTabs : [{id:'overview',label:'My learning',icon:BookOpenCheck},{id:'settings',label:'My profile',icon:Settings}]).map(item => {
                const Icon = item.icon
                return <button key={item.id} onClick={() => setDashboardTab(item.id)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition ${dashboardTab === item.id ? 'bg-[#101a32] text-white shadow-md shadow-slate-900/10' : 'text-slate-600 hover:bg-[#f5f3ee] hover:text-[#101a32]'}`}><Icon size={17}/>{item.label}{dashboardTab === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#e3bf70]"/>}</button>
              })}
            </nav>
            <div className="mt-10 rounded-2xl bg-[#101a32] p-4 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d2ad60] text-[#101a32]"><Sparkles size={18}/></div>
              <p className="mt-4 text-sm font-extrabold">Learn. Build. Grow.</p>
              <p className="mt-1 text-xs leading-5 text-slate-300">Practical skills for a changing world.</p>
              <div className="mt-4 h-px bg-white/10"/><p className="mt-3 text-[10px] tracking-wider text-[#e4c47c]">IMPERIAL ENTERPRISE KENYA</p>
            </div>
          </aside>
          <main className="min-w-0 px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-9 lg:pb-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-black tracking-[0.22em] text-[#a77925]">{role === 'admin' ? 'ACADEMY CONTROL CENTRE' : 'YOUR LEARNING SPACE'}</p>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-[#101a32] sm:text-3xl">{role === 'admin' ? (adminTabs.find(t => t.id === dashboardTab)?.label || 'Overview') : (dashboardTab === 'settings' ? 'Your profile' : `Welcome${profile.full_name ? ', ' + profile.full_name.split(' ')[0] : ''}`)}</h1>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm">{role === 'admin' ? 'A clear view of your academy, courses and learners.' : 'Pick up where you left off and keep building your skills.'}</p>
              </div>
              {role === 'admin' && <div className="hidden rounded-xl border border-[#d2ad60]/30 bg-white px-4 py-2 text-right sm:block"><p className="text-[10px] font-bold tracking-wider text-slate-400">ACADEMY STATUS</p><p className="mt-1 flex items-center gap-2 text-xs font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Workspace active</p></div>}
            </div>
            {notice && <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={18} className="mt-0.5 shrink-0"/><p>{notice}</p></div>}
            {error && <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
            {role === 'admin' ? <>
              {dashboardTab === 'overview' && <div className="space-y-6">
                <section className="relative overflow-hidden rounded-[28px] bg-[#101a32] p-6 text-white sm:p-8">
                  <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border-[28px] border-[#d2ad60]/10"/><div className="pointer-events-none absolute -bottom-24 right-28 h-56 w-56 rounded-full bg-[#d2ad60]/10 blur-2xl"/>
                  <div className="relative max-w-2xl"><p className="text-[10px] font-black tracking-[0.22em] text-[#e4c47c]">YOUR ACADEMY AT A GLANCE</p><h2 className="mt-3 text-2xl font-black leading-tight sm:text-3xl">Build a learning experience that moves people forward.</h2><p className="mt-3 max-w-xl text-xs leading-6 text-slate-300 sm:text-sm">Manage your learning catalogue, shape course content and give learners access from one workspace.</p><button onClick={() => setDashboardTab('courses')} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d2ad60] px-5 text-xs font-extrabold text-[#101a32] transition hover:bg-[#e4c47c]">Manage courses <ArrowRight size={15}/></button></div>
                </section>
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><p className="text-[10px] font-bold tracking-wider text-slate-400">LEARNERS</p><p className="mt-2 text-3xl font-black text-[#101a32]">{learners.length}</p><p className="mt-1 text-[11px] text-slate-500">Registered accounts</p></div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><p className="text-[10px] font-bold tracking-wider text-slate-400">COURSES</p><p className="mt-2 text-3xl font-black text-[#101a32]">{managedCourses.length}</p><p className="mt-1 text-[11px] text-slate-500">In your catalogue</p></div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><p className="text-[10px] font-bold tracking-wider text-slate-400">PUBLISHED</p><p className="mt-2 text-3xl font-black text-[#101a32]">{managedCourses.filter(c => c.status === 'published').length}</p><p className="mt-1 text-[11px] text-slate-500">Visible programmes</p></div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><p className="text-[10px] font-bold tracking-wider text-slate-400">DRAFTS</p><p className="mt-2 text-3xl font-black text-[#101a32]">{managedCourses.filter(c => c.status === 'draft').length}</p><p className="mt-1 text-[11px] text-slate-500">Still in preparation</p></div>
                </div>
                <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h3 className="font-extrabold text-[#101a32]">Recent courses</h3><p className="mt-1 text-xs text-slate-500">Your latest catalogue items</p></div><button onClick={() => setDashboardTab('courses')} className="text-xs font-bold text-[#9b742b]">View all <ArrowRight className="ml-1 inline" size={13}/></button></div><div className="mt-4 space-y-3">{managedCourses.slice(0,4).map(course => <div key={course.id} className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f7f5ef] p-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#101a32] text-[#e4c47c]"><BookOpen size={18}/></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[#101a32]">{course.title}</p><p className="mt-1 text-[10px] text-slate-500">KSh {course.price_kes.toLocaleString('en-KE')} · {course.delivery_type.replace('_',' ')}</p></div><span className={`rounded-full px-2 py-1 text-[9px] font-extrabold uppercase ${course.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{course.status}</span></div>)}{managedCourses.length === 0 && <p className="rounded-xl bg-[#f7f5ef] p-4 text-xs text-slate-500">Your courses will appear here when created.</p>}</div></div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h3 className="font-extrabold text-[#101a32]">Quick actions</h3><p className="mt-1 text-xs text-slate-500">Jump straight into your workflow.</p><div className="mt-4 grid gap-2"><button onClick={() => setDashboardTab('courses')} className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-[#101a32] hover:border-[#d2ad60]"><LibraryBig size={17} className="text-[#a77925]"/> Create or publish a course <ChevronRight/></button><button onClick={() => setDashboardTab('content')} className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-[#101a32] hover:border-[#d2ad60]"><BookOpenCheck size={17} className="text-[#a77925]"/> Build course lessons <ChevronRight/></button><button onClick={() => setDashboardTab('enrolments')} className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-[#101a32] hover:border-[#d2ad60]"><ShieldCheck size={17} className="text-[#a77925]"/> Grant learner access <ChevronRight/></button></div></div>
                </section>
              </div>}
              {dashboardTab === 'courses' && <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]"><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-extrabold text-[#101a32]">Create a course</h2><p className="mt-1 text-xs leading-5 text-slate-500">Start with a clear title, promise and price. New courses are saved as drafts.</p><form onSubmit={createCourse} className="mt-5 grid gap-3"><input required value={courseDraft.title} onChange={e=>setCourseDraft(v=>({...v,title:e.target.value}))} placeholder="Course title" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"/><textarea required value={courseDraft.description} onChange={e=>setCourseDraft(v=>({...v,description:e.target.value}))} placeholder="Short course description" rows={4} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"/><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><input required value={courseDraft.category} onChange={e=>setCourseDraft(v=>({...v,category:e.target.value}))} placeholder="Category" className="min-w-0 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><input required type="number" min="0" value={courseDraft.price_kes} onChange={e=>setCourseDraft(v=>({...v,price_kes:e.target.value}))} placeholder="Price (KES)" className="min-w-0 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/></div><select value={courseDraft.delivery_type} onChange={e=>setCourseDraft(v=>({...v,delivery_type:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"><option value="live">Live training</option><option value="self_paced">Self-paced course</option><option value="digital_product">Digital product</option><option value="workshop">Workshop</option></select><button disabled={courseBusy} className="min-h-12 rounded-full bg-[#101a32] px-5 text-sm font-bold text-white disabled:opacity-50">{courseBusy?'Saving…':'Save course draft'}</button></form></section><section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-extrabold text-[#101a32]">Course catalogue</h2><p className="mt-1 text-xs text-slate-500">Control what learners can discover.</p><div className="mt-5 space-y-3">{managedCourses.map(course=><div key={course.id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold text-[#101a32]">{course.title}</p><p className="mt-1 text-xs text-slate-500">KSh {course.price_kes.toLocaleString('en-KE')} · {course.category}</p><span className="mt-2 inline-flex rounded-full bg-[#f7f5ef] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">{course.status}</span></div><button onClick={()=>changeCourseStatus(course)} className="min-h-10 shrink-0 rounded-full border border-[#101a32]/20 px-4 text-xs font-bold hover:border-[#c59a45]">{course.status==='published'?'Unpublish course':'Publish course'}</button></div>)}{managedCourses.length===0&&<p className="rounded-xl bg-[#f7f5ef] p-4 text-xs text-slate-500">No courses yet. Create your first course.</p>}</div></section></div>}
              {dashboardTab === 'content' && <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><div className="mb-4"><h2 className="text-lg font-extrabold text-[#101a32]">Content studio</h2><p className="mt-1 text-xs text-slate-500">Organise your curriculum into modules and lessons.</p></div><LearningManager courses={managedCourses}/></section>}
              {dashboardTab === 'learners' && <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold text-[#101a32]">Learner directory</h2><p className="mt-1 text-xs text-slate-500">{learners.length} registered accounts</p></div><Users className="text-[#a77925]"/></div><div className="mt-5 space-y-2">{learners.map((learner,i)=><div key={learner.id} className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f7f5ef] p-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101a32] text-xs font-black text-[#e4c47c]">{(learner.full_name || 'L').slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-[#101a32]">{learner.full_name||'Learner '+(i+1)}</p><p className="truncate text-xs text-slate-500">{learner.phone||'No phone added'}</p></div><span className="text-[9px] font-bold tracking-wider text-emerald-700">REGISTERED</span></div>)}</div></section>}
              {dashboardTab === 'enrolments' && <div className="space-y-4"><div className="rounded-2xl bg-[#101a32] p-5 text-white"><h2 className="font-extrabold">Learner access desk</h2><p className="mt-1 text-xs leading-5 text-slate-300">Grant or restore course access manually. Payment verification is not connected yet.</p></div><EnrollmentManager courses={managedCourses} learners={learners}/></div>}
              {dashboardTab === 'settings' && <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold text-[#101a32]">Your profile</h2><p className="mt-1 text-xs text-slate-500">Signed in as {session.user.email}</p><form onSubmit={saveProfile} className="mt-6 space-y-4"><label className="block text-xs font-bold text-slate-600">Full name<input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c59a45]" placeholder="Your full name"/></label><label className="block text-xs font-bold text-slate-600">Phone number<input value={profile.phone ?? ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c59a45]" placeholder="e.g. 07xx xxx xxx"/></label><button disabled={profileBusy} className="min-h-11 rounded-full bg-[#101a32] px-6 text-sm font-bold text-white disabled:opacity-50">{profileBusy?'Saving…':'Save profile'}</button></form></section>}
            </> : dashboardTab === 'settings' ? <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold text-[#101a32]">Your profile</h2><p className="mt-1 text-xs text-slate-500">Signed in as {session.user.email}</p><form onSubmit={saveProfile} className="mt-6 space-y-4"><label className="block text-xs font-bold text-slate-600">Full name<input value={profile.full_name} onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Your full name"/></label><label className="block text-xs font-bold text-slate-600">Phone number<input value={profile.phone ?? ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="e.g. 07xx xxx xxx"/></label><button disabled={profileBusy} className="min-h-11 rounded-full bg-[#101a32] px-6 text-sm font-bold text-white">{profileBusy?'Saving…':'Save profile'}</button></form></section> : <div className="space-y-5"><section className="relative overflow-hidden rounded-[28px] bg-[#101a32] p-6 text-white sm:p-8"><div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border-[22px] border-[#d2ad60]/10"/><p className="relative text-[10px] font-black tracking-[0.2em] text-[#e4c47c]">WELCOME TO YOUR NEXT CHAPTER</p><h2 className="relative mt-3 max-w-xl text-2xl font-black leading-tight sm:text-3xl">Small steps today. Bigger possibilities tomorrow.</h2><p className="relative mt-3 max-w-xl text-xs leading-6 text-slate-300 sm:text-sm">Your learning space brings your enrolled courses and lessons together. Keep showing up, keep practising.</p></section><section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><div className="mb-4 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f0df] text-[#9b742b]"><BookOpenCheck size={19}/></div><div><h2 className="font-extrabold text-[#101a32]">My learning library</h2><p className="mt-1 text-xs text-slate-500">Your active courses and learning materials</p></div></div><StudentLearning/></section></div>}
            <p className="mt-8 hidden text-[10px] text-slate-400 sm:block">Your account data is protected by database row-level security.</p>
          </main>
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-8px_30px_rgba(16,26,50,0.08)] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-lg items-stretch justify-around gap-1">
            {(role === 'admin' ? adminTabs.filter(t => ['overview','courses','content','learners','enrolments'].includes(t.id)) : [{id:'overview',label:'Learning',icon:BookOpenCheck},{id:'settings',label:'Profile',icon:Settings}]).map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => setDashboardTab(item.id)} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[9px] font-bold ${dashboardTab === item.id ? 'text-[#9b742b]' : 'text-slate-400'}`}><Icon size={19}/><span className="truncate">{item.label}</span></button> })}
          </div>
        </nav>
      </div>
    )
  }s 

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-[#172033]">
      <div className="bg-[#101a32] px-4 py-2 text-center text-xs font-medium tracking-wide text-[#f2d58d]">PRACTICAL DIGITAL SKILLS FOR A CHANGING WORLD</div>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-[#fbfaf7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3" aria-label="Imperial Enterprise Academy home">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101a32] text-[#f2d58d]"><GraduationCap size={23} /></div>
            <div><div className="text-sm font-extrabold tracking-tight text-[#101a32]">IMPERIAL</div><div className="text-[10px] font-semibold tracking-[0.22em] text-slate-500">ENTERPRISE ACADEMY</div></div>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a className="transition hover:text-[#b58b36]" href="#programmes">Programmes</a><a className="transition hover:text-[#b58b36]" href="#how-it-works">How it works</a><a className="transition hover:text-[#b58b36]" href="#about">About us</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {session ? <button onClick={() => { setDashboardOpen(true); setNotice('') }} className="rounded-full bg-[#101a32] px-5 py-3 text-sm font-bold text-white"><UserRound className="mr-1 inline" size={15} /> My dashboard</button> : <button onClick={() => { setAuthMode('signin'); setError(''); setNotice('') }} className="rounded-full border border-[#101a32]/20 px-5 py-3 text-sm font-bold text-[#101a32]"><LogIn className="mr-1 inline" size={15} /> Sign in</button>}
            <a href="#programmes" className="rounded-full bg-[#c59a45] px-5 py-3 text-sm font-bold text-[#101a32] transition hover:bg-[#d9b768]">Explore learning <ArrowRight className="ml-1 inline" size={16} /></a>
          </div>
          <button className="rounded-lg p-2 text-[#101a32] md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        </div>
        {menuOpen && <nav className="flex flex-col gap-4 border-t border-slate-200 bg-[#fbfaf7] px-6 py-5 text-sm font-semibold md:hidden">
          <a href="#programmes" onClick={closeMenu}>Programmes</a><a href="#how-it-works" onClick={closeMenu}>How it works</a><a href="#about" onClick={closeMenu}>About us</a>
          {session ? <button onClick={() => { setDashboardOpen(true); closeMenu() }} className="text-left text-[#a77925]">My dashboard</button> : <button onClick={() => { setAuthMode('signin'); closeMenu() }} className="text-left text-[#a77925]">Sign in / Create account</button>}
        </nav>}
      </header>

      {notice && <div className="mx-auto max-w-7xl px-5 pt-4 text-sm text-emerald-700">{notice}</div>}
      {error && <div className="mx-auto max-w-7xl px-5 pt-4 text-sm text-red-700">{error}</div>}

      <main>
        <section className="relative overflow-hidden bg-[#101a32]">
          <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-[#d2ad60]/20" /><div className="pointer-events-none absolute -right-10 -top-16 h-72 w-72 rounded-full border border-[#d2ad60]/20" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1.1fr_.9fr] md:py-28 lg:px-8">
            <div className="relative z-10">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d2ad60]/30 bg-white/5 px-4 py-2 text-xs font-bold tracking-[0.16em] text-[#f2d58d]"><Sparkles size={14} /> LEARN. BUILD. GROW.</div>
              <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">Skills that move you <span className="text-[#e5c477]">forward.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">Practical courses, live training and digital resources to help you work smarter, build confidently and grow in a changing digital world.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row"><a href="#programmes" className="rounded-full bg-[#d2ad60] px-7 py-4 text-center text-sm font-extrabold text-[#101a32] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#e4c77f]">Explore programmes <ArrowRight className="ml-2 inline" size={17} /></a>{session ? <button onClick={() => setDashboardOpen(true)} className="rounded-full border border-white/25 px-7 py-4 text-sm font-bold text-white hover:bg-white/10">Open my dashboard</button> : <button onClick={() => setAuthMode('signup')} className="rounded-full border border-white/25 px-7 py-4 text-sm font-bold text-white hover:bg-white/10">Create a free account</button>}</div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-slate-300"><span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#e5c477]" /> Practical and accessible</span><span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#e5c477]" /> Live and self-paced options</span></div>
            </div>
            <div className="relative mx-auto w-full max-w-md"><div className="absolute -inset-4 rounded-[2rem] border border-[#d2ad60]/20" /><div className="relative overflow-hidden rounded-[1.7rem] border border-white/10 bg-gradient-to-br from-[#243555] to-[#17233d] p-7 shadow-2xl sm:p-9">
              <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[0.2em] text-[#e5c477]">YOUR NEXT CHAPTER</span><Sparkles className="text-[#e5c477]" size={20} /></div>
              <div className="my-10 flex h-44 items-center justify-center rounded-2xl border border-white/10 bg-[#101a32]/60"><div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#d2ad60]/50 bg-[#d2ad60]/10"><GraduationCap size={58} strokeWidth={1.2} className="text-[#e5c477]" /><span className="absolute -right-3 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#d2ad60] text-[#101a32]"><Star size={16} fill="currentColor" /></span></div></div>
              <p className="text-2xl font-extrabold leading-snug text-white">Turn knowledge into <span className="text-[#e5c477]">possibility.</span></p><p className="mt-3 text-sm leading-6 text-slate-300">Start with a practical skill. Apply what you learn. Keep growing.</p><div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-300"><span>IMPERIAL ENTERPRISE ACADEMY</span><span className="font-bold tracking-widest text-[#e5c477]">IEA / 01</span></div>
            </div></div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-8 sm:grid-cols-3 lg:px-8">{[['Learn with purpose','Focused lessons built around real tasks.'],['Apply immediately','Exercises and resources you can use.'],['Grow at your pace','Join live sessions or learn independently.']].map(([title, copy]) => <div key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f0df] text-[#9b742b]"><CheckCircle2 size={20} /></div><div><h3 className="font-bold text-[#101a32]">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{copy}</p></div></div>)}</section>

        <section id="programmes" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-xs font-extrabold tracking-[0.2em] text-[#a77925]">START LEARNING</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#101a32] sm:text-4xl">Explore our programmes</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">Practical learning experiences designed to help you take your next step.</p></div><span className="text-sm font-semibold text-slate-400">Initial learning collection</span></div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{courses.map((course,index) => <article key={course.title} className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-[#182744] to-[#30476a]"><div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-white/10" /><div className="absolute -right-1 -top-3 h-28 w-28 rounded-full border border-white/10" /><div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#e5c477]/40 bg-[#e5c477]/10 text-[#e5c477]"><CourseIcon type={course.icon} /></div>{course.tag && <span className="absolute left-5 top-5 rounded-full bg-[#d2ad60] px-3 py-1 text-[10px] font-extrabold tracking-widest text-[#101a32]">{course.tag}</span>}<span className="absolute bottom-4 right-5 text-xs font-bold tracking-[0.18em] text-white/45">0{index+1} / IEA</span></div>
            <div className="flex flex-1 flex-col p-6"><p className="text-[10px] font-extrabold tracking-[0.17em] text-[#a77925]">{course.category}</p><h3 className="mt-3 text-xl font-extrabold leading-snug text-[#101a32]">{course.title}</h3><p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{course.description}</p><div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500"><span className="flex items-center gap-1.5"><PlayCircle size={14} /> {course.format}</span><span className="flex items-center gap-1.5"><Clock3 size={14} /> {course.duration}</span></div><div className="mt-6 flex items-center justify-between"><div><span className="text-[10px] font-bold tracking-widest text-slate-400">STARTING AT</span><p className="text-2xl font-extrabold text-[#101a32]">{course.price}</p></div><button onClick={() => setSelectedCourse(course)} className="rounded-full bg-[#101a32] px-5 py-3 text-xs font-bold text-white hover:bg-[#263b60]">View details <ArrowRight className="ml-1 inline" size={14} /></button></div></div>
          </article>)}</div><p className="mt-6 text-xs leading-5 text-slate-400">Launch catalogue and indicative prices. Course dates, downloadable files and enrolment checkout will be activated in the next build stages.</p>
        </section>

        <section id="how-it-works" className="scroll-mt-24 bg-[#f1eee7] py-16 lg:py-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="max-w-2xl"><p className="text-xs font-extrabold tracking-[0.2em] text-[#a77925]">SIMPLE BY DESIGN</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#101a32] sm:text-4xl">A clear path from learning to doing.</h2></div><div className="mt-10 grid gap-8 md:grid-cols-3">{[['01','Choose your programme','Explore courses and practical resources that match your goals.'],['02','Learn and participate','Join a scheduled live class or work through self-paced material.'],['03','Put skills into action','Practise with guided activities and track your learning journey.']].map(([number,title,copy]) => <div key={number} className="border-t-2 border-[#c59a45] pt-5"><span className="text-sm font-extrabold tracking-widest text-[#b58b36]">{number}</span><h3 className="mt-4 text-xl font-extrabold text-[#101a32]">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{copy}</p></div>)}</div></div></section>

        <section id="about" className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8 lg:py-24"><div className="rounded-3xl bg-[#101a32] p-8 text-[#e5c477] sm:p-10"><ShieldCheck size={34} strokeWidth={1.4} /><p className="mt-8 text-xs font-bold tracking-[0.2em]">THE IMPERIAL APPROACH</p><p className="mt-3 text-3xl font-extrabold leading-tight text-white">Knowledge should create opportunity.</p><p className="mt-5 text-sm leading-7 text-slate-300">We focus on accessible, relevant skills that learners can put to work in real life.</p></div><div><p className="text-xs font-extrabold tracking-[0.2em] text-[#a77925]">ABOUT THE ACADEMY</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#101a32] sm:text-4xl">Built for curious minds and ambitious doers.</h2><p className="mt-5 text-base leading-8 text-slate-600">Imperial Enterprise Academy is a learning initiative by Imperial Enterprise Kenya. Our aim is to make practical digital knowledge easier to access through focused training, useful learning resources and skills-first experiences.</p><p className="mt-4 text-base leading-8 text-slate-600">Whether you are exploring AI, strengthening your business skills or learning how to navigate digital tools, start where you are and keep moving forward.</p></div></section>

        <section className="bg-[#101a32] px-5 py-16 text-center lg:py-20"><p className="text-xs font-extrabold tracking-[0.2em] text-[#e5c477]">YOUR NEXT STEP STARTS HERE</p><h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Ready to learn something useful?</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-300">Create an account now and be ready when enrolment opens.</p><button onClick={() => setAuthMode('signup')} className="mt-8 rounded-full bg-[#d2ad60] px-7 py-4 text-sm font-extrabold text-[#101a32] hover:bg-[#e4c77f]">Create your free account</button></section>
      </main>
      <footer className="bg-[#0b1325] px-5 py-8 text-slate-400"><div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d2ad60] text-[#101a32]"><GraduationCap size={20} /></div><div><p className="text-sm font-extrabold text-white">IMPERIAL ENTERPRISE ACADEMY</p><p className="text-xs">Learn. Build. Grow.</p></div></div><p className="text-xs">© {new Date().getFullYear()} Imperial Enterprise Kenya. All rights reserved.</p></div></footer>

      {authMode && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07101f]/75 p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={() => setAuthMode(null)}>
        <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9" onClick={event => event.stopPropagation()}>
          <div className="flex items-start justify-between"><div><p className="text-xs font-extrabold tracking-[0.2em] text-[#a77925]">IMPERIAL ENTERPRISE ACADEMY</p><h2 id="auth-title" className="mt-2 text-2xl font-extrabold text-[#101a32]">{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h2><p className="mt-2 text-sm text-slate-500">{authMode === 'signup' ? 'Join the Academy and prepare your learning space.' : 'Sign in to access your learner dashboard.'}</p></div><button onClick={() => setAuthMode(null)} className="rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="Close"><X size={20} /></button></div>
          <form onSubmit={submitAuth} className="mt-7 space-y-4">
            {authMode === 'signup' && <label className="block text-xs font-bold text-slate-600">Full name<input required value={fullName} onChange={e => setFullName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c59a45]" placeholder="Enter your full name" /></label>}
            <label className="block text-xs font-bold text-slate-600">Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c59a45]" placeholder="you@example.com" autoComplete="email" /></label>
            <label className="block text-xs font-bold text-slate-600">Password<input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c59a45]" placeholder="At least 8 characters" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} /></label>
            {error && <p className="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{error}</p>}{notice && <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">{notice}</p>}
            <button disabled={authBusy} className="w-full rounded-full bg-[#101a32] px-6 py-4 text-sm font-bold text-white disabled:opacity-50">{authBusy ? 'Please wait…' : authMode === 'signup' ? 'Create account' : 'Sign in'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">{authMode === 'signup' ? 'Already have an account?' : 'New to the Academy?'} <button onClick={() => { setAuthMode(authMode === 'signup' ? 'signin' : 'signup'); setError(''); setNotice('') }} className="font-bold text-[#9b742b]">{authMode === 'signup' ? 'Sign in' : 'Create an account'}</button></p>
          <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">Your account is protected by secure authentication and row-level database permissions.</p>
        </div>
      </div>}

      {selectedCourse && <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#07101f]/70 p-4" role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" onClick={() => setSelectedCourse(null)}>
        <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl sm:p-9" onClick={event => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f0df] text-[#9b742b]"><CourseIcon type={selectedCourse.icon} /></div><button onClick={() => setSelectedCourse(null)} className="rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="Close details"><X size={20} /></button></div><p className="mt-6 text-[10px] font-extrabold tracking-[0.17em] text-[#a77925]">{selectedCourse.category}</p><h3 id="course-dialog-title" className="mt-2 text-2xl font-extrabold leading-tight text-[#101a32]">{selectedCourse.title}</h3><p className="mt-4 text-sm leading-7 text-slate-600">{selectedCourse.description}</p><div className="mt-6 flex items-center justify-between border-y border-slate-100 py-4"><div><p className="text-[10px] font-bold tracking-widest text-slate-400">INDICATIVE PRICE</p><p className="text-2xl font-extrabold text-[#101a32]">{selectedCourse.price}</p></div><div className="text-right text-xs text-slate-500"><p>{selectedCourse.format}</p><p className="mt-1">{selectedCourse.duration}</p></div></div><p className="mt-5 rounded-xl bg-[#f7f5ef] p-4 text-xs leading-6 text-slate-600">Enrolment and payment are not open yet. Create your free account to prepare for launch.</p><button onClick={() => { setSelectedCourse(null); if (!session) setAuthMode('signup'); else setDashboardOpen(true) }} className="mt-6 w-full rounded-full bg-[#101a32] px-6 py-4 text-sm font-bold text-white hover:bg-[#263b60]">{session ? 'Open my dashboard' : 'Create an account'}</button></div>
      </div>}
    </div>
  )
}

export default App
