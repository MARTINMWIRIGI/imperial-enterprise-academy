import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { BookOpenCheck, BriefcaseBusiness, CheckCircle2, Copy, Download, Lightbulb, Rocket, ShieldCheck, Sparkles, Target, Trophy, WandSparkles } from 'lucide-react'

type PortfolioItem = { id: string; title: string; skill: string; outcome: string; createdAt: string }

const storageKey = 'iea-learner-growth-hub-v1'

const missions = [
  { title: 'Improve a customer reply', context: 'A small Kenyan business needs a warm, accurate WhatsApp response to a customer question.', intent: 'Draft a helpful customer reply that answers the question clearly.' },
  { title: 'Prepare for a job interview', context: 'A job seeker wants to practise for an entry-level role and communicate real experience confidently.', intent: 'Create a focused interview practice session for my target role.' },
  { title: 'Plan a week of work', context: 'A busy learner or small business owner needs a realistic plan with limited time and resources.', intent: 'Turn my responsibilities into a realistic weekly action plan.' },
  { title: 'Create a useful learning guide', context: 'A beginner needs a simple explanation, examples and a way to check understanding.', intent: 'Teach me one topic in simple steps and test my understanding.' },
]

export function LearnerGrowthHub({ learnerName, completedLessons, totalLessons }: { learnerName: string; completedLessons: number; totalLessons: number }) {
  const [tab, setTab] = useState<'studio' | 'portfolio' | 'challenge' | 'peer' | 'badges'>('studio')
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
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        setItems(Array.isArray(parsed.items) ? parsed.items : [])
        setChallengeDone(Boolean(parsed.challengeDone))
      }
    } catch { /* Ignore invalid local learning data and keep the studio usable. */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify({ items, challengeDone })) } catch { /* Storage may be unavailable; current-session use still works. */ }
  }, [items, challengeDone])

  const prompt = useMemo(() => [
    'INTENT: ' + intent,
    'ME / CONTEXT: ' + context,
    'PEOPLE: ' + audience,
    'ASK FOR A FORMAT: ' + format,
    'CONSTRAINTS: ' + constraints,
    'TEST AND TWEAK: Start with a draft. State assumptions, ask questions if essential information is missing, and list anything I should verify before using the result.',
  ].join('\n\n'), [intent, context, audience, format, constraints])

  const lessonXp = Math.max(0, Math.min(completedLessons, totalLessons || completedLessons)) * 10
  const practiceXp = (challengeDone ? 25 : 0) + items.length * 15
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

  function addPortfolioItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !outcome.trim()) return
    setItems(current => [{ id: String(Date.now()), title: title.trim(), skill, outcome: outcome.trim(), createdAt: new Date().toISOString() }, ...current])
    setTitle(''); setOutcome('')
    setNotice('Your evidence card has been saved on this device.')
    setTab('portfolio')
  }

  async function sharePeerPrompt() {
    const message = 'Imperial Enterprise Academy — Peer Learning Circle\\n\\nThis week’s discussion: What is one small task in your work, studies or daily life that AI could help with? What information should you keep private, and how would you verify the result?\\n\\nShare one example, one risk and one practical check. Keep personal and confidential information out of the discussion.'
    try {
      if (navigator.share) await navigator.share({ title: 'Peer Learning Circle', text: message })
      else { await navigator.clipboard.writeText(message); setNotice('Discussion starter copied. Share it with your study group.'); }
    } catch { setNotice('Sharing was cancelled or unavailable. You can still copy the discussion starter from this page.'); }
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

  return <section className="space-y-4">
    <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#071827] via-[#0b3650] to-[#075985] p-5 text-white shadow-xl shadow-sky-950/10 sm:p-7">
      <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border-[26px] border-sky-300/10" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl"><p className="flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-sky-200"><Sparkles size={14}/> YOUR LEARNING COMMAND CENTRE</p><h2 className="mt-3 text-2xl font-black sm:text-3xl">Make every lesson count, {learnerName.split(' ')[0]}.</h2><p className="mt-2 text-xs leading-6 text-sky-100/75">Learn a concept, test it in the Practice Studio, then save evidence of what you can do.</p></div>
        <div className="min-w-[132px] rounded-2xl border border-yellow-200/20 bg-yellow-300/10 p-4"><p className="text-[9px] font-black tracking-widest text-yellow-200">YOUR LEARNING XP</p><p className="mt-1 text-3xl font-black text-yellow-300">{xp.toLocaleString()}</p><p className="text-[10px] text-sky-100/70">earned points</p></div>
      </div>
      <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[.07] p-3"><p className="text-[9px] font-bold tracking-widest text-sky-200">LESSON PROGRESS</p><p className="mt-1 text-xl font-black">{progressPct}%</p><div className="mt-2 h-1.5 rounded-full bg-white/15"><div className="h-full rounded-full bg-yellow-300" style={{ width: progressPct + '%' }}/></div><p className="mt-1 text-[10px] text-sky-100/65">{completedLessons} of {totalLessons || '—'} lessons complete</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.07] p-3"><p className="text-[9px] font-bold tracking-widest text-sky-200">PRACTICE EVIDENCE</p><p className="mt-1 text-xl font-black">{items.length}</p><p className="mt-1 text-[10px] text-sky-100/65">portfolio cards saved</p></div>
        <div className="rounded-2xl border border-white/10 bg-white/[.07] p-3"><p className="text-[9px] font-bold tracking-widest text-sky-200">WEEKLY MISSION</p><p className="mt-1 text-xl font-black">{challengeDone ? 'Complete' : 'In progress'}</p><p className="mt-1 text-[10px] text-sky-100/65">{challengeDone ? '25 bonus XP earned' : 'Complete one practical task for 25 XP'}</p></div>
      </div>
    </div>

    <div className="flex gap-2 overflow-x-auto rounded-2xl border border-sky-100 bg-white p-2">
      {tabs.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setTab(item.id); setNotice('') }} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-[11px] font-black transition ${tab === item.id ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-sky-50'}`}><Icon size={15}/>{item.label}</button> })}
    </div>

    {notice && <p className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs text-sky-900">{notice}</p>}

    {tab === 'studio' && <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">CHOOSE A REAL-WORLD MISSION</p><h3 className="mt-2 text-lg font-black text-slate-950">What do you want to practise?</h3><div className="mt-4 space-y-2">{missions.map((mission,index)=><button key={mission.title} onClick={() => { setMissionIndex(index); setIntent(mission.intent); setContext(mission.context) }} className={`w-full rounded-2xl border p-3 text-left transition ${missionIndex===index?'border-sky-400 bg-sky-50':'border-slate-100 hover:border-sky-200'}`}><span className="text-xs font-black text-slate-900">{mission.title}</span><span className="mt-1 block text-[10px] leading-5 text-slate-500">{mission.context}</span></button>)}</div><div className="mt-4 rounded-2xl bg-yellow-50 p-3 text-[10px] leading-5 text-yellow-950"><strong>Practice rule:</strong> Use sample or anonymised information. Never paste PINs, OTPs, passwords, ID numbers or private customer records.</div></div>
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-widest text-sky-700">THE IMPACT BUILDER</p><h3 className="mt-2 text-lg font-black text-slate-950">Build a stronger prompt</h3></div><div className="rounded-xl bg-sky-100 p-2 text-sky-800"><Lightbulb size={20}/></div></div>
        <div className="mt-4 space-y-3">
          <label className="block text-[11px] font-bold text-slate-700">I — Intent<textarea value={intent} onChange={event=>setIntent(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" /></label>
          <label className="block text-[11px] font-bold text-slate-700">M — Me / context<textarea value={context} onChange={event=>setContext(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" /></label>
          <label className="block text-[11px] font-bold text-slate-700">P — People<input value={audience} onChange={event=>setAudience(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
          <label className="block text-[11px] font-bold text-slate-700">A — Ask for a format<input value={format} onChange={event=>setFormat(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
          <label className="block text-[11px] font-bold text-slate-700">C — Constraints<textarea value={constraints} onChange={event=>setConstraints(event.target.value)} rows={2} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"/></label>
        </div>
        <div className="mt-4 rounded-2xl bg-slate-950 p-4 text-white"><div className="flex items-center justify-between"><p className="text-[9px] font-black tracking-widest text-yellow-300">YOUR GENERATED PROMPT</p><span className="text-[9px] text-sky-200">6 · TEST & TWEAK included</span></div><pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-6 text-sky-50">{prompt}</pre><button onClick={copyPrompt} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-yellow-300 text-xs font-black text-slate-950"><Copy size={15}/>{copied?'Copied to clipboard':'Copy complete prompt'}</button></div>
      </div>
    </div>}

    {tab === 'portfolio' && <div className="grid gap-4 xl:grid-cols-[.8fr_1.2fr]">
      <form onSubmit={addPortfolioItem} className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">SHOW WHAT YOU CAN DO</p><h3 className="mt-2 text-lg font-black text-slate-950">Add evidence to your portfolio</h3><p className="mt-2 text-xs leading-5 text-slate-500">Record a practical output, the skill you used and the result. Do not include private or confidential information.</p><label className="mt-4 block text-[11px] font-bold text-slate-700">Project / task name<input required value={title} onChange={event=>setTitle(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" placeholder="e.g. Customer service response workflow"/></label><label className="mt-3 block text-[11px] font-bold text-slate-700">Skill demonstrated<select value={skill} onChange={event=>setSkill(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"><option>Prompt writing</option><option>Fact checking</option><option>Business communication</option><option>Content creation</option><option>Workflow design</option><option>Responsible AI use</option><option>Planning and productivity</option></select></label><label className="mt-3 block text-[11px] font-bold text-slate-700">What did you create or improve?<textarea required value={outcome} onChange={event=>setOutcome(event.target.value)} rows={4} className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" placeholder="Describe the output and how you checked it."/></label><button className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-slate-950 text-xs font-black text-white"><BriefcaseBusiness size={15}/> Save portfolio evidence</button></form>
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black tracking-widest text-sky-700">YOUR SKILLS IN ACTION</p><h3 className="mt-2 text-lg font-black text-slate-950">Portfolio evidence</h3></div><button onClick={exportPortfolio} disabled={!items.length} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-yellow-300 px-3 text-[10px] font-black text-slate-950 disabled:opacity-40"><Download size={14}/> Export</button></div><div className="mt-4 space-y-3">{items.map(item=><article key={item.id} className="rounded-2xl border border-slate-100 bg-sky-50/60 p-4"><div className="flex items-start justify-between gap-3"><h4 className="text-sm font-black text-slate-950">{item.title}</h4><button onClick={()=>setItems(current=>current.filter(row=>row.id!==item.id))} className="text-[10px] font-bold text-rose-600">Remove</button></div><span className="mt-2 inline-flex rounded-full bg-white px-2.5 py-1 text-[9px] font-black text-sky-800">{item.skill}</span><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-600">{item.outcome}</p><p className="mt-2 text-[9px] text-slate-400">Saved {new Date(item.createdAt).toLocaleDateString()}</p></article>)}{!items.length&&<div className="rounded-2xl border border-dashed border-sky-200 p-8 text-center"><BriefcaseBusiness size={25} className="mx-auto text-sky-600"/><p className="mt-3 text-sm font-bold text-slate-900">Your portfolio starts with one small win.</p><p className="mt-1 text-xs text-slate-500">Add a real task you completed with your new skills.</p></div>}</div><p className="mt-4 text-[10px] leading-5 text-slate-400">Portfolio cards are saved in this browser on this device. Export a copy before switching devices or clearing browser data.</p></div>
    </div>}

    {tab === 'challenge' && <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-7"><div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center"><div><span className="inline-flex items-center gap-2 rounded-full bg-yellow-100 px-3 py-1.5 text-[10px] font-black text-yellow-900"><Target size={13}/> THIS WEEK'S FIELD MISSION</span><h3 className="mt-3 text-xl font-black text-slate-950">Solve one small, real problem with AI.</h3><p className="mt-2 max-w-2xl text-xs leading-6 text-slate-600">Choose a low-risk task from your work, studies or daily routine. Use the IMPACT builder, review the output, verify important claims and write down what improved.</p></div><div className="rounded-2xl bg-slate-950 p-5 text-center text-white"><p className="text-[9px] font-black tracking-widest text-yellow-300">REWARD</p><p className="mt-1 text-3xl font-black">25 XP</p><p className="text-[10px] text-sky-100/70">one completed mission</p></div></div><ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{['Choose a real task and remove private details.','Build a prompt using all six IMPACT elements.','Check accuracy, sources and possible risks.','Record the result in your learner portfolio.'].map((step,index)=><li key={step} className="rounded-2xl bg-sky-50 p-4"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-[10px] font-black text-yellow-300">{index+1}</span><p className="mt-3 text-xs font-bold leading-5 text-slate-800">{step}</p></li>)}</ol><button onClick={()=>{setChallengeDone(true);setNotice('Weekly mission marked complete. You earned 25 local practice XP.')}} disabled={challengeDone} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-yellow-300 text-xs font-black text-slate-950 disabled:opacity-60"><CheckCircle2 size={16}/>{challengeDone?'Mission completed':'Mark weekly mission complete'}</button><p className="mt-3 text-[10px] leading-5 text-slate-400">Be honest: mark this complete only after you have done the work. XP and mission status are saved on this device, not synced to your Academy account.</p></div>}

    {tab === 'peer' && <div className="grid gap-4 xl:grid-cols-[1.1fr_.9fr]">
      <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-7"><span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1.5 text-[10px] font-black text-sky-900"><BookOpenCheck size={13}/> LEARN TOGETHER</span><h3 className="mt-3 text-xl font-black text-slate-950">Peer Learning Circle</h3><p className="mt-2 max-w-2xl text-xs leading-6 text-slate-600">Learning gets stronger when you explain an idea, compare approaches and ask thoughtful questions. Use this weekly discussion starter with a classmate, colleague or a group you already belong to.</p><div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white"><p className="text-[9px] font-black tracking-widest text-yellow-300">THIS WEEK'S DISCUSSION</p><h4 className="mt-2 text-lg font-black">Where could AI save you 20 minutes — without putting anyone’s information at risk?</h4><ul className="mt-3 space-y-2 text-xs leading-5 text-sky-100/80"><li>1. Describe the task without sharing private details.</li><li>2. Explain what AI could help draft, organise or clarify.</li><li>3. Name one thing a human must verify before using the result.</li></ul><button onClick={sharePeerPrompt} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-yellow-300 px-4 text-xs font-black text-slate-950"><Copy size={14}/> Share discussion starter</button></div></div>
      <div className="rounded-3xl border border-sky-100 bg-white p-5"><h4 className="font-black text-slate-950">A respectful learning space</h4><div className="mt-4 space-y-3">{[['Share what you tried','Talk about the process, not just the final answer.'],['Protect privacy','Do not post passwords, personal data, client records or confidential work.'],['Be curious, not critical','Offer constructive feedback and ask questions before making assumptions.'],['Verify before advising','Separate personal experience from facts that need reliable sources.'],['Make room for everyone','Use clear language and respect different levels of experience.']].map(([heading,copy])=><div key={heading} className="rounded-xl bg-sky-50 p-3"><p className="text-xs font-black text-slate-900">{heading}</p><p className="mt-1 text-[10px] leading-5 text-slate-600">{copy}</p></div>)}</div><p className="mt-4 text-[10px] leading-5 text-slate-400">This is a shareable peer-learning activity, not a live chat room. Academy-managed community access will be added when an official moderated channel is configured.</p></div>
    </div>}

    {tab === 'badges' && <div className="rounded-3xl border border-sky-100 bg-white p-5"><p className="text-[10px] font-black tracking-widest text-sky-700">EARNED THROUGH REAL ACTIVITY</p><h3 className="mt-2 text-lg font-black text-slate-950">Your skill milestones</h3><div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{name:'First Steps',desc:'Complete your first lesson',earned:completedLessons>=1,icon:BookOpenCheck},{name:'Prompt Explorer',desc:'Complete five lessons',earned:completedLessons>=5,icon:Lightbulb},{name:'Learning Builder',desc:'Complete ten lessons',earned:completedLessons>=10,icon:Rocket},{name:'Practice Champion',desc:'Complete a weekly mission',earned:challengeDone,icon:Target},{name:'Portfolio Starter',desc:'Save your first evidence card',earned:items.length>0,icon:BriefcaseBusiness},{name:'Safety Minded',desc:'Complete the safety mission and keep your checks documented',earned:challengeDone&&items.some(item=>/safety|verify|fact/i.test(item.skill+' '+item.outcome)),icon:ShieldCheck}].map(badge=>{const Icon=badge.icon;return <div key={badge.name} className={`flex items-center gap-3 rounded-2xl border p-4 ${badge.earned?'border-yellow-200 bg-yellow-50':'border-slate-100 bg-slate-50 opacity-60'}`}><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-yellow-300"><Icon size={20}/></div><div><p className="text-xs font-black text-slate-950">{badge.name}</p><p className="mt-1 text-[10px] leading-5 text-slate-600">{badge.desc}</p><p className="mt-1 text-[9px] font-black tracking-wider text-sky-700">{badge.earned?'UNLOCKED':'LOCKED'}</p></div></div>})}</div></div>}
  </section>
}
