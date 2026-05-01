'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function saveOpportunity(opportunityId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: existing } = await supabase
    .from('saved_opportunities')
    .select('id')
    .eq('user_id', user.id)
    .eq('opportunity_id', opportunityId)
    .single()

  if (existing) {
    await supabase.from('saved_opportunities').delete().eq('id', existing.id)
  } else {
    await supabase.from('saved_opportunities').insert({ user_id: user.id, opportunity_id: opportunityId })
  }

  revalidatePath('/opportunities')
  revalidatePath('/saved')
}

export async function applyToOpportunity(opportunityId: string, message: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('opportunity_applications').insert({
    opportunity_id: opportunityId,
    applicant_id: user.id,
    message,
  })

  revalidatePath('/opportunities')
}

export async function toggleOpportunityActive(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  const { data: opp } = await supabase.from('opportunities').select('is_active').eq('id', id).eq('posted_by', user.id).single()
  if (!opp) return
  await supabase.from('opportunities').update({ is_active: !opp.is_active }).eq('id', id).eq('posted_by', user.id)
  revalidatePath('/opportunities/manage')
  revalidatePath('/opportunities')
}

export async function deleteOpportunity(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('opportunities').delete().eq('id', id).eq('posted_by', user.id)
  revalidatePath('/opportunities/manage')
  revalidatePath('/opportunities')
}

export async function createOpportunity(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const title = (formData.get('title') as string)?.trim()
  if (!title) throw new Error('Title is required.')

  const { error } = await supabase.from('opportunities').insert({
    posted_by: user.id,
    category: formData.get('category') as string,
    title,
    description: formData.get('description') as string || null,
    sector: formData.get('sector') as string || null,
    country: formData.get('country') as string || null,
    amount: formData.get('amount') ? Number(formData.get('amount')) : null,
    currency: formData.get('currency') as string || 'USD',
    deadline: formData.get('deadline') as string || null,
    external_url: formData.get('external_url') as string || null,
  })

  if (error) throw new Error(error.message)
  redirect('/opportunities')
}
