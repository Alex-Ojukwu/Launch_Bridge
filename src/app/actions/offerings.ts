'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createOffering(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const title = (formData.get('title') as string)?.trim()
  if (!title) throw new Error('Title is required.')

  await supabase.from('offerings').insert({
    owner_id: user.id,
    title,
    category: formData.get('category') as string || 'skill',
    description: formData.get('description') as string || null,
    proficiency: formData.get('proficiency') as string || null,
    amount: formData.get('amount') as string || null,
    external_link: formData.get('external_link') as string || null,
  })

  revalidatePath('/profile/edit')
  revalidatePath(`/profile/${user.id}`)
}

export async function deleteOffering(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('offerings').delete().eq('id', id).eq('owner_id', user.id)
  revalidatePath('/profile/edit')
  revalidatePath(`/profile/${user.id}`)
}
