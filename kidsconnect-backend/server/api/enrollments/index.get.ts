import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'
import { calcAge } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const where =
    user.role === 'ORGANIZER'
      ? { group: { club: { organizerId: user.id } } }
      : { userId: user.id }

  const enrollments = await prisma.enrollment.findMany({
    where,
    include: {
      user: { select: { id: true, fullName: true, email: true, phone: true } },
      child: true,
      schedule: true,
      group: {
        include: {
          club: {
            select: { 
              id: true,
              title: true,
              venueName: true,
              address: true,
              isFree: true,
              priceAmount: true,
              priceUnit: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return {
    enrollments: enrollments.map((e) => ({
      ...e,
      child: {
        ...e.child,
        age: calcAge(e.child.birthDate)
      }
    }))
  }
})