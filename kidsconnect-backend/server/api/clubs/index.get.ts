import { prisma } from '../../utils/prisma'
import { getSessionUser } from '../../utils/auth'
import { formatClubCard, normalizeCity } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.trim() : ''
  const pricing = typeof query.pricing === 'string' ? query.pricing : 'all'
  const age = query.age ? Number(query.age) : null
  const gender = typeof query.gender === 'string' ? query.gender.toUpperCase() : ''
  const categoryId = query.categoryId ? Number(query.categoryId) : null
  const day = typeof query.day === 'string' ? query.day.trim() : ''
  const timeOfDay = typeof query.timeOfDay === 'string' ? query.timeOfDay : ''
  const rawCity = typeof query.city === 'string' ? query.city : ''
  const city = rawCity && rawCity !== 'all' ? normalizeCity(rawCity) : ''
  const sort = typeof query.sort === 'string' ? query.sort : 'default'

  const userLat = query.lat ? Number(query.lat) : null
  const userLng = query.lng ? Number(query.lng) : null
  const userCoords =
    userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)
      ? { lat: userLat, lng: userLng }
      : null

  const where: any = {}

  if (city) {
    where.city = { contains: city, mode: 'insensitive' }
  }

  if (q) { 
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { address: { contains: q, mode: 'insensitive' } },
      { venueName: { contains: q, mode: 'insensitive' } },
      { hashtag: { contains: q, mode: 'insensitive' } }
    ]
  }

  if (pricing === 'free') where.isFree = true
  if (pricing === 'paid') where.isFree = false

  if (age && !Number.isNaN(age)) {
    where.ageMin = { lte: age }
    where.ageMax = { gte: age }
  }

  if (gender === 'MALE' || gender === 'FEMALE') {
    where.genderAllowed = { in: ['ANY', gender] }
  }

  if (categoryId && !Number.isNaN(categoryId)) {
    const childCats = await prisma.category.findMany({
      where: { parentId: categoryId },
      select: { id: true }
    })
    where.categoryId = { in: [categoryId, ...childCats.map((c) => c.id)] }
  }

  if (day || timeOfDay) {
  const schedWhere: Record<string, any> = {}
  if (day) schedWhere.daysOfWeek = { has: day }
  if (timeOfDay === 'morning') schedWhere.startTime = { lt: '12:00' }
  else if (timeOfDay === 'afternoon') schedWhere.startTime = { gte: '12:00', lt: '17:00' }
  else if (timeOfDay === 'evening') schedWhere.startTime = { gte: '17:00' }

  where.groups = {
    some: { schedules: { some: schedWhere } }
  }
}

  const user = await getSessionUser(event)
  const [clubs, favorites] = await Promise.all([
    prisma.club.findMany({
      where,
      include: {
        category: { include: { parent: true } },
        groups: { include: { schedules: true } },
        reviews: { select: { rating: true } }
      },
      orderBy: [{ categoryId: 'asc' }, { id: 'asc' }]
    }),
    user
      ? prisma.favorite.findMany({ where: { userId: user.id }, select: { clubId: true } })
      : Promise.resolve([])
  ])

  const favSet = new Set(favorites.map((f) => f.clubId))
  let items = clubs.map((c) => formatClubCard(c, favSet, userCoords))

  if (sort === 'distance' && userCoords) {
    items = items.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999))
  }

  return { total: items.length, clubs: items }
})