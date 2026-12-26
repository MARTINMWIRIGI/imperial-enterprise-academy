import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, Clock3, GraduationCap, Lightbulb, Sparkles, Target } from 'lucide-react'

type Audience = 'work' | 'business' | 'personal'
type Goal = 'productivity' | 'business-growth' | 'career' | 'confidence'
type Level = 'new' | 'some' | 'confident'

const audienceOptions: { id: Audience; title: string; detail: string; icon: typeof Building2 }[] = [
  { id: 'work', title: 'I work for a company', detail: 'Use digital tools to work smarter and deliver more.', icon: Building2 },
  { id: 'business', title: 'I am building a business', detail: 'Turn practical skills into better business results.', icon: BriefcaseBusiness },
  { id: 'personal', title: 'I am learning for myself', detail: 'Explore new skills and grow your confidence.', icon: GraduationCap },
]
const goalOptions: { id: Goal; title: string; detail: string }[] = [
  { id: 'productivity', title: 'Save time and be more productive', detail: 'Writing, research, planning and everyday tasks.' },
  { id: 'business-growth', title: 'Grow a business or side project', detail: 'Marketing, customer communication and ideas.' },
  { id: 'career', title: 'Build career-ready skills', detail: 'Become more effective and adaptable at work.' },
  { id: 'confidence', title: 'Understand AI and digital tools', detail: 'Start with the basics and practise safely.' },
]
const levelOptions: { id: Level; title: string; detail: string }[] = [
  { id: 'new', title: 'I am just getting started', detail: 'Explain the basics and guide me step by step.' },
  { id: 'some', title: 'I have tried a few tools', detail: 'I know a little and want practical structure.' },
  { id: 'confident', title: 'I use them already', detail: 'Help me apply skills to more advanced tasks.' },
]

export function LearningPathFinder({ onJoin }: { onJoin: () => void }) {
  const [step, setStep] = useState(0)
  const [audience, setAudience] = useState<Audience | null>(null)
  const [goal, setGoal] = useState<Goal | null>(null)
  const [level, setLevel] = useState<Level | null>(null)
  const [showResult, setShowResult] = useState(false)

  const result = useMemo(() => {
    const audienceLabel = audienceOptions.find(item => item.id === audience)?.title ?? 'Learner'
    const goalLabel = goalOptions.find(item => item.id === goal)?.title.toLowerCase() ?? 'build practical skills'
    const levelLabel = level === 'new' ? 'Start with simple, guided exercises.' : level === 'some' ? 'Build a repeatable workflow and practise with real tasks.' : 'Focus on applying AI consistently and reviewing your results.'
    const focus = audience === 'business' || goal === 'business-growth'
      ? 'Use AI to plan content, respond to customers, research opportunities and organise daily operations.'
      : audience === 'work' || goal === 'career' || goal === 'productivity'
        ? 'Use AI to draft, summarise, research, plan and improve everyday work while checking important outputs.'
        : 'Build a strong foundation in AI, learn how to write useful prompts and practise with everyday tasks.'
    return { audienceLabel, goalLabel, levelLabel, focus }
  }, [audience, goal, level])

  const canContinue = step === 0 ? !!audience : step === 1 ? !!goal : !!level
  const progress = showResult ? 100 : ((step + 1) / 3) * 100

  function reset() {
    setStep(0); setAudience(null); setGoal(null); setLevel(null); setShowResult(false)
  }

  return (
    <section id="learning-path" className="relative scroll-mt-24 overflow-hidden bg-sky-50 px-5 py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-sky-200/50 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3 py-2 text-[10px] font-black tracking-[.18em] text-sky-800"><Sparkles size={13}/> YOUR PERSONAL LEARNING PATH</span>
          <h2 className="mt-5 max-w-xl text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">Not sure where to start? <span className="text-sky-600">Let’s find your next step.</span></h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">Answer three quick questions and get a practical starting point based on your goals, experience and the way you want to learn.</p>
          <div className="mt-7 flex flex-wrap gap-4 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><Clock3 size={15} className="text-sky-600"/> About 1 minute</span><span className="inline-flex items-center gap-2"><Target size={15} className="text-sky-600"/> Personalised guidance</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-sky-600"/> No payment required</span></div>
        </div>
        <div className="overflow-hidden rounded-[28px] border border-sky-100 bg-white shadow-xl shadow-sky-950/10">
          <div className="bg-slate-950 px-5 py-5 text-white sm:px-7">
            <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-[.2em] text-sky-300">IMPERIAL ACADEMY / PATHFINDER</p><p className="mt-1 text-sm font-bold">{showResult ? 'Your recommended starting point' : `Step ${step + 1} of 3`}</p></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-slate-950"><Lightbulb size={20}/></div></div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-yellow-400 transition-all duration-500" style={{ width: progress + '%' }}/></div>
          </div>
          <div className="p-5 sm:p-7">
            {!showResult ? <>
              {step === 0 && <><h3 className="text-xl font-black text-slate-950 sm:text-2xl">Which best describes you?</h3><p className="mt-2 text-sm text-slate-500">We’ll shape the recommendations around your situation.</p><div className="mt-5 grid gap-3">{audienceOptions.map(item => { const Icon = item.icon; return <button key={item.id} type="button" onClick={() => setAudience(item.id)} className={`flex min-h-[76px] items-center gap-4 rounded-2xl border p-4 text-left transition ${audience === item.id ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/50'}`}><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-yellow-400"><Icon size={20}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-slate-950">{item.title}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{item.detail}</span></span><span className={`h-4 w-4 shrink-0 rounded-full border-2 ${audience === item.id ? 'border-sky-600 bg-sky-500 ring-2 ring-sky-100' : 'border-slate-300'}`}/></button>})}</div></>}
              {step === 1 && <><h3 className="text-xl font-black text-slate-950 sm:text-2xl">What would you most like to achieve?</h3><p className="mt-2 text-sm text-slate-500">Choose the outcome that matters most right now.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{goalOptions.map(item => <button key={item.id} type="button" onClick={() => setGoal(item.id)} className={`min-h-[104px] rounded-2xl border p-4 text-left transition ${goal === item.id ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300'}`}><span className="block text-sm font-extrabold text-slate-950">{item.title}</span><span className="mt-2 block text-xs leading-5 text-slate-500">{item.detail}</span></button>)}</div></>}
              {step === 2 && <><h3 className="text-xl font-black text-slate-950 sm:text-2xl">How much experience do you have?</h3><p className="mt-2 text-sm text-slate-500">There’s no wrong answer. This helps us suggest the right pace.</p><div className="mt-5 grid gap-3">{levelOptions.map(item => <button key={item.id} type="button" onClick={() => setLevel(item.id)} className={`rounded-2xl border p-4 text-left transition ${level === item.id ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-100' : 'border-slate-200 hover:border-sky-300'}`}><span className="block text-sm font-extrabold text-slate-950">{item.title}</span><span className="mt-1 block text-xs text-slate-500">{item.detail}</span></button>)}</div></>}
              <div className="mt-7 flex items-center justify-between gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setStep(value => Math.max(0, value - 1))} disabled={step === 0} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-bold text-slate-500 disabled:invisible"><ArrowLeft size={15}/> Back</button><button type="button" disabled={!canContinue} onClick={() => step === 2 ? setShowResult(true) : setStep(value => value + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-500 px-6 text-xs font-black text-slate-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-40">{step === 2 ? 'Show my learning path' : 'Continue'} <ArrowRight size={15}/></button></div>
            </> : <div className="animate-[academy-rise_.35s_ease_both]">
              <div className="flex items-center gap-2 text-xs font-black tracking-[.15em] text-sky-700"><CheckCircle2 size={16}/> YOUR STARTING POINT</div>
              <h3 className="mt-3 text-2xl font-black leading-tight text-slate-950">{result.audienceLabel}: a practical AI foundation</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">You want to {result.goalLabel}. {result.levelLabel}</p>
              <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white"><p className="text-[10px] font-black tracking-[.18em] text-yellow-400">YOUR FIRST LEARNING FOCUS</p><p className="mt-2 text-sm leading-7 text-sky-50">{result.focus}</p></div>
              <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 p-4"><p className="text-[10px] font-black tracking-[.16em] text-sky-800">RECOMMENDED FIRST PROGRAMME</p><p className="mt-2 font-extrabold text-slate-950">AI Skills for Everyday Life, Work &amp; Business</p><p className="mt-1 text-xs leading-5 text-slate-600">A beginner-friendly live course with practical lessons, exercises and guided learning.</p></div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" onClick={onJoin} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white hover:bg-sky-700">Join the Academy <ArrowRight size={15}/></button><button type="button" onClick={reset} className="min-h-12 rounded-full border border-slate-200 px-5 text-xs font-bold text-slate-600 hover:bg-slate-50">Retake questions</button></div>
              <p className="mt-4 text-[10px] leading-5 text-slate-400">This is a learning recommendation, not a formal assessment or certification.</p>
            </div>}
          </div>
        </div>
      </div>
    </section>
  )
}
