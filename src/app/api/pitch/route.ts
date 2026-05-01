import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { name, sector, problem, solution, targetMarket, traction } = await request.json()
  if (!name || !problem || !solution) {
    return Response.json({ error: 'Name, problem, and solution are required.' }, { status: 400 })
  }

  const userContent = [
    `Startup name: ${name}`,
    sector ? `Sector: ${sector}` : null,
    `Problem: ${problem}`,
    `Solution: ${solution}`,
    targetMarket ? `Target market: ${targetMarket}` : null,
    traction ? `Traction: ${traction}` : null,
  ].filter(Boolean).join('\n')

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system:
      'You are an expert startup pitch writer. Write a compelling 150–200 word investor pitch for the startup described by the founder. Write in first person ("We..."). Be specific, concise, and persuasive. Tailor the pitch to the startup\'s local market and context. Output only the pitch text — no headings, no commentary.',
    messages: [{ role: 'user', content: userContent }],
  })

  const pitch = message.content[0].type === 'text' ? message.content[0].text.trim() : ''
  return Response.json({ pitch })
}
