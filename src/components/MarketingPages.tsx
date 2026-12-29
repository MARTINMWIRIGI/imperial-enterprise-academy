import { useEffect } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, GraduationCap, Sparkles } from 'lucide-react'

type PublicCourse = { id: string; title: string; description: string; price_kes: number; category: string; delivery_type: string }
type Props = { page: string; courses: PublicCourse[]; onSignup: () => void }

const images = {
  programmes: '/images/Gemini_Generated_Image (2).jpeg',
  journey: '/images/Gemini_Generated_Image (3).jpeg',
  about: '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
  challenge: '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg',
}

const pageMeta: Record<string, { title: string; description: string }> = {
  '/programmes': { title: 'Programmes | Imperial Enterprise Academy', description: 'Explore practical AI, digital and business skills programmes at Imperial Enterprise Academy.' },
  '/how-it-works': { title: 'How Learning Works | Imperial Enterprise Academy', description: 'Discover how to choose a programme, learn through practical activities and apply your new skills.' },
  '/about': { title: 'About Us | Imperial Enterprise Academy', description: 'Learn about Imperial Enterprise Academy and our mission to make practical digital knowledge accessible.' },
  '/ai-challenge': { title: '28-Day AI Challenge | Imperial Enterprise Academy', description: 'Build a practical AI habit with bite-sized lessons, hands-on activities and knowledge checks.' },
}

export function MarketingPages({ page, courses, onSignup }: Props) {
  const meta = pageMeta[page]
  useEffect(() => {
    if (!meta) return
    document.title = meta.title
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', meta.description)
  }, [meta?.title, meta?.description])
  if (!meta) return null

  const intro = page === '/programmes'
    ? ['LEARN SOMETHING USEFUL', 'Programmes built for real-world progress.', 'Explore practical learning experiences designed to help you build confidence and apply new skills.']
    : page === '/how-it-works'
      ? ['YOUR LEARNING JOURNEY', 'A simple path from curiosity to capability.', 'Clear steps, practical activities and a learning space that helps you keep moving.']
      : page === '/about'
        ? ['ABOUT THE ACADEMY', 'Practical knowledge should create opportunity.', 'Imperial Enterprise Academy makes useful digital skills more accessible to curious minds, ambitious doers and growing businesses.']
        : ['28-DAY AI CHALLENGE', 'Make AI part of your everyday toolkit.', 'Build confidence with AI through manageable lessons, guided practice and real-world use cases.']

  return <main className="min-h-[65vh] bg-[#F1F4FF]">
    <section className="relative overflow-hidden bg-[#101D36] text-white">
      <div className="absolute inset-0 opacity-25"><img src={page === '/programmes' ? images.programmes : page === '/how-it-works' ? images.journey : page === '/about' ? images.about : images.challenge} alt="" className="h-full w-full object-cover"/></div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#101D36] via-[#101D36]/90 to-[#101D36]/35"/>
      <div className="relative mx-auto max-w-7xl px-5 py-20 sm:py-24 lg:px-8">
        <p className="text-xs font-extrabold tracking-[0.2em] text-[#9DB7FF]">{intro[0]}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">{intro[1]}</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-blue-50/80 sm:text-base">{intro[2]}</p>
        <div className="mt-8 flex flex-wrap gap-3"><button onClick={onSignup} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#2859C5] px-6 text-sm font-bold text-white hover:bg-[#3C70E2]">Create a free account <ArrowRight size={17}/></button><a href="/" className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-6 text-sm font-bold text-white hover:bg-white/10">Back to home</a></div>
      </div>
    </section>

    {page === '/programmes' && <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[0.18em] text-[#2859C5]">THE LEARNING CATALOGUE</p><h2 className="mt-2 text-3xl font-black text-[#132744]">Explore available programmes</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Choose a learning path that fits your goals and take the next step.</p></div><span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-600">{courses.length} published programmes</span></div>
      {courses.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{courses.map((course,index) => <article key={course.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="relative h-48"><img src={['/images/Gemini_Generated_Image (1).jpeg','/images/Gemini_Generated_Image (2).jpeg','/images/Gemini_Generated_Image (3).jpeg','/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg'][index%4]} alt={course.title} className="h-full w-full object-cover" loading="lazy"/><span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-black text-[#2859C5]">{course.category}</span></div><div className="p-5"><h3 className="text-lg font-extrabold text-[#132744]">{course.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{course.description}</p><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-sm font-black text-[#132744]">{course.price_kes === 0 ? 'Free' : 'KSh '+course.price_kes.toLocaleString('en-KE')}</span><button onClick={onSignup} className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2859C5]">Get started <ArrowRight size={15}/></button></div></div></article>)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><BookOpen className="mx-auto text-[#2859C5]" size={30}/><h3 className="mt-3 font-bold text-[#132744]">Programmes are being prepared</h3><p className="mt-2 text-sm text-slate-500">Please check back soon for the published course catalogue.</p></div>}
    </section>}

    {page === '/how-it-works' && <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-3 lg:px-8">{[['01','Choose a programme','Explore the catalogue and select a programme that matches your goals.'],['02','Learn and participate','Access your learner space, follow lessons and complete practical activities.'],['03','Apply what you learn','Use your new skills in your work, studies or business and keep building momentum.']].map(([n,title,copy],i)=><article key={n} className="overflow-hidden rounded-3xl border border-slate-200 bg-white"><img src={[images.programmes,images.journey,images.about][i]} alt="" className="h-52 w-full object-cover" loading="lazy"/><div className="p-6"><span className="text-xs font-black tracking-widest text-[#2859C5]">STEP {n}</span><h2 className="mt-2 text-xl font-extrabold text-[#132744]">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{copy}</p></div></article>)}</section>}

    {page === '/about' && <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8"><img src={images.about} alt="African professionals learning and collaborating" className="h-[360px] w-full rounded-3xl object-cover"/><div><p className="text-xs font-black tracking-[0.2em] text-[#2859C5]">OUR PURPOSE</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#132744]">Learn. Build. Grow.</h2><p className="mt-5 text-sm leading-7 text-slate-600">Imperial Enterprise Academy is a learning initiative by Imperial Enterprise Kenya. We focus on practical AI, digital and business skills that learners can apply in everyday work and enterprise.</p><p className="mt-4 text-sm leading-7 text-slate-600">Our approach is simple: make learning clear, useful and accessible. Start where you are, practise consistently and turn knowledge into opportunity.</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-white p-4"><CheckCircle2 className="text-[#2859C5]"/><p className="mt-2 text-sm font-bold text-[#132744]">Practical learning</p></div><div className="rounded-2xl bg-white p-4"><GraduationCap className="text-[#2859C5]"/><p className="mt-2 text-sm font-bold text-[#132744]">Skills for opportunity</p></div></div></div></section>}

    {page === '/ai-challenge' && <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8"><div><p className="text-xs font-black tracking-[0.2em] text-[#2859C5]">START SMALL. BUILD A HABIT.</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#132744]">28 days of practical AI learning.</h2><p className="mt-5 text-sm leading-7 text-slate-600">Explore AI fundamentals, prompt writing, everyday productivity, business workflows and responsible use through short learning sessions and activities.</p><ul className="mt-6 space-y-3 text-sm text-slate-700"><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Bite-sized daily learning</li><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Hands-on exercises and knowledge checks</li><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Progress saved in your learner account</li></ul><button onClick={onSignup} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#2859C5] px-6 text-sm font-bold text-white">Join the challenge <Sparkles size={16}/></button></div><img src={images.challenge} alt="Digital learning and AI skills in practice" className="h-[360px] w-full rounded-3xl object-cover" loading="lazy"/></section>}

    <section className="bg-white px-5 py-12 text-center"><Clock3 className="mx-auto text-[#2859C5]" size={25}/><p className="mt-3 text-sm font-semibold text-[#132744]">Your next chapter starts here.</p><a href="/" className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#2859C5]">Visit the Academy homepage <ArrowRight size={15}/></a></section>
  </main>
}
