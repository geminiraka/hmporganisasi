const TOKEN_KEY = 'aksara.token'

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

function apiUrl(path) {
  return `${API_BASE}/api${path}`
}

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* localStorage bisa diblokir di mode privat; sesi tetap jalan di memori. */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* abaikan */
    }
  },
}

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

const GET_CACHE_TTL = 20_000
const getCache = new Map()
const inflight = new Map()

export function invalidateApiCache() {
  getCache.clear()
}

export async function api(path, { method = 'GET', body, auth = true, fresh = false } = {}) {
  const headers = { Accept: 'application/json' }
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  const isGet = method.toUpperCase() === 'GET'
  const cacheKey = `${API_BASE}${path}`

  if (isGet && !fresh) {
    const cached = getCache.get(cacheKey)
    if (cached && Date.now() - cached.at < GET_CACHE_TTL) {
      return cached.data
    }

    const pending = inflight.get(cacheKey)
    if (pending) {
      return pending
    }
  }

  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
  }

  const token = tokenStore.get()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }

  const request = (async () => {
    let response
    try {
      response = await fetch(apiUrl(path), {
        method,
        headers,
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(
        'Server API tidak dapat dihubungi. Periksa koneksi atau konfigurasi VITE_API_BASE_URL.',
        0,
      )
    }

    let payload = null
    const text = await response.text()
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        payload = null
      }
    }

    if (!response.ok) {
      if (response.status === 401 && auth) {
        tokenStore.clear()
        invalidateApiCache()
        window.dispatchEvent(new Event('auth:expired'))
      }

      const contentType = response.headers.get('content-type') || ''
      const isHtml = contentType.includes('text/html')
      const isMissingApi = !payload && (response.status === 404 || isHtml)

      throw new ApiError(
        isMissingApi
          ? `API Laravel tidak ditemukan (${response.status}). Periksa VITE_API_BASE_URL.`
          : payload?.message || `Permintaan tidak dapat diproses (${response.status}).`,
        response.status,
        payload?.errors || {},
      )
    }

    if (!isGet) {
      invalidateApiCache()
    } else {
      getCache.set(cacheKey, { at: Date.now(), data: payload })
    }

    return payload
  })()

  if (isGet) {
    inflight.set(cacheKey, request)
    request.then(
      () => inflight.delete(cacheKey),
      () => inflight.delete(cacheKey),
    )
  }

  return request
}

export function mediaUrl(path) {
  if (!path) return null
  if (/^(https?:|data:|blob:)/.test(path)) return path
  if (path.startsWith('/api/')) return `${API_BASE}${path}`
  return `${API_BASE}/api/media/${path.replace(/^\/+/, '')}`
}

export async function uploadImage(file, kind = 'general') {
  const data = new FormData()
  data.append('file', file)
  data.append('kind', kind)
  return api('/media', { method: 'POST', body: data })
}

export async function uploadVideo(file) {
  const data = new FormData()
  data.append('file', file)
  data.append('kind', 'video')
  return api('/media', { method: 'POST', body: data })
}

export async function downloadFile(path, filename) {
  const token = tokenStore.get()
  const response = await fetch(apiUrl(path), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    let message = 'Berkas tidak dapat diunduh.'
    try {
      const payload = await response.json()
      message = payload?.message || message
    } catch {
      /* biarkan pesan bawaan */
    }
    throw new ApiError(message, response.status)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
