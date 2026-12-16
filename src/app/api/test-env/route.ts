import { NextResponse } from 'next/server'

export async function GET() {
  // Public diagnostics must never return credential prefixes or lengths.
  return NextResponse.json({ error: 'This diagnostic endpoint is unavailable.' }, { status: 404 })
}
