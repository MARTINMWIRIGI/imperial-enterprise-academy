import { useState, type FormEvent } from 'react'
import { BadgeCheck, Search, ShieldCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Verification = {
  valid: boolean
  certificate_code: string
  learner_name: string
  course_title: string
  issued_at: string
}

export function CertificateVerification() {
  const [code, setCode] = useState(() => new URLSearchParams(window.location.search).get('code') || '')
  const [result, setResult] = useState<Verification | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !code.trim()) return
    setBusy(true); setError(''); setResult(null)
    const { data, error: lookupError } = await supabase.rpc('verify_course_certificate', {
      p_certificate_code: code.trim(),
    })
    if (lookupError) setError('We could not complete the verification. Please try again.')
    else if (!data?.valid) setError('No matching certificate was found. Check the code and try again.')
    else setResult(data as Verification)
    setBusy(false)
  }

  return <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 px-4 py-10">
    <section className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
      <div className="bg-slate-950 px-6 py-8 text-center text-white sm:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-300 text-slate-950"><ShieldCheck size={29}/></div>
        <p className="mt-5 text-[10px] font-black tracking-[0.2em] text-sky-300">IMPERIAL ENTERPRISE ACADEMY</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">Certificate verification</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">Confirm whether an Academy certificate was officially issued.</p>
      </div>
      <div className="p-6 sm:p-10">
        <form onSubmit={verify} className="space-y-3">
          <label className="block text-xs font-bold text-slate-700">Certificate verification code
            <input required value={code} onChange={event=>setCode(event.target.value.toUpperCase())} placeholder="IEA-2026-XXXXXXXX" className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm font-bold tracking-wider outline-none focus:border-sky-400"/>
          </label>
          <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white disabled:opacity-50"><Search size={15}/>{busy?'Checking certificate…':'Verify certificate'}</button>
        </form>
        {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-xs leading-5 text-rose-800">{error}</p>}
        {result && <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center gap-2 text-emerald-800"><BadgeCheck size={22}/><p className="text-sm font-black">Valid certificate</p></div>
          <dl className="mt-4 space-y-3 text-xs">
            <div><dt className="text-slate-500">Learner</dt><dd className="mt-1 font-black text-slate-950">{result.learner_name}</dd></div>
            <div><dt className="text-slate-500">Programme</dt><dd className="mt-1 font-bold text-slate-950">{result.course_title}</dd></div>
            <div><dt className="text-slate-500">Date issued</dt><dd className="mt-1 font-bold text-slate-950">{new Date(result.issued_at).toLocaleDateString()}</dd></div>
            <div><dt className="text-slate-500">Verification code</dt><dd className="mt-1 break-all font-mono font-bold text-slate-950">{result.certificate_code}</dd></div>
          </dl>
          <p className="mt-4 border-t border-emerald-200 pt-3 text-[10px] leading-5 text-emerald-900">This confirms that the Academy record matches the certificate code submitted. It is a course-completion certificate, not a claim of external accreditation.</p>
        </div>}
        <a href="/" className="mt-6 inline-flex text-xs font-bold text-sky-700 hover:underline">Return to Imperial Enterprise Academy</a>
      </div>
    </section>
  </main>
}
