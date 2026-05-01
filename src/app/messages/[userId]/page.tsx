import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import Link from 'next/link'
import MessageForm from '@/components/MessageForm'
import { sendMessage } from '@/app/actions/messages'

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId: otherUserId } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  if (otherUserId === user.id) redirect('/messages')

  const admin = createAdminClient()

  const [{ data: otherProfile }, { data: messages }] = await Promise.all([
    admin.from('profiles').select('id, full_name, email').eq('id', otherUserId).single(),
    admin
      .from('messages')
      .select('id, sender_id, content, is_read, created_at')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true }),
  ])

  // Mark received messages as read in the background
  after(async () => {
    await admin
      .from('messages')
      .update({ is_read: true })
      .eq('receiver_id', user.id)
      .eq('sender_id', otherUserId)
      .eq('is_read', false)
  })

  const otherName = ((otherProfile?.full_name ?? otherProfile?.email ?? 'User') as string)
  const boundSend = sendMessage.bind(null, otherUserId)

  // Group messages by date for date dividers
  let lastDate = ''

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-black/8 px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
        <Link href="/messages" className="text-foreground/50 hover:text-primary transition-colors text-sm">
          ←
        </Link>
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <span className="text-primary font-bold text-sm">{otherName[0].toUpperCase()}</span>
        </div>
        <div>
          <p className="font-semibold text-sm">{otherName}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 px-4 py-6 space-y-1 max-w-2xl w-full mx-auto">
        {!messages?.length ? (
          <p className="text-center text-foreground/40 text-sm py-12">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === user.id
            const msgDate = formatDate(msg.created_at as string)
            const showDivider = msgDate !== lastDate
            lastDate = msgDate

            return (
              <div key={msg.id}>
                {showDivider && (
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-black/8" />
                    <span className="text-xs text-foreground/40">{msgDate}</span>
                    <div className="flex-1 h-px bg-black/8" />
                  </div>
                )}
                <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}>
                  <div
                    className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMine
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white border border-black/8 text-foreground rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.content as string}</p>
                    <p className={`text-[10px] mt-1 ${isMine ? 'text-white/60' : 'text-foreground/40'}`}>
                      {formatTime(msg.created_at as string)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Send form — sticky at bottom */}
      <div className="sticky bottom-0 max-w-2xl w-full mx-auto">
        <MessageForm action={boundSend} />
      </div>
    </main>
  )
}
