import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { formatAmount } from '@/lib/currency'
import Avatar from '@/components/Avatar'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
}

const CATEGORY_COLORS: Record<string, string> = {
  skill: 'bg-blue-50 text-blue-700 border-blue-100',
  service: 'bg-purple-50 text-purple-700 border-purple-100',
  product: 'bg-orange-50 text-orange-700 border-orange-100',
  investment: 'bg-green-50 text-green-700 border-green-100',
  visa: 'bg-teal-50 text-teal-700 border-teal-100',
  scholarship: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  opportunity: 'bg-pink-50 text-pink-700 border-pink-100',
  other: 'bg-gray-50 text-gray-600 border-gray-100',
}

const EXPERIENCE_ICONS: Record<string, string> = {
  work: '💼', education: '🎓', certification: '📜',
  achievement: '🏆', investment_made: '💰', company_founded: '🚀',
}

const SUB_TYPE_LABELS: Record<string, string> = {
  startup_founder: 'Startup Founder', business_owner: 'Business Owner',
  graduate: 'Graduate', tradesperson: 'Tradesperson', researcher: 'Researcher',
  creative: 'Creative', social_enterprise: 'Social Enterprise',
  angel: 'Angel Investor', vc: 'VC', diaspora: 'Diaspora Investor',
  impact_fund: 'Impact Fund', foreign_employer: 'Foreign Employer',
  visa_sponsor: 'Visa Sponsor', accelerator: 'Accelerator',
  recruitment_agency: 'Recruitment Agency', scout: 'Talent Scout',
  scholarship_body: 'Scholarship Body', corporate_venture: 'Corporate Venture',
  listing: 'Bank / Listed Company',
}

const card = 'bg-white sm:rounded-2xl border-y sm:border border-black/[0.07] shadow-sm'

export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin.from('profiles').select('*').eq('id', id).single()
  if (!profile) notFound()

  const isOwn = user.id === id

  const [{ data: business }, { data: talent }, { data: giver }, { data: posts }, { data: offerings }, { data: experiences }] = await Promise.all([
    admin.from('business_profiles').select('*').eq('owner_id', id).single(),
    admin.from('talent_profiles').select('*').eq('owner_id', id).single(),
    admin.from('giver_profiles').select('*').eq('giver_id', id).single(),
    admin.from('posts').select('id, content, post_type, like_count, comment_count, created_at').eq('author_id', id).order('created_at', { ascending: false }).limit(5),
    admin.from('offerings').select('*').eq('owner_id', id).order('display_order').order('created_at'),
    admin.from('experiences').select('*').eq('owner_id', id).order('display_order').order('start_date', { ascending: false }),
  ])

  const subType = profile.seeker_type ?? profile.giver_type

  return (
    <main className="min-h-screen bg-[#f3f2ef]">
      <div className="max-w-3xl mx-auto sm:px-4 pb-12 space-y-3">

        {/* ── Hero card: cover + identity ── */}
        <div className={`${card} overflow-hidden`}>

          {/* Cover photo */}
          <div className="h-36 sm:h-52 relative bg-gradient-to-br from-primary via-primary/80 to-primary/40">
            {profile.cover_photo_url && (
              <img src={profile.cover_photo_url} alt="" className="w-full h-full object-cover" />
            )}
            {isOwn && (
              <Link
                href="/profile/edit"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white transition-colors flex items-center justify-center shadow-sm"
                title="Edit profile"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </Link>
            )}
          </div>

          {/* Identity section */}
          <div className="px-4 sm:px-6 pb-5">
            {/* Avatar row */}
            <div className="flex items-end justify-between -mt-10 sm:-mt-14 mb-3">
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border-[3px] sm:border-4 border-white overflow-hidden ring-1 ring-black/10 bg-white shrink-0">
                <Avatar src={profile.avatar_url} name={profile.full_name} size="xl" className="w-full h-full" />
              </div>
              {/* Action buttons — right-aligned, vertically at bottom of avatar row */}
              <div className="flex gap-2 pb-1 flex-wrap justify-end">
                {isOwn ? (
                  <Link
                    href="/profile/edit"
                    className="px-4 py-2 rounded-full border-2 border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-colors"
                  >
                    Edit profile
                  </Link>
                ) : (
                  <>
                    <Link
                      href={`/messages/${id}`}
                      className="px-5 py-2 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
                    >
                      Message
                    </Link>
                    <button className="px-5 py-2 rounded-full border-2 border-foreground/20 text-sm font-semibold hover:border-foreground/40 transition-colors">
                      Connect
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Name + headline + meta */}
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <h1 className="font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-bold leading-tight">
                  {profile.full_name ?? 'Anonymous'}
                  {profile.is_verified && (
                    <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold align-middle">✓</span>
                  )}
                </h1>
                {profile.headline && (
                  <p className="text-foreground/70 text-sm mt-0.5 leading-snug">{profile.headline}</p>
                )}
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-1.5">
                  {profile.location && (
                    <span className="text-xs text-foreground/45">{profile.location}</span>
                  )}
                  {profile.location && (profile.connection_count > 0 || profile.follower_count > 0) && (
                    <span className="text-foreground/25 text-xs">·</span>
                  )}
                  {profile.connection_count > 0 && (
                    <span className="text-xs text-primary font-semibold">
                      {profile.connection_count} connection{profile.connection_count !== 1 ? 's' : ''}
                    </span>
                  )}
                  {profile.connection_count > 0 && profile.follower_count > 0 && (
                    <span className="text-foreground/25 text-xs">·</span>
                  )}
                  {profile.follower_count > 0 && (
                    <span className="text-xs text-foreground/45">{profile.follower_count} followers</span>
                  )}
                </div>
                {subType && (
                  <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    profile.side === 'seeker' ? 'bg-primary/10 text-primary' : 'bg-accent/15 text-accent'
                  }`}>
                    {SUB_TYPE_LABELS[subType] ?? subType}
                  </span>
                )}
              </div>
            </div>

            {/* Open to Opportunities badge */}
            {profile.open_to_opportunities && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-emerald-300/60 bg-emerald-50">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-emerald-800 text-sm font-semibold">Open to Opportunities</span>
              </div>
            )}
          </div>
        </div>

        {/* ── About ── */}
        {profile.bio && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-3">About</h2>
            <p className="text-sm text-foreground/70 leading-relaxed whitespace-pre-line">{profile.bio}</p>
          </div>
        )}

        {/* ── Business profile ── */}
        {business && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-1">
              {business.profile_type === 'startup' ? '🚀' : business.profile_type === 'social_enterprise' ? '🌍' : '🏢'}{' '}
              {business.name}
            </h2>
            {business.tagline && <p className="text-sm text-foreground/55 mb-3">{business.tagline}</p>}
            <div className="flex flex-wrap gap-2 mb-3">
              {business.sector && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-background border border-black/8 text-foreground/60">{business.sector}</span>
              )}
              {business.stage && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium capitalize">{business.stage.replace('_', ' ')}</span>
              )}
              {business.funding_target && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-accent/10 text-accent font-medium">
                  {formatAmount(business.funding_target, business.funding_currency ?? 'USD')} target
                </span>
              )}
            </div>
            {business.description && <p className="text-sm text-foreground/60 leading-relaxed">{business.description}</p>}
            {business.ai_pitch && (
              <div className="mt-4 p-4 bg-background rounded-xl border border-black/5">
                <p className="text-xs font-semibold text-primary mb-1.5">AI Investor Pitch</p>
                <p className="text-sm text-foreground/70 leading-relaxed">{business.ai_pitch}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Talent profile ── */}
        {talent && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-3">Background</h2>
            {talent.summary && <p className="text-sm text-foreground/70 leading-relaxed mb-4">{talent.summary}</p>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              {talent.degree && (
                <div>
                  <p className="text-xs text-foreground/40 font-semibold uppercase tracking-wide mb-0.5">Qualification</p>
                  <p className="text-foreground/80">{talent.degree}</p>
                  {talent.institution && <p className="text-xs text-foreground/50">{talent.institution}</p>}
                </div>
              )}
              {talent.preferred_countries?.length ? (
                <div>
                  <p className="text-xs text-foreground/40 font-semibold uppercase tracking-wide mb-1.5">Preferred Countries</p>
                  <div className="flex flex-wrap gap-1.5">
                    {talent.preferred_countries.map((c: string) => (
                      <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-background border border-black/8 text-foreground/60">{c}</span>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            {talent.seeking?.length ? (
              <div className="mt-4">
                <p className="text-xs text-foreground/40 font-semibold uppercase tracking-wide mb-2">Seeking</p>
                <div className="flex flex-wrap gap-1.5">
                  {talent.seeking.map((s: string) => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{s}</span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* ── Giver profile ── */}
        {giver && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-3">
              {giver.organisation_name ?? 'Organisation'}
            </h2>
            {giver.description && <p className="text-sm text-foreground/70 leading-relaxed mb-4">{giver.description}</p>}
            {giver.investment_thesis && (
              <div className="p-4 bg-background rounded-xl border border-black/5 mb-4">
                <p className="text-xs font-semibold text-primary mb-1.5">Thesis / What we offer</p>
                <p className="text-sm text-foreground/70 leading-relaxed">{giver.investment_thesis}</p>
              </div>
            )}
            {giver.investment_sectors?.length ? (
              <div>
                <p className="text-xs text-foreground/40 font-semibold uppercase tracking-wide mb-2">Focus sectors</p>
                <div className="flex flex-wrap gap-1.5">
                  {giver.investment_sectors.map((s: string) => (
                    <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-background border border-black/8 text-foreground/60">{s}</span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* ── Skills & Offerings ── */}
        {offerings && offerings.length > 0 && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-4">Skills &amp; Offerings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {offerings.map((o: {
                id: string; category: string; title: string; description: string | null;
                proficiency: string | null; amount: string | null; external_link: string | null;
              }) => (
                <div key={o.id} className="p-4 rounded-xl border border-black/8 bg-[#fafaf8] flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm leading-snug">{o.title}</span>
                    <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize border ${CATEGORY_COLORS[o.category] ?? CATEGORY_COLORS.other}`}>
                      {o.category}
                    </span>
                  </div>
                  {o.description && <p className="text-xs text-foreground/60 leading-relaxed">{o.description}</p>}
                  <div className="flex items-center gap-3 flex-wrap mt-auto pt-1">
                    {o.proficiency && (
                      <span className="text-xs text-foreground/45 capitalize">{o.proficiency}</span>
                    )}
                    {o.amount && (
                      <span className="text-xs font-semibold text-accent">{o.amount}</span>
                    )}
                    {o.external_link && (
                      <a href={o.external_link} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline ml-auto font-medium">
                        View →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Experience & Track Record ── */}
        {experiences && experiences.length > 0 && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-4">Experience &amp; Track Record</h2>
            <div className="space-y-5">
              {experiences.map((e: {
                id: string; entry_type: string; title: string; organisation: string | null;
                start_date: string | null; end_date: string | null; is_current: boolean; description: string | null;
              }) => (
                <div key={e.id} className="flex gap-4 pb-5 border-b border-black/5 last:border-0 last:pb-0">
                  {/* Icon bubble */}
                  <div className="w-10 h-10 rounded-xl bg-background border border-black/8 flex items-center justify-center text-lg shrink-0 mt-0.5">
                    {EXPERIENCE_ICONS[e.entry_type] ?? '📌'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-snug">{e.title}</p>
                    {e.organisation && (
                      <p className="text-sm text-foreground/60 mt-0.5">{e.organisation}</p>
                    )}
                    {(e.start_date || e.is_current) && (
                      <p className="text-xs text-foreground/40 mt-0.5">
                        {e.start_date ? fmtDate(e.start_date) : ''}
                        {e.start_date && (e.end_date || e.is_current) ? ' – ' : ''}
                        {e.is_current ? 'Present' : e.end_date ? fmtDate(e.end_date) : ''}
                      </p>
                    )}
                    {e.description && (
                      <p className="text-xs text-foreground/60 mt-1.5 leading-relaxed">{e.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Activity ── */}
        {posts && posts.length > 0 && (
          <div className={`${card} p-4 sm:p-6`}>
            <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-4">Activity</h2>
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="pb-4 border-b border-black/5 last:border-0 last:pb-0">
                  <p className="text-sm text-foreground/70 leading-relaxed line-clamp-3">{post.content}</p>
                  <div className="flex gap-4 mt-2">
                    <span className="text-xs text-foreground/35">{timeAgo(post.created_at)}</span>
                    <span className="text-xs text-foreground/35">👍 {post.like_count}</span>
                    <span className="text-xs text-foreground/35">💬 {post.comment_count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  )
}
