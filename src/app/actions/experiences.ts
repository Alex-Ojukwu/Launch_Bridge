'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createExperience(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const title = (formData.get('title') as string)?.trim()
  if (!title) throw new Error('Title is required.')

  const isCurrent = formData.get('is_current') === 'on'

  await supabase.from('experiences').insert({
    owner_id: user.id,
    entry_type: formData.get('entry_type') as string || 'work',
    title,
    organisation: formData.get('organisation') as string || null,
    start_date: formData.get('start_date') as string || null,
    end_date: isCurrent ? null : (formData.get('end_date') as string || null),
    is_current: isCurrent,
    description: formData.get('description') as string || null,
  })

  revalidatePath('/profile/edit')
  revalidatePath(`/profile/${user.id}`)
}

export async function deleteExperience(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('experiences').delete().eq('id', id).eq('owner_id', user.id)
  revalidatePath('/profile/edit')
  revalidatePath(`/profile/${user.id}`)
}
