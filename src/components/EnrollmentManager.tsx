import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Course = { id: string; title: string }
type Learner = { id: string; full_name: string; phone: string | null }

export function EnrollmentManager({ courses, learners }: { courses: Course[]; learners: Learner[] }) {
  const [courseId, setCourseId] = useState('')
  const [userId, setUserId] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function grantAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !courseId || !userId) return
    setBusy(true); setMessage('')
    const { error } = await supabase.from('course_enrollments')
      .upsert({ course_id: courseId, user_id: userId, status: 'active' }, { onConflict: 'course_id,user_id' })
    if (error) setMessage('We could not update course access. Please try again.')
    else { setMessage('Access granted. The learner can now open this course from their dashboard.'); setUserId('') }
    setBusy(false)
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-4">
    <h3 className="font-extrabold text-[#101a32]">Grant course access</h3>
    <p className="mt-1 text-xs text-slate-500">Manual access for complimentary learners and controlled testing. Paid enrolments will connect here after payment verification is built.</p>
    <form onSubmit={grantAccess} className="mt-3 space-y-2">
      <select required value={courseId} onChange={e => setCourseId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Choose course</option>{courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}</select>
      <select required value={userId} onChange={e => setUserId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Choose learner</option>{learners.map(learner => <option key={learner.id} value={learner.id}>{learner.full_name || learner.id} {learner.phone ? '· ' + learner.phone : ''}</option>)}</select>
      <button disabled={busy} className="rounded-full bg-[#101a32] px-4 py-3 text-xs font-bold text-white">{busy ? 'Saving…' : 'Grant access'}</button>
    </form>
    {message && <p className="mt-3 text-xs text-slate-600">{message}</p>}
  </section>
}
