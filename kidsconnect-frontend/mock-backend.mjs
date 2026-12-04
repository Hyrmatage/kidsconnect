import http from 'node:http'
import { createMockApiHandler } from './app/utils/mockApiEngine.mjs'

const PORT = Number(process.env.PORT || 4000)
const handleMock = createMockApiHandler({ baseUrl: '/' })

const server = http.createServer((req, res) => {
  const origin = req.headers.origin || 'http://localhost:3000'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  let raw = ''
  req.on('data', (chunk) => { raw += chunk })
  req.on('end', () => {
    let body = {}
    if (raw) {
      try { body = JSON.parse(raw) } catch { body = {} }
    }
    const result = handleMock(req.method || 'GET', req.url || '/', body)
    res.writeHead(result.status, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(result.body))
  })
})

server.listen(PORT, () => {
  console.log(`[KidsConnect Mock Backend] Running on http://localhost:${PORT} (no PostgreSQL required)`)
})