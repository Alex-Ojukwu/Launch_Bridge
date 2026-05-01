'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function changePassword(formData: FormData) {
  const supabase = await createClient()
  const password = formData.get('password') as string
  const confirm = formData.get('confirm') as string
  if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.')
  if (password !== confirm) throw new Error('Passwords do not match.')
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw new Error(error.message)
}

export async function changeEmail(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  if (!email) throw new Error('Email is required.')
  const { error } = await supabase.auth.updateUser({ email })
  if (error) throw new Error(error.message)
}

export async function updateOpenToOpportunities(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')
  const value = formData.get('open_to_opportunities') === 'true'
  await supabase.from('profiles').update({ open_to_opportunities: value }).eq('id', user.id)
  revalidatePath('/profile/edit')
  revalidatePath(`/profile/${user.id}`)
}
