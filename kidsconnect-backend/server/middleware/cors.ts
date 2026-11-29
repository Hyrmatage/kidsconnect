export default defineEventHandler((event) => {
  const origin = event.node.req.headers.origin || 'http://localhost:3000'
  event.node.res.setHeader('Access-Control-Allow-Origin', origin)
  event.node.res.setHeader('Access-Control-Allow-Credentials', 'true')
  event.node.res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS')
  event.node.res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (event.node.req.method === 'OPTIONS') {
    event.node.res.statusCode = 204
    event.node.res.end()
    return ''
  }
})