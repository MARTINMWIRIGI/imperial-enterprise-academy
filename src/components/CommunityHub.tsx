import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AlertTriangle, Check, MessageCircle, RefreshCw, Send, ShieldCheck, X } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Post = { id: string; user_id: string; body: string; status: string; created_at: string }
type Reply = { id: string; post_id: string; user_id: string; body: string; status: string; created_at: string }
type Report = { id: string; reporter_id: string; post_id: string | null; reply_id: string | null; reason: string; details: string; status: string; created_at: string }

const statusLabel: Record<string, string> = { pending: 'Awaiting moderation', approved: 'Published', hidden: 'Hidden', rejected: 'Not approved' }

export function CommunityHub({ userId, isAdmin = false, canParticipate = false }: { userId: string; isAdmin?: boolean; canParticipate?: boolean }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [replies, setReplies] = useState<Reply[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [draft, setDraft] = useState('')
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [reportTarget, setReportTarget] = useState<{ postId?: string; replyId?: string } | null>(null)
  const [reportReason, setReportReason] = useState('other')
  const [reportDetails, setReportDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    if (!supabase || !userId) return
    setError('')
    const postQuery = supabase.from('academy_community_posts').select('*').order('created_at', { ascending: false }).limit(100)
    const { data: postRows, error: postError } = isAdmin ? await postQuery : await postQuery.eq('status', 'approved')
    if (postError) { setError('We could not load community posts. Please refresh and try again.'); return }
    const nextPosts = (postRows ?? []) as Post[]
    setPosts(nextPosts)
    const ids = nextPosts.map(post => post.id)
    if (ids.length) {
      const replyQuery = supabase.from('academy_community_replies').select('*').in('post_id', ids).order('created_at', { ascending: true })
      const { data: replyRows, error: replyError } = isAdmin ? await replyQuery : await replyQuery.eq('status', 'approved')
      if (replyError) setError('We could not load replies. Please try again.')
      setReplies((replyRows ?? []) as Reply[])
    } else setReplies([])
    if (isAdmin) {
      const { data: reportRows, error: reportError } = await supabase.from('academy_community_reports').select('*').order('created_at', { ascending: false }).limit(100)
      if (reportError) setError('We could not complete this action. Please try again.')
      setReports((reportRows ?? []) as Report[])
    }
  }, [userId, isAdmin])

  useEffect(() => {
    load()
    if (!supabase || !userId) return
    const channel = supabase.channel('academy-community-' + userId + (isAdmin ? '-admin' : '-learner'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'academy_community_posts' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'academy_community_replies' }, () => load())
      .subscribe()
    return () => { void supabase?.removeChannel(channel) }
  }, [load, userId, isAdmin])

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !draft.trim()) return
    setBusy(true); setError(''); setNotice('')
    const { error: saveError } = await supabase.from('academy_community_posts').insert({ user_id: userId, body: draft.trim(), status: 'pending' })
    if (saveError) setError('Your message could not be sent. Please try again.')
    else { setDraft(''); setNotice('Your post has been sent to the moderators. It will appear after approval.'); await load() }
    setBusy(false)
  }

  async function submitReply(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault()
    const body = (replyDrafts[postId] || '').trim()
    if (!supabase || !body) return
    setBusy(true); setError(''); setNotice('')
    const { error: saveError } = await supabase.from('academy_community_replies').insert({ post_id: postId, user_id: userId, body, status: 'pending' })
    if (saveError) setError('Your message could not be sent. Please try again.')
    else { setReplyDrafts(current => ({ ...current, [postId]: '' })); setNotice('Your reply is awaiting moderator approval.'); await load() }
    setBusy(false)
  }

  async function moderate(table: 'academy_community_posts' | 'academy_community_replies', id: string, status: 'approved' | 'hidden' | 'rejected') {
    if (!supabase || !isAdmin) return
    setBusy(true); setError('')
    const { error: updateError } = await supabase.from(table).update({ status, ...(table === 'academy_community_posts' ? { updated_at: new Date().toISOString() } : {}) }).eq('id', id)
    if (updateError) setError('We could not update this item. Please try again.')
    else { setNotice('Moderation decision saved.'); await load() }
    setBusy(false)
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !reportTarget) return
    setBusy(true); setError('')
    const { error: reportError } = await supabase.from('academy_community_reports').insert({
      reporter_id: userId, post_id: reportTarget.postId ?? null, reply_id: reportTarget.replyId ?? null,
      reason: reportReason, details: reportDetails.trim(),
    })
    if (reportError) setError('We could not complete this action. Please try again.')
    else { setNotice('Thank you. The moderation team has received your report.'); setReportTarget(null); setReportDetails('') }
    setBusy(false)
  }

  async function updateReport(id: string, status: 'reviewed' | 'dismissed') {
    if (!supabase || !isAdmin) return
    setBusy(true)
    const { error: updateError } = await supabase.from('academy_community_reports').update({ status }).eq('id', id)
    if (updateError) setError('We could not update this item. Please try again.')
    else { setNotice('Report status updated.'); await load() }
    setBusy(false)
  }

  const dateLabel = (value: string) => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

  return <section className="space-y-4">
    <div className="rounded-3xl bg-gradient-to-br from-[#071827] via-[#0b3650] to-[#075985] p-5 text-white sm:p-7">
      <div className="flex items-center gap-2 text-sky-200"><MessageCircle size={17}/><span className="text-[10px] font-black tracking-[.2em]">{isAdmin ? 'COMMUNITY CONTROL ROOM' : 'IMPERIAL PEER COMMUNITY'}</span></div>
      <h2 className="mt-3 text-2xl font-black">{isAdmin ? 'Keep the learning space constructive.' : 'Learn together. Build together.'}</h2>
      <p className="mt-2 max-w-2xl text-xs leading-6 text-sky-100/80">{isAdmin ? 'Review new contributions, approve useful discussions and respond to safety reports.' : 'Ask practical questions, share what you are learning and help other learners. New posts and replies are reviewed before they become visible.'}</p>
      <div className="mt-4 flex items-center gap-2 text-[10px] text-sky-100/75"><ShieldCheck size={14}/> Respectful participation · No private data · Moderator review</div>
    </div>

    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}

    {!isAdmin && canParticipate && <form onSubmit={submitPost} className="rounded-3xl border border-sky-100 bg-white p-5">
      <label className="block text-sm font-black text-slate-950">Start a discussion<textarea required minLength={10} maxLength={2000} value={draft} onChange={event => setDraft(event.target.value)} rows={3} placeholder="What did you try? What worked? What would you like help with? Avoid personal or confidential information." className="mt-3 w-full rounded-2xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-sky-400"/></label>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] text-slate-400">{draft.length}/2000 characters · posts are reviewed before publishing</span><button disabled={busy || draft.trim().length < 10} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-slate-950 px-4 text-xs font-black text-white disabled:opacity-50"><Send size={14}/> Submit for review</button></div>
    </form>}

    <div className="flex items-center justify-between gap-3"><h3 className="font-black text-slate-950">{isAdmin ? 'Discussion moderation' : 'Community discussions'}</h3><button onClick={load} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-600"><RefreshCw size={13}/> Refresh</button></div>
    {posts.map(post => <article key={post.id} className="rounded-3xl border border-sky-100 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-black text-slate-900">{post.user_id === userId ? 'You' : 'Academy learner'}</p><p className="mt-1 text-[10px] text-slate-400">{dateLabel(post.created_at)}</p></div><span className={`rounded-full px-3 py-1 text-[9px] font-black ${post.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : post.status === 'pending' ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>{statusLabel[post.status] || post.status}</span></div>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{post.body}</p>
      {isAdmin && <div className="mt-4 flex flex-wrap gap-2">{post.status !== 'approved' && <button disabled={busy} onClick={() => moderate('academy_community_posts', post.id, 'approved')} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-emerald-600 px-3 text-[10px] font-bold text-white"><Check size={13}/> Approve / restore</button>}<button disabled={busy} onClick={() => moderate('academy_community_posts', post.id, 'hidden')} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-slate-200 px-3 text-[10px] font-bold text-slate-700"><X size={13}/> Hide</button>{post.status === 'pending' && <button disabled={busy} onClick={() => moderate('academy_community_posts', post.id, 'rejected')} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-rose-200 px-3 text-[10px] font-bold text-rose-700">Reject</button>}</div>}
      {!isAdmin && canParticipate && post.status === 'approved' && <div className="mt-4 flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-slate-400">{replies.filter(reply => reply.post_id === post.id).length} approved replies</span><button onClick={() => setReportTarget({ postId: post.id })} className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-[10px] font-bold text-slate-500 hover:bg-amber-50 hover:text-amber-800"><AlertTriangle size={12}/> Report</button></div>}
      <div className="mt-4 space-y-2">{replies.filter(reply => reply.post_id === post.id).map(reply => <div key={reply.id} className="rounded-2xl bg-sky-50 p-3"><div className="flex items-center justify-between gap-2"><p className="text-[10px] font-black text-slate-800">{reply.user_id === userId ? 'You' : 'Academy learner'} · {dateLabel(reply.created_at)}</p>{isAdmin && <div className="flex gap-1">{reply.status !== 'approved' && <button disabled={busy} onClick={() => moderate('academy_community_replies', reply.id, 'approved')} className="rounded-full bg-emerald-600 px-2 py-1 text-[9px] font-bold text-white">Approve</button>}<button disabled={busy} onClick={() => moderate('academy_community_replies', reply.id, 'hidden')} className="rounded-full border border-slate-200 px-2 py-1 text-[9px] font-bold">Hide</button></div>}</div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-700">{reply.body}</p>{!isAdmin && <button onClick={() => setReportTarget({ replyId: reply.id })} className="mt-2 text-[9px] font-bold text-slate-500">Report reply</button>}</div>)}</div>
      {!isAdmin && canParticipate && <form onSubmit={event => submitReply(event, post.id)} className="mt-3 flex gap-2"><input value={replyDrafts[post.id] || ''} onChange={event => setReplyDrafts(current => ({ ...current, [post.id]: event.target.value }))} maxLength={1200} placeholder="Write a helpful reply…" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs"/><button disabled={busy || !(replyDrafts[post.id] || '').trim()} className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-slate-950 px-3 text-[10px] font-bold text-white"><Send size={13}/> Reply</button></form>}
    </article>)}
    {!isAdmin && !canParticipate && <p className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs text-sky-900">Join a course to contribute posts and replies. You can still read approved public discussions.</p>}
    {!posts.length && <div className="rounded-3xl border border-dashed border-sky-200 bg-white p-9 text-center"><MessageCircle size={28} className="mx-auto text-sky-500"/><p className="mt-3 text-sm font-black text-slate-900">{isAdmin ? 'No community posts yet' : 'Be the first to start a discussion'}</p><p className="mt-1 text-xs text-slate-500">{isAdmin ? 'New learner contributions will appear here for review.' : 'Share a practical question or a learning win with the community.'}</p></div>}

    {isAdmin && <section className="rounded-3xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5"><h3 className="font-black text-slate-950">Safety reports</h3><p className="mt-1 text-xs text-slate-600">Review reports privately. Do not publish reporter details.</p><div className="mt-4 space-y-2">{reports.map(report => <article key={report.id} className="rounded-2xl border border-amber-100 bg-white p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-black text-slate-900">{report.reason.replace('_',' ')} · {report.status}</p><p className="text-[9px] text-slate-400">{dateLabel(report.created_at)}</p></div>{report.details && <p className="mt-2 text-xs text-slate-600">{report.details}</p>}{report.status === 'open' && <div className="mt-3 flex gap-2"><button onClick={() => updateReport(report.id, 'reviewed')} className="min-h-8 rounded-full bg-slate-950 px-3 text-[10px] font-bold text-white">Mark reviewed</button><button onClick={() => updateReport(report.id, 'dismissed')} className="min-h-8 rounded-full border border-slate-200 px-3 text-[10px] font-bold">Dismiss</button></div>}</article>)}{!reports.length && <p className="text-xs text-slate-500">No safety reports received.</p>}</div></section>}

    {reportTarget && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4" role="dialog" aria-modal="true"><form onSubmit={submitReport} className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl"><h3 className="text-lg font-black text-slate-950">Report a concern</h3><p className="mt-1 text-xs text-slate-500">Your report is private and will be reviewed by an Academy moderator.</p><label className="mt-4 block text-xs font-bold">Reason<select value={reportReason} onChange={event => setReportReason(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm"><option value="spam">Spam</option><option value="abuse">Harassment or abuse</option><option value="privacy">Personal or confidential information</option><option value="misinformation">Potentially harmful misinformation</option><option value="other">Other concern</option></select></label><label className="mt-3 block text-xs font-bold">Additional context<textarea value={reportDetails} onChange={event => setReportDetails(event.target.value)} maxLength={1000} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm" placeholder="Optional details"/></label><div className="mt-4 flex gap-2"><button type="button" onClick={() => setReportTarget(null)} className="min-h-10 flex-1 rounded-full border border-slate-200 text-xs font-bold">Cancel</button><button disabled={busy} className="min-h-10 flex-1 rounded-full bg-slate-950 text-xs font-bold text-white">Send report</button></div></form></div>}
  </section>
}
