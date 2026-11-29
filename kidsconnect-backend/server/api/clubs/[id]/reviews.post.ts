import { z } from 'zod'
import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string().min(5, 'Отзыв должен содержать минимум 5 символов').max(1500)
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const clubId = Number(getRouterParam(event, 'id'))
  if (!clubId || Number.isNaN(clubId)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID кружка' })
  }

  const body = await readBody(event)
  const parsed = reviewSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const club = await prisma.club.findUnique({ where: { id: clubId } })
  if (!club) {
    throw createError({ statusCode: 404, statusMessage: 'Кружок не найден' })
  }

  const review = await prisma.review.upsert({
    where: { clubId_userId: { clubId, userId: user.id } },
    update: { rating: parsed.data.rating, text: parsed.data.text.trim() },
    create: { clubId, userId: user.id, rating: parsed.data.rating, text: parsed.data.text.trim() },
    include: { user: { select: { id: true, fullName: true } } }
  })

  return { review }
})