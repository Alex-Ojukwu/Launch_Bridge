import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

function Icon({ d, size = 20 }: { d: string | string[]; size?: number }) {
  const paths = Array.isArray(d) ? d : [d]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths.map((p, i) => <path key={i} d={p} />)}
    </svg>
  )
}

function CircleIcon({ d, size = 20 }: { d: string | string[]; size?: number }) {
  const paths = Array.isArray(d) ? d : [d]
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths.map((p, i) => <path key={i} d={p} />)}
    </svg>
  )
}

const SEEKER_ITEMS = [
  {
    label: 'Startup Founders',
    desc: 'Seeking investment, accelerators, and co-founders',
    icon: <Icon d={['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5']} />,
  },
  {
    label: 'Graduates & Professionals',
    desc: 'Seeking international employment and sponsorship',
    icon: <Icon d={['M22 10v6M2 10l10-5 10 5-10 5z', 'M6 12v5c3 3 9 3 12 0v-5']} />,
  },
  {
    label: 'Tradespeople',
    desc: 'Skilled workers seeking opportunities abroad',
    icon: <Icon d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  },
  {
    label: 'Researchers & Academics',
    desc: 'Seeking fellowships, scholarships, and positions',
    icon: <Icon d={['M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11', 'M3 9v10a2 2 0 0 0 2 2h4m0 0v-8m0 8h10a2 2 0 0 0 2-2V9M13 21v-8']} />,
  },
  {
    label: 'Creatives & Athletes',
    desc: 'Seeking representation, labels, and scouts',
    icon: <Icon d={['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z']} />,
  },
  {
    label: 'Business Owners',
    desc: 'Established businesses seeking capital to scale',
    icon: <Icon d={['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']} />,
  },
  {
    label: 'Social Enterprises',
    desc: 'Impact organisations seeking funding and partners',
    icon: <Icon d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  },
]

const GIVER_ITEMS = [
  {
    label: 'Investors & VCs',
    desc: 'Fund the next wave of global startups',
    icon: <Icon d={['M12 2v20', 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6']} />,
  },
  {
    label: 'Foreign Employers',
    desc: 'Hire highly skilled talent from around the world',
    icon: <Icon d={['M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z', 'M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2']} />,
  },
  {
    label: 'Visa Sponsors',
    desc: 'Connect with qualified professionals to sponsor',
    icon: <Icon d={['M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48']} />,
  },
  {
    label: 'Accelerators',
    desc: 'Find startups ready for your programme',
    icon: <Icon d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  },
  {
    label: 'Scholarship Bodies',
    desc: 'Award scholarships to the world\'s brightest',
    icon: <Icon d={['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z']} />,
  },
  {
    label: 'Talent Scouts',
    desc: 'Discover athletes and creatives worldwide',
    icon: <Icon d={['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z']} />,
  },
  {
    label: 'Banks & Companies',
    desc: 'Advertise investment products to the network',
    icon: <Icon d={['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']} />,
  },
]

const FEATURE_ITEMS = [
  {
    title: 'Home Feed',
    desc: 'Personalised feed of posts and updates from your network',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" />
      </svg>
    ),
  },
  {
    title: 'My Network',
    desc: 'Connections, followers, and AI-suggested people you should know',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    title: 'Posts',
    desc: 'Share text, milestones, articles — celebrate wins publicly',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    title: 'Notifications',
    desc: 'Real-time alerts for matches, connections, messages, and reactions',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  {
    title: 'Opportunities Board',
    desc: 'Jobs, investments, visas, scholarships, and talent scouting — all in one place',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    title: 'AI Matching',
    desc: 'Automatically matched with the right givers or seekers for your profile',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M13 6h3a2 2 0 0 1 2 2v7" /><path d="M11 18H8a2 2 0 0 1-2-2V9" />
      </svg>
    ),
  },
]

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/feed')

  return (
    <main className="min-h-screen bg-background text-foreground">

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-[family-name:var(--font-playfair)] text-xl font-bold text-primary">LaunchBridge</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-foreground/60 hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register" className="text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-[#0D0D0D] text-white pt-36 pb-28 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            The Global Professional Network &amp; Opportunity Platform
          </div>
          <h1 className="font-[family-name:var(--font-playfair)] text-5xl sm:text-6xl font-bold leading-tight mb-6">
            Where Potential<br />
            <span className="text-accent">Meets Global Opportunity</span>
          </h1>
          <p className="text-white/60 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            LaunchBridge connects founders, graduates, tradespeople, and creatives with investors, foreign employers, visa sponsors, and scholarship bodies — all in one place, wherever you are in the world.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors text-sm">
              I&apos;m an Opportunity Seeker →
            </Link>
            <Link href="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-accent text-[#0D0D0D] font-semibold hover:bg-accent/90 transition-colors text-sm">
              I&apos;m an Opportunity Giver →
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-black/8">
        <div className="max-w-4xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: '200+', label: 'Opportunity seekers' },
            { value: '50+', label: 'Opportunity givers' },
            { value: '$10M+', label: 'Funding facilitated' },
            { value: '8', label: 'Seeker categories' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-primary">{stat.value}</p>
              <p className="text-sm text-foreground/50 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two tracks */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold mb-4">Two sides. One platform.</h2>
            <p className="text-foreground/60 text-sm max-w-lg mx-auto">LaunchBridge connects every type of opportunity seeker with the global givers who can change their trajectory.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Seekers */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">Opportunity Seekers</span>
              </div>
              <div className="space-y-1">
                {SEEKER_ITEMS.map((item) => (
                  <div key={item.label} className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-primary/5 transition-colors group">
                    <span className="text-primary/70 group-hover:text-primary transition-colors shrink-0 mt-0.5">{item.icon}</span>
                    <div>
                      <p className="font-semibold text-sm">{item.label}</p>
                      <p className="text-xs text-foreground/55 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/register" className="inline-block mt-6 px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Join as a Seeker →
              </Link>
            </div>

            {/* Givers */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-semibold">Opportunity Givers</span>
              </div>
              <div className="space-y-1">
                {GIVER_ITEMS.map((item) => (
                  <div key={item.label} className="flex items-start gap-3 p-3.5 rounded-xl hover:bg-accent/5 transition-colors group">
                    <span className="text-accent/70 group-hover:text-accent transition-colors shrink-0 mt-0.5">{item.icon}</span>
                    <div>
                      <p className="font-semibold text-sm">{item.label}</p>
                      <p className="text-xs text-foreground/55 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/register" className="inline-block mt-6 px-6 py-3 rounded-xl bg-accent text-[#0D0D0D] text-sm font-semibold hover:bg-accent/90 transition-colors">
                Join as a Giver →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5 sections / features */}
      <section className="bg-[#0D0D0D] text-white py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold mb-3">One platform. Every opportunity.</h2>
            <p className="text-white/50 text-sm">Five core sections. One unified ecosystem.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_ITEMS.map((item) => (
              <div key={item.title} className="bg-white/5 border border-white/8 rounded-2xl p-5">
                <span className="text-accent">{item.icon}</span>
                <h3 className="font-semibold text-sm mt-3 mb-1">{item.title}</h3>
                <p className="text-xs text-white/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold mb-4">Join the ecosystem</h2>
          <p className="text-foreground/60 text-sm mb-10 max-w-md mx-auto leading-relaxed">
            Whether you&apos;re building the next big startup or looking for world-class talent — LaunchBridge is your platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors text-sm">
              Create your account
            </Link>
            <Link href="/login" className="w-full sm:w-auto px-8 py-4 rounded-xl border border-black/10 text-foreground font-semibold hover:bg-black/5 transition-colors text-sm">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/8 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-[family-name:var(--font-playfair)] font-bold text-primary">LaunchBridge</span>
          <p className="text-xs text-foreground/40 text-center">The global professional network and opportunity platform. Powered by AI.</p>
          <div className="flex gap-5">
            <Link href="/login" className="text-xs text-foreground/40 hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register" className="text-xs text-foreground/40 hover:text-foreground transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
