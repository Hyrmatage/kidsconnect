import { prisma } from '../utils/prisma'
import { getSessionUser } from '../utils/auth'
import { calcAge, formatClubCard, haversineKm, normalizeCity } from '../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const user = await getSessionUser(event)

  const rawCity = typeof query.city === 'string' ? query.city : ''
  const city = rawCity && rawCity !== 'all' ? normalizeCity(rawCity) : ''
  const reqLat = query.lat ? Number(query.lat) : null
  const reqLng = query.lng ? Number(query.lng) : null

  let targetAge: number | null = query.age ? Number(query.age) : null
  let targetGender: string = typeof query.gender === 'string' ? query.gender.toUpperCase() : 'ANY'
  let interestIds: number[] =
    typeof query.interestIds === 'string' && query.interestIds
      ? query.interestIds.split(',').map(Number).filter((n) => !Number.isNaN(n))
      : []
  let homeLat: number | null = reqLat && !Number.isNaN(reqLat) ? reqLat : null
  let homeLng: number | null = reqLng && !Number.isNaN(reqLng) ? reqLng : null
  let activeChild: any = null

  if (user) {
    const childId = query.childId ? Number(query.childId) : null
    const child = await prisma.child.findFirst({
      where: childId ? { id: childId, parentId: user.id } : { parentId: user.id },
      include: { interests: { include: { category: true } } },
      orderBy: { id: 'asc' }
    })

    if (child) { 
      targetAge = calcAge(child.birthDate)
      targetGender = child.gender
      interestIds = child.interests.map((i) => i.categoryId)
      if (homeLat === null && child.lat !== null) homeLat = child.lat
      if (homeLng === null && child.lng !== null) homeLng = child.lng
      activeChild = {
        id: child.id,
        name: child.name,
        age: targetAge,
        gender: child.gender,
        interests: child.interests.map((i) => ({ id: i.category.id, name: i.category.name }))
      }
    }
  }

  const clubs = await prisma.club.findMany({
    where: {
      ...(city ? { city: { contains: city, mode: 'insensitive' } } : {}),
      ...(targetAge !== null ? { ageMin: { lte: targetAge }, ageMax: { gte: targetAge } } : {}),
      ...(targetGender === 'MALE' || targetGender === 'FEMALE'
        ? { genderAllowed: { in: ['ANY', targetGender as any] } }
        : {})
    },
    include: {
      category: { include: { parent: true } },
      groups: { include: { schedules: true } },
      reviews: { select: { rating: true } }
    }
  })

  const interestSet = new Set(interestIds)
  const userCoords = homeLat !== null && homeLng !== null ? { lat: homeLat, lng: homeLng } : null

  const scored = clubs
    .map((club) => {
      const card = formatClubCard(club, undefined, userCoords)
      let score = 0
      const reasons: string[] = []

      const directMatch = interestSet.has(club.categoryId)
      const parentMatch = club.category.parentId ? interestSet.has(club.category.parentId) : false

      if (directMatch) {
        score += 50
        reasons.push('Совпадает с интересами')
      } else if (parentMatch) {
        score += 35
        reasons.push(`Близко к направлению «${club.category.parent?.name}»`)
      }

      if (club.isFree) {
        score += 20
        reasons.push('Бесплатные занятия')
      } else if (club.firstFree) {
        score += 10
        reasons.push('Первое занятие бесплатно')
      }

      if (card.avgRating && card.avgRating >= 4.5) {
        score += 15
        reasons.push(`Высокий рейтинг ${card.avgRating} ★`)
      }

      let distanceKm: number | null = card.distanceKm
      if (distanceKm !== null) {
        if (distanceKm <= 2.5) {
          score += 25
          reasons.push(`Рядом (${distanceKm} км)`)
        } else if (distanceKm <= 6) {
          score += 12
          reasons.push(`${distanceKm} км от вас`)
        }
      }

      if (reasons.length === 0 && targetAge !== null) {
        reasons.push(`Подходит по возрасту (${targetAge} лет)`)
      }

      return { ...card, score, distanceKm, reasons }
    })
    .sort((a, b) => b.score - a.score)

  return {
    child: activeChild,
    recommendations: scored
  }
})