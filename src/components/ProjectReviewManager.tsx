import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ClipboardCheck, ExternalLink, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Submission = {
  id: string; user_id: string; course_id: string; problem_statement: string
  prompts_used: string; output_description: string; output_link: string | null
  fact_checking_notes: string; reflection: string; submitted_at: string
  learner_name: string; course_title: string; review: Review | null
}
type Review = {
  problem_score: number; prompt_score: number; usefulness_score: number
  safety_score: number; reflection_score: number; total_score: number
  passed: boolean; feedback: string
}
const emptyScores = { problem_score: 0, prompt_score: 0, usefulness_score: 0, safety_score: 0, reflection_score: 0, feedback: '' }

export function ProjectReviewManager() {
  const [items, setItems] = useState<Submission[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [scores, setScores] = useState(emptyScores)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load() {
    if (!supabase) return
    setLoading(true); setError('')
    const { data, error: loadError } = await supabase.from('project_submissions').select('*').order('submitted_at', { ascending: false })
    if (loadError) { setError('We could not load learner submissions. Please refresh and try again.'); setLoading(false); return }
    const rows = data ?? []
    const userIds = [...new Set(rows.map(row => row.user_id))]
    const courseIds = [...new Set(rows.map(row => row.course_id))]
    const submissionIds = rows.map(row => row.id)
    const [profiles, courses, reviews] = await Promise.all([
      userIds.length ? supabase.from('profiles').select('id,full_name').in('id', userIds) : Promise.resolve({data:[]}),
      courseIds.length ? supabase.from('courses').select('id,title').in('id', courseIds) : Promise.resolve({data:[]}),
      submissionIds.length ? supabase.from('project_reviews').select('*').in('submission_id', submissionIds) : Promise.resolve({data:[]}),
    ])
    const profileMap = new Map((profiles.data ?? []).map((p:any) => [p.id, p.full_name]))
    const courseMap = new Map((courses.data ?? []).map((course:any) => [course.id, course.title]))
    const reviewMap = new Map((reviews.data ?? []).map((review:any) => [review.submission_id, review]))
    setItems(rows.map(row => ({...row, learner_name:profileMap.get(row.user_id) || 'Learner', course_title:courseMap.get(row.course_id) || 'Course', review:reviewMap.get(row.id) || null})))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function choose(item: Submission) {
    setSelected(item.id)
    setScores(item.review ? {
      problem_score:item.review.problem_score, prompt_score:item.review.prompt_score,
      usefulness_score:item.review.usefulness_score, safety_score:item.review.safety_score,
      reflection_score:item.review.reflection_score, feedback:item.review.feedback,
    } : emptyScores)
    setNotice('')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) return
    const {data:userData} = await supabase.auth.getUser()
    if (!userData.user) { setError('Your admin session has expired. Please sign in again.'); return }
    const total = scores.problem_score + scores.prompt_score + scores.usefulness_score + scores.safety_score + scores.reflection_score
    if (total > 100 || scores.problem_score > 15 || scores.prompt_score > 25 || scores.usefulness_score > 25 || scores.safety_score > 20 || scores.reflection_score > 15) {
      setError('One or more rubric scores exceed their allowed maximum.'); return
    }
    setSaving(true); setError(''); setNotice('')
    const {error: saveError} = await supabase.from('project_reviews').upsert({
      submission_id:selected, reviewer_id:userData.user.id, ...scores,
    }, {onConflict:'submission_id'})
    if (saveError) setError('We could not save this review. Please try again.')
    else { setNotice('Assessment saved. Pass status is calculated from the total and safety threshold.'); await load() }
    setSaving(false)
  }

  const active = items.find(item => item.id === selected) || null
  const isProductivityCourse = active?.course_title.toLowerCase().includes('productivity') ?? false
  const isEntrepreneursCourse = active?.course_title.toLowerCase().includes('entrepreneurs') ?? false
  const isMarketingCourse = active?.course_title.toLowerCase().includes('marketing') ?? false
  const isChatGPTMasteryCourse = active?.course_title.toLowerCase().includes('chatgpt mastery') ?? false
  const isPromptEngineeringCourse = active?.course_title.toLowerCase().includes('prompt engineering') ?? false
  const productivityRubricRows = [
    ['problem_score','Workflow clarity and baseline',15],
    ['prompt_score','Prompt quality and practical fit',25],
    ['usefulness_score','Output usefulness and implementation',25],
    ['safety_score','Verification, privacy and approvals',20],
    ['reflection_score','Measurement and reflection',15],
  ] as const
  const entrepreneurRubricRows = [
    ['problem_score','Problem evidence and fit',15],
    ['prompt_score','Workflow and pilot design',25],
    ['usefulness_score','Adoption roadmap and implementation',25],
    ['safety_score','Cost, risk, privacy and human controls',20],
    ['reflection_score','Measurement and go/no-go decision',15],
  ] as const
  const marketingRubricRows = [
    ['problem_score','Audience insight and campaign objective',15],
    ['prompt_score','Prompt quality and channel adaptation',25],
    ['usefulness_score','Content pack usefulness and accuracy',25],
    ['safety_score','Ethical, privacy and measurement controls',20],
    ['reflection_score','Evidence-based improvement and reflection',15],
  ] as const
  const chatgptRubricRows = [
    ['problem_score','Business task fit and outcome',15],
    ['prompt_score','Prompt library design and testing',25],
    ['usefulness_score','Business workflow and customer usefulness',25],
    ['safety_score','Privacy, accuracy and human approval',20],
    ['reflection_score','Documentation and 30-day adoption',15],
  ] as const
  const promptEngineeringRubricRows = [
    ['problem_score','Task definition and success criteria',15],
    ['prompt_score','Prompt structure, context and constraints',25],
    ['usefulness_score','Testing, refinement and output evaluation',25],
    ['safety_score','Safety and documentation',20],
    ['reflection_score','Reflection and limitations',15],
  ] as const
  const standardRubricRows = [
    ['problem_score','Problem clarity',15],
    ['prompt_score','Prompt quality',25],
    ['usefulness_score','Output usefulness',25],
    ['safety_score','Fact-checking and data safety',20],
    ['reflection_score','Reflection and next steps',15],
  ] as const
  const rubricRows = isProductivityCourse ? productivityRubricRows : isEntrepreneursCourse ? entrepreneurRubricRows : isMarketingCourse ? marketingRubricRows : isChatGPTMasteryCourse ? chatgptRubricRows : isPromptEngineeringCourse ? promptEngineeringRubricRows : standardRubricRows
  const pending = items.filter(item => !item.review).length

  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-slate-950 p-5 text-white">
      <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-300">CAPSTONE ASSESSMENT</p><h2 className="mt-1 text-xl font-black">Final project submissions</h2><p className="mt-1 text-xs text-sky-100/70">{items.length} submitted · {pending} awaiting review</p></div>
      <button onClick={load} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-xs font-bold"><RefreshCw size={14}/> Refresh</button>
    </div>
    {error && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
    {notice && <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    {loading ? <p className="p-6 text-sm text-slate-500">Loading submissions…</p> : <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-3">
        {items.map(item => <button key={item.id} onClick={() => choose(item)} className={`w-full rounded-2xl border p-4 text-left transition ${selected===item.id?'border-sky-400 bg-sky-50':'border-slate-200 bg-white hover:border-sky-200'}`}>
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-black text-slate-950">{item.learner_name}</p><p className="mt-1 truncate text-[11px] text-slate-500">{item.course_title}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-black ${item.review?(item.review.passed?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'):'bg-sky-100 text-sky-800'}`}>{item.review?(item.review.passed?'PASSED':'REVIEWED'):'PENDING'}</span></div>
          <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-600">{item.problem_statement}</p>
          <p className="mt-2 text-[10px] text-slate-400">{new Date(item.submitted_at).toLocaleString()}</p>
          {item.review && <p className="mt-1 text-xs font-bold text-slate-800">{item.review.total_score}/100 · Safety {item.review.safety_score}/20</p>}
        </button>)}
        {items.length===0 && <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-xs text-slate-500">No final projects have been submitted yet.</p>}
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-5">
        {active ? <>
          <div className="flex items-center gap-2"><ClipboardCheck className="text-sky-700"/><h3 className="font-black text-slate-950">Review {active.learner_name}'s project</h3></div>
          <div className="mt-4 space-y-3 text-xs leading-6 text-slate-700">
            <div><p className="font-black text-slate-950">Problem</p><p className="whitespace-pre-wrap">{active.problem_statement}</p></div>
            <div><p className="font-black text-slate-950">Prompts used</p><p className="whitespace-pre-wrap">{active.prompts_used}</p></div>
            <div><p className="font-black text-slate-950">Output</p><p className="whitespace-pre-wrap">{active.output_description}</p>{active.output_link && <a href={active.output_link} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 font-bold text-sky-700">Open submitted work <ExternalLink size={12}/></a>}</div>
            <div><p className="font-black text-slate-950">Accuracy and data safety</p><p className="whitespace-pre-wrap">{active.fact_checking_notes}</p></div>
            <div><p className="font-black text-slate-950">Reflection</p><p className="whitespace-pre-wrap">{active.reflection}</p></div>
          </div>
          <form onSubmit={save} className="mt-5 space-y-3 border-t border-slate-100 pt-5">
            <p className="text-xs font-black text-slate-950">Score the rubric</p>
            {rubricRows.map(([key,label,max]) => <label key={key} className="flex items-center justify-between gap-3 text-xs font-bold text-slate-700">{label}<span className="flex items-center gap-2"><input type="number" min="0" max={max} required value={scores[key]} onChange={event=>setScores(current=>({...current,[key]:Number(event.target.value)}))} className="w-20 rounded-lg border border-slate-200 px-2 py-2 text-right"/><span className="text-slate-400">/ {max}</span></span></label>)}
            <label className="block text-xs font-bold text-slate-700">Feedback<textarea required minLength={10} value={scores.feedback} onChange={event=>setScores(current=>({...current,feedback:event.target.value}))} className="mt-2 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" placeholder="Explain strengths, improvements and the next step."/></label>
            <div className="rounded-xl bg-sky-50 p-3 text-xs"><p className="font-black text-slate-950">Calculated total: {scores.problem_score+scores.prompt_score+scores.usefulness_score+scores.safety_score+scores.reflection_score}/100</p><p className="mt-1 text-slate-600">Pass requires at least 60 overall and 12/20 for safety.</p></div>
            <button disabled={saving} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-xs font-black text-white disabled:opacity-50"><CheckCircle2 size={15}/>{saving?'Saving assessment…':'Save assessment'}</button>
          </form>
        </> : <p className="py-12 text-center text-xs text-slate-500">Select a submission to review its work and enter the rubric scores.</p>}
      </div>
    </div>}
  </section>
}
