import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react'

type Props = { onSignup: () => void }

const groups = [
  { title: 'LEARN', links: [{ label: 'All programmes', href: '/programmes' }, { label: 'How it works', href: '/how-it-works' }, { label: '28-Day AI Challenge', href: '/ai-challenge' }] },
  { title: 'THE ACADEMY', links: [{ label: 'About us', href: '/about' }, { label: 'Home', href: '/' }] },
  { title: 'IMPERIAL ENTERPRISE', links: [
    { label: 'Main website', href: 'https://imperialenterprise.co.ke/' },
    { label: 'Technology & digital services', href: 'https://imperialenterprise.co.ke/services' },
    { label: 'About Imperial Enterprise Kenya', href: 'https://imperialenterprise.co.ke/about' },
  ] },
]

export function PublicFooter({ onSignup }: Props) {
  return <footer className="academy-public-footer">
    <div className="academy-footer-main">
      <div className="academy-footer-brand">
        <a href="/" className="academy-footer-logo" aria-label="Imperial Enterprise Academy home">
          <span className="academy-footer-mark academy-footer-brand-mark"><GraduationCap size={25}/></span>
          <span className="academy-footer-wordmark"><strong>IMPERIAL ENTERPRISE</strong><small>ACADEMY</small></span>
        </a>
        <p>Practical AI, digital and business skills for people ready to learn, build and grow.</p>
        <span className="academy-footer-motto"><Sparkles size={14}/> LEARN. BUILD. GROW.</span>
      </div>
      {groups.map(group => <div className="academy-footer-links" key={group.title}>
        <h2>{group.title}</h2>
        {group.links.map(link => <a key={link.href + link.label} href={link.href}>{link.label}<ArrowRight size={13}/></a>)}
      </div>)}
      <div className="academy-footer-cta">
        <span>YOUR NEXT CHAPTER</span>
        <h2>Ready to move forward?</h2>
        <p>Create your free account and find a programme that fits your goals.</p>
        <button type="button" onClick={onSignup}>Create a free account <ArrowRight size={16}/></button>
        <div className="mt-5 border-t border-white/15 pt-5">
          <h3 className="text-sm font-bold text-white">Need help or have a question?</h3>
          <p className="mt-2 text-sm text-blue-100">Get in touch with the Imperial Enterprise team.</p>
          <a href="mailto:info@imperialenterprise.co.ke" className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1746D1] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#2457E6]">
            Email info@imperialenterprise.co.ke <ArrowRight size={15}/>
          </a>
        </div>
      </div>
    </div>
    <div className="academy-footer-bottom">
      <span>© {new Date().getFullYear()} Imperial Enterprise Kenya. All rights reserved.</span>
      <a href="https://imperialenterprise.co.ke/">Imperial Enterprise Kenya <span aria-hidden="true">↗</span></a>
    </div>
  </footer>
}
