import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { JessicaOrchestrator } from '@/lib/ai/orchestrator'
import { sanitizePrompt, validateLLMOutput } from '@/lib/ai/safety'

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Security: Sanitize input
    const sanitizedMessage = sanitizePrompt(message)

    // Initialize Jessica orchestrator
    const jessica = new JessicaOrchestrator(session.user.id)

    // Process the message
    const response = await jessica.processMessage(sanitizedMessage.sanitized)

    // Security: Validate output
    const validatedResponse = validateLLMOutput(response.content)

    return NextResponse.json({
      content: validatedResponse,
      metadata: response.metadata
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
