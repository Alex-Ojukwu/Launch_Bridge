'use client'

import { useActionState, useState } from 'react'
import { signup } from '@/app/actions/auth'
import Link from 'next/link'
import type { SeekerType, GiverType } from '@/types'

type Step = 'side' | 'subtype' | 'details'

const SEEKER_SUBTYPES: { value: SeekerType; label: string; desc: string; emoji: string }[] = [
  { value: 'startup_founder', label: 'Startup Founder', desc: 'Building a tech or non-tech startup', emoji: '🚀' },
  { value: 'business_owner', label: 'Business Owner', desc: 'Running an established business seeking capital', emoji: '🏢' },
  { value: 'graduate', label: 'Graduate / Professional', desc: 'Seeking international employment or sponsorship', emoji: '🎓' },
  { value: 'tradesperson', label: 'Tradesperson', desc: 'Skilled trade seeking foreign opportunities', emoji: '🔧' },
  { value: 'researcher', label: 'Researcher / Academic', desc: 'Seeking fellowships, scholarships, or positions', emoji: '🔬' },
  { value: 'creative', label: 'Creative / Entertainer', desc: 'Musician, filmmaker, athlete, content creator', emoji: '🎨' },
  { value: 'social_enterprise', label: 'Social Enterprise / NGO', desc: 'Impact organisation seeking funding', emoji: '🌍' },
]

const GIVER_SUBTYPES: { value: GiverType; label: string; desc: string; emoji: string }[] = [
  { value: 'angel', label: 'Angel Investor', desc: 'Individual investing in early-stage startups', emoji: '👼' },
  { value: 'vc', label: 'Venture Capital', desc: 'VC firm investing across stages', emoji: '💼' },
  { value: 'diaspora', label: 'Diaspora Investor', desc: 'Investing back into your home country from abroad', emoji: '🌐' },
  { value: 'impact_fund', label: 'Impact Fund', desc: 'Investing for social and financial returns', emoji: '💚' },
  { value: 'foreign_employer', label: 'Foreign Employer', desc: 'Hiring global talent internationally', emoji: '🏭' },
  { value: 'visa_sponsor', label: 'Visa Sponsor', desc: 'Sponsoring visas for skilled professionals', emoji: '✈️' },
  { value: 'accelerator', label: 'Accelerator / Incubator', desc: 'Running programmes for early startups', emoji: '⚡' },
  { value: 'recruitment_agency', label: 'Recruitment Agency', desc: 'Placing talent with employers worldwide', emoji: '🤝' },
  { value: 'scout', label: 'Talent Scout / Label', desc: 'Scouting athletes, musicians, and creatives', emoji: '⭐' },
  { value: 'scholarship_body', label: 'Scholarship Body', desc: 'Offering scholarships and fellowships', emoji: '📚' },
  { value: 'corporate_venture', label: 'Corporate Venture', desc: 'Corporate VC arm investing in startups', emoji: '🏗️' },
  { value: 'listing', label: 'Bank / Listed Company', desc: 'Advertising investment products', emoji: '🏦' },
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
                  <div className="text-3xl mb-3">🚀</div>
                  <div className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">
                    Opportunity Seeker
                  </div>
                  <div className="text-xs text-foreground/55 leading-relaxed">
                    Startup founders, graduates, creatives, tradespeople, researchers seeking funding, jobs, visas, or scholarships
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => { setSide('giver'); setStep('subtype') }}
                  className="p-6 rounded-2xl border-2 border-black/10 text-left hover:border-accent hover:bg-accent/5 transition-all group"
                >
                  <div className="text-3xl mb-3">🌍</div>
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
                    className={`p-3.5 rounded-xl border-2 text-left transition-all hover:border-primary hover:bg-primary/5 ${
                      subType === t.value ? 'border-primary bg-primary/5' : 'border-black/10'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-xl shrink-0">{t.emoji}</span>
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
                <span className="font-semibold text-primary">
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
