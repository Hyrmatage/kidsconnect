import { prisma } from '../../utils/prisma'
import { haversineKm, normalizeCity } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.trim() : ''
  const pricing = typeof query.pricing === 'string' ? query.pricing : 'all'
  const age = query.age ? Number(query.age) : null
  const categoryId = query.categoryId ? Number(query.categoryId) : null
  const rawCity = typeof query.city === 'string' ? query.city : ''
  const city = rawCity && rawCity !== 'all' ? normalizeCity(rawCity) : ''

  const userLat = query.lat ? Number(query.lat) : null
  const userLng = query.lng ? Number(query.lng) : null
  const hasCoords =
    userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)

  const where: any = {}
  if (city) where.city = { contains: city, mode: 'insensitive' }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { address: { contains: q, mode: 'insensitive' } },
      { venueName: { contains: q, mode: 'insensitive' } }
    ]
  }
  if (pricing === 'free') where.isFree = true
  if (pricing === 'paid') where.isFree = false
  if (age && !Number.isNaN(age)) {
    where.ageMin = { lte: age }
    where.ageMax = { gte: age } 
  }
  if (categoryId && !Number.isNaN(categoryId)) {
    const childCats = await prisma.category.findMany({
      where: { parentId: categoryId },
      select: { id: true }
    })
    where.categoryId = { in: [categoryId, ...childCats.map((c) => c.id)] }
  }

  const clubs = await prisma.club.findMany({
    where,
    include: {
      category: { select: { id: true, name: true } },
      reviews: { select: { rating: true } }
    },
    orderBy: { id: 'asc' }
  })

  let markers = clubs.map((c) => {
    const avgRating = c.reviews.length
      ? Math.round((c.reviews.reduce((a, b) => a + b.rating, 0) / c.reviews.length) * 10) / 10
      : null
    const distanceKm = hasCoords ? haversineKm(userLat!, userLng!, c.lat, c.lng) : null
    return {
      id: c.id,
      title: c.title,
      hashtag: c.hashtag,
      categoryName: c.category.name,
      city: normalizeCity(c.city),
      ageMin: c.ageMin,
      ageMax: c.ageMax,
      isFree: c.isFree,
      firstFree: c.firstFree,
      priceAmount: c.priceAmount,
      priceUnit: c.priceUnit,
      address: c.address,
      venueName: c.venueName,
      lat: c.lat,
      lng: c.lng,
      avgRating,
      distanceKm
    }
  })

  if (hasCoords) {
    markers = markers.sort((a, b) => (a.distanceKm ?? 99999) - (b.distanceKm ?? 99999))
  }

  return { markers }
})