import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { accountsConfigured } from '@/lib/account-availability'
import { rateLimit } from '@/lib/rate-limit'
import { hasSameOrigin } from '@/lib/request-origin'

const requestSchema = z.object({
  prompt: z.string().trim().min(1).max(16000),
  options: z.object({
    temperature: z.number().min(0).max(1).optional(),
    max_tokens: z.number().int().min(1).max(4000).optional(),
  }).optional(),
})

const limiter = rateLimit({ interval: 60_000, uniqueTokenPerInterval: 20 })

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 })
  }
  // Never read a NEXT_PUBLIC credential or accept a provider key from a caller.
  const apiKey = process.env.OPENROUTER_API_KEY
  const model = process.env.OPENROUTER_MODEL
  if (!apiKey || !model || !accountsConfigured()) {
    return NextResponse.json(
      { error: 'AI generation is not available in this workspace. You can continue with the sample workflow.' },
      { status: 503 },
    )
  }

  let userId: string | undefined
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.getUser()
    if (!error) userId = data.user?.id
  } catch {
    return NextResponse.json({ error: 'Account verification is temporarily unavailable.' }, { status: 503 })
  }
  if (!userId) {
    return NextResponse.json({ error: 'Sign in to use AI generation.' }, { status: 401 })
  }
  if (!limiter.check(userId, 5).success) {
    return NextResponse.json({ error: 'Please wait a minute before generating again.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Please provide a valid generation request.' }, { status: 400 })
  }
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a prompt of up to 16,000 characters and valid generation options.' }, { status: 400 })
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'FindWorkAI',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: parsed.data.prompt }],
        temperature: parsed.data.options?.temperature ?? 0.7,
        max_tokens: parsed.data.options?.max_tokens ?? 2000,
        stream: false,
      }),
      signal: AbortSignal.timeout(30_000),
      cache: 'no-store',
    })
    if (!response.ok) throw new Error('Provider unavailable')
    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) throw new Error('Empty response')
    return NextResponse.json({ content }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    // Provider errors can include request details. Keep them out of responses.
    return NextResponse.json({ error: 'AI generation could not complete. Please try again later.' }, { status: 502 })
  }
}
