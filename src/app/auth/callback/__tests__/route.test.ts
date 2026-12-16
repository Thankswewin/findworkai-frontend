/** @jest-environment node */
import { NextRequest } from 'next/server'
import { GET } from '../route'
import { createClient } from '@/lib/supabase/server'

jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }))
const mockCreateClient = jest.mocked(createClient)
const exchangeCode = jest.fn()
const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://accounts.example.invalid'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-public-configuration'
  exchangeCode.mockReset()
  mockCreateClient.mockResolvedValue({ auth: { exchangeCodeForSession: exchangeCode } } as unknown as Awaited<ReturnType<typeof createClient>>)
})

afterAll(() => {
  if (originalUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
  else process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey
})

it('shows availability without constructing a client when accounts are unconfigured', async () => {
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  mockCreateClient.mockClear()
  const response = await GET(new NextRequest('https://findwork.test/auth/callback?code=example'))
  expect(response.headers.get('location')).toBe('https://findwork.test/account-unavailable')
  expect(mockCreateClient).not.toHaveBeenCalled()
})

it('exchanges a code before sending a password reset to its form', async () => {
  exchangeCode.mockResolvedValue({ error: null })
  const response = await GET(new NextRequest('https://findwork.test/auth/callback?code=example&next=/reset-password'))
  expect(exchangeCode).toHaveBeenCalledWith('example')
  expect(response.headers.get('location')).toBe('https://findwork.test/reset-password')
})

it('prevents external redirects after login', async () => {
  exchangeCode.mockResolvedValue({ error: null })
  const response = await GET(new NextRequest('https://findwork.test/auth/callback?code=example&next=https://elsewhere.invalid'))
  expect(response.headers.get('location')).toBe('https://findwork.test/dashboard')
})

it.each(['', '?code=example'])('offers a retry when the callback cannot complete (%s)', async query => {
  exchangeCode.mockResolvedValue({ error: { message: 'expired' } })
  const response = await GET(new NextRequest(`https://findwork.test/auth/callback${query}`))
  expect(response.headers.get('location')).toBe('https://findwork.test/login?authError=callback')
})
