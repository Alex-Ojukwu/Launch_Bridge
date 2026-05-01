import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { toggleOpportunityActive, deleteOpportunity } from '@/app/actions/opportunities'
import { formatAmount } from '@/lib/currency'

const CATEGORY_LABELS: Record<string, string> = {
  investment: 'Investment', job: 'Job / Work Abroad', visa: 'Visa Sponsorship',
  accelerator: 'Accelerator', scholarship: 'Scholarship', scouting: 'Talent Scouting',
  recruitment: 'Recruitment', investment_product: 'Investment Product',
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days < 1) return 'today'
  if (days === 1) return 'yesterday'
  return `${days}d ago`
}

export default async function ManageOpportunitiesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('side')
    .eq('id', user.id)
    .single()

  if (profile?.side !== 'giver') redirect('/opportunities')

  const { data: opportunities } = await admin
    .from('opportunities')
    .select('*')
    .eq('posted_by', user.id)
    .order('created_at', { ascending: false })

  const active = (opportunities ?? []).filter((o) => o.is_active)
  const inactive = (opportunities ?? []).filter((o) => !o.is_active)

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/opportunities" className="text-sm text-foreground/50 hover:text-primary transition-colors">← All opportunities</Link>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold mt-2">My Postings</h1>
            <p className="text-foreground/60 text-sm mt-0.5">
              {active.length} active · {inactive.length} paused
            </p>
          </div>
          <Link
            href="/opportunities/create"
            className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0"
          >
            + Post new
          </Link>
        </div>

        {!opportunities?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-16 text-center">
            <p className="text-foreground/50 text-sm mb-3">You haven&apos;t posted any opportunities yet.</p>
            <Link href="/opportunities/create" className="text-primary text-sm font-semibold hover:underline">
              Post your first opportunity →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {(opportunities ?? []).map((opp) => {
              const toggle = toggleOpportunityActive.bind(null, opp.id)
              const del = deleteOpportunity.bind(null, opp.id)
              return (
                <div
                  key={opp.id}
                  className={`bg-white rounded-2xl border shadow-sm p-5 flex flex-col sm:flex-row sm:items-start gap-4 ${
                    opp.is_active ? 'border-black/5' : 'border-black/5 opacity-60'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-background border border-black/10 text-foreground/60">
                        {CATEGORY_LABELS[opp.category] ?? opp.category}
                      </span>
                      {!opp.is_active && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-700">
                          Paused
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm">{opp.title}</h3>
                    {opp.description && (
                      <p className="text-xs text-foreground/55 mt-0.5 line-clamp-2">{opp.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {opp.amount && (
                        <span className="text-[10px] text-accent font-medium">{formatAmount(opp.amount, opp.currency)}</span>
                      )}
                      {opp.country && (
                        <span className="text-[10px] text-foreground/40">{opp.country}</span>
                      )}
                      {opp.deadline && (
                        <span className="text-[10px] text-foreground/40">
                          Closes {new Date(opp.deadline).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                      <span className="text-[10px] text-foreground/30">Posted {timeAgo(opp.created_at)}</span>
                      {(opp.application_count ?? 0) > 0 && (
                        <span className="text-[10px] text-primary font-medium">{opp.application_count} applicant{opp.application_count !== 1 ? 's' : ''}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <form action={toggle}>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg border border-black/10 text-xs font-semibold text-foreground/70 hover:bg-black/5 transition-colors"
                      >
                        {opp.is_active ? 'Pause' : 'Activate'}
                      </button>
                    </form>
                    <form action={del} onSubmit={(e) => { if (!confirm('Delete this opportunity?')) e.preventDefault() }}>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg border border-red-100 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
                      >
                        Delete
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
