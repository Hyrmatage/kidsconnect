import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'
import { formatClubCard } from '../../../utils/helpers'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['ORGANIZER', 'ADMIN'])
  const clubs = await prisma.club.findMany({
    where: { organizerId: user.id },
    include: {
      category: { include: { parent: true } },
      groups: { include: { schedules: true } },
      reviews: { select: { rating: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  return { clubs: clubs.map((c) => formatClubCard(c)) }
})