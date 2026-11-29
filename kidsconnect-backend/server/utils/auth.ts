import crypto from 'node:crypto'
import type { H3Event } from 'h3'
import { prisma } from './prisma'

const COOKIE_NAME = 'kc_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 дней

interface SessionPayload {
  userId: number
  role: 'PARENT' | 'ORGANIZER' | 'ADMIN'
  exp: number
}

function getSecret(): string {
  const config = useRuntimeConfig()
  return String(config.jwtSecret || 'kidsconnect-dev-secret')
}

function sign(data: string): string {
  return crypto.createHmac('sha256', getSecret()).update(data).digest('base64url')
}

export function createSessionToken(userId: number, role: 'PARENT' | 'ORGANIZER' | 'ADMIN'): string {
  const payload: SessionPayload = {
    userId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${encoded}.${sign(encoded)}`
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null 
  const [encoded, signature] = parts
  if (!encoded || !signature) return null
  const expected = sign(encoded)
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!payload.userId || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function setSessionCookie(event: H3Event, userId: number, role: 'PARENT' | 'ORGANIZER' | 'ADMIN') {
  const token = createSessionToken(userId, role)
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
    secure: process.env.NODE_ENV === 'production'
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export async function getSessionUser(event: H3Event) {
  const token = getCookie(event, COOKIE_NAME)
  if (!token) return null
  const payload = verifySessionToken(token)
  if (!payload) return null

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      city: true,
      role: true,
      createdAt: true
    }
  })
}

export async function requireUser(event: H3Event, roles?: Array<'PARENT' | 'ORGANIZER' | 'ADMIN'>) {
  const user = await getSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Требуется авторизация' })
  }
  if (roles && !roles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Недостаточно прав для этого действия' })
  }
  return user
}