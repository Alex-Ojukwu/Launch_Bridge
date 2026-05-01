'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

type MessageState = { error: string } | undefined

export async function sendMessage(
  receiverId: string,
  prevState: MessageState,
  formData: FormData
): Promise<MessageState> {
  const content = (formData.get('content') as string)?.trim()
  if (!content) return { error: 'Message cannot be empty.' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'You must be signed in.' }

  const admin = createAdminClient()
  const { error } = await admin.from('messages').insert({
    sender_id: user.id,
    receiver_id: receiverId,
    content,
  })

  if (error) return { error: error.message }
  revalidatePath(`/messages/${receiverId}`)
  revalidatePath('/messages')
}
