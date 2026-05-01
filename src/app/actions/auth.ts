'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { SeekerType, GiverType } from '@/types'

const SEEKER_TYPES: SeekerType[] = [
  'startup_founder', 'business_owner', 'graduate',
  'tradesperson', 'researcher', 'creative', 'social_enterprise',
]
const GIVER_TYPES: GiverType[] = [
  'angel', 'vc', 'diaspora', 'corporate_venture', 'impact_fund',
  'foreign_employer', 'visa_sponsor', 'accelerator',
  'recruitment_agency', 'scout', 'scholarship_body', 'listing',
]

type AuthState = { error: string } | { message: string } | undefined

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string
  const side = formData.get('side') as string
  const subType = formData.get('sub_type') as string

  if (!fullName?.trim()) return { error: 'Full name is required.' }
  if (!email?.trim()) return { error: 'Email is required.' }
  if (password?.length < 6) return { error: 'Password must be at least 6 characters.' }
  if (!['seeker', 'giver'].includes(side)) return { error: 'Please select a side.' }

  const isSeeker = side === 'seeker'
  if (isSeeker && !SEEKER_TYPES.includes(subType as SeekerType)) {
    return { error: 'Please select your seeker type.' }
  }
  if (!isSeeker && !GIVER_TYPES.includes(subType as GiverType)) {
    return { error: 'Please select your organisation type.' }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, side, sub_type: subType },
    },
  })

  if (error) return { error: error.message }

  if (data.user) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      side,
      seeker_type: isSeeker ? subType : null,
      giver_type: !isSeeker ? subType : null,
      full_name: fullName,
      email,
    }, { onConflict: 'id', ignoreDuplicates: true })
  }

  if (data.user && !data.session) {
    return { message: 'Check your email to confirm your account, then sign in.' }
  }

  redirect('/profile/create')
}

export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) return { error: 'Email and password are required.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { error: error.message }

  redirect('/feed')
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
