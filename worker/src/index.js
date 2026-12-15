const DEFAULT_TABLE = 'site_settings'

function baseUrl(env) {
  return String(env.SUPABASE_URL || '').replace(/\/+$/, '')
}

function supabaseKey(env) {
  return env.SUPABASE_KEY || env.SUPABASE_ANON_KEY || ''
}

function isLegacyJwt(key) {
  return String(key).split('.').length === 3
}

function supabaseHeaders(env) {
  const headers = { Accept: 'application/json' }
  const key = supabaseKey(env)

  if (key) {
    headers.apikey = key

    if (isLegacyJwt(key)) {
      headers.Authorization = `Bearer ${key}`
    }
  }

  return headers
}

function secretHeaders(key) {
  const headers = {
    Accept: 'application/json',
    apikey: key,
    Prefer: 'count=none',
  }

  if (isLegacyJwt(key)) {
    headers.Authorization = `Bearer ${key}`
  }

  return headers
}

async function check(url, options, fetchImpl) {
  const started = Date.now()

  try {
    const response = await fetchImpl(url, options)
    let body = ''

    try {
      body = (await response.text()).slice(0, 180)
    } catch {
      body = ''
    }

    return {
      ok: response.ok,
      status: response.status,
      ms: Date.now() - started,
      url,
      body,
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      ms: Date.now() - started,
      url,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

export async function runSupabaseCheck(env, fetchImpl = fetch) {
  const base = baseUrl(env)

  if (!base) {
    return {
      ok: false,
      healthy: false,
      checkedAt: new Date().toISOString(),
      error: 'SUPABASE_URL belum diatur.',
      checks: [],
    }
  }

  const headers = supabaseHeaders(env)
  const checks = [
    await check(`${base}/auth/v1/health`, { method: 'GET', headers }, fetchImpl),
    await check(`${base}/storage/v1/bucket`, { method: 'GET', headers }, fetchImpl),
  ]

  if (env.SUPABASE_SECRET_KEY) {
    const table = env.SUPABASE_TABLE || DEFAULT_TABLE
    checks.push(
      await check(
        `${base}/rest/v1/${table}?select=id&limit=1`,
        {
          method: 'GET',
          headers: secretHeaders(env.SUPABASE_SECRET_KEY),
        },
        fetchImpl,
      ),
    )
  }

  if (env.APP_HEALTH_URL) {
    checks.push(
      await check(
        env.APP_HEALTH_URL,
        { method: 'GET', headers: { Accept: 'application/json' } },
        fetchImpl,
      ),
    )
  }

  return {
    ok: checks.some((item) => item.ok),
    healthy: checks.every((item) => item.ok),
    checkedAt: new Date().toISOString(),
    checks,
  }
}

export default {
  async scheduled(controller, env, ctx) {
    const result = await runSupabaseCheck(env)

    console.log(JSON.stringify({ event: 'supabase-keepalive', ...result }))

    if (!result.ok) {
      console.error('Semua pemeriksaan Supabase gagal. Proyek mungkin sedang paused.')
    } else if (!result.healthy) {
      console.warn('Sebagian pemeriksaan Supabase gagal, tetapi proyek masih merespons.')
    }
  },

  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Metode tidak didukung.', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      })
    }

    const result = await runSupabaseCheck(env)
    const body = JSON.stringify(result, null, 2)

    return new Response(request.method === 'HEAD' ? null : body, {
      status: result.ok ? 200 : 503,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    })
  },
}
