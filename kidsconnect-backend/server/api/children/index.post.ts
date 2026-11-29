import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { calcAge } from '../../utils/helpers'

const childSchema = z.object({
  name: z.string().min(2, 'Укажите имя ребёнка'),
  birthDate: z.string().min(4, 'Укажите дату рождения'),
  gender: z.enum(['ANY', 'MALE', 'FEMALE']).default('ANY'),
  interestIds: z.array(z.number().int().positive()).default([]),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const parsed = childSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const child = await prisma.child.create({
    data: {
      parentId: user.id,
      name: parsed.data.name.trim(),
      birthDate: new Date(parsed.data.birthDate),
      gender: parsed.data.gender,
      lat: parsed.data.lat ?? 52.275,
      lng: parsed.data.lng ?? 104.289,
      interests: {
        create: parsed.data.interestIds.map((categoryId) => ({ categoryId }))
      }
    },
    include: { interests: { include: { category: true } } }
  })

  return {
    child: {
      ...child,
      age: calcAge(child.birthDate),
      interests: child.interests.map((i) => ({ id: i.category.id, name: i.category.name, slug: i.category.slug }))
    }
  }
})