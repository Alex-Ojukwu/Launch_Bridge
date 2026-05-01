import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Avatar from '@/components/Avatar'
import { runMatching } from '@/app/actions/matches'

const SUB_TYPE_LABELS: Record<string, string> = {
  startup_founder: 'Startup Founder', business_owner: 'Business Owner',
  graduate: 'Graduate', tradesperson: 'Tradesperson', researcher: 'Researcher',
  creative: 'Creative', social_enterprise: 'Social Enterprise',
  angel: 'Angel Investor', vc: 'VC', diaspora: 'Diaspora Investor',
  impact_fund: 'Impact Fund', foreign_employer: 'Foreign Employer',
  visa_sponsor: 'Visa Sponsor', accelerator: 'Accelerator',
  recruitment_agency: 'Recruiter', scout: 'Talent Scout',
  scholarship_body: 'Scholarship Body', corporate_venture: 'Corp VC', listing: 'Bank',
}

export default async function MatchesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('id, side, seeker_type, giver_type, full_name')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/profile/create')

  const isSeeker = profile.side === 'seeker'

  let matches: any[] = []
  if (isSeeker) {
    const { data } = await admin
      .from('matches')
      .select('*, profiles!giver_id(id, full_name, headline, avatar_url, giver_type, side)')
      .eq('seeker_id', user.id)
      .order('match_score', { ascending: false })
    matches = data ?? []
  } else {
    const { data } = await admin
      .from('matches')
      .select('*, profiles!seeker_id(id, full_name, headline, avatar_url, seeker_type, side)')
      .eq('giver_id', user.id)
      .order('match_score', { ascending: false })
    matches = data ?? []
  }

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">My Matches</h1>
            <p className="text-foreground/60 text-sm mt-1">
              {isSeeker ? 'Opportunity givers matched to your profile' : 'Opportunity seekers matched to your profile'}
            </p>
          </div>
          <form action={runMatching}>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M23 4v6h-6M1 20v-6h6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Refresh Matches
            </button>
          </form>
        </div>

        {!matches.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-16 text-center">
            <div className="text-4xl mb-4">🤖</div>
            <p className="font-semibold text-foreground/70 mb-1">No matches yet</p>
            <p className="text-sm text-foreground/50 mb-6">
              Complete your profile then click &ldquo;Refresh Matches&rdquo; to let AI find your best matches.
            </p>
            <Link href="/profile/edit" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Complete Profile
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => {
              const other = (isSeeker ? match['profiles!giver_id'] : match['profiles!seeker_id']) as any
              const subType = other?.giver_type ?? other?.seeker_type
              const score = match.match_score ? Math.round(match.match_score) : null

              return (
                <div key={match.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-5 flex items-start gap-4">
                  <Link href={`/profile/${other?.id}`} className="shrink-0">
                    <Avatar src={other?.avatar_url} name={other?.full_name} size="lg" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <Link href={`/profile/${other?.id}`} className="font-semibold text-sm hover:underline">
                          {other?.full_name ?? 'User'}
                        </Link>
                        {subType && (
                          <span className="ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent">
                            {SUB_TYPE_LABELS[subType] ?? subType}
                          </span>
                        )}
                        {other?.headline && (
                          <p className="text-xs text-foreground/50 mt-0.5">{other.headline}</p>
                        )}
                      </div>
                      {score !== null && (
                        <div className="shrink-0 flex flex-col items-center">
                          <div className={`text-lg font-bold font-[family-name:var(--font-playfair)] ${score >= 80 ? 'text-green-600' : score >= 60 ? 'text-accent' : 'text-foreground/50'}`}>
                            {score}%
                          </div>
                          <span className="text-[9px] text-foreground/40 font-medium uppercase tracking-wide">Match</span>
                        </div>
                      )}
                    </div>
                    {match.match_reason && (
                      <p className="text-xs text-foreground/60 mt-2 leading-relaxed border-l-2 border-primary/20 pl-2">
                        {match.match_reason}
                      </p>
                    )}
                    <div className="flex gap-2 mt-3">
                      <Link
                        href={`/messages/${other?.id}`}
                        className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors"
                      >
                        Message
                      </Link>
                      <Link
                        href={`/profile/${other?.id}`}
                        className="px-3 py-1.5 rounded-lg border border-black/10 text-xs font-semibold hover:bg-black/5 transition-colors"
                      >
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
