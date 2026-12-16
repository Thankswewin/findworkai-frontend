import type { NextRequest } from 'next/server'

/** Cookie-authenticated generation requires the browser's same-origin POST. */
export function hasSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    const originUrl = new URL(origin)
    if (!['http:', 'https:'].includes(originUrl.protocol) || originUrl.origin !== origin) return false
    // Next can construct nextUrl with the server's bind address (0.0.0.0).
    // Host is the requested authority visible to the browser and includes
    // non-default ports. Do not trust a caller's forwarded-host override.
    const host = request.headers.get('host') ?? request.nextUrl.host
    const target = new URL(`${originUrl.protocol}//${host}`)
    return originUrl.host === target.host
  } catch {
    return false
  }
}
