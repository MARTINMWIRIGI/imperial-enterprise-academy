import { useEffect, useMemo, useRef, useState } from 'react'
import { Award, CheckCircle2, ChevronRight, Circle, Clock3, LockKeyhole, Sparkles, Target, Lightbulb, MessageSquareText, Trophy, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'

type ChallengeDay = {
  id: string
  day_number: number
  title: string
  theme: string
  lesson_content: string
  practical_task: string
  quiz_question: string
  quiz_options: string[]
  correct_option: number
  explanation: string
}
type DayProgress = { day_id: string; is_correct: boolean; completed_at: string }
type DailyWork = { day_id: string; task_completed: boolean; reflection: string; updated_at: string }

export function AIChallenge() {
  const [userId, setUserId] = useState<string | null>(null)
  const [days, setDays] = useState<ChallengeDay[]>([])
  const [progress, setProgress] = useState<DayProgress[]>([])
  const [dailyWork, setDailyWork] = useState<DailyWork[]>([])
  const [workDirty, setWorkDirty] = useState(false)
  const [workStatus, setWorkStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const workRevision = useRef(0)
  const [startedAt, setStartedAt] = useState<string | null>(null)
  const [selectedDay, setSelectedDay] = useState(1)
  const [answer, setAnswer] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [taskChecked, setTaskChecked] = useState(false)
  const [reflection, setReflection] = useState('')
  const [showTip, setShowTip] = useState(false)

  useEffect(() => {
    if (!supabase) { setLoading(false); setError('The challenge is temporarily unavailable. Please try again shortly.'); return }
    let active = true
    async function load() {
      const { data: userData, error: userError } = await supabase!.auth.getUser()
      if (userError || !userData.user) { if (active) { setError('Sign in to start your 28-day challenge.'); setLoading(false) }; return }
      const user = userData.user
      const [dayResult, enrollmentResult, progressResult, workResult] = await Promise.all([
        supabase!.from('ai_challenge_days').select('id,day_number,title,theme,lesson_content,practical_task,quiz_question,quiz_options,correct_option,explanation').eq('is_published', true).order('day_number'),
        supabase!.from('ai_challenge_enrollments').select('started_at').eq('user_id', user.id).maybeSingle(),
        supabase!.from('ai_challenge_progress').select('day_id,is_correct,completed_at').eq('user_id', user.id).order('completed_at'),
        supabase!.from('ai_challenge_daily_work').select('day_id,task_completed,reflection,updated_at').eq('user_id', user.id),
      ])
      if (!active) return
      if (dayResult.error) setError('We could not load the challenge lessons. Please refresh and try again.')
      else setDays((dayResult.data ?? []) as ChallengeDay[])
      if (enrollmentResult.error) setError('We could not load your challenge details. Please refresh and try again.')
      else setStartedAt(enrollmentResult.data?.started_at ?? null)
      if (progressResult.error) setError('We could not load your learning progress. Please refresh and try again.')
      else setProgress((progressResult.data ?? []) as DayProgress[])
      if (workResult.error) setError('We could not load your saved practical work. Please refresh and try again.')
      else {
        const savedWork = (workResult.data ?? []) as DailyWork[]
        setDailyWork(savedWork)
        const firstDay = (dayResult.data ?? []).find((day: ChallengeDay) => day.day_number === 1)
        const firstDayWork = savedWork.find(item => item.day_id === firstDay?.id)
        setTaskChecked(firstDayWork?.task_completed ?? false)
        setReflection(firstDayWork?.reflection ?? '')
        setWorkStatus(firstDayWork ? 'saved' : 'idle')
      }
      setUserId(user.id)
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  const completedIds = useMemo(() => new Set(progress.filter(item => item.is_correct).map(item => item.day_id)), [progress])

  const completedCount = completedIds.size
  const activeDay = days.find(day => day.day_number === selectedDay) ?? days[0]
  const allComplete = days.length === 28 && completedCount === 28
  const unlockedThrough = Math.min(28, completedCount + 1)
  const xp = completedCount * 50
  const nextMilestone = completedCount < 7 ? 7 : completedCount < 14 ? 14 : completedCount < 21 ? 21 : 28
  const milestoneLabel = completedCount >= 28 ? 'Challenge champion' : completedCount >= 21 ? 'Almost unstoppable' : completedCount >= 14 ? 'Momentum builder' : completedCount >= 7 ? 'Consistency starter' : 'First steps'
  const milestoneProgress = Math.min(100, completedCount / nextMilestone * 100)

  const saveDailyWork = async (dayNumber: number) => {
    if (workDirty && supabase && userId && startedAt && activeDay) {
      const now = new Date().toISOString()
      const { error: pendingSaveError } = await supabase.from('ai_challenge_daily_work').upsert({
        user_id: userId, day_id: activeDay.id, task_completed: taskChecked, reflection, updated_at: now,
      }, { onConflict: 'user_id,day_id' })
      if (pendingSaveError) {
        setError('Save your current practical work before changing days. ' + 'Please try again.')
        return
      }
      setDailyWork(current => [...current.filter(item => item.day_id !== activeDay.id), {
        day_id: activeDay.id, task_completed: taskChecked, reflection, updated_at: now,
      }])
      setWorkDirty(false)
      setWorkStatus('saved')
      workRevision.current += 1
    }
    const targetDay = days.find(day => day.day_number === dayNumber)
    const saved = targetDay ? dailyWork.find(item => item.day_id === targetDay.id) : undefined
    setSelectedDay(dayNumber)
    setAnswer(null)
    setNotice('')
    setTaskChecked(saved?.task_completed ?? false)
    setReflection(saved?.reflection ?? '')
    setWorkDirty(false)
    setWorkStatus(saved ? 'saved' : 'idle')
  }

  useEffect(() => {
    if (!workDirty || !supabase || !userId || !startedAt || !activeDay) return
    const revision = workRevision.current
    const dayId = activeDay.id
    const taskCompleted = taskChecked
    const learningNote = reflection
    const timeout = window.setTimeout(async () => {
      setWorkStatus('saving')
      const now = new Date().toISOString()
      const { error: saveError } = await supabase!.from('ai_challenge_daily_work').upsert({
        user_id: userId, day_id: dayId, task_completed: taskCompleted, reflection: learningNote, updated_at: now,
      }, { onConflict: 'user_id,day_id' })
      if (saveError) {
        setError('Your practical task or learning note could not be saved. Please try again. ' + 'Please try again.')
        setWorkStatus('idle')
      } else {
        setDailyWork(current => [...current.filter(item => item.day_id !== dayId), {
          day_id: dayId, task_completed: taskCompleted, reflection: learningNote, updated_at: now,
        }])
        if (workRevision.current === revision) {
          setWorkDirty(false)
          setWorkStatus('saved')
        }
      }
    }, 700)
    return () => window.clearTimeout(timeout)
  }, [workDirty, taskChecked, reflection, activeDay?.id, startedAt, userId])

  async function startChallenge() {
    if (!supabase || !userId) return
    setBusy(true); setError(''); setNotice('')
    const { data, error: startError } = await supabase.from('ai_challenge_enrollments').insert({ user_id: userId }).select('started_at').single()
    if (startError && startError.code !== '23505') setError('We could not start the challenge. Please try again.')
    else {
      const started = data?.started_at ?? new Date().toISOString()
      setStartedAt(started)
      setSelectedDay(1)
      setTaskChecked(false); setReflection(''); setShowTip(false)
      setNotice('You are enrolled. Day 1 is ready — let’s begin!')
    }
    setBusy(false)
  }

  async function completeDay() {
    if (!supabase || !userId || !activeDay || answer === null) return
    if (!taskChecked) { setNotice('Complete the practical mission before submitting your daily knowledge check.'); return }
    if (answer !== activeDay.correct_option) { setNotice('Not quite. Review the lesson and try again.'); return }
    setBusy(true); setError(''); setNotice('')
    const now = new Date().toISOString()
    const { error: workSaveError } = await supabase.from('ai_challenge_daily_work').upsert({
      user_id: userId, day_id: activeDay.id, task_completed: true, reflection, updated_at: now,
    }, { onConflict: 'user_id,day_id' })
    if (workSaveError) { setError('Your practical mission could not be saved. Please try again. ' + 'Please try again.'); setBusy(false); return }
    setDailyWork(current => [...current.filter(item => item.day_id !== activeDay.id), { day_id: activeDay.id, task_completed: true, reflection, updated_at: now }])
    setWorkDirty(false); setWorkStatus('saved'); workRevision.current += 1
    const { error: saveError } = await supabase.from('ai_challenge_progress').upsert({
      user_id: userId, day_id: activeDay.id, quiz_answer_index: answer, is_correct: true, completed_at: now,
    }, { onConflict: 'user_id,day_id' })
    if (saveError) setError('Please try again.')
    else {
      const nextProgress = [...progress.filter(item => item.day_id !== activeDay.id), { day_id: activeDay.id, is_correct: true, completed_at: now }]
      setProgress(nextProgress)
      setAnswer(null)
      setShowTip(false)
      if (activeDay.day_number === 28) {
        await supabase.from('ai_challenge_enrollments').update({ completed_at: now }).eq('user_id', userId)
        setNotice('Congratulations! You have completed all 28 days. Your practical learning journey is complete.')
      } else {
        saveDailyWork(activeDay.day_number + 1)
        setNotice('Day completed. Your next lesson is now unlocked.')
      }
    }
    setBusy(false)
  }

  return <section id="ai-challenge" className="iea-ai-challenge overflow-hidden rounded-[28px] border border-sky-200 bg-white shadow-sm">
    <div className="relative overflow-hidden bg-slate-950 p-5 text-white sm:p-7">
      <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border-[28px] border-sky-400/10"/>
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-300/10 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-sky-200"><Sparkles size={13}/> IMPERIAL ACADEMY / 28-DAY CHALLENGE</span><h2 className="mt-4 text-2xl font-black leading-tight sm:text-3xl">Build practical AI skills, one day at a time.</h2><p className="mt-2 text-xs leading-6 text-sky-100/70 sm:text-sm">Short lessons, real-world activities and a daily knowledge check. Learn at your own pace and keep your progress saved.</p></div>
        <div className="challenge-score-card"><p className="text-[10px] font-black tracking-[.16em]">YOUR PROGRESS</p><div className="mt-1 flex items-end gap-2"><p className="text-3xl font-black">{completedCount}<span className="text-sm"> / 28</span></p><span className="mb-1 rounded-full px-2 py-1 text-[9px] font-black">{Math.round(completedCount/28*100)}%</span></div><div className="mt-3 h-2 w-40 max-w-full overflow-hidden rounded-full"><div className="h-full rounded-full transition-all" style={{width:(completedCount/28*100)+'%'}}/></div><div className="mt-3 flex items-center gap-1 text-[10px] font-bold"><Zap size={12}/> {xp} XP earned</div></div>
      </div>
    </div>
    <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[.85fr_1.15fr]">
      {loading ? <p className="py-10 text-sm text-slate-500">Loading your challenge…</p> : !startedAt ? <div className="lg:col-span-2 rounded-2xl bg-sky-50 p-6"><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-300 text-slate-950"><Target size={23}/></div><div><h3 className="font-black text-slate-950">Ready to start?</h3><p className="mt-1 text-xs text-slate-500">28 daily topics · practical tasks · knowledge checks · saved progress</p></div></div><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">Move from AI fundamentals and prompting to productivity, business workflows, responsible AI and a final practical project. You can complete the challenge at your own pace.</p><button onClick={startChallenge} disabled={busy || !userId || days.length !== 28} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-slate-950 px-6 text-xs font-black text-white disabled:opacity-50">{busy?'Starting…':'Start my 28-day challenge'} <ChevronRight size={16}/></button>{days.length!==28&&<p className="mt-3 text-xs text-rose-600">The full challenge content is not available yet. Please try again shortly.</p>}</div> : <>
        <aside><div className="flex items-center justify-between"><div><p className="text-[10px] font-black tracking-[.17em] text-sky-700">YOUR DAILY ROADMAP</p><h3 className="mt-1 font-black text-slate-950">28 days of learning</h3></div><span className="text-[10px] font-bold text-slate-400">{Math.round(completedCount/28*100)}%</span></div><div className="challenge-achievement-strip mt-4"><div className="challenge-achievement-icon"><Trophy size={17}/></div><div className="min-w-0 flex-1"><p className="text-[10px] font-black tracking-wider">YOUR CURRENT LEVEL</p><p className="mt-0.5 text-sm font-extrabold">{milestoneLabel}</p><div className="mt-2 h-1.5 overflow-hidden rounded-full"><div className="h-full rounded-full transition-all" style={{width:milestoneProgress+'%'}}/></div><p className="mt-1 text-[9px]">{completedCount>=28?'All milestones unlocked':completedCount+' of '+nextMilestone+' days toward your next milestone'}</p></div></div><div className="mt-4 grid grid-cols-7 gap-2">{Array.from({length:28},(_,i)=>i+1).map(dayNo=>{const day=days.find(d=>d.day_number===dayNo);const done=!!day&&completedIds.has(day.id);const locked=dayNo>unlockedThrough;return <button key={dayNo} type="button" disabled={locked||!day} onClick={()=>{void saveDailyWork(dayNo);setShowTip(false)}} aria-label={`Day ${dayNo}${done?' completed':locked?' locked':''}`} className={`flex aspect-square items-center justify-center rounded-xl text-xs font-black transition ${done?'bg-emerald-100 text-emerald-800':selectedDay===dayNo?'bg-sky-500 text-slate-950 ring-2 ring-sky-200':'bg-slate-100 text-slate-600'} disabled:cursor-not-allowed disabled:opacity-40`}>{done?<CheckCircle2 size={17}/>:locked?<LockKeyhole size={14}/>:dayNo}</button>})}</div><div className="mt-4 flex flex-wrap gap-3 text-[10px] text-slate-500"><span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-600"/> Completed</span><span className="flex items-center gap-1"><Circle size={12}/> Available</span><span className="flex items-center gap-1"><LockKeyhole size={12}/> Locked</span></div><div className="mt-5 rounded-2xl bg-yellow-50 p-4"><p className="text-[10px] font-black tracking-wider text-yellow-800">CHALLENGE STARTED</p><p className="mt-1 text-xs font-bold text-slate-800">{new Date(startedAt).toLocaleDateString()}</p><p className="mt-1 text-[10px] text-slate-500">Complete each day to unlock the next one.</p></div></aside>
        <article className="min-w-0 rounded-2xl border border-sky-100 p-4 sm:p-5">
          {allComplete ? <div className="py-8 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-300 text-slate-950"><Award size={30}/></div><h3 className="mt-4 text-2xl font-black text-slate-950">28 days. Real progress.</h3><p className="mt-2 text-sm leading-7 text-slate-600">You completed the Imperial Enterprise Academy AI Challenge. Your progress is saved. The final practical task is a portfolio piece you can keep and improve.</p><p className="mt-4 text-xs text-sky-700">Certificate eligibility is subject to Academy review; completion here does not automatically issue a certificate.</p></div> : activeDay ? <>
            <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-sky-100 px-3 py-1 text-[10px] font-black tracking-wider text-sky-800">DAY {activeDay.day_number} / 28</span><span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={13}/> 10–20 min</span></div>
            <p className="mt-4 text-[10px] font-black tracking-[.17em] text-sky-700">{activeDay.theme}</p><h3 className="mt-1 text-xl font-black leading-tight text-slate-950 sm:text-2xl">{activeDay.title}</h3>
            <div className="prose prose-sm mt-4 max-w-none text-sm leading-7 text-slate-700">{activeDay.lesson_content.split('\n').map((line,index)=>{const item=line.trim();if(!item)return <div key={index} className="h-2"/>;if(item.startsWith('## '))return <h4 key={index} className="mb-1 mt-4 text-base font-black text-slate-950">{item.slice(3)}</h4>;if(item.startsWith('- '))return <p key={index} className="ml-3 before:mr-2 before:content-['•']">{item.slice(2)}</p>;return <p key={index}>{item}</p>})}</div>
            <div className="challenge-task-card mt-5 rounded-2xl p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><p className="text-[10px] font-black tracking-[.16em]">TODAY&apos;S PRACTICAL MISSION</p><span className="challenge-mission-tag">PRACTISE IT</span></div><p className="mt-2 text-sm leading-6">{activeDay.practical_task}</p><label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl p-3"><input type="checkbox" checked={taskChecked} onChange={event=>{workRevision.current += 1;setTaskChecked(event.target.checked);setWorkDirty(true);setWorkStatus('idle')}} className="mt-0.5 h-4 w-4 accent-blue-600"/><span className="text-xs font-bold">I have tried this activity and completed my practical mission.</span></label><button type="button" onClick={()=>setShowTip(value=>!value)} className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold"><Lightbulb size={15}/>{showTip?'Hide reflection prompt':'Open reflection prompt'}</button>{showTip&&<div className="challenge-reflection-prompt mt-3 rounded-xl p-3 text-xs leading-6">What did you create, discover or improve? What would you do differently next time?</div>}<label className="mt-3 block text-[10px] font-black tracking-wider"><span className="inline-flex items-center gap-2"><MessageSquareText size={14}/> MY LEARNING NOTE <span className="font-medium normal-case tracking-normal">(optional)</span></span><textarea value={reflection} onChange={event=>{workRevision.current += 1;setReflection(event.target.value);setWorkDirty(true);setWorkStatus('idle')}} rows={2} placeholder="Capture one useful thing you learned today…" className="mt-2 w-full rounded-xl border px-3 py-2 text-xs font-medium outline-none"/></label><p className="mt-2 text-[10px] font-semibold" aria-live="polite">{workStatus==='saving'?'Saving your practical work…':workStatus==='saved'?'Practical work saved to your learner account.':'Your practical work saves automatically as you update it.'}</p></div>
            <div className="mt-5 border-t border-slate-100 pt-5"><p className="text-[10px] font-black tracking-[.16em] text-sky-700">QUICK KNOWLEDGE CHECK</p><h4 className="mt-2 text-sm font-extrabold leading-6 text-slate-950">{activeDay.quiz_question}</h4><div className="mt-3 space-y-2">{activeDay.quiz_options.map((option,index)=><button key={index} type="button" onClick={()=>setAnswer(index)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl border p-3 text-left text-xs transition ${answer===index?'border-sky-500 bg-sky-50 text-slate-950':'border-slate-200 text-slate-600 hover:border-sky-300'}`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-black">{String.fromCharCode(65+index)}</span><span>{option}</span></button>)}</div><button onClick={completeDay} disabled={answer===null||!taskChecked||busy||completedIds.has(activeDay.id)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white disabled:opacity-40">{completedIds.has(activeDay.id)?'Day completed':busy?'Saving…':!taskChecked?'Complete practical mission first':'Check answer & complete day'} <ChevronRight size={15}/></button>{answer!==null&&answer!==activeDay.correct_option&&<p className="mt-3 text-xs text-amber-700">Not quite. Review the lesson and try another answer.</p>}{answer===activeDay.correct_option&&<p className="mt-3 text-xs leading-6 text-emerald-700"><strong>Correct.</strong> {activeDay.explanation} Submit to save this day's progress.</p>}</div>
          </> : <p className="py-8 text-sm text-slate-500">Challenge lesson not found.</p>}
        </article>
      </>}
      {notice&&<p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 lg:col-span-2">{notice}</p>}
      {error&&<p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 lg:col-span-2">{error}</p>}
    </div>
  </section>
}
