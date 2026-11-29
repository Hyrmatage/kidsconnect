import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { setSessionCookie } from '../../utils/auth'

const registerSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен быть не короче 6 символов'),
  fullName: z.string().min(2, 'Укажите ФИО'),
  phone: z.string().optional(),
  role: z.enum(['PARENT', 'ORGANIZER']).default('PARENT'),
  consentAccepted: z.boolean().refine((v) => v === true, {
    message: 'Необходимо согласие на обработку персональных данных'
  })
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const email = parsed.data.email.trim().toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Пользователь с таким email уже зарегистрирован' })
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10)
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName: parsed.data.fullName.trim(),
      phone: parsed.data.phone?.trim() || null,
      role: parsed.data.role
    },
    select: { id: true, email: true, fullName: true, phone: true, city: true, role: true }
  })

  setSessionCookie(event, user.id, user.role)
  return { user }
})