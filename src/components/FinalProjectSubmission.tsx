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
      <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">YOUR CAPSTONE</p><h4 className="text-lg font-black text-slate-950">Submit your practical AI project</h4></div>
    </div>
    <p className="mt-3 text-xs leading-6 text-slate-600">Show how you used AI to solve a real problem. Do not include passwords, ID numbers, private customer details or other sensitive personal data. You may submit an improved attempt at any time.</p>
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
      {field('problem_statement', '1. What real problem are you solving?', 'Who experiences the problem, and why does it matter?', 30)}
      {field('prompts_used', '2. Which prompts did you use?', 'Share your best prompt and explain how you improved it. Remove any confidential information.', 30)}
      {field('output_description', '3. What did you create, and how useful is it?', 'Describe your AI-assisted output and how someone would use it.', 30)}
      <label className="block text-xs font-bold text-slate-700">Optional: link to your work
        <input type="url" value={form.output_link} onChange={event => setForm(current => ({ ...current, output_link: event.target.value }))}
          className="mt-2 min-h-11 w-full rounded-xl border border-sky-100 bg-white px-3 text-sm font-normal outline-none focus:border-sky-400" placeholder="https://..." />
      </label>
      {field('fact_checking_notes', '4. How did you check accuracy and protect data?', 'What facts did you verify, which sources did you use, and what personal data did you keep private?', 30)}
      {field('reflection', '5. What did you learn, and what will you improve next?', 'Reflect on what worked, what did not, and your next step.', 20)}
      <button disabled={saving || !userId} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white disabled:opacity-50">
        <Send size={15}/>{saving ? 'Submitting project…' : submission ? 'Submit an improved attempt' : 'Submit final project'}
      </button>
    </form>
    <div className="mt-4 rounded-2xl bg-white p-4 text-[11px] leading-5 text-slate-600">
      <p className="font-black text-slate-900">Assessment rubric</p>
      <p className="mt-1">Problem clarity 15 · Prompt quality 25 · Output usefulness 25 · Fact-checking and data safety 20 · Reflection 15.</p>
      <p className="mt-1 font-bold">Pass: at least 60/100 and at least 12/20 for data safety.</p>
    </div>
  </section>
}
