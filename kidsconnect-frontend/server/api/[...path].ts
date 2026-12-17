import { createMockApiHandler } from '../utils/mockApiEngine'

const handleMock = createMockApiHandler({ baseUrl: '/' })
let backendDownUntil = 0

export default defineEventHandler(async (event) => {
  const reqUrl = getRequestURL(event)
  const pathWithQuery = reqUrl.pathname + reqUrl.search
  const method = getMethod(event).toUpperCase()
  const rawBody = !['GET', 'HEAD'].includes(method) ? await readRawBody(event, 'utf8') : undefined
  const backendUrl = (process.env.NUXT_BACKEND_URL || 'http://127.0.0.1:4000').replace('localhost', '127.0.0.1').replace(/\/+$/, '')

  if (Date.now() >= backendDownUntil) {
    try {
      const inc = getRequestHeaders(event)
      const headers: Record<string, string> = {}
      if (inc['content-type']) headers['content-type'] = inc['content-type']
      if (inc['cookie']) headers['cookie'] = inc['cookie']
      if (inc['authorization']) headers['authorization'] = inc['authorization']
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 500)
      const resp = await fetch(`${backendUrl}${pathWithQuery}`, { method, headers, body: rawBody, signal: ctrl.signal })
      clearTimeout(t)
      if (resp.status < 500 && !(resp.status === 404 && reqUrl.pathname.startsWith('/api/admin/'))) {
        setResponseStatus(event, resp.status)
        const ct = resp.headers.get('content-type')
        if (ct) setResponseHeader(event, 'content-type', ct)
        const cookies = typeof (resp.headers as any).getSetCookie === 'function' ? (resp.headers as any).getSetCookie() : (resp.headers.get('set-cookie') ? [resp.headers.get('set-cookie')] : [])
        for (const c of cookies) if (c) appendResponseHeader(event, 'set-cookie', c)
        const text = await resp.text()
        try { return JSON.parse(text) } catch { return text }
      }
      if (resp.status >= 500) backendDownUntil = Date.now() + 10000
    } catch { backendDownUntil = Date.now() + 10000 }
  }

  let parsed: any = {}
  if (rawBody) { try { parsed = JSON.parse(rawBody) } catch { parsed = {} } }
  const mockRes = handleMock(method, pathWithQuery, parsed)
  setResponseStatus(event, mockRes.status)
  return mockRes.body
})