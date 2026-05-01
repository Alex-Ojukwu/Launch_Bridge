import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default async function MessagesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()

  const { data: messages } = await admin
    .from('messages')
    .select('id, sender_id, receiver_id, content, is_read, created_at')
    .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  // Group by conversation partner
  const conversationMap = new Map<string, {
    otherId: string
    latestMessage: string
    latestTime: string
    unread: number
  }>()

  for (const msg of messages ?? []) {
    const otherId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id
    if (!conversationMap.has(otherId)) {
      conversationMap.set(otherId, {
        otherId,
        latestMessage: msg.content as string,
        latestTime: msg.created_at as string,
        unread: 0,
      })
    }
    // Count unread received messages
    if (msg.receiver_id === user.id && !msg.is_read) {
      conversationMap.get(otherId)!.unread++
    }
  }

  const conversations = Array.from(conversationMap.values())
  const otherIds = conversations.map((c) => c.otherId)

  const { data: profiles } = otherIds.length
    ? await admin.from('profiles').select('id, full_name, email').in('id', otherIds)
    : { data: [] }

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]))

  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link href="/dashboard" className="text-sm text-foreground/50 hover:text-primary transition-colors">
            ← Dashboard
          </Link>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-foreground mt-3 mb-1">
            Messages
          </h1>
          <p className="text-foreground/60 text-sm">
            Your conversations
          </p>
        </div>

        {conversations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-12 text-center">
            <p className="text-foreground/50 text-sm">No conversations yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-black/5 shadow-sm divide-y divide-black/5">
            {conversations.map((conv) => {
              const profile = profileMap.get(conv.otherId)
              const name = (profile?.full_name ?? profile?.email ?? 'User') as string
              return (
                <Link
                  key={conv.otherId}
                  href={`/messages/${conv.otherId}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-background transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-bold text-sm">
                      {name[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-medium ${conv.unread > 0 ? 'text-foreground' : 'text-foreground/80'}`}>
                        {name}
                      </span>
                      <span className="text-xs text-foreground/40 shrink-0">{timeAgo(conv.latestTime)}</span>
                    </div>
                    <p className={`text-xs mt-0.5 truncate ${conv.unread > 0 ? 'text-foreground font-medium' : 'text-foreground/50'}`}>
                      {conv.latestMessage}
                    </p>
                  </div>
                  {conv.unread > 0 && (
                    <span className="shrink-0 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
