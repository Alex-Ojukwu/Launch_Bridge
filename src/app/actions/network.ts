'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function sendConnectionRequest(receiverId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id === receiverId) return

  await supabase.from('connections').insert({
    requester_id: user.id,
    receiver_id: receiverId,
    status: 'pending',
  })

  revalidatePath('/network')
}

export async function acceptConnection(connectionId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: conn } = await supabase
    .from('connections')
    .select('requester_id, receiver_id')
    .eq('id', connectionId)
    .eq('receiver_id', user.id)
    .single()

  if (!conn) return

  await supabase.from('connections').update({ status: 'accepted' }).eq('id', connectionId)

  // Increment connection count for both parties
  await supabase.rpc('increment_connection_count', { profile_id: conn.requester_id })
  await supabase.rpc('increment_connection_count', { profile_id: conn.receiver_id })

  revalidatePath('/network')
}

export async function followUser(followingId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.id === followingId) return

  await supabase.from('follows').insert({
    follower_id: user.id,
    following_id: followingId,
  })

  await supabase.rpc('increment_follower_count', { profile_id: followingId })
  revalidatePath('/network')
  revalidatePath(`/profile/${followingId}`)
}
