import { useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, LoaderCircle, Smartphone } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function StkCheckout({ courseId, amount, bundleCode, onPaid, onOpenCourse }: { courseId: string; amount: number; bundleCode?: string; onPaid: () => Promise<void>; onOpenCourse: () => void }) {
  const [phone, setPhone] = useState('')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [receipt, setReceipt] = useState('')
  const [paid, setPaid] = useState(false)
  const [busy, setBusy] = useState(false)

  async function start() {
    if (!supabase || !phone.trim() || busy) return
    setBusy(true); setMessage('')
    try {
      const digits = phone.replace(/[^0-9]/g, '')
      const normalizedPhone = /^254[17][0-9]{8}$/.test(digits) ? digits
        : /^0[17][0-9]{8}$/.test(digits) ? '254' + digits.slice(1)
        : /^[17][0-9]{8}$/.test(digits) ? '254' + digits : ''
      if (!normalizedPhone) {
        setMessage('Enter a valid Kenyan number, for example 0712 345 678 or 254712345678.')
        return
      }
      const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
        body: { course_id: courseId, phone_number: normalizedPhone, ...(bundleCode ? { bundle_code: bundleCode } : {}) },
      })
      if (error || !data?.ok || !data?.payment_id) setMessage('We could not send the payment request. Please check your number and try again.')
      else {
        setPaymentId(data.payment_id)
        setMessage('Payment request sent. Check your phone and follow the M-Pesa instructions to complete payment.')
      }
    } catch {
      setMessage('The payment request could not be sent because of a connection problem. Please try again.')
    } finally { setBusy(false) }
  }

  async function check(): Promise<'verified' | 'rejected' | 'pending' | 'error' | 'busy'> {
    if (!supabase || !paymentId || busy) return 'busy'
    setBusy(true); setMessage('')
    try {
      const { data, error } = await supabase.from('payments')
        .select('status,mpesa_receipt_number,mpesa_result_desc')
        .eq('id', paymentId).maybeSingle()
      if (error) { setMessage('We could not check your payment yet. We will try again shortly.'); return 'error' }
      if (data?.status === 'verified') {
        setReceipt(data.mpesa_receipt_number || '')
        await onPaid()
        setPaid(true)
        setMessage('')
        return 'verified'
      }
      if (data?.status === 'rejected') {
        setMessage('Payment was not completed. Please try again or use another M-Pesa number.')
        return 'rejected'
      }
      setMessage('Your payment is still being confirmed. Keep this window open; we are checking automatically.')
      return 'pending'
    } catch {
      setMessage('We could not check your payment yet. We will try again shortly.')
      return 'error'
    } finally { setBusy(false) }
  }

  useEffect(() => {
    if (!paymentId || paid) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    const poll = async () => {
      if (cancelled || attempts >= 12) return
      attempts += 1
      const result = await check()
      if (cancelled || result === 'verified' || result === 'rejected') return
      if (attempts < 12) timer = setTimeout(poll, 5000)
      else setMessage('We are still waiting for Safaricom to confirm. You can safely use Check payment again; do not pay twice.')
    }
    timer = setTimeout(poll, 4000)
    return () => { cancelled = true; if (timer) clearTimeout(timer) }
  }, [paymentId, paid])

  const messageIsError = /could not|not completed|error/i.test(message)

  if (paid) return <section className="mt-5 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-center">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white"><CheckCircle2 size={30}/></div>
    <p className="mt-4 text-[10px] font-black tracking-[0.2em] text-emerald-800">PAYMENT SUCCESSFUL</p>
    <h4 className="mt-2 text-xl font-black text-slate-950">{bundleCode ? 'Your 7-course bundle is unlocked!' : "You're officially enrolled!"}</h4>
    <p className="mt-2 text-xs leading-6 text-slate-600">{bundleCode ? 'Your payment is confirmed and all seven courses have been added to your learner space.' : 'Your payment is confirmed and your course is ready.'} Welcome to Imperial Enterprise Academy.</p>
    {receipt && <p className="mt-3 text-[10px] font-bold text-emerald-800">M-Pesa receipt: {receipt}</p>}
    <button type="button" onClick={onOpenCourse} className="mt-5 min-h-12 w-full rounded-full bg-slate-950 px-5 text-sm font-black text-white">Start learning now</button>
  </section>

  return <section className="mt-5 rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-4 sm:p-5">
    <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-slate-950"><Smartphone size={19}/></div><div><p className="text-[10px] font-black tracking-wider text-sky-900">M-PESA PAYMENT</p><p className="mt-0.5 text-xs text-slate-600">Pay KSh {amount.toLocaleString("en-KE")} using your M-Pesa number.</p></div></div>
    <label className="mt-4 block text-[10px] font-black tracking-wider text-slate-600">YOUR M-PESA NUMBER<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="07XX XXX XXX" inputMode="tel" autoComplete="tel" className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base font-semibold text-slate-950 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"/></label>
    <button type="button" disabled={busy || !phone.trim()} onClick={paymentId ? check : start} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 text-xs font-black text-white transition hover:bg-sky-900 disabled:opacity-50">{busy?<><LoaderCircle size={16} className="animate-spin"/> Please wait…</>:paymentId ? "Check payment" : "Continue to M-Pesa"}</button>
    {message && <p className={`mt-3 flex items-start gap-2 rounded-xl p-3 text-xs leading-5 ${messageIsError ? 'bg-rose-50 text-rose-700' : 'bg-white text-slate-700'}`}><CircleAlert size={15} className="mt-0.5 shrink-0"/>{message}</p>}
    <p className="mt-3 text-center text-[10px] leading-5 text-slate-500">Your access will be ready once your payment is confirmed. Never share your M-Pesa PIN.</p>
  </section>
}