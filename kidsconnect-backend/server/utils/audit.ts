import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const LOG_DIR = resolve(process.cwd(), 'logs')
const LOG_FILE = resolve(LOG_DIR, 'audit.log')

export interface AuditEntry {
  id: number
  timestamp: string
  level: 'INFO' | 'WARN' | 'ERROR'
  action: string
  entity: string
  actorEmail: string
  actorRole: string
  details: string
}

export function writeAuditLog(entry: Omit<AuditEntry, 'id' | 'timestamp'>) {
  try {
    if (!existsSync(LOG_DIR)) mkdirSync(LOG_DIR, { recursive: true })
    const row: AuditEntry = { id: Date.now(), timestamp: new Date().toISOString(), ...entry }
    appendFileSync(LOG_FILE, JSON.stringify(row) + '\n', 'utf8')
  } catch (err) {
    console.error('[AuditLog] Failed to write:', err)
  }
}

export function readAuditLogs(limit = 200): AuditEntry[] {
  if (!existsSync(LOG_FILE)) return []
  return readFileSync(LOG_FILE, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => { try { return JSON.parse(line) } catch { return null } })
    .filter(Boolean)
    .reverse()
    .slice(0, limit)
}