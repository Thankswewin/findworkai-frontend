import { NextRequest, NextResponse } from 'next/server'
import { accountsConfigured } from '@/lib/account-availability'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  if (!accountsConfigured()) {
    return NextResponse.redirect(new URL('/account-unavailable', request.url))
  }
  const code = request.nextUrl.searchParams.get('code')
  // Only known internal destinations are allowed after exchanging the auth code.
  const destination = request.nextUrl.searchParams.get('next') === '/reset-password'
    ? '/reset-password'
    : '/dashboard'
  if (code) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) return NextResponse.redirect(new URL(destination, request.url))
    } catch {
      // Display a useful retry path without disclosing authentication details.
    }
  }
  return NextResponse.redirect(new URL('/login?authError=callback', request.url))
}
