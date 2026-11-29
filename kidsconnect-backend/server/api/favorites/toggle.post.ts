import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const parsed = z.object({ clubId: z.number().int().positive() }).safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID кружка' })
  }

  const key = { userId: user.id, clubId: parsed.data.clubId }
  const existing = await prisma.favorite.findUnique({ where: { userId_clubId: key } })
  if (existing) {
    await prisma.favorite.delete({ where: { userId_clubId: key } })
    return { isFavorite: false }
  }

  await prisma.favorite.create({ data: key })
  return { isFavorite: true }
})