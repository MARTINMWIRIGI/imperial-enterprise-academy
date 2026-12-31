import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Award, BookOpen, CheckCircle2, ClipboardCheck, RefreshCw, Save, Search, Users } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Day = { id:string; day_number:number; title:string; theme:string; lesson_content:string; practical_task:string; quiz_question:string; quiz_options:string[]; correct_option:number; explanation:string; is_published:boolean }
type Enrollment = { id:string; user_id:string; started_at:string; completed_at:string|null }
type Progress = { user_id:string; day_id:string; is_correct:boolean; completed_at:string }
type Review = { user_id:string; status:'pending'|'approved'|'revision_requested'; review_notes:string; reviewed_by:string|null; reviewed_at:string|null }
type Learner = { id:string; full_name:string; email?:string }
const field='w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900'

export function AdminChallengeManager() {
  const [days,setDays]=useState<Day[]>([])
  const [enrollments,setEnrollments]=useState<Enrollment[]>([])
  const [progress,setProgress]=useState<Progress[]>([])
  const [reviews,setReviews]=useState<Review[]>([])
  const [learners,setLearners]=useState<Learner[]>([])
  const [selectedDayId,setSelectedDayId]=useState('')
  const [draft,setDraft]=useState<Day|null>(null)
  const [optionsText,setOptionsText]=useState('[]')
  const [selectedLearner,setSelectedLearner]=useState('')
  const [reviewStatus,setReviewStatus]=useState<'pending'|'approved'|'revision_requested'>('pending')
  const [reviewNotes,setReviewNotes]=useState('')
  const [search,setSearch]=useState('')
  const [filter,setFilter]=useState('all')
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')

  async function load() {
    if(!supabase)return
    setLoading(true);setError('')
    const [d,e,p,r,l]=await Promise.all([
      supabase.from('ai_challenge_days').select('id,day_number,title,theme,lesson_content,practical_task,quiz_question,quiz_options,correct_option,explanation,is_published').order('day_number'),
      supabase.from('ai_challenge_enrollments').select('id,user_id,started_at,completed_at').order('started_at',{ascending:false}),
      supabase.from('ai_challenge_progress').select('user_id,day_id,is_correct,completed_at'),
      supabase.from('ai_challenge_certificate_reviews').select('user_id,status,review_notes,reviewed_by,reviewed_at'),
      supabase.from('profiles').select('id,full_name').order('full_name')
    ])
    const failure=d.error||e.error||p.error||r.error||l.error
    if(failure)setError('We could not load challenge information. Please refresh and try again.')
    setDays((d.data??[]) as Day[]);setEnrollments((e.data??[]) as Enrollment[]);setProgress((p.data??[]) as Progress[])
    setReviews((r.data??[]) as Review[]);setLearners((l.data??[]) as Learner[])
    setLoading(false)
  }
  useEffect(()=>{void load()},[])

  const learnerRows=useMemo(()=>enrollments.map(enrollment=>{
    const completed=new Set(progress.filter(item=>item.user_id===enrollment.user_id&&item.is_correct).map(item=>item.day_id)).size
    const learner=learners.find(item=>item.id===enrollment.user_id)
    const review=reviews.find(item=>item.user_id===enrollment.user_id)
    return { ...enrollment, completed, learnerName:learner?.full_name||'Learner account', review }
  }).filter(row=>{
    const q=search.trim().toLowerCase()
    const matches=q===''||row.learnerName.toLowerCase().includes(q)||row.user_id.toLowerCase().includes(q)
    const status=filter==='all'||(filter==='complete'?row.completed===28:filter==='in_progress'?row.completed>0&&row.completed<28:filter==='not_started'?row.completed===0:filter==='reviewed'?!!row.review:filter==='awaiting'?row.completed===28&&(!row.review||row.review.status==='pending'):true)
    return matches&&status
  }),[enrollments,progress,learners,reviews,search,filter])

  function chooseDay(day:Day){setSelectedDayId(day.id);setDraft({...day,quiz_options:[...day.quiz_options]});setOptionsText(day.quiz_options.join('\n'));setNotice('')}
  function chooseLearner(userId:string){
    setSelectedLearner(userId)
    const review=reviews.find(item=>item.user_id===userId)
    setReviewStatus(review?.status??'pending');setReviewNotes(review?.review_notes??'');setNotice('')
  }
  async function saveDay(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!draft)return
    const options=optionsText.split('\n').map(item=>item.trim()).filter(Boolean)
    if(!Array.isArray(options)||options.length<2||options.some(item=>typeof item!=='string'||!item.trim())||draft.correct_option<0||draft.correct_option>=options.length){setError('Add at least two answer choices and select a valid correct answer.');return}
    setBusy(true);setError('');setNotice('')
    const {error:e}=await supabase.from('ai_challenge_days').update({title:draft.title.trim(),theme:draft.theme.trim(),lesson_content:draft.lesson_content,practical_task:draft.practical_task,quiz_question:draft.quiz_question.trim(),quiz_options:options,correct_option:draft.correct_option,explanation:draft.explanation.trim()}).eq('id',draft.id)
    if(e)setError('We could not save this change. Please try again.');else{setDays(items=>items.map(item=>item.id===draft.id?{...draft,quiz_options:options}:item));setNotice('Day content saved. Existing learner progress has been preserved.')}
    setBusy(false)
  }
  async function togglePublish(day:Day){
    if(!supabase)return
    setBusy(true);setError('');setNotice('')
    const {error:e}=await supabase.from('ai_challenge_days').update({is_published:!day.is_published}).eq('id',day.id)
    if(e)setError('We could not save this change. Please try again.');else{setDays(items=>items.map(item=>item.id===day.id?{...item,is_published:!day.is_published}:item));if(draft?.id===day.id)setDraft({...draft,is_published:!day.is_published});setNotice(day.is_published?'Day unpublished. Learners can no longer open it.':'Day published and available to eligible learners.')}
    setBusy(false)
  }
  async function saveReview(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(!supabase||!selectedLearner)return
    const row=learnerRows.find(item=>item.user_id===selectedLearner)
    if(!row||row.completed!==28){setError('Only learners with all 28 days completed can enter certificate review.');return}
    setBusy(true);setError('');setNotice('')
    const user=(await supabase.auth.getUser()).data.user
    const {error:e}=await supabase.from('ai_challenge_certificate_reviews').upsert({user_id:selectedLearner,status:reviewStatus,review_notes:reviewNotes.trim(),reviewed_by:user?.id??null,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()},{onConflict:'user_id'})
    if(e)setError('We could not save this change. Please try again.');else{setNotice(reviewStatus==='approved'?'Challenge completion approved for certificate processing. No certificate has been issued automatically.':reviewStatus==='revision_requested'?'Revision requested and saved.':'Review marked as pending.');await load()}
    setBusy(false)
  }
  const complete=learnerRows.filter(item=>item.completed===28).length
  const awaiting=learnerRows.filter(item=>item.completed===28&&(!item.review||item.review.status==='pending')).length
  const published=days.filter(day=>day.is_published).length

  return <div className="space-y-5">
    <section className="rounded-3xl border border-blue-100 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-black tracking-[.18em] text-blue-700">ACADEMY CONTROL CENTRE</p><h2 className="mt-1 text-xl font-black text-slate-950">28-Day AI Challenge</h2><p className="mt-1 text-xs leading-5 text-slate-500">Manage daily learning content, monitor learner completion and review certificate eligibility.</p></div><button onClick={()=>void load()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 px-4 text-xs font-bold text-slate-700"><RefreshCw size={14}/> Refresh data</button></div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:'Challenge days',value:days.length+'/28',icon:BookOpen},{label:'Published days',value:published,icon:CheckCircle2},{label:'Enrolled learners',value:enrollments.length,icon:Users},{label:'Completed · awaiting review',value:complete+' · '+awaiting,icon:Award}].map(item=>{const Icon=item.icon;return <div key={item.label} className="rounded-2xl border border-slate-100 bg-slate-50 p-4"><Icon size={17} className="text-blue-600"/><p className="mt-3 text-xl font-black text-slate-950">{item.value}</p><p className="mt-1 text-[10px] font-semibold text-slate-500">{item.label}</p></div>})}</div>
    </section>
    {error&&<p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}{notice&&<p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    {loading?<p className="rounded-2xl bg-white p-6 text-sm text-slate-500">Loading challenge management data…</p>:<>
      <section className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <div className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-5"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black tracking-wider text-blue-700">CONTENT MANAGER</p><h3 className="mt-1 font-black text-slate-950">Daily curriculum</h3></div><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black text-blue-700">{days.length} days</span></div><div className="mt-4 max-h-[650px] space-y-2 overflow-y-auto pr-1">{days.map(day=><div key={day.id} className={'flex items-center gap-2 rounded-xl border p-2 '+(selectedDayId===day.id?'border-blue-300 bg-blue-50':'border-slate-100 bg-white')}><button onClick={()=>chooseDay(day)} className="min-w-0 flex-1 text-left"><span className="text-[10px] font-black text-blue-700">DAY {day.day_number}</span><span className="ml-2 text-xs font-bold text-slate-900">{day.title}</span></button><span className={'rounded-full px-2 py-1 text-[8px] font-black '+(day.is_published?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700')}>{day.is_published?'LIVE':'DRAFT'}</span><button disabled={busy} onClick={()=>void togglePublish(day)} className="rounded-lg border border-slate-200 px-2 py-1.5 text-[9px] font-bold text-slate-600">{day.is_published?'Unpublish':'Publish'}</button></div>)}</div></div>
        <div className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-5">{draft?<form onSubmit={saveDay} className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black tracking-wider text-blue-700">EDIT DAY {draft.day_number}</p><h3 className="font-black text-slate-950">Learning content</h3></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[9px] font-bold text-slate-600">Learner progress retained</span></div><label className="block text-[10px] font-bold text-slate-600">TITLE<input required className={field+' mt-1'} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label className="block text-[10px] font-bold text-slate-600">THEME<input required className={field+' mt-1'} value={draft.theme} onChange={e=>setDraft({...draft,theme:e.target.value})}/></label><label className="block text-[10px] font-bold text-slate-600">LESSON CONTENT<textarea required rows={7} className={field+' mt-1'} value={draft.lesson_content} onChange={e=>setDraft({...draft,lesson_content:e.target.value})}/></label><label className="block text-[10px] font-bold text-slate-600">PRACTICAL TASK<textarea required rows={3} className={field+' mt-1'} value={draft.practical_task} onChange={e=>setDraft({...draft,practical_task:e.target.value})}/></label><label className="block text-[10px] font-bold text-slate-600">KNOWLEDGE CHECK QUESTION<textarea required rows={2} className={field+' mt-1'} value={draft.quiz_question} onChange={e=>setDraft({...draft,quiz_question:e.target.value})}/></label><label className="block text-[10px] font-bold text-slate-600">ANSWER CHOICES · ONE PER LINE<textarea required rows={4} className={field+' mt-1'} placeholder={'First answer choice\nSecond answer choice\nThird answer choice'} value={optionsText} onChange={e=>{setOptionsText(e.target.value);setDraft({...draft,quiz_options:e.target.value.split('\n').map(item=>item.trim()).filter(Boolean)})}}/></label><label className="block text-[10px] font-bold text-slate-600">CORRECT ANSWER INDEX<input required type="number" min="0" max={(draft.quiz_options?.length??4)-1} className={field+' mt-1'} value={draft.correct_option} onChange={e=>setDraft({...draft,correct_option:Number(e.target.value)})}/><span className="mt-1 block font-normal text-slate-400">Choose the answer number that is correct. The first answer is 0, the second is 1, and so on.</span></label><label className="block text-[10px] font-bold text-slate-600">ANSWER EXPLANATION<textarea rows={3} className={field+' mt-1'} value={draft.explanation} onChange={e=>setDraft({...draft,explanation:e.target.value})}/></label><button disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-xs font-black text-white disabled:opacity-50"><Save size={15}/>{busy?'Saving…':'Save day content'}</button></form>:<div className="flex min-h-64 flex-col items-center justify-center text-center"><BookOpen size={30} className="text-blue-600"/><h3 className="mt-3 font-black text-slate-950">Choose a challenge day</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Select a day to edit its lesson, practical activity and knowledge check.</p></div>}</div>
      </section>
      <section className="rounded-3xl border border-blue-100 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-black tracking-wider text-blue-700">LEARNER ANALYTICS</p><h3 className="mt-1 font-black text-slate-950">Completion report & certificate review</h3><p className="mt-1 text-xs text-slate-500">A learner qualifies for review after all 28 daily checks are completed correctly.</p></div><span className="rounded-full bg-yellow-100 px-3 py-1.5 text-[9px] font-black text-yellow-900">{awaiting} awaiting review</span></div><div className="mt-4 flex flex-col gap-2 sm:flex-row"><label className="relative min-w-0 flex-1"><Search size={15} className="absolute left-3 top-3.5 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search learner name or account ID" className={field+' pl-9'}/></label><select value={filter} onChange={e=>setFilter(e.target.value)} className={field+' sm:w-56'}><option value="all">All learners</option><option value="complete">Completed 28 days</option><option value="awaiting">Awaiting certificate review</option><option value="reviewed">Reviewed</option><option value="in_progress">In progress</option><option value="not_started">No correct days yet</option></select></div><div className="mt-4 grid gap-3 lg:grid-cols-[1fr_.85fr]"><div className="space-y-2">{learnerRows.map(row=><button key={row.user_id} onClick={()=>chooseLearner(row.user_id)} className={'w-full rounded-2xl border p-3 text-left '+(selectedLearner===row.user_id?'border-blue-300 bg-blue-50':'border-slate-100 bg-white hover:bg-slate-50')}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-black text-slate-950">{row.learnerName}</p><p className="mt-1 text-[9px] text-slate-500">Started {new Date(row.started_at).toLocaleDateString()}</p></div><span className="shrink-0 rounded-full bg-sky-50 px-2 py-1 text-[9px] font-black text-sky-800">{row.completed}/28 days</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-500" style={{width:(row.completed/28*100)+'%'}}/></div><p className="mt-2 text-[9px] font-bold text-slate-500">{row.review?.status==='approved'?'APPROVED FOR CERTIFICATE PROCESSING':row.review?.status==='revision_requested'?'REVISION REQUESTED':row.completed===28?'READY FOR REVIEW':'IN PROGRESS'}</p></button>)}{learnerRows.length===0&&<p className="rounded-xl bg-slate-50 p-5 text-xs text-slate-500">No learners match this report filter.</p>}</div><div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">{selectedLearner&&learnerRows.find(row=>row.user_id===selectedLearner)?<form onSubmit={saveReview} className="space-y-3"><div><p className="text-[10px] font-black tracking-wider text-blue-700">CERTIFICATE REVIEW</p><h4 className="mt-1 font-black text-slate-950">{learnerRows.find(row=>row.user_id===selectedLearner)?.learnerName}</h4><p className="mt-1 text-[10px] text-slate-500">{learnerRows.find(row=>row.user_id===selectedLearner)?.completed}/28 verified daily checks</p></div>{learnerRows.find(row=>row.user_id===selectedLearner)?.completed===28?<><label className="block text-[10px] font-bold text-slate-600">REVIEW DECISION<select value={reviewStatus} onChange={e=>setReviewStatus(e.target.value as typeof reviewStatus)} className={field+' mt-1'}><option value="pending">Pending review</option><option value="approved">Approve for certificate processing</option><option value="revision_requested">Request further work</option></select></label><label className="block text-[10px] font-bold text-slate-600">REVIEW NOTES<textarea rows={5} value={reviewNotes} onChange={e=>setReviewNotes(e.target.value)} className={field+' mt-1'} placeholder="Record the review outcome and any next steps."/></label><button disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-yellow-400 text-xs font-black text-slate-950"><ClipboardCheck size={15}/>{busy?'Saving…':'Save review decision'}</button><p className="text-[10px] leading-5 text-slate-500">Approval records the Academy review decision only. It does not automatically create or issue a certificate.</p></>:<p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">Certificate review unlocks after all 28 days have been completed correctly.</p>}</form>:<p className="py-10 text-center text-xs leading-5 text-slate-500">Select a learner who has enrolled in the challenge to inspect their completion and review status.</p>}</div></div></section>
    </>}
  </div>
}
