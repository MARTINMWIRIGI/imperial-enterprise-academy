import { useState } from 'react'
import { BookOpen, CheckSquare, Download, FileText, Printer, Sparkles, ShieldCheck, X } from 'lucide-react'

type Resource = { id: string; title: string; subtitle: string; kind: string; accent: string; pages: string[] }

const impact = [
  ['I — Intent', 'What do you want to achieve? State one clear outcome.'],
  ['M — Me', 'Give the AI useful context about your role, situation, experience or business.'],
  ['P — People', 'Who will read, use or benefit from the result? Describe the audience.'],
  ['A — Ask for a format', 'Specify the output: table, checklist, email, lesson plan, WhatsApp message or steps.'],
  ['C — Constraints', 'Set boundaries: language, length, tone, budget, tools, deadline and what to avoid.'],
  ['T — Test and tweak', 'Review the answer, check facts, then ask for a focused improvement.']
]

const promptGroups = [
  { title: 'Everyday life & personal organisation', prompts: [
    'Help me plan a realistic week. My main responsibilities are [list]. I have [hours] available each day. Create a simple weekly timetable with breaks and priorities.',
    'Explain [topic] in simple English as if I am completely new to it. Use one Kenyan everyday example, then give me three questions to check my understanding.',
    'Turn these rough notes into a clear to-do list. Group tasks by urgent, important and can-wait. Do not invent deadlines: [paste notes].',
    'Help me compare [option A] and [option B]. Create a table of benefits, drawbacks, costs to check and questions I should ask before deciding.',
    'Create a low-cost meal plan for [number] people for [days]. My budget is KSh [amount]. Use foods commonly available locally and list assumptions.'
  ]},
  { title: 'Learning, school & research', prompts: [
    'Act as a patient tutor for [subject]. Teach me [topic] step by step using simple language and a Kenyan example. Ask one question at a time.',
    'Create a 7-day revision plan for [subject/exam]. I can study [time] per day. Include short practice sessions and a recap day.',
    'Summarise the text below into key ideas, important terms and five revision questions. Do not add facts that are not in the text: [paste text].',
    'Quiz me on [topic] with five multiple-choice questions. Wait for my answer before revealing each explanation.',
    'Review my assignment draft against this rubric [paste rubric]. Identify gaps and suggest improvements without writing the assignment for me: [paste draft].'
  ]},
  { title: 'Job search & career growth', prompts: [
    'Help me tailor my CV for this role. First identify the skills and evidence the advert asks for. Then suggest truthful edits using only my experience: [paste advert and CV].',
    'Draft a concise application email for [role] at [organisation]. My relevant experience is [facts]. Keep it professional and do not invent qualifications.',
    'Run a practice interview for [job title]. Ask one realistic question at a time, then give constructive feedback on my answer.',
    'Turn these work achievements into strong CV bullet points using action, task and measurable result. If a result is missing, ask me rather than guessing: [notes].',
    'Create a 30-day learning plan to improve my [skill] for [career goal], using free or low-cost resources and phone-friendly practice.'
  ]},
  { title: 'Small business & customer service', prompts: [
    'I run a [type of business] in [town/area]. My customers are [audience]. Suggest 10 practical ways to improve customer experience without a large budget.',
    'Write a polite WhatsApp reply to a customer asking about [product/service]. Details: [price, features, location, delivery]. Do not promise anything not listed.',
    'Create a simple daily sales tracker for a small shop with columns for date, item, quantity, selling price, cost and payment method. Explain how to use it.',
    'Help me describe this product clearly for customers. Audience: [audience]. Facts: [materials, size, use, price]. Give me a short WhatsApp version and a longer product description.',
    'Analyse these anonymised customer comments. Group recurring issues, positive feedback and possible actions. Do not identify or guess who wrote them: [paste comments].'
  ]},
  { title: 'Marketing & content creation', prompts: [
    'Create a 7-day social media content plan for [business]. Goal: [awareness/enquiries/sales]. Audience: [audience]. Use realistic local topics and a clear call to action.',
    'Write three versions of a Facebook post about [offer]. Use a warm, trustworthy tone. Include only these verified details: [facts].',
    'Turn this product information into a 30-second video script with a hook, three benefits, proof I can genuinely support and a call to action: [details].',
    'Suggest 10 blog topics for a [business type] serving [location]. For each, state the customer question it answers and a useful outline.',
    'Review this marketing message for clarity and trust. Flag exaggerated claims, unclear prices or missing information, then rewrite it: [paste copy].'
  ]},
  { title: 'Office productivity & communication', prompts: [
    'Turn these meeting notes into a summary with decisions, action items, owners and deadlines. Mark anything unclear as “confirm”; do not guess: [notes].',
    'Draft a respectful email to [recipient] about [purpose]. Context: [facts]. Keep it concise, clear and professional.',
    'Create a standard operating procedure for [repeat task]. Include preparation, steps, quality checks, exceptions and a simple completion checklist.',
    'Explain this spreadsheet formula or report in plain language. Tell me what each part does and show a small example: [paste formula or anonymised data].',
    'Help me prioritise this workload. Consider urgency, impact and dependencies. Show your reasoning and identify what needs my decision: [tasks].'
  ]},
  { title: 'Planning, finance & community projects', prompts: [
    'Help me create a simple budget for [project/event]. Budget ceiling: KSh [amount]. Separate confirmed costs, estimates and items I must verify.',
    'Create a transparent contribution tracker for a chama or group. Include member reference, expected amount, amount received, date and balance. Do not include sensitive account details.',
    'Break this project idea into milestones, tasks, responsible roles, estimated time and risks: [idea]. Highlight assumptions that need confirmation.',
    'Explain the difference between revenue, profit, cash flow and expenses using a small Kenyan business example. Then give me a practice exercise.',
    'Help me prepare questions to ask a supplier before ordering [item/service]. Cover specifications, total cost, delivery, warranty, returns and payment safety.'
  ]},
  { title: 'Agriculture, transport & local services', prompts: [
    'Create a seasonal farm activity checklist for [crop/livestock] in [county]. Clearly label what must be checked with local agricultural extension advice.',
    'Help me plan a vehicle trip schedule for [route/service]. Consider distance, rest, fuel checks and customer communication. Do not invent live road or fuel information.',
    'Draft a customer notice for a [salon/clinic/repair shop/other service] about [change]. Keep it clear, polite and easy to read on WhatsApp.',
    'Create a stock reorder checklist for a small [shop/agrovet/retailer]. Include fast-moving items, current stock, supplier lead time and reorder approval.',
    'Explain how I could use AI to organise records for [local service]. Suggest a simple workflow and identify personal information I should keep out of public AI tools.'
  ]},
  { title: 'Problem solving & AI workflows', prompts: [
    'Help me solve this problem. First ask up to three questions if essential details are missing. Then give options, trade-offs and a small first step: [problem].',
    'Design a repeatable workflow for [task] using tools I already have: [tools]. Show input, AI step, human review, output and record keeping.',
    'Check this AI-generated answer for unsupported claims, outdated information, missing context and possible bias. Separate verified facts from items I must confirm: [answer].',
    'Convert this long process into a one-page checklist for a beginner. Preserve important safety steps and flag anything ambiguous: [process].',
    'Act as a critical reviewer of my plan. Identify three risks, three assumptions and one low-cost experiment I can run before committing: [plan].'
  ]},
  { title: 'Reflection & responsible use', prompts: [
    'Review this draft and highlight any personal data, confidential business information or details that should be removed before using an AI tool: [draft].',
    'Give me a source-checking plan for these claims. Tell me what kind of authoritative source would confirm each one; do not pretend you have verified them: [claims].',
    'Rewrite this message in simple English while preserving its meaning. List any phrases where the meaning might change: [message].',
    'Help me create a human review checklist for using AI in [task]. Include accuracy, fairness, privacy, tone and who makes the final decision.',
    'Reflect on this AI-assisted task: [task]. Help me record what AI contributed, what I checked, what I changed and what I would improve next time.'
  ]}
]

const safetyItems = [
  ['Pause before you paste', 'Do not enter passwords, PINs, OTPs, full identity numbers, bank details or private account credentials.'],
  ['Remove identifying details', 'Replace names, phone numbers, email addresses, exact addresses and customer identifiers with placeholders.'],
  ['Protect workplace information', 'Do not upload confidential client records, contracts, internal reports or unpublished business information without authorisation.'],
  ['Check the tool and its settings', 'Use reputable services, review privacy and data-use settings, and understand whether chats may be stored or used to improve services.'],
  ['Verify important claims', 'Check dates, figures, legal requirements, medical advice, financial claims and public-service information against authoritative sources.'],
  ['Ask for evidence, then inspect it', 'Request sources when useful, open the sources yourself and confirm that they actually support the claim. AI can invent citations.'],
  ['Watch for scams', 'Never trust an AI-generated message asking for urgent M-Pesa payment, an OTP, a PIN or a secret code. Verify through a known official channel.'],
  ['Check links and files', 'Do not open suspicious links or attachments just because an AI message looks polished or familiar.'],
  ['Review for bias and harm', 'Look for stereotypes, unfair assumptions, exclusionary language and advice that could harm a person or group.'],
  ['Be transparent', 'Where it matters, tell people when content or decisions have been materially assisted by AI. Do not present fabricated work as verified human experience.'],
  ['Keep a human in charge', 'You are responsible for checking, editing and approving the final result, especially in hiring, education, health, finance and legal contexts.'],
  ['Know when to stop', 'If a task involves sensitive personal data, high-impact decisions or legal obligations, seek appropriate organisational, professional or data-protection guidance.']
]

const modules = [
  ['Understanding Artificial Intelligence', 'AI recognises patterns and generates outputs from learned data; it does not understand the world exactly as a person does.', 'Explain AI in your own words and identify one useful task and one limitation.', 'Ask an AI tool to explain a familiar topic. Highlight one helpful point and one claim you would verify.'],
  ['Getting Started with AI Tools', 'Choose a tool for the task, start with a small request and learn its settings before sharing information.', 'Use an AI tool safely and describe what it can and cannot do.', 'Try one low-risk task such as summarising your own non-sensitive notes. Review the output before using it.'],
  ['Mastering Prompt Engineering: The IMPACT Method', 'A clear prompt gives the AI purpose, context, audience, format and boundaries.', 'Use all six IMPACT elements and improve a prompt through testing.', 'Write one prompt using Intent, Me, People, Ask for a format, Constraints, Test and tweak. Compare it with your first attempt.'],
  ['AI for Everyday Life', 'AI can help organise routines, explain topics and compare options, but personal decisions remain yours.', 'Apply AI to a low-risk everyday task and check the result.', 'Create a weekly plan or learning explanation. Check that it fits your real time, budget and needs.'],
  ['AI for Productivity and Work', 'AI can speed up first drafts and routine organisation when a person reviews the work.', 'Create clearer work communications and repeatable task checklists.', 'Turn anonymised notes into action items. Confirm every decision, owner and deadline.'],
  ['AI for Business and Entrepreneurship', 'Small businesses can use AI for planning, customer communication and service improvement without surrendering judgement.', 'Apply AI to a practical business task with truthful product and service information.', 'Draft a customer response or simple sales tracker. Check prices, stock, delivery and promises before sharing.'],
  ['Creating Content with AI', 'AI can support ideas and drafts; useful content still needs audience insight, originality and fact checking.', 'Create a content draft that is accurate, relevant and appropriate for its audience.', 'Draft a social post or short video script. Remove unsupported claims and add a clear, honest call to action.'],
  ['Building Practical AI Workflows', 'A workflow combines an input, a prompt, human review and a useful output that can be repeated.', 'Design and test one small workflow for a real task.', 'Map the steps for a weekly task. Identify where a human must check, approve or correct the output.'],
  ['Responsible and Safe AI Use in Kenya', 'Privacy, security, fairness and accountability matter throughout the AI process.', 'Identify common risks and apply safer data-handling and verification habits.', 'Use the safety checklist on a sample task. Remove personal data and verify high-impact claims.'],
  ['Final Practical Project and Next Steps', 'A useful AI solution addresses a real problem and demonstrates safe, reviewed use.', 'Present a practical solution, explain the prompts and show how the output was checked.', 'Complete your project, record what AI contributed, document your checks and reflect on the next improvement.']
]

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char))
}

function buildDocument(title: string, subtitle: string, body: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} | Imperial Enterprise Academy</title><style>
  :root{--navy:#080B16;--blue:#2457E6;--sky:#F4F7FC;--gold:#2457E6;--ink:#182235;--muted:#596579}
  *{box-sizing:border-box}body{margin:0;background:#f6f7fb;color:var(--ink);font:15px/1.65 Arial,Helvetica,sans-serif}.sheet{max-width:900px;margin:28px auto;background:white;box-shadow:0 16px 50px #07182718}.hero{background:linear-gradient(125deg,#080B16,#17264b);color:white;padding:42px 48px;position:relative;overflow:hidden}.hero:after{content:"";position:absolute;width:260px;height:260px;border:32px solid #ffffff12;border-radius:50%;right:-75px;top:-110px}.brand{font-size:11px;font-weight:900;letter-spacing:3px;color:#2457E6}.eyebrow{font-size:10px;letter-spacing:2px;color:#2457E6;font-weight:900;margin-top:28px}.hero h1{font-size:34px;line-height:1.15;margin:8px 0 10px;max-width:680px}.hero p{color:#d4e9f4;max-width:650px;margin:0}.content{padding:34px 48px 48px}.section{margin:0 0 25px;break-inside:avoid}.section h2{font-size:17px;color:#075477;margin:0 0 10px;border-bottom:2px solid #e5f2f7;padding-bottom:7px}.item{padding:12px 15px;margin:9px 0;background:#f7f8fc;border-left:3px solid #2457E6;border-radius:0 10px 10px 0;break-inside:avoid}.item strong{display:block;color:#080B16;margin-bottom:3px}.item p{margin:0;color:#405969}.number{display:inline-flex;width:25px;height:25px;align-items:center;justify-content:center;background:#080B16;color:#2457E6;border-radius:8px;font-weight:900;font-size:11px;margin-right:8px}.tip{background:#eef4ff;border:1px solid #f5df86;padding:15px 18px;border-radius:12px;margin:18px 0}.footer{background:#071827;color:#b9d1de;padding:17px 48px;font-size:10px;display:flex;justify-content:space-between;gap:12px}.footer b{color:#2457E6}.small{font-size:12px;color:var(--muted)}ul{padding-left:20px}li{margin:6px 0}
  @media(max-width:600px){.sheet{margin:0;box-shadow:none}.hero{padding:30px 23px}.hero h1{font-size:27px}.content{padding:25px 22px}.footer{padding:16px 22px;display:block}.footer span{display:block;margin:4px 0}}
  @media print{@page{size:A4;margin:12mm}body{background:white;font-size:10.5pt}.sheet{max-width:none;margin:0;box-shadow:none}.hero{padding:24px 30px;print-color-adjust:exact;-webkit-print-color-adjust:exact}.hero h1{font-size:27px}.content{padding:22px 30px}.item,.tip,.footer,.hero{print-color-adjust:exact;-webkit-print-color-adjust:exact}.footer{padding:12px 30px}.no-print{display:none!important}}
  </style></head><body><div class="no-print" style="max-width:900px;margin:14px auto;text-align:right"><button onclick="window.print()" style="background:#2457E6;border:0;border-radius:10px;padding:12px 18px;font-weight:800;color:#071827">Print / Save as PDF</button></div><main class="sheet"><header class="hero"><div class="brand">IMPERIAL ENTERPRISE ACADEMY</div><div class="eyebrow">PRACTICAL LEARNING RESOURCE</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></header><div class="content">${body}</div><footer class="footer"><span><b>LEARN · PRACTISE · VERIFY</b></span><span>Imperial Enterprise Academy · Beginner-friendly · Kenya</span></footer></main><script>window.onload=()=>{document.querySelectorAll('[data-print]').forEach(b=>b.addEventListener('click',()=>window.print()))}</script></body></html>`
}

function section(title: string, items: { title: string; text: string }[]) {
  return `<section class="section"><h2>${escapeHtml(title)}</h2>${items.map((item,i)=>`<div class="item"><strong><span class="number">${String(i+1).padStart(2,'0')}</span>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></div>`).join('')}</section>`
}

function resourceHtml(id: string) {
  if (id === 'impact') {
    const body = section('The six parts of a strong prompt', impact.map(([title,text])=>({title,text}))) +
      '<div class="tip"><strong>Copy-and-use prompt template</strong><p>My intent is to [outcome]. I am [role/context]. The people this is for are [audience]. Please create [format]. Keep within these constraints: [limits, tone, language, budget]. First produce a draft; then help me test and improve it. Ask if essential information is missing.</p></div>' +
      '<section class="section"><h2>Before you use the answer</h2><ul><li>Is it relevant to the real task and audience?</li><li>Are names, figures, dates and claims accurate?</li><li>Have you removed private or confidential information?</li><li>Have you edited the result so it reflects your judgement?</li></ul></section>'
    return buildDocument('The IMPACT Prompt Card','A simple six-step method for clearer, more useful AI instructions.',body)
  }
  if (id === 'prompts') {
    const body = promptGroups.map(group=>section(group.title,group.prompts.map((text,i)=>({title:`Prompt ${i+1}`,text})))).join('') +
      '<div class="tip"><strong>Make every prompt your own.</strong><p>Replace bracketed details, add the context that matters, remove private information and ask the AI to clarify gaps. Treat every output as a draft that needs your review.</p></div>'
    return buildDocument('50 Practical AI Prompts','A field guide for everyday life, learning, job search, Kenyan SMEs, office work and practical problem solving.',body)
  }
  if (id === 'safety') {
    const body = section('Your 12-point safety check', safetyItems.map(([title,text])=>({title,text}))) +
      '<div class="tip"><strong>Kenya data protection reminder</strong><p>Personal data should be handled lawfully, fairly and securely. Consider your purpose, authority to use the data, who can access it, how long it is kept and whether a privacy impact assessment or specialist advice is needed. This checklist is educational, not legal advice. Consult the Office of the Data Protection Commissioner (ODPC) and qualified advisers for requirements that apply to your situation.</p></div>' +
      '<section class="section"><h2>My quick pre-flight check</h2><ul><li>☐ I have permission and a valid reason to use the information.</li><li>☐ I removed personal, confidential and account-security details.</li><li>☐ I will verify important claims using reliable sources.</li><li>☐ A responsible person will review the result before it is used.</li><li>☐ I know what to do if the output is wrong or unsafe.</li></ul></section>'
    return buildDocument('AI Safety Checklist','A practical privacy, accuracy and security checklist for using AI more responsibly.',body)
  }
  const body = modules.map((m,i)=>section(`MODULE ${i+1} · ${m[0]}`,[{title:'Big idea',text:m[1]},{title:'What you should be able to do',text:m[2]},{title:'Try it now',text:m[3]}])).join('') +
    '<div class="tip"><strong>My learning reflection</strong><p>One idea I learned: ________________________________<br>One thing I tested: _________________________________<br>One fact I checked: _________________________________<br>One thing I will use this week: ________________________</p></div>'
  return buildDocument('Your 10-Module Learning Notes','A printable companion workbook with the big idea, learning outcome and practice task for every module.',body)
}

const resources: Resource[] = [
  { id:'impact', title:'The IMPACT Prompt Card', subtitle:'A six-step framework to turn vague requests into useful instructions.', kind:'QUICK REFERENCE', accent:'from-[#eef4ff] to-[#f8fbff]', pages:['Six clear prompt-building steps','Copy-and-use prompt template','A quick output review checklist'] },
  { id:'prompts', title:'50 Practical AI Prompts', subtitle:'Ready-to-adapt prompts for real tasks in Kenya and beyond.', kind:'PROMPT COLLECTION', accent:'from-[#eef2ff] to-[#f8faff]', pages:['10 practical categories','50 editable prompts','Examples for work, study and business'] },
  { id:'safety', title:'AI Safety Checklist', subtitle:'Protect information, check facts and stay alert to scams and harmful outputs.', kind:'SAFETY TOOLKIT', accent:'from-[#eaf8f0] to-[#f7fcf8]', pages:['12 practical safety checks','Kenya data protection reminder','Personal pre-flight checklist'] },
  { id:'notes', title:'Printable Module Notes', subtitle:'A compact workbook to revisit the essential ideas across all 10 modules.', kind:'LEARNING WORKBOOK', accent:'from-[#edf3ff] to-[#f8fbff]', pages:['10 module summaries','Practice tasks for each module','Space for personal reflection'] }
]

export function LearnerResourceLibrary() {
  const [preview, setPreview] = useState<string | null>(null)
  const selected = resources.find(r=>r.id===preview)
  function download(id: string) {
    const resource = resources.find(r=>r.id===id)
    if (!resource) return
    const html = resourceHtml(id)
    const blob = new Blob([html],{type:'text/html;charset=utf-8'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href=url
    a.download=`imperial-academy-${id}-resource.html`
    document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)
  }
  function print(id: string) {
    const html = resourceHtml(id)
    const blob = new Blob([html],{type:'text/html;charset=utf-8'})
    const url=URL.createObjectURL(blob)
    const w=window.open(url,'_blank')
    if (!w) { URL.revokeObjectURL(url); return }
    window.setTimeout(()=>URL.revokeObjectURL(url),60000)
  }
  return <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
    <div className="academy-resource-library-hero relative overflow-hidden p-5 text-white sm:p-7">
      <img src="/images/Gemini_Generated_Image (2).jpeg" alt="" aria-hidden="true" className="academy-course-learning-image"/>
      <div className="academy-course-learning-shade"/>
      <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/10"/>
      <div className="relative flex items-center gap-2 text-[10px] font-black tracking-[.2em] text-blue-200"><BookOpen size={15}/> YOUR LEARNER TOOLKIT</div>
      <div className="relative mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h3 className="text-2xl font-black sm:text-3xl">The Resource Library</h3><p className="mt-2 max-w-xl text-xs leading-6 text-slate-100">Keep your most useful learning tools close. Open a guide, download it for offline reference or print it as a PDF.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-300/40 bg-[#2457E6] px-3 py-2 text-[10px] font-black text-white"><Sparkles size={13}/> 4 DOWNLOADABLE GUIDES</span></div>
    </div>
    <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
      {resources.map((r,i)=><article key={r.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className={`relative overflow-hidden bg-gradient-to-br ${r.accent} p-4 text-white`}><div className="absolute -right-4 -top-8 h-24 w-24 rounded-full border-[12px] border-white/15"/><div className="relative flex items-center justify-between"><span className="text-[9px] font-black tracking-[.16em] text-slate-600">{r.kind}</span>{i===0?<Sparkles size={20}/>:i===1?<FileText size={20}/>:i===2?<ShieldCheck size={20}/>:<BookOpen size={20}/>}</div><h4 className="relative mt-5 max-w-[260px] text-lg font-black leading-tight text-slate-950">{r.title}</h4><p className="relative mt-1 text-[10px] text-slate-600">{r.pages.join(' · ')}</p></div>
        <div className="p-4"><p className="min-h-10 text-xs leading-5 text-slate-600">{r.subtitle}</p><div className="mt-3 grid grid-cols-2 gap-2"><button onClick={()=>setPreview(r.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 text-[10px] font-black text-slate-800"><BookOpen size={14}/> Preview</button><button onClick={()=>print(r.id)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#080B16] px-2 text-[10px] font-black text-white"><Printer size={14}/> Print / PDF</button></div><button onClick={()=>download(r.id)} className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#2457E6] text-white px-3 text-[10px] font-black text-slate-950"><Download size={14}/> Download from Academy</button></div>
      </article>)}
    </div>
    <div className="mx-4 mb-4 flex items-start gap-3 rounded-2xl bg-[#eef4ff] p-4 text-[10px] leading-5 text-slate-800 sm:mx-5"><CheckSquare size={17} className="mt-0.5 shrink-0 text-[#2457E6]"/><p><strong>Phone tip:</strong> Download the HTML guide to keep an offline, editable copy. To create a PDF, choose “Print / PDF”, then select “Save as PDF” in your browser or device print menu. You can also print only the pages you need.</p></div>
    {selected&&<div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selected.title}><div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><span className="text-[9px] font-black tracking-widest text-[#2457E6]">{selected.kind}</span><h3 className="mt-1 text-xl font-black text-slate-950">{selected.title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{selected.subtitle}</p></div><button onClick={()=>setPreview(null)} className="rounded-full bg-slate-100 p-2 text-slate-600" aria-label="Close preview"><X size={18}/></button></div><div className="mt-5 space-y-2">{selected.pages.map((p,i)=><div key={p} className="flex items-center gap-3 rounded-xl bg-[#f4f6fb] p-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#080B16] text-[10px] font-black text-blue-300">{i+1}</span><p className="text-xs font-bold text-slate-800">{p}</p></div>)}</div><div className="mt-5 grid grid-cols-2 gap-2"><button onClick={()=>{print(selected.id);setPreview(null)}} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#080B16] text-xs font-black text-white"><Printer size={15}/> Print / PDF</button><button onClick={()=>download(selected.id)} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2457E6] text-white text-xs font-black text-slate-950"><Download size={15}/> Download</button></div></div></div>}
  </section>
}
