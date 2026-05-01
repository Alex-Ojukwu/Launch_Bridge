import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { markAllNotificationsRead } from '@/app/actions/notifications'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const TYPE_ICONS: Record<string, string> = {
  match: '🤝', connection_request: '👥', connection_accepted: '✅',
  follow: '👤', post_like: '👍', post_comment: '💬',
  new_message: '✉️', opportunity: '💼', milestone: '🎉', default: '🔔',
}

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: notifications } = await admin
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  const unreadCount = (notifications ?? []).filter((n) => !n.is_read).length

  // Group by day
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)

  function dayGroup(dateStr: string) {
    const d = new Date(dateStr)
    if (d.toDateString() === today.toDateString()) return 'Today'
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
    if (d > weekAgo) return 'This Week'
    return 'Older'
  }

  const grouped = (notifications ?? []).reduce<Record<string, typeof notifications>>((acc, n) => {
    const group = dayGroup(n.created_at)
    if (!acc[group]) acc[group] = []
    acc[group]!.push(n)
    return acc
  }, {})

  const groupOrder = ['Today', 'Yesterday', 'This Week', 'Older']

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-foreground/60 mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <form action={markAllNotificationsRead}>
              <button type="submit" className="text-xs text-primary font-semibold hover:underline">
                Mark all read
              </button>
            </form>
          )}
        </div>

        {!notifications?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-12 text-center">
            <p className="text-foreground/50 text-sm">No notifications yet.</p>
          </div>
        ) : (
          groupOrder.map((group) => {
            const items = grouped[group]
            if (!items?.length) return null
            return (
              <section key={group}>
                <p className="text-xs font-semibold text-foreground/40 uppercase tracking-wide mb-2">{group}</p>
                <div className="bg-white rounded-2xl border border-black/5 shadow-sm divide-y divide-black/5">
                  {items.map((n) => (
                    <div
                      key={n.id}
                      className={`flex items-start gap-4 px-5 py-4 ${!n.is_read ? 'border-l-2 border-l-primary' : ''}`}
                    >
                      <span className="text-xl shrink-0 mt-0.5">
                        {TYPE_ICONS[n.type] ?? TYPE_ICONS.default}
                      </span>
                      <div className="flex-1 min-w-0">
                        {n.title && <p className="text-sm font-medium">{n.title}</p>}
                        {n.body && <p className="text-xs text-foreground/60 mt-0.5 leading-relaxed">{n.body}</p>}
                        <p className="text-[10px] text-foreground/30 mt-1">{timeAgo(n.created_at)}</p>
                      </div>
                      {n.link && (
                        <Link href={n.link} className="text-xs text-primary font-semibold hover:underline shrink-0">
                          View
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )
          })
        )}
      </div>
    </main>
  )
}
