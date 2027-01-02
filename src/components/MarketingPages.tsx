import { useEffect, useState } from 'react'
import { publicCurriculum } from '../data/publicCurriculum'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, GraduationCap, Sparkles, X, PlayCircle, ClipboardCheck, Lightbulb } from 'lucide-react'

type PublicCourse = { id: string; slug: string; title: string; description: string; price_kes: number; category: string; delivery_type: string }
type Props = { page: string; courses: PublicCourse[]; onSignup: () => void }

const images = {
  programmes: '/images/Gemini_Generated_Image.jpeg',
  journey: '/images/Gemini_Generated_Image%20(1).jpeg',
  about: '/images/Gemini_Generated_Image%20(2).jpeg',
  challenge: '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg',
}

const programmeImageBySlug: Record<string, string> = {
  'ai-skills-everyday-life-work-business': '/images/Gemini_Generated_Image.jpeg',
  'ai-productivity-professional-work': '/images/Gemini_Generated_Image%20(1).jpeg',
  'prompt-engineering-masterclass': '/images/Gemini_Generated_Image%20(2).jpeg',
  'ai-for-entrepreneurs-smes': '/images/Gemini_Generated_Image%20(3).jpeg',
  'build-websites-with-ai': '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
  'ai-powered-digital-marketing-small-business': '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg',
  'chatgpt-mastery-kenyan-small-business-owners': '/images/Gemini_Generated_Image_26a70ace4d50e0fc.jpeg',
}
const getProgrammeImage = (slug: string) => programmeImageBySlug[slug] ?? '/images/Gemini_Generated_Image.jpeg'

const publishedCourseLandingFallback: Record<string, PublicCourse> = {
  'prompt-engineering-masterclass': { id: 'public-prompt-engineering-masterclass', slug: 'prompt-engineering-masterclass', title: 'Prompt Engineering Masterclass', description: 'An intermediate programme for more reliable AI outputs. Master structured prompts, context, examples, constraints, multi-step workflows, evaluation and reusable prompt systems.', price_kes: 1999, category: 'AI & DIGITAL SKILLS', delivery_type: 'self_paced' },
  'ai-for-entrepreneurs-smes': { id: 'public-ai-for-entrepreneurs-smes', slug: 'ai-for-entrepreneurs-smes', title: 'AI for Entrepreneurs and SMEs', description: 'A practical AI adoption programme for founders and small teams. Identify valuable use cases, improve customer discovery, planning and operations, assess costs and risks, and create an adoption roadmap.', price_kes: 1999, category: 'AI & BUSINESS', delivery_type: 'self_paced' },
  'ai-productivity-professional-work': { id: 'public-ai-productivity-professional-work', slug: 'ai-productivity-professional-work', title: 'AI for Productivity and Professional Work', description: 'A practical phone-friendly course. Use AI to organise tasks, improve documents, summarise approved information, understand spreadsheets and create safer repeatable work routines.', price_kes: 1499, category: 'AI & DIGITAL SKILLS', delivery_type: 'self_paced' },
  'ai-powered-digital-marketing-small-business': { id: 'public-ai-powered-digital-marketing-small-business', slug: 'ai-powered-digital-marketing-small-business', title: 'AI-Powered Digital Marketing for Small Businesses', description: 'A practical beginner-friendly programme for Kenyan small businesses. Learn customer-led content strategy, AI-assisted copywriting, social media planning, search fundamentals and responsible measurement.', price_kes: 1999, category: 'AI & DIGITAL MARKETING', delivery_type: 'self_paced' },
  'build-websites-with-ai': { id: 'public-build-websites-with-ai', slug: 'build-websites-with-ai', title: 'Build Websites with AI: From Idea to Launch', description: 'A beginner-friendly course showing how to plan, create, test and maintain a responsive website with AI assistance. Covers briefs, page structure, content, design, testing, publishing and maintenance.', price_kes: 2999, category: 'AI & DIGITAL SKILLS', delivery_type: 'self_paced' },
  'chatgpt-mastery-kenyan-small-business-owners': { id: 'public-chatgpt-mastery-kenyan-small-business-owners', slug: 'chatgpt-mastery-kenyan-small-business-owners', title: 'ChatGPT Mastery for Kenyan Small Business Owners', description: 'A practical, beginner-friendly programme for Kenyan entrepreneurs and small business teams. Learn to use ChatGPT safely for planning, customer communication, marketing, sales preparation, simple data analysis and repeatable workflows. Includes guided exercises and a practical capstone project.', price_kes: 0, category: 'AI & DIGITAL SKILLS', delivery_type: 'self_paced' },
  'ai-skills-everyday-life-work-business': { id: 'public-ai-skills-everyday-life-work-business', slug: 'ai-skills-everyday-life-work-business', title: 'AI Skills for Everyday Life, Work & Business', description: 'A practical, beginner-friendly course for using AI safely in everyday life, work and business. Learn the IMPACT prompting method, verify AI outputs, protect personal data and build a repeatable workflow through Kenyan examples. Smartphone-friendly, self-paced, with practical tasks, quizzes and a final project. Suggested pace: two modules per week for five weeks. Completion certificate is awarded after meeting course requirements.', price_kes: 2499, category: 'AI & DIGITAL SKILLS', delivery_type: 'self_paced' },
}

const pageMeta: Record<string, { title: string; description: string }> = {
  '/programmes': { title: 'AI & Digital Skills Courses in Kenya | Imperial Enterprise Academy', description: 'Explore practical AI training, digital skills courses and business skills programmes in Kenya. Compare published courses, review the curriculum and start learning online.' },
  '/how-it-works': { title: 'How Online Courses Work | Imperial Enterprise Academy', description: 'See how Imperial Enterprise Academy courses work: choose a programme, follow guided lessons, complete practical activities and apply your new digital skills.' },
  '/about': { title: 'About Imperial Enterprise Academy | Kenya', description: 'Discover Imperial Enterprise Academy, a learning initiative by Imperial Enterprise Kenya focused on practical AI, digital and business skills for learners and growing businesses.' },
  '/ai-challenge': { title: '28-Day AI Challenge in Kenya | Imperial Enterprise Academy', description: 'Build confidence using artificial intelligence in 28 days with bite-sized AI lessons, prompt-writing practice, everyday productivity tasks and responsible-use guidance.' },
}

export function MarketingPages({ page, courses, onSignup }: Props) {
  const [selectedCourse, setSelectedCourse] = useState<PublicCourse | null>(null)
  const programmeSlug = page.startsWith('/programmes/') ? page.slice('/programmes/'.length) : ''
  const programmeCourse = programmeSlug ? (courses.find(course => course.slug === programmeSlug) ?? publishedCourseLandingFallback[programmeSlug]) : undefined
  const programmeCurriculum = programmeSlug ? publicCurriculum[programmeSlug] : undefined
  const meta = pageMeta[page] ?? (programmeCourse ? {
    title: `${programmeCourse.title} Course in Kenya | Imperial Enterprise Academy`,
    description: programmeCourse.description.slice(0, 155).trimEnd() + (programmeCourse.description.length > 155 ? '…' : '')
  } : undefined)
  useEffect(() => {
    const origin = 'https://academy.imperialenterprise.co.ke'
    const canonicalUrl = origin + (page === '/' ? '/' : page)
    const title = meta?.title ?? 'Page not found | Imperial Enterprise Academy'
    const description = meta?.description ?? 'The page you are looking for could not be found.'
    document.title = title
    document.documentElement.lang = 'en-KE'

    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.appendChild(element)
      }
      element.content = content
    }
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[name="robots"]', 'name', 'robots', meta ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,follow')
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website')
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Imperial Enterprise Academy')
    setMeta('meta[property="og:title"]', 'property', 'og:title', title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
    setMeta('meta[property="og:image"]', 'property', 'og:image', origin + (programmeCourse ? getProgrammeImage(programmeCourse.slug) : '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg'))
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', origin + (programmeCourse ? getProgrammeImage(programmeCourse.slug) : '/images/Gemini_Generated_Image_c60a30e809febccc.jpeg'))

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = canonicalUrl

    document.getElementById('academy-page-schema')?.remove()
    if (meta && programmeCourse) {
      const schema = document.createElement('script')
      schema.id = 'academy-page-schema'
      schema.type = 'application/ld+json'
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            '@id': canonicalUrl + '#course',
            name: programmeCourse.title,
            description: programmeCourse.description,
            url: canonicalUrl,
            inLanguage: 'en-KE',
            provider: { '@type': 'EducationalOrganization', name: 'Imperial Enterprise Academy', url: origin },
            ...(programmeCourse.slug !== 'chatgpt-mastery-kenyan-small-business-owners' ? { offers: { '@type': 'Offer', price: programmeCourse.price_kes, priceCurrency: 'KES', availability: 'https://schema.org/InStock', url: canonicalUrl } } : {})
          },
          { '@type': 'BreadcrumbList', itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
            { '@type': 'ListItem', position: 2, name: 'Programmes', item: origin + '/programmes' },
            { '@type': 'ListItem', position: 3, name: programmeCourse.title, item: canonicalUrl }
          ]}
        ]
      })
      document.head.appendChild(schema)
    }
    if (meta && page === '/programmes' && courses.length) {
      const schema = document.createElement('script')
      schema.id = 'academy-page-schema'
      schema.type = 'application/ld+json'
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ItemList',
            name: 'AI, digital and business skills courses at Imperial Enterprise Academy',
            itemListElement: courses.map((course, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Course',
                name: course.title,
                description: course.description,
                provider: { '@type': 'EducationalOrganization', name: 'Imperial Enterprise Academy', url: origin },
                offers: { '@type': 'Offer', price: course.price_kes, priceCurrency: 'KES' }
              }
            }))
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              { '@type': 'Question', name: 'What can I learn at Imperial Enterprise Academy?', acceptedAnswer: { '@type': 'Answer', text: 'Explore published programmes covering practical artificial intelligence, digital skills and business skills. Open a programme to review its description and available curriculum before you enrol.' } },
              { '@type': 'Question', name: 'Can I study online from anywhere in Kenya?', acceptedAnswer: { '@type': 'Answer', text: 'The Academy learner space is accessible online. Depending on the programme, learning may be self-paced or delivered through scheduled live learning.' } },
              { '@type': 'Question', name: 'How do I enrol and pay for a course?', acceptedAnswer: { '@type': 'Answer', text: 'Create an Academy account or sign in, choose a published programme and continue to checkout from your learner dashboard. M-Pesa checkout is available for course payments.' } },
              { '@type': 'Question', name: 'Can I see what a course covers before paying?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. Open the programme details to review the course description and, where a curriculum is published, its modules, lessons and estimated lesson time.' } }
            ]
          }
        ]
      })
      document.head.appendChild(schema)
    }
    return () => { document.getElementById('academy-page-schema')?.remove() }
  }, [page, meta?.title, meta?.description, courses])

  useEffect(() => {
    if (!selectedCourse) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelectedCourse(null) }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedCourse])

  if (!meta) return <main className="mx-auto max-w-3xl px-5 py-24 text-center"><h1 className="text-3xl font-black text-[#132744]">Programme not found</h1><p className="mt-4 text-slate-600">This programme may no longer be published. Browse the current Academy catalogue instead.</p><a href="/programmes" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#2859C5] px-6 text-sm font-bold text-white">Explore programmes</a></main>

  const intro = programmeCourse
    ? ['PRACTICAL ONLINE COURSE IN KENYA', programmeCourse.title, programmeCourse.description]
    : page === '/programmes'
    ? ['AI & DIGITAL SKILLS COURSES IN KENYA', 'Practical programmes for real-world progress.', 'Explore practical AI training, digital skills and business learning programmes. Review published course details, understand the curriculum and build skills you can apply at work, in your studies or in your business.']
    : page === '/how-it-works'
      ? ['ONLINE LEARNING IN KENYA', 'A simple path from curiosity to capability.', 'Choose an online programme, follow guided lessons, complete practical activities and apply your new AI, digital and business skills with confidence.']
      : page === '/about'
        ? ['ABOUT THE ACADEMY', 'Practical knowledge should create opportunity.', 'Imperial Enterprise Academy is a learning initiative by Imperial Enterprise Kenya, helping learners and growing businesses build practical AI, digital and business skills.']
        : ['28-DAY AI CHALLENGE', 'Make AI part of your everyday toolkit.', 'Build confidence with AI through manageable lessons, guided practice and real-world use cases.']

  const getHeroTitleParts = (title: string) => {
    const words = title.trim().split(/\s+/)
    const accentCount = words.length > 4 ? 2 : 1
    return { lead: words.slice(0, -accentCount).join(' '), accent: words.slice(-accentCount).join(' ') }
  }
  const deliveryLabel = (value: string) => value === 'self_paced' ? 'Self-paced learning' : value.replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
  const selectedCurriculum = selectedCourse ? publicCurriculum[selectedCourse.slug] : undefined
  const selectedLessonCount = selectedCurriculum?.modules.reduce((total, module) => total + module.lessons, 0) ?? 0
  const selectedMinutes = selectedCurriculum?.modules.reduce((total, module) => total + module.minutes, 0) ?? 0
  const process = [
    { icon: BookOpen, title: 'Start with guided lessons', copy: 'Work through the learning materials in a clear sequence, building understanding one topic at a time.' },
    { icon: PlayCircle, title: 'Practise as you learn', copy: 'Use the activities and examples provided in the programme to connect concepts with practical tasks.' },
    { icon: ClipboardCheck, title: 'Check your understanding', copy: 'Complete the available knowledge checks and assessments to review what you have learned.' },
    { icon: Lightbulb, title: 'Apply your new skills', copy: 'Take the ideas and techniques into your studies, work or business and continue developing your ability.' },
  ]

  if (programmeCourse) {
    const modules = programmeCurriculum?.modules ?? []
    const lessonCount = modules.reduce((sum, module) => sum + module.lessons, 0)
    const lessonMinutes = modules.reduce((sum, module) => sum + module.minutes, 0)
    return <main className="min-h-[65vh] bg-[#F1F4FF]">
      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-5 pt-5 text-xs font-semibold text-slate-500 lg:px-8"><a href="/" className="hover:text-[#2859C5]">Home</a><span className="mx-2">/</span><a href="/programmes" className="hover:text-[#2859C5]">Programmes</a><span className="mx-2">/</span><span aria-current="page" className="text-slate-700">{programmeCourse.title}</span></nav>
      <section className="academy-hero-v4 relative mt-4 overflow-hidden">
        <div className="academy-v4-orb academy-v4-orb-one" aria-hidden="true"/>
        <div className="academy-v4-orb academy-v4-orb-two" aria-hidden="true"/>
        <div className="academy-v4-inner mx-auto">
          <div className="academy-v4-copy">
            <div className="academy-v4-kicker"><span/><span>{programmeCourse.category} · ONLINE LEARNING IN KENYA</span><span className="academy-v4-kicker-line"/></div>
            <h1>{getHeroTitleParts(programmeCourse.title).lead} <em>{getHeroTitleParts(programmeCourse.title).accent}</em></h1>
            <p className="academy-v4-intro">{programmeCourse.description}</p>
            <div className="academy-v4-actions">
              <button onClick={onSignup} className="academy-v4-primary">Create an account to get started <ArrowRight size={18}/></button>
              <a href="/programmes" className="academy-v4-secondary">Explore all programmes <BookOpen size={17}/></a>
            </div>
            <div className="academy-v4-trust">
              <span><CheckCircle2 size={16}/> Practical, guided learning</span>
              <span><CheckCircle2 size={16}/> {modules.length ? modules.length + ' published modules' : 'Learn at your pace'}</span>
            </div>
            <div className="academy-v4-scroll-note"><span>01</span><span className="academy-v4-scroll-rule"/><span>YOUR NEXT CHAPTER STARTS HERE</span></div>
          </div>
          <div className="academy-v4-visual">
            <div className="academy-v4-image-wrap">
              <img src={getProgrammeImage(programmeCourse.slug)} alt={'Learners building skills in ' + programmeCourse.title} loading="eager" decoding="async"/>
              <div className="academy-v4-image-wash"/>
              <div className="academy-v4-image-label"><span className="academy-v4-cap"><GraduationCap size={20}/></span><span><strong>Imperial Enterprise Academy</strong><small>Learn. Build. Grow.</small></span></div>
            </div>
            <div className="academy-v4-float academy-v4-float-top"><span className="academy-v4-float-icon"><Sparkles size={17}/></span><span><strong>Practical skills</strong><small>Built for real-world use</small></span></div>
            <div className="academy-v4-float academy-v4-float-bottom"><span className="academy-v4-check"><CheckCircle2 size={17}/></span><span><strong>Learn with purpose</strong><small>Make progress step by step</small></span></div>
            <span className="academy-v4-image-index">01 <b>/</b> IEA</span>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8">
        <div className="space-y-8">
          <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-black tracking-[.18em] text-[#2859C5]">COURSE OVERVIEW</p><h2 className="mt-2 text-2xl font-black text-[#132744]">What you will learn</h2><p className="mt-4 text-sm leading-7 text-slate-600">{programmeCourse.description} The course is designed around practical learning, guided lessons and activities you can apply in everyday work, study or business.</p><h3 className="mt-7 text-lg font-extrabold text-[#132744]">Who this course is for</h3><p className="mt-2 text-sm leading-7 text-slate-600">Learners, professionals and business owners who want to build useful skills in this subject area. Review the module outline below to decide whether the programme matches your current goals.</p></article>
          {modules.length > 0 && <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-black tracking-[.18em] text-[#2859C5]">PUBLISHED COURSE OUTLINE</p><h2 className="mt-2 text-2xl font-black text-[#132744]">Modules and topics</h2><p className="mt-2 text-sm text-slate-500">{modules.length} modules · {lessonCount} lessons · about {Math.floor(lessonMinutes/60)}h {lessonMinutes%60}m of recorded lesson time</p><div className="mt-6 space-y-3">{modules.map((module,index)=><section key={module.title} className="rounded-2xl border border-slate-200 p-4"><div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-xs font-black text-[#2859C5]">{String(index+1).padStart(2,'0')}</span><div><h3 className="text-sm font-extrabold text-[#132744]">{module.title}</h3><p className="mt-2 text-xs leading-6 text-slate-600">{module.description}</p><p className="mt-2 text-[10px] font-bold text-slate-500">{module.lessons} lessons · {module.minutes} minutes</p></div></div></section>)}</div>{programmeCurriculum?.note && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900">{programmeCurriculum.note}</p>}</article>}
          <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-[#132744]">How learning works</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-600"><li>Create your Academy account and access your learner space.</li><li>Follow the published course lessons in sequence and work through the activities.</li><li>Complete the required assessments and practical work.</li><li>Track your progress and meet the published course completion requirements.</li></ol></article>
        </div>
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-6"><p className="text-xs font-black tracking-[.18em] text-[#2859C5]">GET STARTED</p><h2 className="mt-2 text-xl font-black text-[#132744]">Build a practical new skill</h2><p className="mt-3 text-sm leading-6 text-slate-600">Create an account to access the learner portal and continue with this programme.</p><p className="mt-5 text-2xl font-black text-[#132744]">{programmeCourse.slug === 'chatgpt-mastery-kenyan-small-business-owners' ? 'Price confirmation pending' : programmeCourse.price_kes === 0 ? 'Free' : 'KSh '+programmeCourse.price_kes.toLocaleString('en-KE')}</p><button onClick={onSignup} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#2859C5] px-5 text-sm font-extrabold text-white">Create account <ArrowRight size={16}/></button><a href="/programmes" className="mt-4 block text-center text-xs font-bold text-[#2859C5]">Browse all programmes</a></aside>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-14 lg:px-8"><h2 className="text-xl font-black text-[#132744]">Explore more programmes</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{courses.filter(course=>course.slug!==programmeCourse.slug).slice(0,3).map(course=><a key={course.id} href={'/programmes/'+course.slug} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300"><h3 className="text-sm font-extrabold text-[#132744]">{course.title}</h3><p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{course.description}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#2859C5]">View programme <ArrowRight size={13}/></span></a>)}</div></section>
    </main>
  }

  return <main className="min-h-[65vh] bg-[#F1F4FF]">
    <section className="academy-hero-v4 relative overflow-hidden">
      <div className="academy-v4-orb academy-v4-orb-one" aria-hidden="true"/>
      <div className="academy-v4-orb academy-v4-orb-two" aria-hidden="true"/>
      <div className="academy-v4-inner mx-auto">
        <div className="academy-v4-copy">
          <div className="academy-v4-kicker"><span/><span>{intro[0]}</span><span className="academy-v4-kicker-line"/></div>
          <h1>{getHeroTitleParts(intro[1]).lead} <em>{getHeroTitleParts(intro[1]).accent}</em></h1>
          <p className="academy-v4-intro">{intro[2]}</p>
          <div className="academy-v4-actions">
            <button onClick={onSignup} className="academy-v4-primary">Create a free account <ArrowRight size={18}/></button>
            <a href="/" className="academy-v4-secondary">Back to home <GraduationCap size={17}/></a>
          </div>
          <div className="academy-v4-trust">
            <span><CheckCircle2 size={16}/> Practical, guided learning</span>
            <span><CheckCircle2 size={16}/> Learn at your own pace</span>
          </div>
          <div className="academy-v4-scroll-note"><span>01</span><span className="academy-v4-scroll-rule"/><span>YOUR NEXT CHAPTER STARTS HERE</span></div>
        </div>
        <div className="academy-v4-visual">
          <div className="academy-v4-image-wrap">
            <img src={page === '/programmes' ? images.programmes : page === '/how-it-works' ? images.journey : page === '/about' ? images.about : images.challenge} alt="Practical learning at Imperial Enterprise Academy" loading="eager" decoding="async"/>
            <div className="academy-v4-image-wash"/>
            <div className="academy-v4-image-label"><span className="academy-v4-cap"><GraduationCap size={20}/></span><span><strong>Imperial Enterprise Academy</strong><small>Learn. Build. Grow.</small></span></div>
          </div>
          <div className="academy-v4-float academy-v4-float-top"><span className="academy-v4-float-icon"><Sparkles size={17}/></span><span><strong>Build confidence</strong><small>One useful skill at a time</small></span></div>
          <div className="academy-v4-float academy-v4-float-bottom"><span className="academy-v4-check"><CheckCircle2 size={17}/></span><span><strong>Learn with purpose</strong><small>Knowledge into opportunity</small></span></div>
          <span className="academy-v4-image-index">01 <b>/</b> IEA</span>
        </div>
      </div>
    </section>

    {page === '/programmes' && <section className="mx-auto max-w-7xl px-5 py-14 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black tracking-[0.18em] text-[#2859C5]">THE LEARNING CATALOGUE</p><h2 className="mt-2 text-3xl font-black text-[#132744]">Explore available programmes</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Open any programme to understand what it covers, how the learning journey works and what to expect before you get started.</p></div><span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-600">{courses.length} published programmes</span></div>
      {courses.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{courses.map((course) => <article key={course.id} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"><div className="relative h-48 shrink-0 overflow-hidden"><img src={getProgrammeImage(course.slug)} alt={course.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/images/Gemini_Generated_Image.jpeg" }}/><div className="absolute inset-0 bg-gradient-to-t from-[#101D36]/65 via-transparent to-transparent"/><span className="absolute bottom-3 left-3 max-w-[85%] truncate rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-black text-[#2859C5]">{course.category}</span></div><div className="flex flex-1 flex-col p-5"><h3 className="text-lg font-extrabold leading-snug text-[#132744]">{course.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{course.description || 'Explore the programme overview and learning journey to see how this course can support your goals.'}</p><div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold text-slate-500"><span className="rounded-full bg-slate-100 px-3 py-1.5">{deliveryLabel(course.delivery_type)}</span><span className="rounded-full bg-slate-100 px-3 py-1.5">Structured modules</span></div><div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5 mt-5"><span className="text-base font-black text-[#132744]">{course.price_kes === 0 ? 'Free' : 'KSh '+course.price_kes.toLocaleString('en-KE')}</span><a href={'/programmes/'+course.slug} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#2859C5] px-4 text-xs font-extrabold text-white transition hover:bg-[#1d478f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">View programme <ArrowRight size={15}/></a></div></div></article>)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><BookOpen className="mx-auto text-[#2859C5]" size={30}/><h3 className="mt-3 font-bold text-[#132744]">Programmes are being prepared</h3><p className="mt-2 text-sm text-slate-500">Please check back soon for the published course catalogue.</p></div>}
    </section>}

    {page === '/programmes' && <section className="mx-auto max-w-5xl px-5 pb-16 lg:px-8" aria-labelledby="programme-faq-heading">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
        <p className="text-xs font-black tracking-[.18em] text-[#2859C5]">COMMON QUESTIONS</p>
        <h2 id="programme-faq-heading" className="mt-2 text-2xl font-black text-[#132744] sm:text-3xl">AI and digital skills courses in Kenya: FAQs</h2>
        <div className="mt-6 divide-y divide-slate-200">
          <details className="group py-4" open><summary className="cursor-pointer text-sm font-extrabold text-[#132744]">What can I learn at Imperial Enterprise Academy?</summary><p className="mt-3 text-sm leading-7 text-slate-600">Explore published programmes covering practical artificial intelligence, digital skills and business skills. Open a programme to review its description and available curriculum before you enrol.</p></details>
          <details className="group py-4"><summary className="cursor-pointer text-sm font-extrabold text-[#132744]">Can I study online from anywhere in Kenya?</summary><p className="mt-3 text-sm leading-7 text-slate-600">The Academy learner space is accessible online. Depending on the programme, learning may be self-paced or delivered through scheduled live learning.</p></details>
          <details className="group py-4"><summary className="cursor-pointer text-sm font-extrabold text-[#132744]">How do I enrol and pay for a course?</summary><p className="mt-3 text-sm leading-7 text-slate-600">Create an Academy account or sign in, choose a published programme and continue to checkout from your learner dashboard. M-Pesa checkout is available for course payments.</p></details>
          <details className="group py-4"><summary className="cursor-pointer text-sm font-extrabold text-[#132744]">Can I see what a course covers before paying?</summary><p className="mt-3 text-sm leading-7 text-slate-600">Yes. Open the programme details to review the course description and, where a curriculum is published, its modules, lessons and estimated lesson time.</p></details>
        </div>
      </div>
    </section>}

    {page === '/how-it-works' && <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-3 lg:px-8">{[['01','Choose a programme','Explore the catalogue and select a programme that matches your goals.'],['02','Learn and participate','Access your learner space, follow lessons and complete practical activities.'],['03','Apply what you learn','Use your new skills in your work, studies or business and keep building momentum.']].map(([n,title,copy],i)=><article key={n} className="overflow-hidden rounded-3xl border border-slate-200 bg-white"><img src={[images.programmes,images.journey,images.about][i]} alt="" className="h-52 w-full object-cover" loading="lazy"/><div className="p-6"><span className="text-xs font-black tracking-widest text-[#2859C5]">STEP {n}</span><h2 className="mt-2 text-xl font-extrabold text-[#132744]">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{copy}</p></div></article>)}</section>}

    {page === '/about' && <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8"><img src={images.about} alt="African professionals learning and collaborating" className="h-[360px] w-full rounded-3xl object-cover"/><div><p className="text-xs font-black tracking-[0.2em] text-[#2859C5]">OUR PURPOSE</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#132744]">Learn. Build. Grow.</h2><p className="mt-5 text-sm leading-7 text-slate-600">Imperial Enterprise Academy is a learning initiative by Imperial Enterprise Kenya. We focus on practical AI, digital and business skills that learners can apply in everyday work and enterprise.</p><p className="mt-4 text-sm leading-7 text-slate-600">Our approach is simple: make learning clear, useful and accessible. Start where you are, practise consistently and turn knowledge into opportunity.</p><div className="mt-7 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-white p-4"><CheckCircle2 className="text-[#2859C5]"/><p className="mt-2 text-sm font-bold text-[#132744]">Practical learning</p></div><div className="rounded-2xl bg-white p-4"><GraduationCap className="text-[#2859C5]"/><p className="mt-2 text-sm font-bold text-[#132744]">Skills for opportunity</p></div></div></div></section>}

    {page === '/ai-challenge' && <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8"><div><p className="text-xs font-black tracking-[0.2em] text-[#2859C5]">START SMALL. BUILD A HABIT.</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#132744]">28 days of practical AI learning.</h2><p className="mt-5 text-sm leading-7 text-slate-600">Explore AI fundamentals, prompt writing, everyday productivity, business workflows and responsible use through short learning sessions and activities.</p><ul className="mt-6 space-y-3 text-sm text-slate-700"><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Bite-sized daily learning</li><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Hands-on exercises and knowledge checks</li><li className="flex gap-2"><CheckCircle2 className="shrink-0 text-[#2859C5]"/> Progress saved in your learner account</li></ul><button onClick={onSignup} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#2859C5] px-6 text-sm font-bold text-white">Join the challenge <Sparkles size={16}/></button></div><img src={images.challenge} alt="Digital learning and AI skills in practice" className="h-[360px] w-full rounded-3xl object-cover" loading="lazy"/></section>}

    <section className="bg-white px-5 py-12 text-center"><Clock3 className="mx-auto text-[#2859C5]" size={25}/><p className="mt-3 text-sm font-semibold text-[#132744]">Your next chapter starts here.</p><a href="/" className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#2859C5]">Visit the Academy homepage <ArrowRight size={15}/></a></section>

    {selectedCourse && <div className="academy-course-detail fixed inset-0 z-[100] flex items-end justify-center bg-[#08172d]/65 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedCourse(null) }}>
      <section role="dialog" aria-modal="true" aria-labelledby="academy-course-detail-title" className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]">
        <div className="relative overflow-hidden bg-[#101D36] px-6 pb-7 pt-7 text-white sm:px-9 sm:pt-9">
          <div className="absolute -right-14 -top-24 h-64 w-64 rounded-full border-[32px] border-white/5"/>
          <div className="relative flex items-start justify-between gap-4"><div><p className="text-[10px] font-black tracking-[.2em] text-[#AFC9FF]">{selectedCourse.category}</p><h2 id="academy-course-detail-title" className="mt-3 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">{selectedCourse.title}</h2></div><button onClick={() => setSelectedCourse(null)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20" aria-label="Close programme details"><X size={19}/></button></div>
          <p className="relative mt-4 max-w-2xl text-sm leading-7 text-blue-50/80">{selectedCourse.description || 'This programme is designed to help you develop practical knowledge in this subject area. Review the learning process below to understand how you will work through it.'}</p>
          <div className="relative mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold">{deliveryLabel(selectedCourse.delivery_type)}</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold">{selectedCourse.price_kes === 0 ? 'Free programme' : 'KSh '+selectedCourse.price_kes.toLocaleString('en-KE')}</span></div>
        </div>
        <div className="px-6 py-7 sm:px-9">
          <p className="text-[10px] font-black tracking-[.2em] text-[#2859C5]">PROGRAMME OVERVIEW</p><h3 className="mt-2 text-xl font-extrabold text-[#132744]">What this programme entails</h3><p className="mt-3 text-sm leading-7 text-slate-600">{selectedCourse.description || 'The programme focuses on the subject area shown above. Its published course lessons and modules provide the detailed topics and activities learners will complete.'} The exact topics and lesson sequence are presented inside the learner space as you progress through the course.</p>
          {selectedCurriculum && <section className="mt-7" aria-labelledby="course-curriculum-heading">
            <p className="text-[10px] font-black tracking-[.2em] text-[#2859C5]">INSIDE THE CURRICULUM</p>
            <h3 id="course-curriculum-heading" className="mt-2 text-xl font-extrabold text-[#132744]">What you will cover</h3>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#F1F5FC] p-3 text-center"><p className="text-xl font-black text-[#17345E]">{selectedCurriculum.modules.length}</p><p className="mt-1 text-[10px] font-bold text-slate-500">Modules</p></div>
              <div className="rounded-2xl bg-[#F1F5FC] p-3 text-center"><p className="text-xl font-black text-[#17345E]">{selectedLessonCount}</p><p className="mt-1 text-[10px] font-bold text-slate-500">Lessons</p></div>
              <div className="rounded-2xl bg-[#F1F5FC] p-3 text-center"><p className="text-xl font-black text-[#17345E]">{Math.floor(selectedMinutes/60)}h {selectedMinutes%60}m</p><p className="mt-1 text-[10px] font-bold text-slate-500">Lesson time</p></div>
            </div>
            <p className="mt-2 text-[10px] leading-5 text-slate-500">Lesson time is the sum of the durations currently recorded in the course curriculum; practice time may vary.</p>
            <div className="mt-4 space-y-3">{selectedCurriculum.modules.map((module,index)=><article key={module.title+index} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-xs font-black text-[#2859C5]">{String(index+1).padStart(2,'0')}</span><div className="min-w-0 flex-1"><h4 className="text-sm font-extrabold text-[#132744]">{module.title}</h4><p className="mt-1 text-xs leading-6 text-slate-600">{module.description}</p><div className="mt-2 flex flex-wrap gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">{module.lessons} lessons</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">{module.minutes} min</span></div></div></div>
            </article>)}</div>
            {selectedCurriculum.note && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-6 text-amber-900">{selectedCurriculum.note}</p>}
          </section>}
          <div className="mt-7"><p className="text-[10px] font-black tracking-[.2em] text-[#2859C5]">YOUR LEARNING PROCESS</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{process.map((step,index)=>{const Icon=step.icon;return <article key={step.title} className="rounded-2xl border border-slate-200 bg-[#F7F9FD] p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2859C5]"><Icon size={18}/></span><span className="text-[9px] font-black tracking-widest text-slate-400">STEP 0{index+1}</span></div><h4 className="mt-3 text-sm font-extrabold text-[#132744]">{step.title}</h4><p className="mt-2 text-xs leading-6 text-slate-600">{step.copy}</p></article>})}</div></div>
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4"><p className="text-xs font-extrabold text-[#132744]">How to get started</p><p className="mt-1 text-xs leading-6 text-slate-600">Create your free Academy account to access the learner area. From there, you can follow the available course content and track your learning progress.</p></div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button onClick={() => setSelectedCourse(null)} className="min-h-12 rounded-full border border-slate-200 px-6 text-sm font-bold text-slate-600 hover:bg-slate-50">Continue exploring</button><button onClick={() => { setSelectedCourse(null); onSignup() }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#2859C5] px-6 text-sm font-extrabold text-white hover:bg-[#1d478f]">Create account to get started <ArrowRight size={16}/></button></div>
        </div>
      </section>
    </div>}
  </main>
}
