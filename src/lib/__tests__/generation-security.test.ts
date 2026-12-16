/** @jest-environment node */
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/generate/route'
import { POST as legacyPost } from '@/app/api/ai-agent/route'
import { GET as diagnosticGet } from '@/app/api/test-env/route'
import { createClient } from '@/lib/supabase/server'
import { accountsConfigured } from '@/lib/account-availability'
import { rateLimit } from '@/lib/rate-limit'
import { generateWithOpenRouter, generateWithMultipleModels } from '@/lib/openrouter'
import { middleware } from '@/middleware'
import { hasSameOrigin } from '@/lib/request-origin'

jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }))
jest.mock('@/lib/account-availability', () => ({ accountsConfigured: jest.fn() }))

const fetchMock = jest.mocked(global.fetch)
const configuredMock = jest.mocked(accountsConfigured)
const clientMock = jest.mocked(createClient)
const getUser = jest.fn()
const limiter = rateLimit({ interval: 60_000, uniqueTokenPerInterval: 20 })
const originalKey = process.env.OPENROUTER_API_KEY
const originalModel = process.env.OPENROUTER_MODEL

function request(body: unknown = { prompt: 'Write a draft.' }, origin = 'http://localhost:3000') {
  return new NextRequest('http://localhost:3000/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify(body),
  })
}

beforeEach(() => {
  jest.clearAllMocks()
  limiter.reset()
  process.env.OPENROUTER_API_KEY = 'test-server-credential'
  process.env.OPENROUTER_MODEL = 'test/server-model'
  configuredMock.mockReturnValue(true)
  clientMock.mockResolvedValue({ auth: { getUser } } as never)
  getUser.mockResolvedValue({ data: { user: { id: 'test-user' } }, error: null })
})

afterAll(() => {
  if (originalKey === undefined) delete process.env.OPENROUTER_API_KEY
  else process.env.OPENROUTER_API_KEY = originalKey
  if (originalModel === undefined) delete process.env.OPENROUTER_MODEL
  else process.env.OPENROUTER_MODEL = originalModel
})

test('unconfigured generation returns 503 before auth or provider calls', async () => {
  delete process.env.OPENROUTER_API_KEY
  const response = await POST(request())
  expect(response.status).toBe(503)
  expect(await response.json()).toEqual({ error: expect.stringContaining('not available') })
  expect(clientMock).not.toHaveBeenCalled()
  expect(fetchMock).not.toHaveBeenCalled()
})

test('missing accounts, untrusted origins and signed-out visitors cannot generate', async () => {
  configuredMock.mockReturnValue(false)
  expect((await POST(request())).status).toBe(503)
  configuredMock.mockReturnValue(true)
  expect((await POST(request(undefined, 'https://other.example'))).status).toBe(403)
  getUser.mockResolvedValue({ data: { user: null }, error: null })
  expect((await POST(request())).status).toBe(401)
  expect(fetchMock).not.toHaveBeenCalled()
})

test('invalid prompts and token limits fail without calling the provider', async () => {
  expect((await POST(request({ prompt: '' }))).status).toBe(400)
  expect((await POST(request({ prompt: 'a'.repeat(16001) }))).status).toBe(400)
  expect((await POST(request({ prompt: 'Hi', options: { max_tokens: 4001 } }))).status).toBe(400)
  expect(fetchMock).not.toHaveBeenCalled()
})

test('only server credentials and the configured model reach the mocked provider', async () => {
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: 'A draft for review.' } }] })))
  const response = await POST(request({ prompt: 'Draft', apiKey: 'caller-value', model: 'caller/model' }))
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ content: 'A draft for review.' })
  const options = fetchMock.mock.calls[0][1]!
  expect(options.headers).toEqual(expect.objectContaining({ Authorization: 'Bearer test-server-credential' }))
  expect(JSON.parse(options.body as string)).toEqual(expect.objectContaining({ model: 'test/server-model', max_tokens: 2000, stream: false }))
  expect(JSON.stringify(options)).not.toContain('caller-value')
})

test('provider failures return a generic error and requests are rate limited', async () => {
  fetchMock.mockResolvedValue(new Response('private provider error', { status: 500 }))
  for (let i = 0; i < 5; i++) {
    const response = await POST(request())
    expect(response.status).toBe(502)
    expect(await response.text()).not.toContain('private provider error')
  }
  expect((await POST(request())).status).toBe(429)
  expect(fetchMock).toHaveBeenCalledTimes(5)
})

test('browser adapter never sends legacy credentials or opens a provider connection', async () => {
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ content: 'Draft' })))
  expect(await generateWithOpenRouter('Draft', 'legacy/model', 'legacy-browser-value')).toBe('Draft')
  expect(fetchMock).toHaveBeenCalledWith('/api/generate', expect.any(Object))
  expect(JSON.stringify(fetchMock.mock.calls)).not.toContain('legacy-browser-value')
})

test('legacy model comparison fails honestly without extra provider requests', async () => {
  await expect(generateWithMultipleModels('Draft', ['a', 'b'], '')).rejects.toThrow('Model comparison is unavailable')
  expect(fetchMock).not.toHaveBeenCalled()
})

test('production middleware accepts only same-origin generation without weakening adjacent routes', async () => {
  const nodeEnvironment = jest.replaceProperty(process.env, 'NODE_ENV', 'production')
  try {
    expect((await middleware(request())).headers.get('x-middleware-next')).toBe('1')
    expect((await middleware(request(undefined, 'https://other.example'))).status).toBe(403)
    const noOrigin = request()
    noOrigin.headers.delete('origin')
    expect((await middleware(noOrigin)).status).toBe(403)
    expect((await POST(noOrigin)).status).toBe(403)
    const adjacent = new NextRequest('http://localhost:3000/api/generate/other', {
      method: 'POST', headers: { Origin: 'http://localhost:3000' },
    })
    expect((await middleware(adjacent)).status).toBe(403)
  } finally {
    nodeEnvironment.restore()
  }
})

test('origin check uses the browser-facing Host when Next binds all interfaces', () => {
  const boundRequest = new NextRequest('http://0.0.0.0:3000/api/generate', {
    method: 'POST', headers: { Host: 'localhost:3000', Origin: 'http://localhost:3000' },
  })
  expect(hasSameOrigin(boundRequest)).toBe(true)
  boundRequest.headers.set('origin', 'http://localhost:3001')
  expect(hasSameOrigin(boundRequest)).toBe(false)
  boundRequest.headers.set('origin', 'https://attacker.example')
  boundRequest.headers.set('x-forwarded-host', 'attacker.example')
  expect(hasSameOrigin(boundRequest)).toBe(false)
})

test('retired endpoints do not reveal configuration, history, or call providers', async () => {
  expect((await legacyPost()).status).toBe(503)
  expect((await diagnosticGet()).status).toBe(404)
  expect(fetchMock).not.toHaveBeenCalled()
})
