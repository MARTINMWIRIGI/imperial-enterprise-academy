import { useState } from 'react'
import { CheckCircle2, Smartphone } from 'lucide-react'
import { supabase } from '../lib/supabase'

export function StkCheckout({ courseId, amount, onPaid }: { courseId: string; amount: number; onPaid: () => void }) {
  const [phone, setPhone] = useState('')
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function start() {
    if (!supabase || !phone.trim()) return
    setBusy(true); setMessage('')
    const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
      body: { course_id: courseId, phone_number: phone.trim() },
    })
    if (error || !data?.ok) setMessage(data?.error || error?.message || 'Could not start the payment prompt.')
    else {
      setPaymentId(data.payment_id)
      setMessage(data.message || 'Payment prompt sent. Check your phone and enter your M-Pesa PIN.')
    }
    setBusy(false)
  }

  async function check() {
    if (!supabase || !paymentId) return
    setBusy(true)
    const { data, error } = await supabase.from('payments')
      .select('status,mpesa_receipt_number,mpesa_result_desc')
      .eq('id', paymentId).maybeSingle()
    if (error) setMessage(error.message)
    else if (data?.status === 'verified') {
      setMessage('Payment confirmed' + (data.mpesa_receipt_number ? ' · Receipt: ' + data.mpesa_receipt_number : '') + '. Course access is active.')
      onPaid()
    } else if (data?.status === 'rejected') setMessage(data.mpesa_result_desc || 'Payment was not completed. You can try again.')
    else setMessage('Payment is still pending. Complete the prompt on your phone, then check again.')
    setBusy(false)
  }

  return <section className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-4">
    <div className="flex items-center gap-2 text-sky-950"><Smartphone size={17}/><p className="text-[10px] font-black tracking-wider">PAY INSTANTLY · M-PESA STK PUSH</p></div>
    <p className="mt-2 text-xs leading-5 text-slate-700">Course fee: <strong>KSh {amount.toLocaleString('en-KE')}</strong>. Enter the number you want to pay from. Safaricom will send a PIN prompt to that phone.</p>
    <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="07XXXXXXXX or 2547XXXXXXXX" inputMode="tel" className="mt-3 w-full rounded-xl border border-sky-200 bg-white px-3 py-3 text-sm"/>
    <button type="button" disabled={busy || !phone.trim()} onClick={start} className="mt-3 min-h-11 w-full rounded-full bg-slate-950 text-xs font-black text-white disabled:opacity-50">{busy?'Sending…':'Send M-Pesa PIN prompt'}</button>
    {paymentId && <button type="button" disabled={busy} onClick={check} className="mt-2 min-h-10 w-full rounded-full border border-sky-300 bg-white text-xs font-black text-sky-900 disabled:opacity-50">{busy?'Checking…':'Check payment status'}</button>}
    {message && <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-5 text-slate-700">{message}</p>}
    <p className="mt-3 text-[10px] leading-5 text-slate-500">Your course unlocks only after Safaricom confirms successful payment. Do not repeat a pending payment request.</p>
  </section>
}