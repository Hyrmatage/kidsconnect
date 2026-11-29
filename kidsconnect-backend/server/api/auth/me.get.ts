import { prisma } from '../../utils/prisma'
import { getSessionUser } from '../../utils/auth'
import { calcAge } from '../../utils/helpers' 

export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) {
    return { user: null, children: [], unreadNotifications: 0 }
  }

  const [children, unreadNotifications] = await Promise.all([
    prisma.child.findMany({
      where: { parentId: user.id },
      include: { interests: { include: { category: true } } },
      orderBy: { id: 'asc' }
    }),
    prisma.notification.count({
      where: { userId: user.id, isRead: false }
    })
  ])

  return {
    user,
    unreadNotifications,
    children: children.map((c) => ({
      id: c.id,
      name: c.name,
      birthDate: c.birthDate,
      age: calcAge(c.birthDate),
      gender: c.gender,
      lat: c.lat,
      lng: c.lng,
      interests: c.interests.map((i) => ({
        id: i.category.id,
        name: i.category.name,
        slug: i.category.slug
      }))
    }))
  }
})