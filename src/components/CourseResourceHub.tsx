import { BookOpen, Download, ClipboardCheck, Target, FileCheck2 } from 'lucide-react'

type Assignment = { module: string; title: string; brief: string; deliverable: string }
type CoursePack = { match: string[]; resource: string; assignments: Assignment[] }

const packs: CoursePack[] = [
  {
    match: ['AI Skills for Everyday Life', 'AI Skills for Everyday Life, Work & Business'],
    resource: '/resources/ai-skills-everyday-life.html',
    assignments: [
      {module:'01 · Understanding Artificial Intelligence',title:'AI spot-check',brief:'Identify five apps or phone features you used recently that may use AI. Explain what each does and whether it is AI, rule-based or uncertain.',deliverable:'A five-row table with the feature, what it does, your classification and reason.'},
      {module:'02 · Getting Started with AI Tools',title:'Set up and first conversation',brief:'Choose an AI assistant, review its privacy and history settings, then ask three questions about a topic you know well. Compare its answers with what you know.',deliverable:'A settings checklist and a three-question accuracy log.'},
      {module:'03 · The IMPACT Method',title:'IMPACT prompt lab',brief:'Rewrite “Write about farming” using Intent, Material, Perspective, Audience, Constraints and Template. Run both prompts, then review the improved response using Check → Correct → Improve. Do not treat the review cycle as part of the acronym.',deliverable:'Before-and-after prompts, a response comparison, one independently checked claim and a short Check → Correct → Improve note.'},
      {module:'04 · AI for Everyday Life',title:'Family week planner',brief:'Create a seven-day meal plan for a fictional family of four with a KES 6,000 budget. Check local prices yourself and adjust the list.',deliverable:'Seven-day meal plan and itemised shopping list with estimated costs.'},
      {module:'05 · AI for Productivity and Work',title:'Meeting to action list',brief:'Use fictional notes from a team planning a community event. Ask AI to produce a summary, owners, due dates and a follow-up email. Correct any invented details.',deliverable:'Meeting summary, action table and edited follow-up email.'},
      {module:'06 · AI for Business and Entrepreneurship',title:'Business idea check',brief:'Test a fictional small-business idea. Identify likely customers, three risks and one low-cost experiment. Verify or clearly label market assumptions.',deliverable:'One-page idea test with customer, risk, experiment and verification notes.'},
      {module:'07 · Creating Content with AI',title:'Five-post content plan',brief:'Create five posts for a fictional business. Give each a hook, caption, call to action and image idea. Verify every factual claim.',deliverable:'Five-row content calendar and editing notes.'},
      {module:'08 · Building Practical AI Workflows',title:'Three-step workflow map',brief:'Choose a repeat task and map how AI drafts, a person checks, and the result is sent or saved. Identify inputs, outputs and responsibility.',deliverable:'Workflow table or diagram with the human approval step clearly marked.'},
      {module:'09 · Responsible and Safe AI Use in Kenya',title:'Privacy and verification audit',brief:'Check two claims in an AI answer against trusted sources. Review the information you shared and describe how you will protect personal data.',deliverable:'Claim/source/result verification log and privacy note.'},
      {module:'10 · Final Practical Project',title:'Three-task AI Skills portfolio',brief:'Complete three practical AI-assisted tasks from different contexts (everyday life, learning/work, and business/community). For each, document the problem and outcome, baseline, safe material, full six-part IMPACT prompt, AI output, human edits, verification evidence, safety decisions and reflection. A 30-day plan may be added as an optional extension but cannot replace the three completed task records.',deliverable:'One document, slide deck or organised folder containing three complete task records, with the learner’s prompts, outputs, edits, checks and reflections. Phone screenshots with written explanations are accepted; paid software is not required.'},
    ],
  },
  {
    match:['ChatGPT Mastery for Kenyan Small Business Owners','ChatGPT Mastery'],
    resource: '/resources/chatgpt-small-business.html',
    assignments:[
      {module:'01 · Start Here: ChatGPT for Small Business',title:'Select a low-risk task',brief:'List five weekly business tasks. Score each for data sensitivity, cost of a mistake and time saved. Choose a task that is useful and easy to check.',deliverable:'Completed task-selection table and a clear reason for your choice.'},
      {module:'02 · Safe Setup and Everyday Business Workflows',title:'Staff safe-use checklist',brief:'Write eight plain-language rules for your team, including what must never be pasted into ChatGPT. Add green, amber and red examples.',deliverable:'One-page safe-use checklist, named approver and one team member’s feedback.'},
      {module:'03 · Prompting for Real Business Tasks',title:'Build a reusable prompt',brief:'Choose your low-risk task and create a prompt with role, context, task, format and check. Test it on two fictional inputs.',deliverable:'Reusable prompt card with two test results and improvements.'},
      {module:'04 · Marketing, Content and Brand Communication',title:'Verified content plan',brief:'Plan eight posts across three channels. Draft with AI, record the source for each factual claim and remove anything you cannot verify.',deliverable:'Eight-post content plan with sources and approval notes.'},
      {module:'05 · Customer Service and Sales Support',title:'Customer reply and escalation log',brief:'Draft replies to five common customer questions. Label each as Reply, Check then reply, or Escalate to owner.',deliverable:'Five-reply log and one clear escalation rule.'},
      {module:'06 · Business Administration and Data',title:'Verify a sales and expense table',brief:'Calculate revenue, expenses and net result from a fictional sales table. Compare your calculations with AI and explain any difference.',deliverable:'Completed practice table with independently checked totals.'},
      {module:'07 · Planning, Productivity and Automation',title:'Map a supervised workflow',brief:'Map a repeat process such as stock reporting. Mark AI-supported steps, human checks, data used and who is responsible.',deliverable:'Workflow map with approval points and data-safety labels.'},
      {module:'08 · Build Your Business AI Playbook',title:'Assemble a five-prompt playbook',brief:'Select five useful business tasks. For each, document the prompt, test result, owner, check and risk note.',deliverable:'Five tested prompt cards in one reusable playbook.'},
      {module:'09 · Capstone Project and Next Steps',title:'Build your five-prompt business playbook',brief:'Create five tested prompt cards for distinct low-risk business tasks. Include one before/after example, a customer-response workflow with Reply / Check then reply / Escalate decisions, a privacy rule sheet and a 30-day adoption plan. For each prompt record purpose, safe inputs, prohibited data, expected output, test result, human review and when not to use it.',deliverable:'Five tested prompt cards, one documented prompt improvement, customer-response workflow, privacy rule sheet and 30-day plan with weekly owner, action, measure and review checkpoint.'},
    ],
  },
  {
    match:['AI-Powered Digital Marketing for Small Businesses'],
    resource: '/resources/ai-digital-marketing.html',
    assignments:[
      {module:'01 · Marketing Foundations and Customer Understanding',title:'Audience and offer canvas',brief:'Choose one offer. Describe the customer, the problem, where they spend time, why they might choose you and how they order.',deliverable:'One-page audience and offer canvas with one measurable 14-day goal.'},
      {module:'02 · Plan Content Around Real Customer Needs',title:'Customer question themes',brief:'Collect at least ten real customer questions without names or phone numbers. Group them into three to five themes and tally frequency.',deliverable:'Question bank, theme tallies and top three content themes.'},
      {module:'03 · Create Channel-Specific Content with AI',title:'Five-channel content set',brief:'Create a fact-checked WhatsApp, Instagram, Facebook, Google Business Profile and SMS draft using one verified offer.',deliverable:'Five channel drafts, prompts and completed fact-check checklist.'},
      {module:'04 · Build a Practical Content Calendar',title:'14-day publishing calendar',brief:'Plan a realistic two-week schedule with useful educational content, proof you can genuinely show and clear offers.',deliverable:'14-day calendar with channel, topic, format, CTA and owner.'},
      {module:'05 · Improve Search and Social Visibility',title:'Local visibility improvement',brief:'Review one public business profile or website page as a customer. Identify missing information, search terms and improvements you can verify.',deliverable:'Before-and-after optimisation checklist and revised business description.'},
      {module:'06 · Measure Results and Improve Campaigns',title:'Campaign scorecard',brief:'Track a small set of results such as enquiries, profile actions, clicks or sales for a defined period. Separate measured data from assumptions.',deliverable:'Simple scorecard, observations and three evidence-based changes.'},
      {module:'07 · Marketing Campaign Capstone',title:'Launch-ready 14-day SME campaign',brief:'Bring together a verified campaign brief, customer insight, measurable objective, three to five content themes, a 14-day calendar and five channel-adapted assets for WhatsApp, Instagram, Facebook, Google Business Profile and SMS. Include prompts, human edits, fact-checking, rights/privacy/accessibility checks, a working contact route and a tracking plan. Never invent testimonials, offers, stock, results or guarantees.',deliverable:'A 14-day campaign pack with calendar, five channel drafts, verified claims, clear CTAs, measurement plan or scorecard, and evidence-based next steps.'},
    ],
  },
  {
    match:['AI for Productivity and Professional Work'],
    resource: '/resources/ai-productivity-professional-work.html',
    assignments:[
      {module:'01 · AI at Work: Foundations',title:'Choose a suitable work task',brief:'List recurring tasks and assess their risk, sensitivity and potential time savings. Select one low-risk task for an AI-assisted trial.',deliverable:'Task-selection matrix and a reasoned choice.'},
      {module:'02 · Organise Tasks, Meetings and Projects',title:'Turn notes into an action plan',brief:'Use anonymised meeting notes to create decisions, actions, owners and deadlines. Mark unclear details for confirmation.',deliverable:'Meeting summary, action register and follow-up message.'},
      {module:'03 · Draft Professional Documents',title:'Create a professional document pack',brief:'Use AI to draft a professional email, short report and proposal outline from fictional or non-confidential facts. Edit for tone and accuracy.',deliverable:'Three edited documents and a short quality-control note.'},
      {module:'04 · Summarise Documents and Research',title:'Evidence-based research summary',brief:'Summarise a public, reliable document. Separate what the source says from interpretation and list claims requiring further checks.',deliverable:'One-page summary with source details and verification list.'},
      {module:'05 · AI with Spreadsheets and Data',title:'Explain and verify a spreadsheet',brief:'Use a small fictional dataset to ask AI for a formula or summary. Recalculate totals independently and identify any errors.',deliverable:'Annotated sample table, formula explanation and verified totals.'},
      {module:'06 · Safe Repeatable Work Routines',title:'Design a human-reviewed workflow',brief:'Choose a repeat work routine and map its inputs, AI-supported steps, review points, outputs and records.',deliverable:'Workflow diagram and checklist showing human approval.'},
      {module:'07 · Personal Productivity Capstone',title:'Build and measure your productivity system',brief:'Choose one recurring, low-risk task. Submit a baseline and workflow choice, realistic weekly plan, three reusable prompts, a human-reviewed meeting/document workflow, a spreadsheet exercise with an independently checked calculation, a privacy/approval checklist and a before/after measurement that includes setup and correction time. Label simulated figures clearly.',deliverable:'One organised productivity portfolio containing all seven artefacts, evidence of checks and a reflection. No paid tools or confidential workplace data are required.'},
    ],
  },
  {
    match:['Prompt Engineering Masterclass'],
    resource: '/resources/prompt-engineering-masterclass.html',
    assignments:[
      {module:'01 · Prompt Engineering Foundations',title:'Prompt anatomy lab',brief:'Write one task as a bare prompt, a task-and-audience prompt, and a fully structured prompt. Run and compare all three.',deliverable:'Three prompt versions, output summaries and a comparison.'},
      {module:'02 · Structured Prompts for Complex Tasks',title:'Task decomposition map',brief:'Break one complex task into four to six ordered steps. Write a prompt and a check for every step.',deliverable:'Decomposition map with prompts, checks and final reviewed summary.'},
      {module:'03 · Context, Examples and Constraints',title:'Examples and counterexamples set',brief:'Prepare two good examples, one counterexample and three testable constraints. Compare outputs with and without examples.',deliverable:'Example set and short output comparison.'},
      {module:'04 · Reusable Prompt Systems',title:'Build a versioned prompt template',brief:'Turn a successful prompt into a reusable template with placeholders, owner, version number and test inputs.',deliverable:'Reusable template, version history and test log.'},
      {module:'05 · Evaluate and Refine AI Outputs',title:'Create a prompt evaluation test',brief:'Define a simple scoring rubric, test an output against it, and red-team the result for factual gaps, ambiguity and bias.',deliverable:'Scoring rubric, test-case log and refinement notes.'},
      {module:'06 · Prompting Across Text, Research and Workflows',title:'Adapt one prompt pattern across tasks',brief:'Adapt one prompt structure for writing, research and a repeatable workflow. Compare what must change in each context.',deliverable:'Cross-task adaptation table and safety checks.'},
      {module:'07 · Prompt Engineering Portfolio Capstone',title:'Build your prompt portfolio',brief:'Present a small library of tested prompts, their versions, evaluation evidence and a clear explanation of when not to use them.',deliverable:'Portfolio with at least five prompts, test evidence and reflection.'},
    ],
  },
  {
    match:['Build Websites with AI: From Idea to Launch'],
    resource: '/resources/build-websites-with-ai.html',
    assignments:[
      {module:'01 · Website Planning and AI Foundations',title:'Website opportunity brief',brief:'Choose a real organisation or fictional venture. Define the website goal, target audience, primary action and success measure.',deliverable:'One-page website opportunity brief.'},
      {module:'02 · Write a Website Brief',title:'Create the website requirements brief',brief:'Describe the business, audience, pages, content, features, constraints and acceptance criteria. Label assumptions clearly.',deliverable:'Website brief with scope and measurable acceptance criteria.'},
      {module:'03 · Plan Pages and User Journeys',title:'Map the site structure',brief:'Create a sitemap and map two key visitor journeys from landing page to intended action.',deliverable:'Sitemap and two user journey diagrams.'},
      {module:'04 · Website Copy and Visual Direction',title:'Prepare a content and visual pack',brief:'Draft accurate homepage and service-page copy, calls to action and a visual direction brief. Avoid invented testimonials or claims.',deliverable:'Page copy pack and visual style brief.'},
      {module:'05 · Build and Test Responsive Websites',title:'Build and test a responsive prototype',brief:'Use an AI-assisted builder to create a small prototype. Test navigation, forms, readability and layout on phone and desktop.',deliverable:'Working prototype link and device testing checklist.'},
      {module:'06 · Publish, Secure and Maintain',title:'Prepare a launch checklist',brief:'Check domain, SSL, backups, access, forms, basic SEO, analytics and maintenance ownership before launch.',deliverable:'Completed launch checklist and maintenance plan.'},
      {module:'07 · Website Launch Capstone',title:'Present your launch-ready website',brief:'Present the website, explain its user journeys and show responsive testing, content checks and post-launch priorities.',deliverable:'Published or preview website, launch checklist and short walkthrough.'},
    ],
  },
  {
    match:['AI for Entrepreneurs and SMEs'],
    resource: '/resources/ai-entrepreneurs-smes.html',
    assignments:[
      {module:'01 · AI Opportunity Discovery',title:'Find a useful AI opportunity',brief:'List recurring business tasks, estimate their time cost and rank possible AI uses by value, effort and risk.',deliverable:'Opportunity matrix and one selected pilot.'},
      {module:'02 · Customer Discovery and Business Planning',title:'Test a customer problem',brief:'Prepare customer interview questions and a simple business assumption map. Use real feedback or label practice responses as fictional.',deliverable:'Customer discovery plan and assumption log.'},
      {module:'03 · Operations, Marketing and Support',title:'Design an SME workflow',brief:'Choose one operations, marketing or support process. Map the current process and an AI-assisted version with human checks.',deliverable:'Before-and-after workflow and safeguards.'},
      {module:'04 · Sales and Customer Experience',title:'Improve the customer journey',brief:'Map how a customer discovers, enquires, buys and receives support. Draft helpful messages and define escalation points.',deliverable:'Customer journey map, response templates and escalation rules.'},
      {module:'05 · Costs, Risks and Business Impact',title:'Build a simple AI business case',brief:'Estimate tool costs, time savings and implementation effort. Separate known figures from assumptions and list key risks.',deliverable:'One-page cost-benefit and risk assessment.'},
      {module:'06 · AI Adoption Roadmap',title:'Plan a 90-day adoption roadmap',brief:'Set out a small pilot, staff orientation, safeguards, measures and review milestones for the next 90 days.',deliverable:'90-day roadmap with owners and measures.'},
      {module:'07 · SME AI Strategy Capstone',title:'Present a 90-day SME AI adoption roadmap',brief:'Present an evidence-aware 90-day roadmap for one customer or operational problem and one low-risk pilot. Include problem evidence and baseline, opportunity comparison, current workflow map, pilot scope/owner/tool/safe inputs/human review/fallback, cost assumptions, risk register, phased days 1–30/31–60/61–90 milestones, measures and a go/no-go decision. Distinguish facts, estimates and forecasts.',deliverable:'An SME AI adoption plan or presentation with the workflow map, pilot brief, cost/benefit assumptions, risk register, 90-day roadmap, measurable success criteria and justified stop/revise/scale decision.'},
    ],
  },
]

export function CourseResourceHub({ courseTitle }: { courseTitle: string }) {
  const normalised = courseTitle.toLowerCase()
  const pack = packs.find(item => item.match.some(name => normalised.includes(name.toLowerCase())))
  if (!pack) return null


  return (
    <section className="mt-8 space-y-5" aria-label="Course resources and practical assignments">
      <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-br from-[#eff8ff] via-white to-[#eaf2ff] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-800"><BookOpen size={23}/></span>
            <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">YOUR COURSE COMPANION</p><h3 className="mt-1 text-lg font-black text-slate-950">Downloadable learning workbook</h3><p className="mt-1 max-w-xl text-xs leading-5 text-slate-600">Use the workbook alongside your lessons. It includes guided practice, worksheets, templates and a portfolio-ready capstone.</p></div>
          </div>
          <div className="flex flex-wrap gap-2"><a href={pack.resource} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#2457E6] px-5 text-xs font-black text-white transition hover:bg-[#1746D1]"><BookOpen size={15}/> Open workbook</a><a href={pack.resource} download className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-blue-200 bg-white px-5 text-xs font-black text-blue-800 transition hover:bg-blue-50"><Download size={15}/> Download from Academy</a></div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-5 py-3 text-[10px] leading-5 text-slate-500 sm:px-6"><FileCheck2 size={14} className="text-emerald-600"/> Your workbook is hosted on the Academy website. Open it to complete your reflection notes, or use Print / Save as PDF to keep an offline copy.</div>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-[10px] font-black tracking-[0.18em] text-sky-700">LEARN BY DOING</p><h3 className="mt-1 text-lg font-black text-slate-950">Real-world assignments</h3><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Complete each task as you progress. Save your evidence in a single portfolio and bring your best work to the final project submission.</p></div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-[10px] font-black text-emerald-800"><Target size={13}/>{pack.assignments.length} PRACTICAL TASKS</span>
        </div>
        <div className="mt-4 space-y-2">
          {pack.assignments.map((assignment,index)=>(
            <details key={assignment.module} className="group rounded-2xl border border-slate-200 bg-white open:border-sky-200 open:bg-sky-50/40">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-black text-slate-700 group-open:bg-sky-700 group-open:text-white">{String(index+1).padStart(2,'0')}</span>
                <span className="min-w-0 flex-1"><span className="block text-[9px] font-black tracking-wider text-sky-700">{assignment.module}</span><span className="mt-1 block text-sm font-black text-slate-950">{assignment.title}</span></span>
                <ClipboardCheck size={17} className="shrink-0 text-slate-400"/>
              </summary>
              <div className="space-y-3 px-4 pb-4 pl-[4.25rem]">
                <p className="text-xs leading-6 text-slate-700">{assignment.brief}</p>
                <div className="rounded-xl bg-white p-3"><p className="text-[9px] font-black tracking-wider text-emerald-700">WHAT TO SAVE IN YOUR PORTFOLIO</p><p className="mt-1 text-xs leading-5 text-slate-700">{assignment.deliverable}</p></div>
              </div>
            </details>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-blue-50 p-4 text-[11px] leading-5 text-blue-950"><strong>Submission guidance:</strong> Keep your completed tasks together. When you reach the final module, use the capstone submission form in the classroom to submit your project for Academy review. Never include passwords, PINs, OTPs, identity numbers or confidential customer information.</div>
      </div>
    </section>
  )
}
