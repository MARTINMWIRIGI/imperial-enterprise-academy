import { useState } from 'react'
import { CheckCircle2, Clipboard, Lightbulb, Sparkles } from 'lucide-react'

type LessonPracticeProps = {
  lessonTitle: string
  courseTitle?: string
  moduleTitle?: string
}

export function LessonPractice({ lessonTitle, courseTitle = 'this course', moduleTitle = '' }: LessonPracticeProps) {
  const [task, setTask] = useState(lessonTitle)
  const [context, setContext] = useState('')
  const [audience, setAudience] = useState('Myself or my team')
  const [format, setFormat] = useState('A clear step-by-step guide')
  const [copied, setCopied] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)

  const course = courseTitle.toLowerCase()
  const isWebsite = course.includes('website')
  const isMarketing = course.includes('marketing')
  const isPrompt = course.includes('prompt')
  const isProductivity = course.includes('productivity')
  const isEntrepreneur = course.includes('entrepreneur')
  const isChatGPT = course.includes('chatgpt')
  const check = isWebsite ? {
    question: 'Before publishing a small-business website, what should you test first?',
    options: ['Only the desktop homepage appearance.', 'Mobile layout, navigation, forms, links, contact details and basic security.', 'Whether every animation runs continuously.'],
    correct: 1,
    explanation: 'A website must work for real visitors. Test it on a phone, submit forms, follow links and confirm the business details.'
  } : isMarketing ? {
    question: 'A campaign receives many likes but no enquiries. What is the most useful next step?',
    options: ['Measure the intended action, review the audience and message, then test a change.', 'Increase posting frequency without reviewing results.', 'Assume the campaign has succeeded because engagement is high.'],
    correct: 0,
    explanation: 'Choose metrics linked to the goal—such as enquiries, qualified leads or sales—and use the evidence to improve the campaign.'
  } : isPrompt ? {
    question: 'An AI response is too general. Which prompt improvement is most useful?',
    options: ['Add relevant context, audience, constraints and a clear output format.', 'Make the prompt longer by repeating the same request.', 'Remove the task and ask the AI to decide what you need.'],
    correct: 0,
    explanation: 'Useful detail narrows the task. State the outcome, context, audience, constraints and the format you need.'
  } : isProductivity ? {
    question: 'Before automating a work process, what should you do?',
    options: ['Automate every step immediately.', 'Map the current steps, identify risks and decide where human approval is needed.', 'Give the tool unrestricted access to all company accounts.'],
    correct: 1,
    explanation: 'Understand the process first. Keep approvals and checks for sensitive, costly or consequential actions.'
  } : isEntrepreneur ? {
    question: 'Which is the strongest first candidate for a small-business AI pilot?',
    options: ['A repetitive, low-risk task with a clear outcome that can be checked.', 'An irreversible decision about a customer or employee.', 'A process where nobody can explain what success means.'],
    correct: 0,
    explanation: 'Start small. Choose a frequent, measurable task, keep a person in control and compare results with the current method.'
  } : isChatGPT ? {
    question: 'ChatGPT drafts a reply about a customer complaint. What should happen before it is sent?',
    options: ['Send it immediately because it sounds professional.', 'Check accuracy, tone and policy, remove private details and have a person approve it.', 'Include the customer’s password to improve personalisation.'],
    correct: 1,
    explanation: 'Use ChatGPT to prepare a draft, not to take responsibility. A person should verify facts and protect customer information.'
  } : {
    question: 'Before using an AI-generated result in a real situation, what is the best next step?',
    options: ['Check important facts, protect private information and apply human judgement.', 'Publish it immediately if the writing sounds confident.', 'Share passwords or customer details so the tool has more context.'],
    correct: 0,
    explanation: 'AI can help, but you remain responsible for checking the output and protecting people’s information.'
  }

  const prompt = [
    'I am studying ' + courseTitle + '.',
    moduleTitle ? 'Current module: ' + moduleTitle : '',
    'Help me practise this lesson: ' + (task.trim() || lessonTitle),
    'Context: ' + (context.trim() || '[Add only relevant, non-sensitive context]'),
    'Audience: ' + audience,
    'Format: ' + format,
    'Teach me in small steps using a realistic example relevant to Kenya.',
    'After explaining, give me one short task to complete and a simple checklist to assess my work.',
    'Do not invent facts, prices, dates, sources or commitments. Ask me for missing essential information.',
    'Finish by listing what I should verify and what decisions need human judgement.'
  ].filter(Boolean).join('\\n')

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
      <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-700">Learn by doing</p><h3 id="lesson-practice-title" className="mt-1 text-lg font-black text-slate-950">Put this lesson into practice</h3><p className="mt-1 text-sm leading-6 text-slate-600">Use this guided activity to apply the lesson to a realistic task. Use fictional or anonymised details—never enter passwords, PINs, OTPs or private customer information.</p></div>
    </div>

    <div className="mt-5 grid gap-3">
      <label className="block text-xs font-bold text-slate-800">1. What would you like to practise?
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
      <div className="flex items-center gap-2"><Lightbulb size={17} className="text-amber-600"/><p className="text-[10px] font-black uppercase tracking-wider text-slate-700">Quick understanding check · {courseTitle}</p></div>
      <p className="mt-3 text-sm font-bold leading-6 text-slate-900">{check.question}</p>
      <div className="mt-3 grid gap-2">
        {check.options.map((option,index)=><button key={option} type="button" onClick={()=>setAnswer(index)} aria-pressed={answer===index} className={'w-full rounded-xl border px-3 py-3 text-left text-xs leading-5 transition '+(answer===index?'border-blue-500 bg-blue-50 text-blue-950':'border-slate-200 bg-white text-slate-700 hover:border-blue-300')}>
          <span className="mr-2 font-black">{String.fromCharCode(65+index)}.</span>{option}
        </button>)}
      </div>
      {answer!==null&&<div role="status" className={'mt-3 flex items-start gap-2 rounded-xl p-3 text-xs leading-5 '+(answer===check.correct?'bg-emerald-50 text-emerald-900':'bg-amber-50 text-amber-900')}>
        <CheckCircle2 size={16} className="mt-0.5 shrink-0"/>
        <p><strong>{answer===check.correct?'Correct.':'Not quite. Try again.'}</strong> {check.explanation}</p>
      </div>}
    </div>
  </section>
}
