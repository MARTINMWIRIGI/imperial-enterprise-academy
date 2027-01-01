import { useState } from 'react'
import { CheckCircle2, Clipboard, Lightbulb, Sparkles } from 'lucide-react'

export function LessonPractice({ lessonTitle }: { lessonTitle: string }) {
  const [task, setTask] = useState(lessonTitle)
  const [context, setContext] = useState('')
  const [audience, setAudience] = useState('Myself or my team')
  const [format, setFormat] = useState('A clear step-by-step guide')
  const [copied, setCopied] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)

  const prompt = [
    'Help me with this task: ' + (task.trim() || lessonTitle),
    'Context: ' + (context.trim() || '[Add only relevant, non-sensitive context]'),
    'Audience: ' + audience,
    'Format: ' + format,
    'Explain any unfamiliar terms in simple language.',
    'Do not invent facts, prices, dates, sources or commitments. Ask me for missing essential information.',
    'Finish by listing what I should verify and what decisions need human judgement.'
  ].join('\n')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return <section aria-labelledby="lesson-practice-title" className="mt-6 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-4 sm:p-6">
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white"><Sparkles size={19}/></div>
      <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-700">Learn by doing</p><h3 id="lesson-practice-title" className="mt-1 text-lg font-black text-slate-950">Put this lesson into practice</h3><p className="mt-1 text-sm leading-6 text-slate-600">Turn the topic into a small task. Use fictional or anonymised details—never enter passwords, PINs, OTPs or private customer information.</p></div>
    </div>

    <div className="mt-5 grid gap-3">
      <label className="block text-xs font-bold text-slate-800">1. What would you like to do?
        <input value={task} onChange={event=>setTask(event.target.value)} maxLength={180} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
      </label>
      <label className="block text-xs font-bold text-slate-800">2. Add safe background information
        <textarea value={context} onChange={event=>setContext(event.target.value)} rows={3} maxLength={1200} placeholder="Example: I run a small Nairobi shop and want to organise weekly stock updates. Use made-up sample details." className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-bold text-slate-800">3. Who is it for?
          <select value={audience} onChange={event=>setAudience(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"><option>Myself or my team</option><option>Customers or clients</option><option>Students or learners</option><option>My manager or colleagues</option><option>A general audience</option></select>
        </label>
        <label className="block text-xs font-bold text-slate-800">4. What should the result look like?
          <select value={format} onChange={event=>setFormat(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"><option>A clear step-by-step guide</option><option>A checklist</option><option>A short message or email</option><option>A table with examples</option><option>A plan with priorities</option><option>A beginner-friendly explanation</option></select>
        </label>
      </div>
      <div className="rounded-2xl border border-blue-100 bg-white p-3">
        <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-black uppercase tracking-wider text-blue-700">Your practice prompt</p><button type="button" onClick={()=>void copyPrompt()} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-blue-700 px-3 text-[10px] font-black text-white hover:bg-blue-800"><Clipboard size={13}/>{copied?'Copied':'Copy prompt'}</button></div>
        <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-xs leading-6 text-slate-700">{prompt}</pre>
        <p className="mt-2 text-[10px] text-slate-500">Paste this into an AI assistant if you wish, then review its response carefully.</p>
      </div>
    </div>

    <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2"><Lightbulb size={17} className="text-amber-600"/><p className="text-[10px] font-black uppercase tracking-wider text-slate-700">Quick understanding check</p></div>
      <p className="mt-3 text-sm font-bold leading-6 text-slate-900">Before using an AI-generated result in a real situation, what is the best next step?</p>
      <div className="mt-3 grid gap-2">
        {[
          'Check important facts, protect private information and apply human judgement.',
          'Publish it immediately if the writing sounds confident.',
          'Share passwords or customer details so the tool has more context.'
        ].map((option,index)=><button key={option} type="button" onClick={()=>setAnswer(index)} aria-pressed={answer===index} className={'w-full rounded-xl border px-3 py-3 text-left text-xs leading-5 transition '+(answer===index?'border-blue-500 bg-blue-50 text-blue-950':'border-slate-200 bg-white text-slate-700 hover:border-blue-300')}>
          <span className="mr-2 font-black">{String.fromCharCode(65+index)}.</span>{option}
        </button>)}
      </div>
      {answer!==null&&<div role="status" className={'mt-3 flex items-start gap-2 rounded-xl p-3 text-xs leading-5 '+(answer===0?'bg-emerald-50 text-emerald-900':'bg-amber-50 text-amber-900')}>
        <CheckCircle2 size={16} className="mt-0.5 shrink-0"/>
        <p><strong>{answer===0?'Correct.':'Not quite. Try again.'}</strong> {answer===0?'AI can help, but you remain responsible for checking the output and protecting people’s information.':'A fluent answer is not proof. Never share credentials or sensitive personal data with an AI assistant.'}</p>
      </div>}
    </div>
  </section>
}
