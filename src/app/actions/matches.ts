'use server'

import Anthropic from '@anthropic-ai/sdk'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function runMatching() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('*, business_profiles(*), talent_profiles(*), giver_profiles(*)')
    .eq('id', user.id)
    .single()

  if (!profile) return

  const isSeeker = profile.side === 'seeker'

  if (isSeeker) {
    // Find giver candidates
    const { data: givers } = await admin
      .from('profiles')
      .select('*, giver_profiles(*)')
      .eq('side', 'giver')
      .limit(15)

    if (!givers?.length) return

    const seekerProfile = profile.business_profiles?.[0] ?? profile.talent_profiles?.[0] ?? {}

    for (const giver of givers) {
      try {
        const giverProfile = (giver as any).giver_profiles?.[0] ?? {}
        const msg = await anthropic.messages.create({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 128,
          system: 'You are LaunchBridge\'s matching engine. Analyze compatibility between a seeker and an opportunity giver. Return ONLY valid JSON, no extra text.',
          messages: [{
            role: 'user',
            content: `Analyze:
SEEKER: type=${profile.seeker_type}, profile=${JSON.stringify(seekerProfile).slice(0, 300)}
GIVER: type=${giver.giver_type}, profile=${JSON.stringify(giverProfile).slice(0, 300)}
Return ONLY: { "score": <0-100>, "reason": "<2 sentences max>" }`,
          }],
        })
        const text = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '{}'
        const result = JSON.parse(text)
        if (typeof result.score === 'number') {
          await admin.from('matches').upsert({
            seeker_id: user.id,
            giver_id: giver.id,
            match_score: result.score,
            match_reason: result.reason ?? '',
            status: 'pending',
          }, { onConflict: 'seeker_id,giver_id', ignoreDuplicates: false })
        }
      } catch {
        // skip failed match
      }
    }
  } else {
    // Giver: match against seekers
    const { data: seekers } = await admin
      .from('profiles')
      .select('*, business_profiles(*), talent_profiles(*)')
      .eq('side', 'seeker')
      .limit(15)

    if (!seekers?.length) return

    const giverProfile = (profile as any).giver_profiles?.[0] ?? {}

    for (const seeker of seekers) {
      try {
        const seekerProfile = (seeker as any).business_profiles?.[0] ?? (seeker as any).talent_profiles?.[0] ?? {}
        const msg = await anthropic.messages.create({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 128,
          system: 'You are LaunchBridge\'s matching engine. Analyze compatibility between a seeker and an opportunity giver. Return ONLY valid JSON, no extra text.',
          messages: [{
            role: 'user',
            content: `Analyze:
SEEKER: type=${seeker.seeker_type}, profile=${JSON.stringify(seekerProfile).slice(0, 300)}
GIVER: type=${profile.giver_type}, profile=${JSON.stringify(giverProfile).slice(0, 300)}
Return ONLY: { "score": <0-100>, "reason": "<2 sentences max>" }`,
          }],
        })
        const text = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '{}'
        const result = JSON.parse(text)
        if (typeof result.score === 'number') {
          await admin.from('matches').upsert({
            seeker_id: seeker.id,
            giver_id: user.id,
            match_score: result.score,
            match_reason: result.reason ?? '',
            status: 'pending',
          }, { onConflict: 'seeker_id,giver_id', ignoreDuplicates: false })
        }
      } catch {
        // skip failed match
      }
    }
  }

  revalidatePath('/matches')
}

export async function updateMatchStatus(matchId: string, status: 'interested' | 'dismissed') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from('matches').update({ status }).eq('id', matchId)
  revalidatePath('/matches')
}
