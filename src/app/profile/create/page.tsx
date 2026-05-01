import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { completeOnboarding } from '@/app/actions/profile'

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm'

const SUB_TYPE_LABELS: Record<string, string> = {
  startup_founder: 'Startup Founder', business_owner: 'Business Owner',
  graduate: 'Graduate / Professional', tradesperson: 'Tradesperson',
  researcher: 'Researcher / Academic', creative: 'Creative / Entertainer',
  social_enterprise: 'Social Enterprise', angel: 'Angel Investor',
  vc: 'Venture Capital', diaspora: 'Diaspora Investor',
  impact_fund: 'Impact Fund', foreign_employer: 'Foreign Employer',
  visa_sponsor: 'Visa Sponsor', accelerator: 'Accelerator',
  recruitment_agency: 'Recruitment Agency', scout: 'Talent Scout',
  scholarship_body: 'Scholarship Body', corporate_venture: 'Corporate Venture',
  listing: 'Bank / Listed Company',
}

export default async function CreateProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: existing } = await supabase
    .from('profiles')
    .select('full_name, headline')
    .eq('id', user.id)
    .single()

  if (existing?.headline) redirect('/feed')

  const side = user.user_metadata?.side as string
  const subType = user.user_metadata?.sub_type as string

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">
            Welcome to LaunchBridge
          </h1>
          <p className="text-foreground/60 text-sm mt-2">
            Let&apos;s set up your profile as a{' '}
            <span className="font-semibold text-primary">
              {SUB_TYPE_LABELS[subType] ?? subType}
            </span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-8">
          <form action={completeOnboarding} className="space-y-4">
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium mb-1.5">Full name</label>
              <input
                id="full_name" name="full_name" type="text" required
                defaultValue={existing?.full_name ?? user.user_metadata?.full_name ?? ''}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="headline" className="block text-sm font-medium mb-1.5">
                Headline <span className="text-red-500">*</span>
              </label>
              <input
                id="headline" name="headline" type="text" required
                placeholder={
                  side === 'seeker'
                    ? "e.g. Fintech Founder | Building the next unicorn"
                    : 'e.g. Seed-stage investor | Fintech & Agritech'
                }
                className={inputClass}
              />
              <p className="text-xs text-foreground/40 mt-1">Appears under your name on your profile.</p>
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium mb-1.5">Location</label>
              <input
                id="location" name="location" type="text"
                placeholder="City, Country"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="bio" className="block text-sm font-medium mb-1.5">Bio</label>
              <textarea
                id="bio" name="bio" rows={3}
                placeholder="Tell the community about yourself..."
                className={`${inputClass} resize-none`}
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              Continue to feed →
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
