'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function updateBaseProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  await supabase.from('profiles').update({
    full_name: formData.get('full_name') as string || null,
    headline: formData.get('headline') as string || null,
    bio: formData.get('bio') as string || null,
    location: formData.get('location') as string || null,
    avatar_url: formData.get('avatar_url') as string || null,
    cover_photo_url: formData.get('cover_photo_url') as string || null,
  }).eq('id', user.id)

  revalidatePath(`/profile/${user.id}`)
  revalidatePath('/profile/edit')
}

export async function upsertBusinessProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const name = (formData.get('name') as string)?.trim()
  if (!name) throw new Error('Business name is required.')

  const { data: existing } = await supabase
    .from('business_profiles')
    .select('id')
    .eq('owner_id', user.id)
    .single()

  const payload = {
    owner_id: user.id,
    profile_type: formData.get('profile_type') as string || null,
    name,
    tagline: formData.get('tagline') as string || null,
    description: formData.get('description') as string || null,
    sector: formData.get('sector') as string || null,
    stage: formData.get('stage') as string || null,
    funding_target: formData.get('funding_target') ? Number(formData.get('funding_target')) : null,
    website: formData.get('website') as string || null,
    ai_pitch: formData.get('ai_pitch') as string || null,
  }

  const { error } = existing
    ? await supabase.from('business_profiles').update(payload).eq('id', existing.id)
    : await supabase.from('business_profiles').insert(payload)

  if (error) throw new Error(error.message)
  revalidatePath(`/profile/${user.id}`)
  revalidatePath('/profile/edit')
}

export async function upsertTalentProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const { data: existing } = await supabase
    .from('talent_profiles')
    .select('id')
    .eq('owner_id', user.id)
    .single()

  const skills = formData.getAll('skills') as string[]
  const seeking = formData.getAll('seeking') as string[]
  const countries = formData.getAll('preferred_countries') as string[]

  const payload = {
    owner_id: user.id,
    headline: formData.get('headline') as string || null,
    summary: formData.get('summary') as string || null,
    degree: formData.get('degree') as string || null,
    institution: formData.get('institution') as string || null,
    graduation_year: formData.get('graduation_year') ? Number(formData.get('graduation_year')) : null,
    skills: skills.length ? skills : null,
    seeking: seeking.length ? seeking : null,
    preferred_countries: countries.length ? countries : null,
    portfolio_url: formData.get('portfolio_url') as string || null,
    ai_bio: formData.get('ai_bio') as string || null,
  }

  const { error } = existing
    ? await supabase.from('talent_profiles').update(payload).eq('id', existing.id)
    : await supabase.from('talent_profiles').insert(payload)

  if (error) throw new Error(error.message)
  revalidatePath(`/profile/${user.id}`)
  revalidatePath('/profile/edit')
}

export async function upsertGiverProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  const { data: existing } = await supabase
    .from('giver_profiles')
    .select('id')
    .eq('giver_id', user.id)
    .single()

  const sectors = formData.getAll('investment_sectors') as string[]
  const stages = formData.getAll('preferred_stages') as string[]
  const countries = formData.getAll('countries') as string[]
  const roles = formData.getAll('roles_available') as string[]
  const visaTypes = formData.getAll('visa_types') as string[]

  const payload = {
    giver_id: user.id,
    organisation_name: formData.get('organisation_name') as string || null,
    description: formData.get('description') as string || null,
    website: formData.get('website') as string || null,
    investment_sectors: sectors.length ? sectors : null,
    preferred_stages: stages.length ? stages : null,
    min_ticket_size: formData.get('min_ticket_size') ? Number(formData.get('min_ticket_size')) : null,
    max_ticket_size: formData.get('max_ticket_size') ? Number(formData.get('max_ticket_size')) : null,
    investment_thesis: formData.get('investment_thesis') as string || null,
    roles_available: roles.length ? roles : null,
    countries: countries.length ? countries : null,
    visa_types: visaTypes.length ? visaTypes : null,
  }

  const { error } = existing
    ? await supabase.from('giver_profiles').update(payload).eq('id', existing.id)
    : await supabase.from('giver_profiles').insert(payload)

  if (error) throw new Error(error.message)
  revalidatePath(`/profile/${user.id}`)
  revalidatePath('/profile/edit')
}

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated.')

  // If the profile row was never created (email-confirmation signup bug), create it now
  const { data: existing } = await supabase.from('profiles').select('id').eq('id', user.id).single()
  if (!existing) {
    const meta = user.user_metadata ?? {}
    const side = (meta.side as string) ?? 'seeker'
    const subType = (meta.sub_type as string) ?? null
    const isSeeker = side === 'seeker'
    await supabase.from('profiles').insert({
      id: user.id,
      side,
      seeker_type: isSeeker ? subType : null,
      giver_type: !isSeeker ? subType : null,
      full_name: (meta.full_name as string) ?? (formData.get('full_name') as string) ?? null,
      email: user.email ?? null,
    })
  }

  await updateBaseProfile(formData)
  redirect('/feed')
}
