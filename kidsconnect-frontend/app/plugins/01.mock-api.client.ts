import { createMockApiHandler } from '~/utils/mockApiEngine.mjs'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const baseUrl = config.app.baseURL || '/'
  const handleMock = createMockApiHandler({ baseUrl, storage: window.localStorage })

  const host = window.location.hostname
  let useMockOnly =
    host.endsWith('github.io') ||
    host.endsWith('netlify.app') ||
    host.endsWith('vercel.app') ||
    window.location.protocol === 'file:'

  const nativeFetch = globalThis.fetch.bind(globalThis)
  const originalDollarFetch = globalThis.$fetch as any

  async function buildMockResponse(parsedUrl: URL, apiIdx: number, input: RequestInfo | URL, init?: RequestInit) {
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase()
    let parsedBody: any = {}
    const rawBody = init?.body
    if (typeof rawBody === 'string' && rawBody.trim()) {
      try {
        parsedBody = JSON.parse(rawBody)
      } catch {
        parsedBody = {}
      }
    } else if (rawBody && typeof rawBody === 'object' && !(rawBody instanceof FormData)) {
      parsedBody = rawBody
    }

    const apiPath = parsedUrl.pathname.slice(apiIdx) + parsedUrl.search
    const res = handleMock(method, apiPath, parsedBody)
    return new Response(JSON.stringify(res.body), {
      status: res.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    })
  }

  const hybridFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url

    let parsedUrl: URL
    try {
      parsedUrl = new URL(rawUrl, window.location.origin)
    } catch {
      return nativeFetch(input, init)
    }

    const apiIdx = parsedUrl.pathname.indexOf('/api/')
    if (apiIdx === -1) {
      return nativeFetch(input, init)
    }

    if (useMockOnly) {
      return buildMockResponse(parsedUrl, apiIdx, input, init)
    }

    try {
      const resp = await nativeFetch(input, init)
      const ct = resp.headers.get('content-type') || ''
      if (resp.status >= 500 || !ct.includes('application/json')) {
        useMockOnly = true
        return buildMockResponse(parsedUrl, apiIdx, input, init)
      }
      return resp
    } catch {
      useMockOnly = true
      return buildMockResponse(parsedUrl, apiIdx, input, init)
    }
  }

  globalThis.fetch = hybridFetch as typeof fetch
  if (originalDollarFetch && typeof originalDollarFetch.create === 'function') {
    globalThis.$fetch = originalDollarFetch.create({ fetch: hybridFetch as typeof fetch })
  }
})