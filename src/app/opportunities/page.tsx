import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { saveOpportunity, applyToOpportunity } from '@/app/actions/opportunities'
import { formatAmount } from '@/lib/currency'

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


export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sector?: string }>
}) {
  const { category, sector } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()

  let query = admin
    .from('opportunities')
    .select('*, profiles!posted_by(id, full_name, headline, avatar_url, is_verified, giver_type)')
    .eq('is_active', true)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(40)

  if (category) query = query.eq('category', category) as typeof query
  if (sector) query = query.eq('sector', sector) as typeof query

  const { data: opportunities } = await query

  const { data: savedRows } = await admin
    .from('saved_opportunities')
    .select('opportunity_id')
    .eq('user_id', user.id)

  const savedIds = new Set((savedRows ?? []).map((r) => r.opportunity_id as string))

  const { data: profile } = await admin
    .from('profiles')
    .select('side, giver_type')
    .eq('id', user.id)
    .single()

  const isGiver = profile?.side === 'giver'

  const CATEGORIES = Object.keys(CATEGORY_LABELS)
  const SECTORS = ['Fintech', 'Agritech', 'Healthtech', 'Edtech', 'E-commerce', 'Logistics', 'Clean Energy', 'SaaS', 'Media', 'Other']

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">Opportunities</h1>
            <p className="text-foreground/60 text-sm mt-1">
              {opportunities?.length ?? 0} opportunities
              {(category || sector) ? ' · filtered' : ''}
            </p>
          </div>
          {isGiver && (
            <Link
              href="/opportunities/create"
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              + Post opportunity
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-3 mb-8">
          <div>
            <p className="text-xs font-semibold text-foreground/40 uppercase tracking-wide mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/opportunities"
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${!category ? 'bg-primary text-white border-primary' : 'bg-white border-black/10 text-foreground/70 hover:border-primary/40'}`}
              >
                All
              </Link>
              {CATEGORIES.map((cat) => {
                const params = new URLSearchParams()
                if (cat !== category) params.set('category', cat)
                if (sector) params.set('sector', sector)
                const href = `/opportunities${params.toString() ? `?${params}` : ''}`
                return (
                  <Link
                    key={cat}
                    href={href}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${category === cat ? 'bg-primary text-white border-primary' : 'bg-white border-black/10 text-foreground/70 hover:border-primary/40'}`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {/* Cards */}
        {!opportunities?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-16 text-center">
            <p className="text-foreground/50 text-sm">No opportunities match your filters.</p>
            <Link href="/opportunities" className="text-primary text-sm font-medium hover:underline mt-2 inline-block">Clear filters</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {opportunities.map((opp) => {
              const poster = (opp as any).profiles
              const saved = savedIds.has(opp.id)
              const saveAction = saveOpportunity.bind(null, opp.id)

              return (
                <div key={opp.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  {/* Poster */}
                  <div className="flex items-start gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      {poster?.avatar_url
                        ? <img src={poster.avatar_url} alt="" className="w-full h-full rounded-xl object-cover" />
                        : <span className="text-primary font-bold text-xs">{(poster?.full_name?.[0] ?? '?')}</span>
                      }
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="font-semibold text-xs truncate">{poster?.full_name ?? 'Organisation'}</p>
                        {poster?.is_verified && <span className="text-primary text-xs">✓</span>}
                      </div>
                    </div>
                  </div>

                  {/* Category badge */}
                  <span className={`self-start text-[10px] font-semibold px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[opp.category] ?? 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                    {CATEGORY_LABELS[opp.category]}
                  </span>

                  {/* Title + description */}
                  <div>
                    <h3 className="font-semibold text-sm line-clamp-2">{opp.title}</h3>
                    {opp.description && (
                      <p className="text-xs text-foreground/55 mt-1 line-clamp-2 leading-relaxed">{opp.description}</p>
                    )}
                  </div>

                  {/* Detail chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {opp.amount && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                        {formatAmount(opp.amount, opp.currency)}
                      </span>
                    )}
                    {opp.country && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/60">
                        {opp.country}
                      </span>
                    )}
                    {opp.sector && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/60">
                        {opp.sector}
                      </span>
                    )}
                    {opp.deadline && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/40">
                        Closes {new Date(opp.deadline).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex gap-2 pt-2 border-t border-black/5">
                    {opp.external_url ? (
                      <a
                        href={opp.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-center text-xs font-semibold px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
                      >
                        Apply →
                      </a>
                    ) : (
                      <Link
                        href={`/messages/${opp.posted_by}`}
                        className="flex-1 text-center text-xs font-semibold px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
                      >
                        Express interest
                      </Link>
                    )}
                    <form action={saveAction}>
                      <button
                        type="submit"
                        title={saved ? 'Saved' : 'Save'}
                        className={`px-3 py-2 rounded-lg border text-xs transition-colors ${saved ? 'border-primary/30 text-primary bg-primary/5' : 'border-black/10 text-foreground/50 hover:border-black/20'}`}
                      >
                        {saved ? '🔖' : '📌'}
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
