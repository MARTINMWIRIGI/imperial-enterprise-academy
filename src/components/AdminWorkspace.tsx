import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, FileBadge, Plus, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Course = { id: string; title: string; price_kes: number; status?: string }
type Learner = { id: string; full_name: string; phone: string | null }
type Payment = { id: string; user_id: string; course_id: string; amount_kes: number; mpesa_reference: string | null; mpesa_receipt_number?: string | null; mpesa_phone_number?: string | null; payment_method?: string; payment_environment?: string; mpesa_result_desc?: string | null; mpesa_result_code?: number | null; status: string; learner_note: string; admin_note: string; submitted_at: string }
type LiveSession = { id: string; course_id: string; title: string; description: string; starts_at: string; meeting_url: string | null; status: string }
type Certificate = { id: string; user_id: string; course_id: string; certificate_code: string; issued_at: string }
type CertificateEligibility = { enrolled:boolean; lessons_total:number; lessons_completed:number; lessons_complete:boolean; quizzes_required:number; quizzes_passed:number; quizzes_complete:boolean; project_required:boolean; project_passed:boolean; eligible:boolean }

export function AdminWorkspace({ section, courses, learners }: { section: string; courses: Course[]; learners: Learner[] }) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [sessionDraft, setSessionDraft] = useState({ course_id: '', title: '', description: '', starts_at: '', meeting_url: '' })
  const [issueDraft, setIssueDraft] = useState({ course_id: '', user_id: '' })
  const [eligibility, setEligibility] = useState<CertificateEligibility | null>(null)
  const [eligibilityLoading, setEligibilityLoading] = useState(false)
  const [stkCourseId, setStkCourseId] = useState('')
  const [stkPhone, setStkPhone] = useState('')
  const [stkPaymentId, setStkPaymentId] = useState<string | null>(null)
  const [stkMessage, setStkMessage] = useState('')
  const [stkBusy, setStkBusy] = useState(false)

  async function load() {
    if (!supabase) return
    const [p,s,c] = await Promise.all([
      supabase.from('payments').select('*').order('submitted_at', {ascending:false}),
      supabase.from('live_sessions').select('*').order('starts_at', {ascending:true}),
      supabase.from('certificates').select('*').order('issued_at', {ascending:false}),
    ])
    if (p.error || s.error || c.error) setMessage('We could not load the administrator workspace. Please refresh and try again.')
    setPayments((p.data ?? []) as Payment[])
    setSessions((s.data ?? []) as LiveSession[])
    setCertificates((c.data ?? []) as Certificate[])
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    if (!supabase || !issueDraft.course_id || !issueDraft.user_id) { setEligibility(null); setEligibilityLoading(false); return }
    let active = true
    setEligibilityLoading(true)
    supabase.rpc('get_certificate_eligibility', { p_course_id: issueDraft.course_id, p_user_id: issueDraft.user_id })
      .then(({ data, error }) => { if (!active) return; setEligibility(error ? null : data as CertificateEligibility); if (error) setMessage('We could not check certificate eligibility. Please try again.'); setEligibilityLoading(false) })
    return () => { active = false }
  }, [issueDraft.course_id, issueDraft.user_id])

  async function createSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !sessionDraft.course_id) return
    setBusy(true); setMessage('')
    const { error } = await supabase.from('live_sessions').insert({
      course_id: sessionDraft.course_id, title: sessionDraft.title.trim(),
      description: sessionDraft.description.trim(), starts_at: new Date(sessionDraft.starts_at).toISOString(),
      meeting_url: sessionDraft.meeting_url.trim() || null, created_by: (await supabase.auth.getUser()).data.user?.id,
    })
    setMessage(error ? 'We could not schedule this session. Please check the details and try again.' : 'Live session scheduled. Enrolled learners can now see it.')
    if (!error) { setSessionDraft({course_id:'',title:'',description:'',starts_at:'',meeting_url:''}); await load() }
    setBusy(false)
  }

  async function updatePayment(payment: Payment, status: 'verified' | 'rejected') {
    if (!supabase) return
    if (payment.payment_method === 'mpesa_stk') {
      setMessage('Daraja STK payments cannot be manually verified or rejected here. Only a successful Safaricom callback with ResultCode 0 and an M-PESA receipt can verify this payment.')
      return
    }
    setBusy(true); setMessage('')
    const user = (await supabase.auth.getUser()).data.user
    const { error } = await supabase.from('payments').update({ status, verified_at: new Date().toISOString(), verified_by: user?.id }).eq('id', payment.id)
    if (!error && status === 'verified') {
      const { error: enrolError } = await supabase.from('course_enrollments').upsert({course_id:payment.course_id,user_id:payment.user_id,status:'active'},{onConflict:'course_id,user_id'})
      if (enrolError) setMessage('Payment was verified, but course access could not be activated. Please review this learner’s enrolment.')
      else setMessage('Payment verified and course access activated.')
    } else setMessage(error ? 'We could not update this payment. Please try again.' : 'Payment marked as rejected.')
    await load(); setBusy(false)
  }

  async function startLiveStkPush() {
    if (!supabase || !stkCourseId || !stkPhone.trim()) return
    setStkBusy(true); setMessage(''); setStkMessage('')
    const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
      body: { course_id: stkCourseId, phone_number: stkPhone.trim() },
    })
    if (error || !data?.ok) {
      setStkMessage('We could not start the payment request. Please check the number and try again.')
    } else {
      setStkPaymentId(data.payment_id)
      setStkMessage(data.message || 'Payment request sent. Ask the learner to follow the instructions on their phone.')
      await load()
    }
    setStkBusy(false)
  }

  async function checkLivePayment() {
    if (!supabase || !stkPaymentId) return
    setStkBusy(true)
    const { data, error } = await supabase.from('payments')
      .select('status,mpesa_receipt_number,mpesa_result_desc')
      .eq('id', stkPaymentId).maybeSingle()
    if (error) setStkMessage('We could not check the payment. Please try again.')
    else if (data?.status === 'verified') {
      setStkMessage('Payment verified' + (data.mpesa_receipt_number ? ' · Receipt: ' + data.mpesa_receipt_number : '') + '. The enrolment is active.')
      await load()
    } else if (data?.status === 'rejected') {
      setStkMessage(data.mpesa_result_desc || 'The payment was not completed.')
      await load()
    } else {
      setStkMessage('Payment is still pending. Wait for the Safaricom callback, then check again.')
    }
    setStkBusy(false)
  }
  async function issueCertificate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !issueDraft.course_id || !issueDraft.user_id || !eligibility?.eligible) return
    setBusy(true); setMessage('')
    const { data, error } = await supabase.rpc('issue_course_certificate', {
      p_course_id: issueDraft.course_id, p_user_id: issueDraft.user_id,
    })
    if (error) setMessage('We could not issue the certificate. Please check eligibility and try again.')
    else {
      setMessage(data?.status === 'already_issued' ? 'This learner already has a certificate for this programme.' : 'Certificate issued successfully and added to the learner’s certificate library.')
      setIssueDraft({course_id:'',user_id:''})
      setEligibility(null)
      await load()
    }
    setBusy(false)
  }

  async function setSessionStatus(item: LiveSession, status: string) {
    if (!supabase) return
    const { error } = await supabase.from('live_sessions').update({status,updated_at:new Date().toISOString()}).eq('id',item.id)
    setMessage(error ? 'We could not update this session. Please try again.' : 'Session updated.')
    if (!error) await load()
  }

  const filteredPayments = payments.filter(p => (statusFilter==='all'||p.status===statusFilter) && (query==='' || ((p.mpesa_reference||'')+' '+(p.mpesa_receipt_number||'')+' '+(p.mpesa_phone_number||'')).toLowerCase().includes(query.toLowerCase()) || learners.find(l=>l.id===p.user_id)?.full_name.toLowerCase().includes(query.toLowerCase()) || courses.find(c=>c.id===p.course_id)?.title.toLowerCase().includes(query.toLowerCase())))
  const currency = (n:number) => 'KSh '+n.toLocaleString('en-KE')
  const learnerName = (id:string) => learners.find(l=>l.id===id)?.full_name || 'Learner account'
  const courseName = (id:string) => courses.find(c=>c.id===id)?.title || 'Course'

  if (section === 'payments') return <div className="space-y-5">
    <section className="rounded-3xl border border-sky-200 bg-sky-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black tracking-[0.18em] text-sky-800">M-PESA PAYMENTS</p><h3 className="mt-1 text-lg font-black text-slate-950">Send an M-Pesa payment request</h3></div><span className="rounded-full bg-yellow-300 px-3 py-1 text-[9px] font-black text-slate-950">PRODUCTION</span></div>
      <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-600">This sends a real M-Pesa payment request to the selected phone number. Only use it when the learner has agreed to pay. Use only when the learner has explicitly agreed to pay. Select a published course and enter their M-Pesa number.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <select value={stkCourseId} onChange={e=>{setStkCourseId(e.target.value);setStkPaymentId(null);setStkMessage('')}} className="w-full rounded-xl border border-sky-200 bg-white px-3 py-3 text-sm"><option value="">Select course</option>{courses.filter(c=>c.status==='published').map(c=><option key={c.id} value={c.id}>{c.title} · {currency(c.price_kes)}</option>)}</select>
        <input value={stkPhone} onChange={e=>setStkPhone(e.target.value)} placeholder="2547XXXXXXXX or 07XXXXXXXX" className="w-full rounded-xl border border-sky-200 bg-white px-3 py-3 text-sm"/>
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={stkBusy||!stkCourseId||!stkPhone.trim()} onClick={startLiveStkPush} className="min-h-11 rounded-full bg-slate-950 px-5 text-xs font-black text-white disabled:opacity-50">{stkBusy?'Starting…':'Send payment request'}</button>{stkPaymentId&&<button type="button" disabled={stkBusy} onClick={checkLivePayment} className="min-h-11 rounded-full border border-sky-300 bg-white px-5 text-xs font-black text-sky-900 disabled:opacity-50">{stkBusy?'Checking…':'Check payment'}</button>}</div>
      {stkMessage&&<p className="mt-3 rounded-xl border border-sky-100 bg-white p-3 text-xs leading-5 text-slate-700">{stkMessage}</p>}
    </section>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:'Total submissions',value:payments.length},{label:'Awaiting review',value:payments.filter(p=>p.status==='pending').length},{label:'Verified',value:payments.filter(p=>p.status==='verified').length},{label:'Verified value',value:currency(payments.filter(p=>p.status==='verified').reduce((a,p)=>a+p.amount_kes,0))}].map(item=><div key={item.label} className="rounded-2xl border border-sky-100 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p><p className="mt-2 text-xl font-black text-slate-950">{item.value}</p></div>)}</div>
    <section className="rounded-3xl border border-sky-100 bg-white p-4 sm:p-6"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search learner, course or M-Pesa code" className="w-full rounded-xl border border-slate-200 py-3 pl-9 pr-3 text-sm"/></label><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="all">All statuses</option><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select></div>
      <div className="mt-4 space-y-3">{filteredPayments.map(p=><article key={p.id} className="rounded-2xl border border-slate-100 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-extrabold text-slate-950">{learnerName(p.user_id)}</p><p className="mt-1 text-xs text-slate-500">{courseName(p.course_id)} · {new Date(p.submitted_at).toLocaleString()}</p></div><span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${p.status==='verified'?'bg-emerald-50 text-emerald-700':p.status==='rejected'?'bg-rose-50 text-rose-700':'bg-yellow-100 text-slate-900'}`}>{p.status}</span></div><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div><p className="text-lg font-black text-slate-950">{currency(p.amount_kes)}</p><p className="text-xs text-slate-500">M-Pesa reference: {p.mpesa_reference || p.mpesa_receipt_number || 'Not supplied'} · {p.payment_method==='mpesa_stk'?'Daraja STK':'Manual'}{p.mpesa_phone_number ? ' · '+p.mpesa_phone_number : ''}</p></div>{p.status==='pending'&&p.payment_method!=='mpesa_stk'&&<div className="flex gap-2"><button disabled={busy} onClick={()=>updatePayment(p,'rejected')} className="min-h-10 rounded-full border border-rose-200 px-4 text-xs font-bold text-rose-700">Reject</button><button disabled={busy} onClick={()=>updatePayment(p,'verified')} className="min-h-10 rounded-full bg-sky-500 px-4 text-xs font-bold text-slate-950">Verify & enrol</button></div>}{p.status==='pending'&&p.payment_method==='mpesa_stk'&&<p className="max-w-xs text-xs text-amber-700">Awaiting Safaricom callback. STK payments are verified automatically only after confirmed success.</p>}</div></article>)}{filteredPayments.length===0&&<p className="py-8 text-center text-sm text-slate-500">No payment records match these filters.</p>}</div>
    </section>
  </div>

  if (section === 'reports') return <div className="space-y-5">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:'Learners',value:learners.length},{label:'Courses',value:courses.length},{label:'Payment records',value:payments.length},{label:'Scheduled sessions',value:sessions.filter(s=>s.status==='scheduled').length}].map(item=><div key={item.label} className="rounded-2xl border border-sky-100 bg-white p-5"><p className="text-xs text-slate-500">{item.label}</p><p className="mt-2 text-3xl font-black text-slate-950">{item.value}</p></div>)}</div>
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><h3 className="font-black text-slate-950">Revenue snapshot</h3><p className="mt-1 text-xs text-slate-500">Based on payments manually marked as verified.</p><p className="mt-4 text-4xl font-black text-sky-600">{currency(payments.filter(p=>p.status==='verified').reduce((a,p)=>a+p.amount_kes,0))}</p><div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-yellow-400" style={{width:payments.length?((payments.filter(p=>p.status==='verified').length/payments.length)*100)+'%':'0%'}}/></div><p className="mt-2 text-xs text-slate-500">{payments.filter(p=>p.status==='verified').length} of {payments.length} payment records verified.</p></section>
    <section className="rounded-3xl border border-sky-100 bg-white p-5"><h3 className="font-black text-slate-950">Course catalogue</h3>{courses.map(c=><div key={c.id} className="flex justify-between gap-3 border-b border-slate-100 py-3 text-sm"><span className="font-semibold">{c.title}</span><span className="shrink-0 text-slate-500">{currency(c.price_kes)}</span></div>)}</section>
  </div>

  return <div className="space-y-5">
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-sky-100 p-2 text-sky-700"><CalendarDays/></div><div><h3 className="font-black text-slate-950">Schedule a live session</h3><p className="text-xs text-slate-500">Visible to learners enrolled in the selected course.</p></div></div>
        <form onSubmit={createSession} className="mt-5 space-y-3"><select required value={sessionDraft.course_id} onChange={e=>setSessionDraft(v=>({...v,course_id:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select><input required value={sessionDraft.title} onChange={e=>setSessionDraft(v=>({...v,title:e.target.value}))} placeholder="Session title" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><textarea value={sessionDraft.description} onChange={e=>setSessionDraft(v=>({...v,description:e.target.value}))} placeholder="What will learners cover?" rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><input required type="datetime-local" value={sessionDraft.starts_at} onChange={e=>setSessionDraft(v=>({...v,starts_at:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><input type="url" value={sessionDraft.meeting_url} onChange={e=>setSessionDraft(v=>({...v,meeting_url:e.target.value}))} placeholder="Google Meet / Zoom link (optional)" className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"/><button disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sky-500 px-5 text-xs font-black text-slate-950"><Plus size={15}/> Publish session</button></form>
      </section>
      <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-yellow-100 p-2 text-yellow-700"><FileBadge/></div><div><h3 className="font-black text-slate-950">Issue a certificate</h3><p className="text-xs text-slate-500">Issue after checking course completion.</p></div></div>
        <form onSubmit={issueCertificate} className="mt-5 space-y-3"><select required value={issueDraft.course_id} onChange={e=>setIssueDraft(v=>({...v,course_id:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select><select required value={issueDraft.user_id} onChange={e=>setIssueDraft(v=>({...v,user_id:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm"><option value="">Select learner</option>{learners.map(l=><option key={l.id} value={l.id}>{l.full_name || l.id}</option>)}</select>{eligibilityLoading&&<p className="rounded-xl bg-sky-50 p-3 text-xs text-sky-800">Checking completion requirements…</p>}{eligibility&&!eligibilityLoading&&<div className="rounded-2xl border border-sky-100 bg-sky-50 p-4"><p className="text-xs font-black text-slate-950">Certificate eligibility</p><div className="mt-3 space-y-2 text-xs">{[[eligibility.enrolled,'Active or completed enrolment'],[eligibility.lessons_complete,'Lessons completed: '+eligibility.lessons_completed+'/'+eligibility.lessons_total],[eligibility.quizzes_complete,'Required quizzes passed: '+eligibility.quizzes_passed+'/'+eligibility.quizzes_required],...(eligibility.project_required?[[eligibility.project_passed,'Final project approved']]:[])].map(([ok,label]:any)=><p key={String(label)} className={ok?'text-emerald-800':'text-amber-800'}>{ok?'✓':'•'} {label}</p>)}</div><p className="mt-3 text-[11px] font-bold">{eligibility.eligible?'All requirements met. Ready for administrator issuance.':'Certificate issuance is locked until all requirements are met.'}</p></div>}<button disabled={busy||eligibilityLoading||!eligibility?.eligible} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-yellow-400 px-5 text-xs font-black text-slate-950 disabled:opacity-50"><FileBadge size={15}/> Issue certificate</button></form><p className="mt-3 text-[11px] leading-5 text-slate-500">Issuance is protected by a server-side eligibility check; changing browser values cannot bypass it.</p>
      </section>
    </div>
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><h3 className="font-black text-slate-950">Live sessions</h3><div className="mt-3 space-y-2">{sessions.map(s=><div key={s.id} className="flex flex-col justify-between gap-3 rounded-2xl bg-sky-50/70 p-4 sm:flex-row sm:items-center"><div><p className="font-bold text-slate-950">{s.title}</p><p className="mt-1 text-xs text-slate-500">{courseName(s.course_id)} · {new Date(s.starts_at).toLocaleString()}</p></div><div className="flex items-center gap-2">{s.meeting_url&&<a href={s.meeting_url} target="_blank" rel="noreferrer" className="rounded-full border border-sky-200 px-3 py-2 text-[10px] font-bold text-sky-800">Open link</a>}<select value={s.status} onChange={e=>setSessionStatus(s,e.target.value)} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px]"><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div></div>)}{sessions.length===0&&<p className="py-5 text-sm text-slate-500">No sessions scheduled yet.</p>}</div></section>
    <section className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6"><h3 className="font-black text-slate-950">Issued certificates</h3><div className="mt-3 space-y-2">{certificates.map(c=><div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-yellow-50 p-3"><div><p className="text-sm font-bold text-slate-950">{learnerName(c.user_id)}</p><p className="text-xs text-slate-500">{courseName(c.course_id)} · {c.certificate_code}</p></div><span className="text-[10px] text-slate-500">{new Date(c.issued_at).toLocaleDateString()}</span></div>)}{certificates.length===0&&<p className="py-5 text-sm text-slate-500">No certificates issued yet.</p>}</div></section>
    {message&&<p className="rounded-xl bg-sky-50 p-3 text-xs text-slate-700">{message}</p>}
  </div>
}
