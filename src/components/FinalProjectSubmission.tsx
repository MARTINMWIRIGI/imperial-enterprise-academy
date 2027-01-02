import { useEffect, useState, type FormEvent } from 'react'
import { Award, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Submission = { id: string; submitted_at: string }
type Review = { total_score: number; safety_score: number; passed: boolean; feedback: string }
type Props = { courseId: string; userId: string | null }

const emptyForm = {
  problem_statement: '',
  prompts_used: '',
  output_description: '',
  output_link: '',
  fact_checking_notes: '',
  reflection: '',
}

export function FinalProjectSubmission({ courseId, userId }: Props) {
  const [form, setForm] = useState(emptyForm)
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [review, setReview] = useState<Review | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const isAiSkillsCourse = courseId === '55d9d3fe-4ddd-4efa-a729-5f035f79c1ae'
  const isProductivityCourse = courseId === '2c9685c8-c49a-4241-9d94-67d7aabb7eff'
  const isEntrepreneursCourse = courseId === 'cb46031f-65f1-49bb-9927-1d0b40503b80'
  const isMarketingCourse = courseId === 'f5693bc8-5d80-4e6b-82c1-99d85d27be4b'
  const isChatGPTMasteryCourse = courseId === '498546fc-e547-4f7c-8539-1731cc520b93'
  const isPromptEngineeringCourse = courseId === '40809cc7-84bd-42c5-85ef-574f672f9384'

  useEffect(() => {
    if (!supabase || !userId) return
    let active = true
    async function loadLatest() {
      const { data } = await supabase!.from('project_submissions')
        .select('id,submitted_at,problem_statement,prompts_used,output_description,output_link,fact_checking_notes,reflection')
        .eq('user_id', userId).eq('course_id', courseId)
        .order('submitted_at', { ascending: false }).limit(1).maybeSingle()
      if (!active || !data) return
      setSubmission({ id: data.id, submitted_at: data.submitted_at })
      setForm({
        problem_statement: data.problem_statement,
        prompts_used: data.prompts_used,
        output_description: data.output_description,
        output_link: data.output_link || '',
        fact_checking_notes: data.fact_checking_notes,
        reflection: data.reflection,
      })
      const { data: result } = await supabase!.from('project_reviews')
        .select('total_score,safety_score,passed,feedback')
        .eq('submission_id', data.id).maybeSingle()
      if (active) setReview(result ?? null)
    }
    loadLatest()
    return () => { active = false }
  }, [courseId, userId])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !userId) return
    setSaving(true)
    setError('')
    setMessage('')
    const { data, error: submitError } = await supabase.from('project_submissions').insert({
      ...form,
      output_link: form.output_link.trim() || null,
      user_id: userId,
      course_id: courseId,
    }).select('id,submitted_at').single()
    if (submitError) {
      setError('We could not submit your project. Please check your details and try again.')
    } else {
      setSubmission(data)
      setReview(null)
      setMessage('Your project has been received. The Academy team will review it against the rubric below.')
    }
    setSaving(false)
  }

  function field(key: keyof typeof emptyForm, label: string, placeholder: string, minLength = 20) {
    return <label className="block text-xs font-bold text-slate-700">{label}
      <textarea required={key !== 'output_link'} minLength={key === 'output_link' ? undefined : minLength}
        value={form[key]} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))}
        className="mt-2 min-h-24 w-full rounded-xl border border-sky-100 bg-white p-3 text-sm font-normal outline-none focus:border-sky-400"
        placeholder={placeholder} />
    </label>
  }

  return <section className="mt-8 rounded-3xl border border-sky-200 bg-sky-50 p-4 sm:p-6">
    <div className="flex items-center gap-3">
      <div className="rounded-xl bg-yellow-300 p-2 text-slate-950"><Award size={21}/></div>
      <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">YOUR CAPSTONE</p><h4 className="text-lg font-black text-slate-950">{isAiSkillsCourse ? 'Submit your three-task AI Skills portfolio' : isProductivityCourse ? 'Submit your productivity system portfolio' : isEntrepreneursCourse ? 'Submit your 90-day SME AI adoption roadmap' : isMarketingCourse ? 'Submit your 14-day SME campaign pack' : isChatGPTMasteryCourse ? 'Submit your five-prompt business playbook' : isPromptEngineeringCourse ? 'Submit your tested prompt portfolio' : 'Submit your practical AI project'}</h4></div>
    </div>
    <p className="mt-3 text-xs leading-6 text-slate-600">{isAiSkillsCourse ? 'Submit three practical AI-assisted task records from different contexts (everyday life, learning/work and business/community). Each task must include its baseline, safe material, complete six-part IMPACT prompt, AI output, human edits, verification evidence, safety decisions and reflection. You may combine all three in one document or slide deck and link it below. Do not include passwords, PINs, OTPs, identity documents, private customer details or confidential workplace information.' : isProductivityCourse ? 'Build a practical productivity system for one recurring, low-risk task. Include a baseline, weekly plan, three reusable prompts, a meeting/document workflow, a spreadsheet exercise with an independently checked calculation, a privacy/approval checklist and before/after measurements including setup and correction time. You may combine the artefacts in one document or slide deck and link it below. Use fictional or authorised non-confidential information.' : isEntrepreneursCourse ? 'Present an evidence-aware 90-day AI adoption roadmap for one customer or operational problem and one low-risk pilot. Include problem evidence and baseline, opportunity comparison, workflow map, pilot design, cost assumptions, risk register, phased milestones for days 1–30, 31–60 and 61–90, measures and a go/no-go decision. Separate facts, estimates and forecasts; use only authorised non-sensitive information.' : isMarketingCourse ? 'Build a launch-ready 14-day SME campaign pack. Include a verified campaign brief, customer insight, measurable objective, three to five content themes, a 14-day calendar, five channel-adapted assets (WhatsApp, Instagram, Facebook, Google Business Profile and SMS), prompts and human edits, fact-checking, rights/privacy/accessibility checks, a working contact route and tracking plan. Never invent testimonials, offers, stock, results or guarantees.' : isChatGPTMasteryCourse ? 'Create five tested prompt cards for distinct low-risk business tasks, one before/after prompt example, a customer-response workflow with Reply / Check then reply / Escalate decisions, a privacy rule sheet and a 30-day adoption plan. Record purpose, safe inputs, prohibited data, expected output, test result, human review and when not to use each prompt.' : isPromptEngineeringCourse ? 'Build a portfolio of at least five reusable prompts. For each include task, intended user, success criteria, baseline prompt, test input, improved prompt, output sample, scored evaluation, failure or edge case, revision, human checks, safety limits and version decision (keep/revise/retire).' : 'Show how you used AI to solve a real problem. Do not include passwords, ID numbers, private customer details or other sensitive personal data. You may submit an improved attempt at any time.'}</p>
    {submission && <div className="mt-4 rounded-2xl border border-sky-100 bg-white p-4">
      <p className="text-xs font-black text-slate-950">Latest submission received</p>
      <p className="mt-1 text-[10px] text-slate-500">{new Date(submission.submitted_at).toLocaleString()}</p>
      {review ? <div className="mt-3 rounded-xl bg-yellow-50 p-3">
        <p className="text-sm font-black text-slate-950">{review.passed ? 'Project passed' : 'Project needs improvement'} · {review.total_score}/100</p>
        <p className="mt-1 text-[11px] text-slate-600">Data safety: {review.safety_score}/20</p>
        <p className="mt-2 text-xs leading-5 text-slate-700">{review.feedback}</p>
      </div> : <p className="mt-2 text-xs text-sky-800">Awaiting review by the Academy team.</p>}
    </div>}
    {message && <p className="mt-3 rounded-xl bg-emerald-100 p-3 text-xs text-emerald-900">{message}</p>}
    {error && <p className="mt-3 rounded-xl bg-rose-100 p-3 text-xs text-rose-800">{error}</p>}
    <form onSubmit={submit} className="mt-4 space-y-3">
      {field('problem_statement', isAiSkillsCourse ? '1. Describe your three tasks, intended users and desired outcomes' : isProductivityCourse ? '1. Describe your recurring task, current workflow and baseline' : isEntrepreneursCourse ? '1. Describe the SME problem, affected people and evidence' : isMarketingCourse ? '1. Describe your audience, offer, customer need and campaign objective' : isChatGPTMasteryCourse ? '1. Describe your business tasks and intended outcomes' : isPromptEngineeringCourse ? '1. Define your five prompt tasks and success criteria' : '1. What real problem are you solving?', isAiSkillsCourse ? 'For each task, describe the problem, intended user, desired outcome and how you handled it before AI.' : isProductivityCourse ? 'Describe the current steps, frequency, time, quality standard, common errors/rework and people involved.' : isEntrepreneursCourse ? 'Identify the customer or team affected, real evidence available, current process, frequency, time, errors or delays. Separate facts from assumptions.' : isMarketingCourse ? 'Describe the primary customer segment, problem, verified offer, service area, proof available and one measurable business outcome. Separate known facts from assumptions.' : isChatGPTMasteryCourse ? 'List five low-risk business tasks and the outcome each should achieve. Include a customer-response task and internal process task.' : isPromptEngineeringCourse ? 'For each prompt, state intended user, task and observable criteria for a successful result. Identify one failure it must prevent.' : 'Who experiences the problem, and why does it matter?', 30)}
      {field('prompts_used', isAiSkillsCourse ? '2. Share the IMPACT prompts for all three tasks' : isProductivityCourse ? '2. Share three reusable prompts and their intended tasks' : isEntrepreneursCourse ? '2. Explain the selected opportunity, workflow and pilot design' : isMarketingCourse ? '2. Share your campaign prompts and channel adaptation choices' : isChatGPTMasteryCourse ? '2. Provide your five tested prompt cards' : isPromptEngineeringCourse ? '2. Provide baseline and improved versions of each prompt' : '2. Which prompts did you use?', isAiSkillsCourse ? 'For each task, label Intent, Material, Perspective, Audience, Constraints and Template. Use placeholders for missing facts and remove confidential information.' : isProductivityCourse ? 'Include prompts for planning, meeting/document work and spreadsheet explanation. Show placeholders, constraints and output formats; do not include confidential data.' : isEntrepreneursCourse ? 'Compare candidate tasks by value, effort, frequency, risk and reviewability. Map trigger, inputs, steps, owner, decisions, hand-offs and fallback. Define pilot scope, approved tool, safe inputs, output, human review and stop conditions.' : isMarketingCourse ? 'Include prompts used to create content themes and channel drafts. Explain how you adapted copy for WhatsApp, Instagram, Facebook, Google Business Profile and SMS instead of pasting identical text.' : isChatGPTMasteryCourse ? 'For each of five prompts record purpose, safe required inputs, prohibited data, expected output, test result, human review and when not to use it.' : isPromptEngineeringCourse ? 'For each prompt include baseline version, improved version, context, examples/constraints, output format and what changed between versions.' : 'Share your best prompt and explain how you improved it. Remove any confidential information.', 30)}
      {field('output_description', isAiSkillsCourse ? '3. Show the AI outputs and your human edits for all three tasks' : isProductivityCourse ? '3. Describe your weekly plan, meeting/document workflow and spreadsheet exercise' : isEntrepreneursCourse ? '3. Present the 90-day adoption roadmap and milestones' : isMarketingCourse ? '3. Present the 14-day calendar and five channel-adapted assets' : isChatGPTMasteryCourse ? '3. Show your customer-response workflow and playbook outputs' : isPromptEngineeringCourse ? '3. Show test outputs, scoring and revisions' : '3. What did you create, and how useful is it?', isAiSkillsCourse ? 'For each task, include a representative AI output, your edits, what you accepted or rejected and why.' : isProductivityCourse ? 'Include the weekly plan, meeting summary/action register/follow-up draft and spreadsheet output. Explain how each is used and where a person approves it.' : isEntrepreneursCourse ? 'Show days 1–30 baseline and controlled pilot, days 31–60 conditional refinement/rollout, and days 61–90 measurement and stop/revise/scale decision. Name owners and dependencies.' : isMarketingCourse ? 'Include the 14-day calendar and five adapted drafts for WhatsApp, Instagram, Facebook, Google Business Profile and SMS, each with a clear CTA, owner and planned date.' : isChatGPTMasteryCourse ? 'Show one before/after example, customer-response workflow with Reply / Check then reply / Escalate decisions, privacy rule sheet and 30-day action plan.' : isPromptEngineeringCourse ? 'Show representative output samples, scored evaluation, failure/edge case, revision and keep/revise/retire decision.' : 'Describe your AI-assisted output and how someone would use it.', 30)}
      <label className="block text-xs font-bold text-slate-700">Optional: link to your work
        <input type="url" value={form.output_link} onChange={event => setForm(current => ({ ...current, output_link: event.target.value }))}
          className="mt-2 min-h-11 w-full rounded-xl border border-sky-100 bg-white px-3 text-sm font-normal outline-none focus:border-sky-400" placeholder="https://..." />
      </label>
      {field('fact_checking_notes', isAiSkillsCourse ? '4. Verification evidence and safety decisions for each task' : isProductivityCourse ? '4. How did you verify calculations, protect information and retain approvals?' : isEntrepreneursCourse ? '4. Show cost assumptions, risk register and human controls' : isMarketingCourse ? '4. How did you verify claims, rights, privacy and the contact route?' : isChatGPTMasteryCourse ? '4. How did you protect customer data and ensure human approval?' : isPromptEngineeringCourse ? '4. What safety checks and limitations apply to the prompts?' : '4. How did you check accuracy and protect data?', isAiSkillsCourse ? 'For each task, state what you checked, the sources or method used, what remains uncertain, and how you protected privacy and handled bias or other risks.' : isProductivityCourse ? 'Show an independent calculation check, permitted inputs, identifiers removed, human approver and manual fallback. Explain what remains uncertain.' : isEntrepreneursCourse ? 'Include subscription, implementation, training, integration, staff review and correction costs. Separate known figures from estimates. Record privacy, security, accuracy, bias, vendor, adoption and customer-impact risks with mitigations, approvals and fallback.' : isMarketingCourse ? 'Check product/service facts, prices, availability, service area, testimonials/proof, image rights, privacy, accessibility and that the contact or landing route works. List any claims removed or marked unknown.' : isChatGPTMasteryCourse ? 'Show privacy rule sheet, prohibited data, review steps and who approves customer-facing replies or business actions.' : isPromptEngineeringCourse ? 'Check factuality, completeness, instruction-following, edge cases, privacy and misuse risks. State what the prompts must not be used for.' : 'What facts did you verify, which sources did you use, and what personal data did you keep private?', 30)}
      {field('reflection', isAiSkillsCourse ? '5. Reflect on all three tasks and your next improvements' : isProductivityCourse ? '5. Compare before and after, then reflect on the evidence' : isEntrepreneursCourse ? '5. Define success measures and make a go/no-go recommendation' : isMarketingCourse ? '5. Present the tracking plan or campaign scorecard and next improvements' : isChatGPTMasteryCourse ? '5. Present your 30-day adoption plan and reflection' : isPromptEngineeringCourse ? '5. Reflect on the limits and future tests for your prompt portfolio' : '5. What did you learn, and what will you improve next?', isAiSkillsCourse ? 'What improved, what did not, what did you learn from Check → Correct → Improve, and what would you change next time?' : isProductivityCourse ? 'Compare time including setup and correction, quality, errors/rework and usefulness. Label simulated figures clearly and explain what you would improve next.' : isEntrepreneursCourse ? 'Define baseline, target, actual result or clearly labelled forecast, owner and rationale for stopping, revising or scaling the pilot.' : isMarketingCourse ? 'Show how the campaign will be measured or report actual results. Separate enquiries, calls, bookings or sales from reach/likes, and explain three evidence-based next changes.' : isChatGPTMasteryCourse ? 'Set weekly 30-day actions, owners, measures and review checkpoints. Explain what you will stop, revise or expand.' : isPromptEngineeringCourse ? 'Explain what changed, why it helped, what limitations remain and which further tests you would run.' : 'Reflect on what worked, what did not, and your next step.', 20)}
      <button disabled={saving || !userId} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white disabled:opacity-50">
        <Send size={15}/>{saving ? 'Submitting project…' : submission ? 'Submit an improved attempt' : 'Submit final project'}
      </button>
    </form>
    <div className="mt-4 rounded-2xl bg-white p-4 text-[11px] leading-5 text-slate-600">
      <p className="font-black text-slate-900">Assessment rubric</p>
      <p className="mt-1">{isAiSkillsCourse ? 'Problem clarity and intended outcome 15 · IMPACT prompt quality 25 · Output usefulness and human improvement 25 · Fact-checking and data safety 20 · Reflection and next steps 15.' : isProductivityCourse ? 'Workflow clarity and baseline 15 · Prompt quality and practical fit 25 · Output usefulness and implementation 25 · Verification, privacy and approvals 20 · Measurement and reflection 15.' : isEntrepreneursCourse ? 'Problem evidence and fit 15 · Workflow and pilot design 25 · Adoption roadmap and implementation 25 · Cost, risk, privacy and human controls 20 · Measurement and go/no-go decision 15.' : isMarketingCourse ? 'Audience insight and campaign objective 15 · Prompt quality and channel adaptation 25 · Content pack usefulness and accuracy 25 · Ethical, privacy and measurement controls 20 · Evidence-based improvement and reflection 15.' : isChatGPTMasteryCourse ? 'Business task fit and outcome 15 · Prompt library design and testing 25 · Business workflow and customer usefulness 25 · Privacy, accuracy and human approval 20 · Documentation and 30-day adoption 15.' : isPromptEngineeringCourse ? 'Task definition and success criteria 15 · Prompt structure, context and constraints 25 · Testing, refinement and output evaluation 25 · Safety and documentation 20 · Reflection and limitations 15.' : 'Problem clarity 15 · Prompt quality 25 · Output usefulness 25 · Fact-checking and data safety 20 · Reflection 15.'}</p>
      <p className="mt-1 font-bold">Pass: at least 60/100 and at least 12/20 for data safety.</p>
    </div>
  </section>
}
