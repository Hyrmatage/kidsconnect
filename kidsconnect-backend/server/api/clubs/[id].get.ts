import { prisma } from '../../utils/prisma'
import { getSessionUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!id || Number.isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID кружка' })
  }

  const user = await getSessionUser(event)
  const club = await prisma.club.findUnique({
    where: { id },
    include: {
      category: { include: { parent: true } },
      organizer: { select: { id: true, fullName: true, phone: true, email: true } },
      groups: { include: { schedules: true }, orderBy: { id: 'asc' } },
      programLevels: { orderBy: { sortOrder: 'asc' } },
      reviews: {
        include: { user: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  if (!club) {
    throw createError({ statusCode: 404, statusMessage: 'Кружок не найден' })
  }

  const favorite = user
    ? await prisma.favorite.findUnique({
        where: { userId_clubId: { userId: user.id, clubId: id } }
      })
    : null

  const avgRating = club.reviews.length
    ? Math.round((club.reviews.reduce((a, b) => a + b.rating, 0) / club.reviews.length) * 10) / 10
    : null

  return {
    club: {
      ...club,
      avgRating,
      reviewsCount: club.reviews.length,
      isFavorite: Boolean(favorite)
    }
  }
})