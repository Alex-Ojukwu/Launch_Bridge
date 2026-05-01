'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type State = { error: string } | undefined

export async function createPost(prevState: State, formData: FormData): Promise<State> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated.' }

  const content = (formData.get('content') as string)?.trim()
  if (!content) return { error: 'Post cannot be empty.' }
  if (content.length > 1300) return { error: 'Post must be under 1300 characters.' }

  // AI content moderation
  try {
    const modMsg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 64,
      system: 'You are a content moderator for a professional networking platform. Review posts for harmful, offensive, spam, or inappropriate content. Return ONLY JSON: { "approved": true/false, "reason": "<if rejected, one brief reason>" }',
      messages: [{ role: 'user', content: `Review this post: "${content.slice(0, 500)}"` }],
    })
    const text = modMsg.content[0].type === 'text' ? modMsg.content[0].text.trim() : '{"approved":true}'
    const mod = JSON.parse(text)
    if (!mod.approved) return { error: `Post not published: ${mod.reason}` }
  } catch {
    // If moderation fails, allow the post through
  }

  const { error } = await supabase.from('posts').insert({
    author_id: user.id,
    content,
    post_type: 'text',
  })

  if (error) return { error: error.message }
  revalidatePath('/feed')
  revalidatePath('/posts')
}

export async function reactToPost(postId: string, reaction: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: existing } = await supabase
    .from('post_reactions')
    .select('id, reaction')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single()

  if (existing) {
    if (existing.reaction === reaction) {
      await supabase.from('post_reactions').delete().eq('id', existing.id)
      await supabase.from('posts').update({ like_count: supabase.rpc('decrement', { x: 1 }) }).eq('id', postId)
    } else {
      await supabase.from('post_reactions').update({ reaction }).eq('id', existing.id)
    }
  } else {
    await supabase.from('post_reactions').insert({ post_id: postId, user_id: user.id, reaction })
    await supabase.rpc('increment_like_count', { post_id: postId })
  }

  revalidatePath('/feed')
  revalidatePath('/posts')
}

export async function addComment(prevState: State, formData: FormData): Promise<State> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated.' }

  const postId = formData.get('post_id') as string
  const content = (formData.get('content') as string)?.trim()
  if (!content) return { error: 'Comment cannot be empty.' }

  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    author_id: user.id,
    content,
  })

  if (error) return { error: error.message }

  await supabase.rpc('increment_comment_count', { post_id: postId })
  revalidatePath('/feed')
  revalidatePath('/posts')
}
