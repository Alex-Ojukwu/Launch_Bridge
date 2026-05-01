import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('id, full_name, side, seeker_type, giver_type, headline, connection_count, follower_count')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/profile/create')

  const side = profile.side
  const subType = profile.seeker_type ?? profile.giver_type

  const [{ count: notifCount }, { count: matchCount }, { count: msgCount }] = await Promise.all([
    admin.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_read', false),
    admin.from('matches').select('*', { count: 'exact', head: true }).or(`seeker_id.eq.${user.id},giver_id.eq.${user.id}`).eq('status', 'pending'),
    admin.from('messages').select('*', { count: 'exact', head: true }).eq('receiver_id', user.id).eq('is_read', false),
  ])

  const seekerLinks = [
    { href: '/feed', label: 'Home Feed', desc: 'See what your network is sharing' },
    { href: '/opportunities', label: 'Opportunities', desc: 'Browse jobs, investments, visas, scholarships' },
    { href: '/network', label: 'My Network', desc: 'Connect with givers and peers' },
    { href: '/messages', label: 'Messages', desc: `${msgCount ?? 0} unread`, highlight: !!msgCount },
    { href: '/profile/edit', label: 'Edit Profile', desc: 'Keep your profile up to date' },
  ]

  const giverLinks = [
    { href: '/feed', label: 'Home Feed', desc: 'See what your network is sharing' },
    { href: '/opportunities/create', label: 'Post Opportunity', desc: 'Reach talent and startups worldwide', primary: true },
    { href: '/opportunities/manage', label: 'Manage Postings', desc: 'View and control your posted opportunities' },
    { href: '/network', label: 'My Network', desc: 'Manage connections and follows' },
    { href: '/messages', label: 'Messages', desc: `${msgCount ?? 0} unread`, highlight: !!msgCount },
    { href: '/profile/edit', label: 'Edit Profile', desc: 'Keep your organisation profile current' },
  ]

  const links = side === 'seeker' ? seekerLinks : giverLinks

  return (
    <main className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <p className="text-foreground/50 text-sm">Welcome back</p>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold mt-0.5">
            {profile.full_name ?? user.email}
          </h1>
          {profile.headline && (
            <p className="text-foreground/60 text-sm mt-1">{profile.headline}</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: 'Connections', value: profile.connection_count },
            { label: 'Followers', value: profile.follower_count },
            { label: 'Unread', value: (notifCount ?? 0) + (msgCount ?? 0) },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-black/5 shadow-sm p-4 text-center">
              <p className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-foreground/50 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-2xl border shadow-sm p-5 hover:shadow-md transition-all group ${
                (link as any).primary
                  ? 'bg-primary border-primary text-white hover:bg-primary/90'
                  : (link as any).highlight
                  ? 'bg-white border-primary/30 hover:border-primary/50'
                  : 'bg-white border-black/5 hover:border-primary/20'
              }`}
            >
              <p className={`font-semibold text-sm group-hover:text-primary transition-colors ${(link as any).primary ? 'text-white group-hover:text-white' : ''}`}>
                {link.label}
              </p>
              <p className={`text-xs mt-0.5 ${(link as any).primary ? 'text-white/70' : (link as any).highlight ? 'text-primary' : 'text-foreground/50'}`}>
                {link.desc}
              </p>
            </Link>
          ))}
        </div>

        {/* Profile link */}
        <div className="mt-8 text-center">
          <Link href={`/profile/${user.id}`} className="text-sm text-foreground/50 hover:text-primary transition-colors">
            View public profile →
          </Link>
        </div>
      </div>
    </main>
  )
}
