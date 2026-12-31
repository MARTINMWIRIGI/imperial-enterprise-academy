import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { CommunityHub } from './CommunityHub'
import { BookOpenCheck, BriefcaseBusiness, CheckCircle2, Copy, Download, Lightbulb, Rocket, ShieldCheck, Sparkles, Target, Trophy, WandSparkles } from 'lucide-react'

type PortfolioItem = { id: string; title: string; skill: string; outcome: string; createdAt: string }

function currentWeekStart() {
  const date = new Date()
  const day = (date.getUTCDay() + 6) % 7
  date.setUTCDate(date.getUTCDate() - day)
  return date.toISOString().slice(0, 10)
}

const missions = [
  { title: 'Improve a customer reply', context: 'A small Kenyan business needs a warm, accurate WhatsApp response to a customer question.', intent: 'Draft a helpful customer reply that answers the question clearly.' },
  { title: 'Prepare for a job interview', context: 'A job seeker wants to practise for an entry-level role and communicate real experience confidently.', intent: 'Create a focused interview practice session for my target role.' },
  { title: 'Plan a week of work', context: 'A busy learner or small business owner needs a realistic plan with limited time and resources.', intent: 'Turn my responsibilities into a realistic weekly action plan.' },
  { title: 'Create a useful learning guide', context: 'A beginner needs a simple explanation, examples and a way to check understanding.', intent: 'Teach me one topic in simple steps and test my understanding.' },
]

export function LearnerGrowthHub({ learnerName, completedLessons, totalLessons, userId, canParticipate, activeTab, showTabs = true }: { learnerName: string; completedLessons: number; totalLessons: number; userId: string | null; canParticipate: boolean; activeTab?: 'studio' | 'portfolio' | 'challenge' | 'peer' | 'badges'; showTabs?: boolean }) {
  const [tab, setTab] = useState<'studio' | 'portfolio' | 'challenge' | 'peer' | 'badges'>(activeTab || 'studio')

  useEffect(() => { if (activeTab) setTab(activeTab) }, [activeTab])
  const [missionIndex, setMissionIndex] = useState(0)
  const [intent, setIntent] = useState(missions[0].intent)
  const [context, setContext] = useState(missions[0].context)
  const [audience, setAudience] = useState('A beginner or customer in Kenya')
  const [format, setFormat] = useState('A clear step-by-step guide with an example')
  const [constraints, setConstraints] = useState('Use simple English, be accurate, keep it practical and do not invent facts.')
  const [copied, setCopied] = useState(false)
  const [items, setItems] = useState<PortfolioItem[]>([])
  const [title, setTitle] = useState('')
  const [skill, setSkill] = useState('Prompt writing')
  const [outcome, setOutcome] = useState('')
  const [challengeDone, setChallengeDone] = useState(false)
  const [completedMissions, setCompletedMissions] = useState(0)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase || !userId) return
    let active = true
    async function loadGrowthData() {
      const [portfolioResult, missionResult] = await Promise.all([
        supabase!.from('learner_portfolio_items').select('id,title,skill,outcome,created_at').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase!.from('learner_weekly_missions').select('user_id,week_start,completed_at').eq('user_id', userId),
      ])
      if (!active) return
      if (portfolioResult.error) setNotice('We could not load your portfolio. Please refresh and try again.')
      else setItems((portfolioResult.data ?? []).map(row => ({ id: row.id, title: row.title, skill: row.skill, outcome: row.outcome, createdAt: row.created_at })))
      if (missionResult.error) setNotice('We could not load your weekly missions. Please refresh and try again.')
      else {
        const missions = missionResult.data ?? []
        setCompletedMissions(missions.length)
        setChallengeDone(missions.some(mission => mission.week_start === currentWeekStart()))
      }
    }
    void loadGrowthData()
    return () => { active = false }
  }, [userId])

  const prompt = useMemo(() => [
    'INTENT: ' + intent,
    'ME / CONTEXT: ' + context,
    'PEOPLE: ' + audience,
    'ASK FOR A FORMAT: ' + format,
    'CONSTRAINTS: ' + constraints,
    'TEST AND TWEAK: Start with a draft. State assumptions, ask questions if essential information is missing, and list anything I should verify before using the result.',
  ].join('\n\n'), [intent, context, audience, format, constraints])

  const lessonXp = Math.max(0, Math.min(completedLessons, totalLessons || completedLessons)) * 10
  const practiceXp = completedMissions * 25 + items.length * 15
  const xp = lessonXp + practiceXp
  const progressPct = totalLessons > 0 ? Math.min(100, Math.round(completedLessons / totalLessons * 100)) : 0

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setNotice('Copy was blocked by your browser. Select the prompt text and copy it manually.')
    }
  }

  async function addPortfolioItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId || !title.trim() || !outcome.trim()) return
    const { data, error: saveError } = await supabase.from('learner_portfolio_items').insert({ user_id: userId, title: title.trim(), skill, outcome: outcome.trim() }).select('id,title,skill,outcome,created_at').single()
    if (saveError) { setNotice('We could not save this portfolio item. Please try again.'); return }
    if (data) setItems(current => [{ id: data.id, title: data.title, skill: data.skill, outcome: data.outcome, createdAt: data.created_at }, ...current])
    setTitle(''); setOutcome('')
    setNotice('Your evidence card has been saved to your Academy account and will be available on your other devices.')
    setTab('portfolio')
  }

  async function completeMission() {
    if (!supabase || !userId || challengeDone) return
    const { error: saveError } = await supabase.from('learner_weekly_missions').upsert({ user_id: userId, week_start: currentWeekStart(), completed_at: new Date().toISOString() }, { onConflict: 'user_id,week_start' })
    if (saveError) setNotice('We could not save your weekly mission. Please try again.')
    else { setChallengeDone(true); setCompletedMissions(count => count + 1); setNotice('Weekly mission saved to your Academy account. You earned 25 XP.') }
  }

  async function removePortfolioItem(id: string) {
    if (!supabase || !userId) return
    const { error: removeError } = await supabase.from('learner_portfolio_items').delete().eq('id', id).eq('user_id', userId)
    if (removeError) setNotice('We could not remove this item. Please try again.')
    else setItems(current => current.filter(item => item.id !== id))
  }

  function exportPortfolio() {
    const body = [
      'IMPERIAL ENTERPRISE ACADEMY — LEARNER PORTFOLIO',
      learnerName,
      '',
      ...items.flatMap((item, index) => [String(index + 1) + '. ' + item.title, 'Skill: ' + item.skill, 'Outcome: ' + item.outcome, 'Added: ' + new Date(item.createdAt).toLocaleDateString(), '']),
      'Learning points: ' + xp + ' XP',
      'Note: This is a learner-created record, not an accredited qualification.',
    ].join('\n')
    const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url; link.download = 'imperial-academy-learning-portfolio.txt'; link.click()
    URL.revokeObjectURL(url)
  }

  const tabs = [
    { id: 'studio' as const, label: 'Practice Studio', icon: WandSparkles },
    { id: 'portfolio' as const, label: 'My portfolio', icon: BriefcaseBusiness },
    { id: 'challenge' as const, label: 'Weekly mission', icon: Target },
    { id: 'peer' as const, label: 'Peer circle', icon: BookOpenCheck },
    { id: 'badges' as const, label: 'Skill badges', icon: Trophy },
  ]

  return <section className={`learner-growth-hub learner-growth-${tab} space-y-5`} data-growth-page={tab}>
    <div className="learner-growth-hero relative isolate overflow-hidden rounded-[30px] border border-white/10 p-5 text-white shadow-xl sm:p-8">
      <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border-[26px] border-sky-300/10" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl"><p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-blue-100"><Sparkles size={14}/> IMPERIAL ENTERPRISE ACADEMY · {tab === 'studio' ? 'PRACTICAL LEARNING' : tab === 'portfolio' ? 'YOUR WORK & EVIDENCE' : tab === 'challenge' ? 'LEARN BY DOING' : tab === 'peer' ? 'COMMUNITY LEARNING' : 'SKILL MILESTONES'}</p><h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{tab === 'studio' ? 'Turn ideas into practical skills.' : tab === 'portfolio' ? 'Show the work behind your skills.' : tab === 'challenge' ? 'One meaningful action, every week.' : tab === 'peer' ? 'Grow through shared learning.' : 'Every milestone tells a story.'}</h2><p className="mt-2 max-w-2xl text-xs leading-6 text-blue-50/85 sm:text-sm">{tab === 'studio' ? 'Build stronger prompts, experiment safely and practise with realistic tasks drawn from everyday life, work and business.' : tab === 'portfolio' ? 'Capture what you create, the skills you apply and the outcomes you achieve. Build a record of progress that travels with your account.' : tab === 'challenge' ? 'Turn knowledge into action with a focused real-world task, a simple process and a clear record of what you learned.' : tab === 'peer' ? 'Ask thoughtful questions, exchange ideas and encourage other learners as you build confidence together.' : 'Celebrate consistent effort and see the next practical steps towards stronger skills.'}</p></div>
        <div className="learner-growth-xp min-w-[132px] rounded-2xl border border-blue-100 bg-white p-4 shadow-sm"><p className="text-[9px] font-black tracking-widest text-amber-700">YOUR LEARNING XP</p><p className="mt-1 text-3xl font-black text-amber-700">{xp.toLocaleString()}</p><p className="text-[10px] text-slate-500">earned points</p></div>
      </div>
      <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
        <div className="learner-growth-stat rounded-2xl border border-blue-100 bg-white p-3 shadow-sm"><p className="text-[9px] font-bold tracking-widest text-sky-700">LESSON PROGRESS</p><p className="mt-1 text-xl font-black">{progressPct}%</p><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-yellow-300" style={{ width: progressPct + '%' }}/></div><p className="mt-1 text-[10px] text-slate-500">{completedLessons} of {totalLessons || '—'} lessons complete</p></div>
        <div className="rounded-2xl border border-blue-100 bg-white p-3"><p className="text-[9px] font-bold tracking-widest text-sky-700">PRACTICE EVIDENCE</p><p className="mt-1 text-xl font-black">{items.length}</p><p className="mt-1 text-[10px] text-slate-500">portfolio cards saved</p></div>
        <div className="rounded-2xl border border-blue-100 bg-white p-3"><p className="text-[9px] font-bold tracking-widest text-sky-700">WEEKLY MISSION</p><p className="mt-1 text-xl font-black">{challengeDone ? 'Complete' : 'In progress'}</p><p className="mt-1 text-[10px] text-slate-500">{challengeDone ? '25 bonus XP earned' : 'Complete one practical task for 25 XP'}</p></div>
      </div>
    </div>

    {showTabs && <div className="flex gap-2 overflow-x-auto rounded-2xl border border-sky-100 bg-white p-2">
      {tabs.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setTab(item.id); setNotice('') }} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-[11px] font-black transition ${tab === item.id ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-sky-50'}`}><Icon size={15}/>{item.label}</button> })}
    </div>}

    {notice && <p className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs text-sky-900">{notice}</p>}

    {tab === 'studio' && <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">PRACTICE STUDIO · WHAT YOU CAN DO HERE</p><p className="mt-2 text-xs leading-6 text-slate-600">This is your safe practice space. Choose a realistic task, build a prompt, copy it into an AI tool you use, review the response and improve it. You can practise without needing a real client or live business data.</p><div className="mt-3 rounded-2xl border border-sky-100 bg-sky-50 p-3"><p className="text-[11px] font-black text-slate-900">What is the IMPACT Builder?</p><p className="mt-1 text-[11px] leading-5 text-slate-700">It is a step-by-step prompt planner that helps beginners explain what they need clearly. Instead of typing a vague one-line request, you fill in six parts so an AI tool has useful direction and boundaries.</p><p className="mt-2 text-[10px] leading-5 text-slate-700"><strong>I</strong> — Intent: what you want to achieve. <strong>M</strong> — Me / context: your situation and useful background. <strong>P</strong> — People: who the result is for. <strong>A</strong> — Ask for a format: how you want the answer presented. <strong>C</strong> — Constraints: rules, limits and things to avoid. <strong>T</strong> — Test &amp; tweak: check the result, verify it and refine your prompt.</p><p className="mt-2 text-[10px] leading-5 text-slate-600">Example: rather than “write an advert”, explain the product, target customer, platform, tone, word limit and what facts must be confirmed. The builder combines your answers into one prompt you can copy and use.</p></div><p className="mt-4 text-[10px] font-black tracking-widest text-sky-700">CHOOSE A REAL-WORLD MISSION</p><h3 className="mt-2 text-lg font-black text-slate-950">What do you want to practise?</h3><div className="mt-4 space-y-2">{missions.map((mission,index)=><button key={mission.title} onClick={() => { setMissionIndex(index); setIntent(mission.intent); setContext(mission.context) }} className={`w-full rounded-2xl border p-3 text-left transition ${missionIndex===index?'border-sky-400 bg-sky-50':'border-slate-100 hover:border-sky-200'}`}><span className="text-xs font-black text-slate-900">{mission.title}</span><span className="mt-1 block text-[10px] leading-5 text-slate-500">{mission.context}</span></button>)}</div><div className="mt-4 rounded-2xl bg-yellow-50 p-3 text-[10px] leading-5 text-yellow-950"><strong>Practice rule:</strong> Use sample or anonymised information. Never paste PINs, OTPs, passwords, ID numbers or private customer records.</div></div>
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-widest text-sky-700">THE IMPACT BUILDER · STEP-BY-STEP PROMPT PLANNER</p><h3 className="mt-2 text-lg font-black text-slate-950">Build a stronger prompt</h3></div><div className="rounded-xl bg-sky-100 p-2 text-sky-800"><Lightbulb size={20}/></div></div>
        <div className="mt-4 space-y-3">
          <label className="block text-[11px] font-bold text-slate-700">I — Intent<textarea value={intent} onChange={event=>setIntent(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" /></label>
          <label className="block text-[11px] font-bold text-slate-700">M — Me / context<textarea value={context} onChange={event=>setContext(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" /></label>
          <label className="block text-[11px] font-bold text-slate-700">P — People<input value={audience} onChange={event=>setAudience(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
          <label className="block text-[11px] font-bold text-slate-700">A — Ask for a format<input value={format} onChange={event=>setFormat(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
          <label className="block text-[11px] font-bold text-slate-700">C — Constraints<textarea value={constraints} onChange={event=>setConstraints(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
        </div>
        <div className="learner-growth-prompt-card mt-4 rounded-2xl border border-blue-100 bg-white p-4 text-slate-900 shadow-sm"><div className="flex items-center justify-between"><p className="text-[9px] font-black tracking-widest text-amber-700">YOUR GENERATED PROMPT</p><span className="text-[9px] text-sky-700">6 · TEST & TWEAK included</span></div><pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-6 text-slate-700">{prompt}</pre><button onClick={copyPrompt} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 text-xs font-black text-slate-950"><Copy size={15}/>{copied?'Copied to clipboard':'Copy complete prompt'}</button></div>
      </div>
    </div>}

    {tab === 'portfolio' && <div className="space-y-4"><div className="rounded-3xl border border-sky-100 bg-sky-50 p-5"><p className="text-[10px] font-black tracking-widest text-sky-800">PRACTICE PORTFOLIO · YOUR PROOF OF PRACTICE</p><h3 className="mt-2 text-lg font-black text-slate-950">Keep a record of what you can do.</h3><p className="mt-2 text-xs leading-6 text-slate-700">This page is your personal collection of practical work. Add a project or task, identify the skill you used and describe the result. Use it to track improvement, prepare examples for job interviews or show prospective clients what you have practised. You can export your entries as a simple text file. Only add work you have permission to share, and remove confidential details.</p><p className="mt-2 text-[10px] leading-5 text-slate-600">A portfolio entry is learner-created evidence; it is not automatically reviewed, verified or an accredited qualification.</p></div><div className="grid gap-4 xl:grid-cols-[.8fr_1.2fr]">
      <form onSubmit={addPortfolioItem} className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">SHOW WHAT YOU CAN DO</p><h3 className="mt-2 text-lg font-black text-slate-950">Add evidence to your portfolio</h3><p className="mt-2 text-xs leading-5 text-slate-500">Record a practical output, the skill you used and the result. Do not include private or confidential information.</p><label className="mt-4 block text-[11px] font-bold text-slate-700">Project / task name<input required value={title} onChange={event=>setTitle(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" placeholder="e.g. Customer service response workflow"/></label><label className="mt-3 block text-[11px] font-bold text-slate-700">Skill demonstrated<select value={skill} onChange={event=>setSkill(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"><option>Prompt writing</option><option>Fact checking</option><option>Business communication</option><option>Content creation</option><option>Workflow design</option><option>Responsible AI use</option><option>Planning and productivity</option></select></label><label className="mt-3 block text-[11px] font-bold text-slate-700">What did you create or improve?<textarea required value={outcome} onChange={event=>setOutcome(event.target.value)} rows={4} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" placeholder="Describe the output and how you checked it."/></label><button className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-xs font-black text-white"><BriefcaseBusiness size={15}/> Save portfolio evidence</button></form>
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-widest text-sky-700">YOUR SKILLS IN ACTION</p><h3 className="mt-2 text-lg font-black text-slate-950">Portfolio evidence</h3></div><button onClick={exportPortfolio} disabled={!items.length} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-yellow-300 px-3 text-[10px] font-black text-slate-950 disabled:opacity-40"><Download size={14}/> Export</button></div><div className="mt-4 space-y-3">{items.map(item=><article key={item.id} className="rounded-2xl border border-slate-100 bg-sky-50/60 p-4"><div className="flex items-start justify-between gap-3"><h4 className="text-sm font-black text-slate-950">{item.title}</h4><button onClick={()=>removePortfolioItem(item.id)} className="text-[10px] font-bold text-rose-600">Remove</button></div><span className="mt-2 inline-flex rounded-full bg-white px-2.5 py-1 text-[9px] font-black text-sky-800">{item.skill}</span><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-600">{item.outcome}</p><p className="mt-2 text-[9px] text-slate-400">Saved {new Date(item.createdAt).toLocaleDateString()}</p></article>)}{!items.length&&<div className="rounded-2xl border border-dashed border-sky-200 p-8 text-center"><BriefcaseBusiness size={25} className="mx-auto text-sky-600"/><p className="mt-3 text-sm font-bold text-slate-900">Your portfolio starts with one small win.</p><p className="mt-1 text-xs text-slate-500">Add a real task you completed with your new skills.</p></div>}</div><p className="mt-4 text-[10px] leading-5 text-slate-400">Portfolio cards are securely saved to your Academy account and synchronised when you sign in on another device.</p></div>
    </div></div>}

    {tab === 'challenge' && <div className="space-y-4"><div className="rounded-3xl border border-sky-100 bg-sky-50 p-5"><p className="text-[10px] font-black tracking-widest text-sky-800">WEEKLY MISSION · LEARN BY DOING</p><h3 className="mt-2 text-lg font-black text-slate-950">One useful real-world task each week.</h3><p className="mt-2 text-xs leading-6 text-slate-700">Each mission turns a lesson into action. You will choose a manageable task, use the IMPACT Builder to guide an AI tool, check the output and capture what changed. Completing and honestly marking the task records it on your account and awards 25 XP. Add the result to your Practice Portfolio so you have evidence of the work.</p><p className="mt-2 text-[10px] leading-5 text-slate-600">You can use a study, work, community or small-business example. Use sample or anonymised information and verify important claims before acting.</p></div><div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-7"><div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center"><div><span className="inline-flex items-center gap-2 rounded-full bg-yellow-100 px-3 py-1.5 text-[10px] font-black text-yellow-900"><Target size={13}/> THIS WEEK'S FIELD MISSION</span><h3 className="mt-3 text-xl font-black text-slate-950">Solve one small, real problem with AI.</h3><p className="mt-2 max-w-2xl text-xs leading-6 text-slate-600">Choose a low-risk task from your work, studies or daily routine. Use the IMPACT builder, review the output, verify important claims and write down what improved.</p></div><div className="learner-growth-reward-card rounded-2xl border border-blue-100 bg-white p-5 text-center text-slate-900 shadow-sm"><p className="text-[9px] font-black tracking-widest text-amber-700">REWARD</p><p className="mt-1 text-3xl font-black">25 XP</p><p className="text-[10px] text-slate-500">one completed mission</p></div></div><ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{['Choose a real task and remove private details.','Build a prompt using all six IMPACT elements.','Check accuracy, sources and possible risks.','Record the result in your learner portfolio.'].map((step,index)=><li key={step} className="rounded-2xl bg-sky-50 p-4"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-[10px] font-black text-amber-700">{index+1}</span><p className="mt-3 text-xs font-bold leading-5 text-slate-800">{step}</p></li>)}</ol><button onClick={completeMission} disabled={challengeDone} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-yellow-300 text-xs font-black text-slate-950 disabled:opacity-60"><CheckCircle2 size={16}/>{challengeDone?'Mission completed':'Mark weekly mission complete'}</button><p className="mt-3 text-[10px] leading-5 text-slate-400">Be honest: mark this complete only after you have done the work. Your mission completion is saved to your Academy account and follows you across devices.</p></div></div>}

    {tab === 'peer' && <div className="space-y-4"><div className="rounded-3xl border border-sky-100 bg-sky-50 p-5"><p className="text-[10px] font-black tracking-widest text-sky-800">PEER CIRCLE · LEARN WITH OTHERS</p><h3 className="mt-2 text-lg font-black text-slate-950">A place to ask, share and support.</h3><p className="mt-2 text-xs leading-6 text-slate-700">Use Peer Circle to ask questions about lessons, share a learning win, discuss a challenge and offer helpful feedback to other learners. Read approved discussions, post a new topic or reply where your account has participation access. Posts and replies are reviewed by moderators before publication. Be respectful and never share passwords, personal identity details or confidential business information.</p></div><CommunityHub userId={userId || ''} canParticipate={canParticipate} /></div>}

    {tab === 'badges' && <div className="space-y-4"><div className="rounded-3xl border border-sky-100 bg-sky-50 p-5"><p className="text-[10px] font-black tracking-widest text-sky-800">SKILL BADGES · RECOGNISE YOUR PROGRESS</p><h3 className="mt-2 text-lg font-black text-slate-950">Small milestones that show your learning journey.</h3><p className="mt-2 text-xs leading-6 text-slate-700">Badges unlock when your account meets the activity shown on each badge, such as completing lessons, saving portfolio evidence or completing a weekly mission. Locked badges show what to work towards; unlocked badges celebrate progress. They are motivational milestones inside the Academy, not professional licences or accredited certificates.</p></div><div className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">EARNED THROUGH REAL ACTIVITY</p><h3 className="mt-2 text-lg font-black text-slate-950">Your skill milestones</h3><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{name:'First Steps',desc:'Complete your first lesson',earned:completedLessons>=1,icon:BookOpenCheck},{name:'Prompt Explorer',desc:'Complete five lessons',earned:completedLessons>=5,icon:Lightbulb},{name:'Learning Builder',desc:'Complete ten lessons',earned:completedLessons>=10,icon:Rocket},{name:'Practice Champion',desc:'Complete a weekly mission',earned:challengeDone,icon:Target},{name:'Portfolio Starter',desc:'Save your first evidence card',earned:items.length>0,icon:BriefcaseBusiness},{name:'Safety Minded',desc:'Complete the safety mission and keep your checks documented',earned:challengeDone&&items.some(item=>/safety|verify|fact/i.test(item.skill+' '+item.outcome)),icon:ShieldCheck}].map(badge=>{const Icon=badge.icon;return <div key={badge.name} className={`flex items-center gap-3 rounded-2xl border p-4 ${badge.earned?'border-yellow-200 bg-yellow-50':'border-slate-100 bg-slate-50 opacity-60'}`}><div className="learner-growth-badge-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon size={20}/></div><div><p className="text-xs font-black text-slate-950">{badge.name}</p><p className="mt-1 text-[10px] leading-5 text-slate-600">{badge.desc}</p><p className="mt-1 text-[9px] font-black tracking-wider text-sky-700">{badge.earned?'UNLOCKED':'LOCKED'}</p></div></div>})}</div></div></div>}
  </section>
}
