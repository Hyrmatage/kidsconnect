import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { calcAge } from '../../utils/helpers'

const updateChildSchema = z.object({
  name: z.string().min(2).optional(),
  birthDate: z.string().optional(),
  gender: z.enum(['ANY', 'MALE', 'FEMALE']).optional(),
  interestIds: z.array(z.number().int().positive()).optional() 
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const existing = await prisma.child.findFirst({ where: { id, parentId: user.id } })
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Профиль ребёнка не найден' })
  }

  const body = await readBody(event)
  const parsed = updateChildSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const child = await prisma.$transaction(async (tx) => {
    if (parsed.data.interestIds) {
      await tx.childInterest.deleteMany({ where: { childId: id } })
      if (parsed.data.interestIds.length) {
        await tx.childInterest.createMany({
          data: parsed.data.interestIds.map((categoryId) => ({ childId: id, categoryId }))
        })
      }
    }

    return tx.child.update({
      where: { id },
      data: {
        name: parsed.data.name?.trim(),
        birthDate: parsed.data.birthDate ? new Date(parsed.data.birthDate) : undefined,
        gender: parsed.data.gender
      },
      include: { interests: { include: { category: true } } }
    })
  })

  return {
    child: {
      ...child,
      age: calcAge(child.birthDate),
      interests: child.interests.map((i) => ({ id: i.category.id, name: i.category.name, slug: i.category.slug }))
    }
  }
})