import assert from 'node:assert/strict'
import test from 'node:test'
import { runSupabaseCheck } from '../src/index.js'

const env = {
  SUPABASE_URL: 'https://demo.supabase.co',
  SUPABASE_KEY: 'sb_publishable_test',
}

function response(status = 200) {
  return new Response('{}', { status })
}

test('ok ketika endpoint Supabase merespons', async () => {
  const calls = []

  const result = await runSupabaseCheck(env, async (url, options) => {
    calls.push({ url, options })
    return response(200)
  })

  assert.equal(result.ok, true)
  assert.equal(result.healthy, true)
  assert.equal(calls.length, 2)
  assert.match(calls[0].url, /\/auth\/v1\/health$/)
  assert.match(calls[1].url, /\/storage\/v1\/bucket$/)
  assert.equal(calls[0].options.headers.apikey, env.SUPABASE_KEY)
  assert.equal(calls[0].options.headers.Authorization, `Bearer ${env.SUPABASE_KEY}`)
})

test('tetap ok bila salah satu endpoint gagal', async () => {
  const result = await runSupabaseCheck(env, async (url) =>
    url.endsWith('/auth/v1/health') ? response(200) : response(500),
  )

  assert.equal(result.ok, true)
  assert.equal(result.healthy, false)
  assert.equal(result.checks[0].status, 200)
  assert.equal(result.checks[1].status, 500)
})

test('gagal bila semua endpoint tidak dapat dihubungi', async () => {
  const result = await runSupabaseCheck(env, async () => {
    throw new Error('offline')
  })

  assert.equal(result.ok, false)
  assert.equal(result.healthy, false)
  assert.equal(result.checks[0].error, 'offline')
})

test('menambah query REST dan health API bila variabelnya diatur', async () => {
  const calls = []

  const result = await runSupabaseCheck(
    {
      ...env,
      SUPABASE_SECRET_KEY: 'sb_secret_test',
      APP_HEALTH_URL: 'https://app.test/api/health',
    },
    async (url) => {
      calls.push(url)
      return response(200)
    },
  )

  assert.equal(calls.length, 4)
  assert.equal(result.healthy, true)
  assert.match(calls[2], /\/rest\/v1\/site_settings\?select=id&limit=1$/)
  assert.equal(calls[3], 'https://app.test/api/health')
})

test('gagal tanpa SUPABASE_URL', async () => {
  const result = await runSupabaseCheck({}, async () => response(200))

  assert.equal(result.ok, false)
  assert.match(result.error, /SUPABASE_URL/)
  assert.equal(result.checks.length, 0)
})
