import { NextResponse } from 'next/server'

// The legacy handler stored all users' execution history in one process-wide
// agent and initiated automatic workflows. Retire it without returning history
// or making external calls. Individual generation uses /api/generate.
export async function POST() {
  return NextResponse.json(
    { error: 'Automatic agent workflows are unavailable. Use the sample workspace to prepare a draft for review.' },
    { status: 503 },
  )
}
