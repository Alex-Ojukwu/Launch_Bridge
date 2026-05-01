import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatAmount } from '@/lib/currency'
import { saveOpportunity } from '@/app/actions/opportunities'

const CATEGORY_LABELS: Record<string, string> = {
  investment: 'Investment', job: 'Job / Work Abroad', visa: 'Visa Sponsorship',
  accelerator: 'Accelerator', scholarship: 'Scholarship', scouting: 'Talent Scouting',
  recruitment: 'Recruitment', investment_product: 'Investment Product',
}

const CATEGORY_COLORS: Record<string, string> = {
  investment: 'bg-green-50 text-green-700 border-green-200',
  job: 'bg-blue-50 text-blue-700 border-blue-200',
  visa: 'bg-purple-50 text-purple-700 border-purple-200',
  accelerator: 'bg-orange-50 text-orange-700 border-orange-200',
  scholarship: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  scouting: 'bg-pink-50 text-pink-700 border-pink-200',
  recruitment: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  investment_product: 'bg-gray-50 text-gray-700 border-gray-200',
}

export default async function SavedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: savedRows } = await admin
    .from('saved_opportunities')
    .select('id, created_at, opportunity_id, opportunities(*, profiles!posted_by(id, full_name, avatar_url, is_verified))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const saved = (savedRows ?? []).filter((r) => r.opportunities)

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">Saved Opportunities</h1>
            <p className="text-foreground/60 text-sm mt-1">{saved.length} saved</p>
          </div>
          <Link href="/opportunities" className="text-sm text-primary font-semibold hover:underline">
            Browse all →
          </Link>
        </div>

        {!saved.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-16 text-center">
            <div className="text-4xl mb-4">🔖</div>
            <p className="font-semibold text-foreground/70 mb-1">No saved opportunities yet</p>
            <p className="text-sm text-foreground/50 mb-6">Bookmark opportunities you want to come back to.</p>
            <Link href="/opportunities" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Browse Opportunities
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((row) => {
              const opp = row.opportunities as any
              const poster = opp?.profiles
              const unsaveAction = saveOpportunity.bind(null, opp.id)

              return (
                <div key={row.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-xs">
                      {poster?.avatar_url
                        ? <img src={poster.avatar_url} alt="" className="w-full h-full rounded-xl object-cover" />
                        : (poster?.full_name?.[0] ?? '?')
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs truncate">{poster?.full_name ?? 'Organisation'}</p>
                      {poster?.is_verified && <span className="text-primary text-xs">✓ Verified</span>}
                    </div>
                  </div>

                  <span className={`self-start text-[10px] font-semibold px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[opp.category] ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                    {CATEGORY_LABELS[opp.category]}
                  </span>

                  <div>
                    <h3 className="font-semibold text-sm line-clamp-2">{opp.title}</h3>
                    {opp.description && (
                      <p className="text-xs text-foreground/55 mt-1 line-clamp-2 leading-relaxed">{opp.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {opp.amount && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                        {formatAmount(opp.amount, opp.currency)}
                      </span>
                    )}
                    {opp.country && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/60">{opp.country}</span>
                    )}
                    {opp.deadline && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/40">
                        Closes {new Date(opp.deadline).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex gap-2 pt-2 border-t border-black/5">
                    {opp.external_url ? (
                      <a href={opp.external_url} target="_blank" rel="noopener noreferrer"
                        className="flex-1 text-center text-xs font-semibold px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors">
                        Apply →
                      </a>
                    ) : (
                      <Link href={`/messages/${opp.posted_by}`}
                        className="flex-1 text-center text-xs font-semibold px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors">
                        Express interest
                      </Link>
                    )}
                    <form action={unsaveAction}>
                      <button type="submit" title="Remove"
                        className="px-3 py-2 rounded-lg border border-primary/30 text-primary bg-primary/5 text-xs transition-colors hover:bg-red-50 hover:border-red-200 hover:text-red-600">
                        🔖
                      </button>
                    </form>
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
