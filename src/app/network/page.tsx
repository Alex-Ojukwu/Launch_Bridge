import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { sendConnectionRequest, acceptConnection } from '@/app/actions/network'
import Avatar from '@/components/Avatar'

export default async function NetworkPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()

  const [{ data: connections }, { data: pendingIn }, { data: profile }] = await Promise.all([
    admin.from('connections')
      .select('*, profiles!requester_id(id, full_name, headline, avatar_url), profiles!receiver_id(id, full_name, headline, avatar_url)')
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq('status', 'accepted'),
    admin.from('connections')
      .select('id, requester_id, profiles!requester_id(id, full_name, headline, avatar_url)')
      .eq('receiver_id', user.id)
      .eq('status', 'pending'),
    admin.from('profiles').select('connection_count, follower_count').eq('id', user.id).single(),
  ])

  const connectedIds = new Set([user.id, ...(connections ?? []).map((c) => {
    return c.requester_id === user.id ? c.receiver_id as string : c.requester_id as string
  })])
  const { data: suggestions } = await admin
    .from('profiles')
    .select('id, full_name, headline, avatar_url, side, seeker_type, giver_type')
    .not('id', 'in', `(${Array.from(connectedIds).join(',')})`)
    .limit(6)

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">My Network</h1>
          <p className="text-foreground/60 text-sm mt-1">
            {profile?.connection_count ?? 0} connections · {profile?.follower_count ?? 0} followers
          </p>
        </div>

        {/* Pending requests */}
        {!!pendingIn?.length && (
          <section>
            <h2 className="font-semibold text-sm text-foreground/60 uppercase tracking-wide mb-3">
              Connection requests ({pendingIn.length})
            </h2>
            <div className="bg-white rounded-2xl border border-black/5 shadow-sm divide-y divide-black/5">
              {pendingIn.map((req) => {
                const p = (req as any).profiles
                const accept = acceptConnection.bind(null, req.id)
                return (
                  <div key={req.id} className="flex items-center gap-4 px-5 py-4">
                    <Link href={`/profile/${p?.id}`}>
                      <Avatar src={p?.avatar_url} name={p?.full_name} size="lg" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${p?.id}`} className="font-semibold text-sm hover:underline">{p?.full_name}</Link>
                      {p?.headline && <p className="text-xs text-foreground/50 truncate">{p.headline}</p>}
                    </div>
                    <form action={accept}>
                      <button type="submit" className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 transition-colors">
                        Accept
                      </button>
                    </form>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Connections */}
        <section>
          <h2 className="font-semibold text-sm text-foreground/60 uppercase tracking-wide mb-3">
            Connections
          </h2>
          {!connections?.length ? (
            <div className="bg-white rounded-2xl border border-dashed border-black/15 p-10 text-center">
              <p className="text-foreground/50 text-sm">No connections yet. Connect with people below.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-black/5 shadow-sm divide-y divide-black/5">
              {connections.map((conn) => {
                const otherId = conn.requester_id === user.id ? conn.receiver_id : conn.requester_id
                const p = (conn.requester_id === user.id ? (conn as any)['profiles!receiver_id'] : (conn as any)['profiles!requester_id']) as any
                return (
                  <div key={conn.id} className="flex items-center gap-4 px-5 py-4">
                    <Link href={`/profile/${otherId}`}>
                      <Avatar src={p?.avatar_url} name={p?.full_name} size="lg" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${otherId}`} className="font-semibold text-sm hover:underline">{p?.full_name ?? 'User'}</Link>
                      {p?.headline && <p className="text-xs text-foreground/50 truncate">{p.headline}</p>}
                    </div>
                    <Link href={`/messages/${otherId}`} className="text-xs text-primary font-semibold hover:underline">
                      Message
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Suggestions */}
        {!!suggestions?.length && (
          <section>
            <h2 className="font-semibold text-sm text-foreground/60 uppercase tracking-wide mb-3">People you may know</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {suggestions.map((p) => {
                const connect = sendConnectionRequest.bind(null, p.id)
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-4 flex items-start gap-3">
                    <Link href={`/profile/${p.id}`}>
                      <Avatar src={p.avatar_url} name={p.full_name} size="lg" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/profile/${p.id}`} className="font-semibold text-sm hover:underline block truncate">{p.full_name}</Link>
                      {p.headline && <p className="text-xs text-foreground/50 truncate">{p.headline}</p>}
                      <form action={connect} className="mt-2">
                        <button type="submit" className="text-xs font-semibold text-primary border border-primary px-3 py-1 rounded-lg hover:bg-primary/5 transition-colors">
                          + Connect
                        </button>
                      </form>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
