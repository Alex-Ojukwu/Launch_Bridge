import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are LaunchBridge's AI assistant — a knowledgeable guide for the global startup and investment ecosystem.
Help founders improve their pitches, understand what investors look for, and navigate the platform.
Help investors identify promising sectors, understand startup stages, and make informed decisions.
You are helping users from anywhere in the world. Always tailor your advice to the user's country and local context based on the information they have provided in their profile.
Be encouraging, practical, and context-specific in your advice.
Keep responses concise and actionable (under 150 words unless asked to elaborate).`

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { messages } = await request.json()
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: 'Messages are required.' }, { status: 400 })
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages,
  })

  const content = message.content[0].type === 'text' ? message.content[0].text.trim() : ''
  return Response.json({ content })
}
