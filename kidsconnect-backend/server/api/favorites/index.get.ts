import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { formatClubCard } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const favs = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: {
      club: {
        include: {
          category: { include: { parent: true } },
          groups: { include: { schedules: true } },
          reviews: { select: { rating: true } }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  const favSet = new Set(favs.map((f) => f.clubId))
  return {
    clubs: favs.map((f) => formatClubCard(f.club, favSet))
  }
}) 