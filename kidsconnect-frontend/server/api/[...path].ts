import { createMockApiHandler } from '../utils/mockApiEngine'

const handleMock = createMockApiHandler({ baseUrl: '/' })
let backendDownUntil = 0

export default defineEventHandler(async (event) => {
  const reqUrl = getRequestURL(event)
  const pathWithQuery = reqUrl.pathname + reqUrl.search
  const method = getMethod(event).toUpperCase()
  const hasBody = !['GET', 'HEAD'].includes(method)
  const rawBody = hasBody ? await readRawBody(event, 'utf8') : undefined

  const backendUrl = (process.env.NUXT_BACKEND_URL || 'http://127.0.0.1:4000')
    .replace('localhost', '127.0.0.1')
    .replace(/\/+$/, '')

  if (Date.now() >= backendDownUntil) {
    try {
      const incoming = getRequestHeaders(event)
      const headers: Record<string, string> = {}
      if (incoming['content-type']) headers['content-type'] = incoming['content-type']
      if (incoming['cookie']) headers['cookie'] = incoming['cookie']
      if (incoming['authorization']) headers['authorization'] = incoming['authorization']

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 500)

      const resp = await fetch(`${backendUrl}${pathWithQuery}`, {
        method,
        headers,
        body: rawBody,
        signal: controller.signal
      })
      clearTimeout(timer)

      if (resp.status < 500) {
        setResponseStatus(event, resp.status)
        const ct = resp.headers.get('content-type')
        if (ct) setResponseHeader(event, 'content-type', ct)

        const setCookies = typeof (resp.headers as any).getSetCookie === 'function'
          ? (resp.headers as any).getSetCookie()
          : (resp.headers.get('set-cookie') ? [resp.headers.get('set-cookie')] : [])
        for (const c of setCookies) {
          if (c) appendResponseHeader(event, 'set-cookie', c)
        }

        const text = await resp.text()
        try {
          return JSON.parse(text)
        } catch {
          return text
        }
      }
      backendDownUntil = Date.now() + 10000
    } catch {
      backendDownUntil = Date.now() + 10000
    }
  }

  let parsedBody: any = {}
  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody)
    } catch {
      parsedBody = {}
    }
  }

  const mockRes = handleMock(method, pathWithQuery, parsedBody)
  setResponseStatus(event, mockRes.status)
  return mockRes.body
})