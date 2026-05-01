'use client'

import { useActionState, useState } from 'react'
import { signup } from '@/app/actions/auth'
import Link from 'next/link'
import type { SeekerType, GiverType } from '@/types'

type Step = 'side' | 'subtype' | 'details'

function Ico({ d, circle }: { d: string | string[]; circle?: { cx: number; cy: number; r: number }[] }) {
  const paths = Array.isArray(d) ? d : [d]
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {circle?.map((c, i) => <circle key={i} cx={c.cx} cy={c.cy} r={c.r} />)}
      {paths.map((p, i) => <path key={i} d={p} />)}
    </svg>
  )
}

const SEEKER_SUBTYPES: { value: SeekerType; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: 'startup_founder',
    label: 'Startup Founder',
    desc: 'Building a tech or non-tech startup',
    icon: <Ico d={['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5']} />,
  },
  {
    value: 'business_owner',
    label: 'Business Owner',
    desc: 'Running an established business seeking capital',
    icon: <Ico d={['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']} />,
  },
  {
    value: 'graduate',
    label: 'Graduate / Professional',
    desc: 'Seeking international employment or sponsorship',
    icon: <Ico d={['M22 10v6M2 10l10-5 10 5-10 5z', 'M6 12v5c3 3 9 3 12 0v-5']} />,
  },
  {
    value: 'tradesperson',
    label: 'Tradesperson',
    desc: 'Skilled trade seeking foreign opportunities',
    icon: <Ico d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  },
  {
    value: 'researcher',
    label: 'Researcher / Academic',
    desc: 'Seeking fellowships, scholarships, or positions',
    icon: <Ico d={['M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11', 'M3 9v10a2 2 0 0 0 2 2h4m0 0v-8m0 8h10a2 2 0 0 0 2-2V9M13 21v-8']} />,
  },
  {
    value: 'creative',
    label: 'Creative / Entertainer',
    desc: 'Musician, filmmaker, athlete, content creator',
    icon: <Ico d={['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z']} />,
  },
  {
    value: 'social_enterprise',
    label: 'Social Enterprise / NGO',
    desc: 'Impact organisation seeking funding',
    icon: <Ico d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  },
]

const GIVER_SUBTYPES: { value: GiverType; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: 'angel',
    label: 'Angel Investor',
    desc: 'Individual investing in early-stage startups',
    icon: <Ico d={['M12 2v20', 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6']} />,
  },
  {
    value: 'vc',
    label: 'Venture Capital',
    desc: 'VC firm investing across stages',
    icon: <Ico d={['M18 20V10', 'M12 20V4', 'M6 20v-6']} />,
  },
  {
    value: 'diaspora',
    label: 'Diaspora Investor',
    desc: 'Investing back into your home country from abroad',
    icon: <Ico d={['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z']} />,
  },
  {
    value: 'impact_fund',
    label: 'Impact Fund',
    desc: 'Investing for social and financial returns',
    icon: <Ico d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  },
  {
    value: 'foreign_employer',
    label: 'Foreign Employer',
    desc: 'Hiring global talent internationally',
    icon: <Ico d={['M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z', 'M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2']} />,
  },
  {
    value: 'visa_sponsor',
    label: 'Visa Sponsor',
    desc: 'Sponsoring visas for skilled professionals',
    icon: <Ico d={['M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48']} />,
  },
  {
    value: 'accelerator',
    label: 'Accelerator / Incubator',
    desc: 'Running programmes for early startups',
    icon: <Ico d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  },
  {
    value: 'recruitment_agency',
    label: 'Recruitment Agency',
    desc: 'Placing talent with employers worldwide',
    icon: <Ico d={['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2']} circle={[{ cx: 9, cy: 7, r: 4 }]} />,
  },
  {
    value: 'scout',
    label: 'Talent Scout / Label',
    desc: 'Scouting athletes, musicians, and creatives',
    icon: <Ico d={['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z']} circle={[{ cx: 12, cy: 12, r: 3 }]} />,
  },
  {
    value: 'scholarship_body',
    label: 'Scholarship Body',
    desc: 'Offering scholarships and fellowships',
    icon: <Ico d={['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z']} />,
  },
  {
    value: 'corporate_venture',
    label: 'Corporate Venture',
    desc: 'Corporate VC arm investing in startups',
    icon: <Ico d={['M12 2L2 7l10 5 10-5-10-5z', 'M2 17l10 5 10-5', 'M2 12l10 5 10-5']} />,
  },
  {
    value: 'listing',
    label: 'Bank / Listed Company',
    desc: 'Advertising investment products',
    icon: <Ico d={['M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']} />,
  },
]

export default function RegisterPage() {
  const [state, action, pending] = useActionState(signup, undefined)
  const [step, setStep] = useState<Step>('side')
  const [side, setSide] = useState<'seeker' | 'giver' | null>(null)
  const [subType, setSubType] = useState<SeekerType | GiverType | null>(null)

  const subtypes = side === 'seeker' ? SEEKER_SUBTYPES : GIVER_SUBTYPES

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-primary">
            LaunchBridge
          </h1>
          <p className="text-foreground/60 mt-2 text-sm">
            Where Potential Meets Global Opportunity
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-8">

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {(['side', 'subtype', 'details'] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step === s ? 'bg-primary text-white' :
                  (['subtype', 'details'].indexOf(s) < ['side', 'subtype', 'details'].indexOf(step))
                    ? 'bg-primary/20 text-primary'
                    : 'bg-black/8 text-foreground/40'
                }`}>
                  {i + 1}
                </div>
                {i < 2 && <div className="flex-1 h-px bg-black/8 w-8" />}
              </div>
            ))}
          </div>

          {/* Step 1: Side selection */}
          {step === 'side' && (
            <div>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-2">
                I am joining as...
              </h2>
              <p className="text-sm text-foreground/60 mb-6">Which side of the table are you on?</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => { setSide('seeker'); setStep('subtype') }}
                  className="p-6 rounded-2xl border-2 border-black/10 text-left hover:border-primary hover:bg-primary/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                  </div>
                  <div className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">
                    Opportunity Seeker
                  </div>
                  <div className="text-xs text-foreground/55 leading-relaxed">
                    Founders, graduates, creatives, tradespeople, researchers seeking funding, jobs, visas, or scholarships
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => { setSide('giver'); setStep('subtype') }}
                  className="p-6 rounded-2xl border-2 border-black/10 text-left hover:border-accent hover:bg-accent/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-3 group-hover:bg-accent/20 transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2v20" />
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                  </div>
                  <div className="font-semibold text-sm mb-1 group-hover:text-accent transition-colors">
                    Opportunity Giver
                  </div>
                  <div className="text-xs text-foreground/55 leading-relaxed">
                    Investors, foreign employers, visa sponsors, accelerators, scholarship bodies, talent scouts
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Sub-type selection */}
          {step === 'subtype' && side && (
            <div>
              <button
                type="button"
                onClick={() => setStep('side')}
                className="text-xs text-foreground/40 hover:text-foreground mb-4 transition-colors"
              >
                ← Back
              </button>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-2">
                {side === 'seeker' ? 'What describes you?' : 'What type of organisation?'}
              </h2>
              <p className="text-sm text-foreground/60 mb-5">Select the option that best fits.</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 max-h-80 overflow-y-auto pr-1">
                {subtypes.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => { setSubType(t.value); setStep('details') }}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                      subType === t.value
                        ? side === 'seeker' ? 'border-primary bg-primary/5' : 'border-accent bg-accent/5'
                        : 'border-black/10 hover:border-black/20 hover:bg-black/[0.02]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={`shrink-0 mt-0.5 ${
                        subType === t.value
                          ? side === 'seeker' ? 'text-primary' : 'text-accent'
                          : 'text-foreground/40'
                      }`}>
                        {t.icon}
                      </span>
                      <div>
                        <div className="font-semibold text-xs">{t.label}</div>
                        <div className="text-[11px] text-foreground/50 mt-0.5 leading-relaxed">{t.desc}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Account details */}
          {step === 'details' && side && subType && (
            <div>
              <button
                type="button"
                onClick={() => setStep('subtype')}
                className="text-xs text-foreground/40 hover:text-foreground mb-4 transition-colors"
              >
                ← Back
              </button>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-1">
                Create your account
              </h2>
              <p className="text-sm text-foreground/60 mb-6">
                Joining as{' '}
                <span className={`font-semibold ${side === 'seeker' ? 'text-primary' : 'text-accent'}`}>
                  {subtypes.find((t) => t.value === subType)?.label}
                </span>
              </p>

              {state && 'message' in state && (
                <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-100 px-3 py-2.5 rounded-lg">
                  {state.message}
                </div>
              )}

              <form action={action} className="space-y-4">
                <input type="hidden" name="side" value={side} />
                <input type="hidden" name="sub_type" value={subType} />

                <div>
                  <label htmlFor="full_name" className="block text-sm font-medium mb-1.5">Full name</label>
                  <input
                    id="full_name" name="full_name" type="text" required
                    autoComplete="name" placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-1.5">Email address</label>
                  <input
                    id="email" name="email" type="email" required
                    autoComplete="email" placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium mb-1.5">Password</label>
                  <input
                    id="password" name="password" type="password" required
                    autoComplete="new-password" placeholder="Min. 6 characters"
                    className="w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm"
                  />
                </div>

                {state && 'error' in state && (
                  <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{state.error}</p>
                )}

                <button
                  type="submit" disabled={pending}
                  className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {pending ? 'Creating account…' : 'Create account'}
                </button>
              </form>
            </div>
          )}

          <p className="text-center text-sm text-foreground/60 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
