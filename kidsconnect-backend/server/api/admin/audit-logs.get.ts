import { readAuditLogs } from '../../utils/audit'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const q = String(query.q || '').trim().toLowerCase()
  let logs = readAuditLogs(200)
  if (q) {
    logs = logs.filter((l) => [l.action, l.entity, l.actorEmail, l.details].join(' ').toLowerCase().includes(q))
  }
  return { logs }
})