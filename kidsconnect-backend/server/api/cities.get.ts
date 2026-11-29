import { prisma } from '../utils/prisma'
import { normalizeCity } from '../utils/helpers'

export default defineEventHandler(async () => {
  const rows = await prisma.club.findMany({
    select: { city: true }
  })

  const counts = new Map<string, number>()
  for (const r of rows) {
    const name = normalizeCity(r.city)
    if (!name) continue
    counts.set(name, (counts.get(name) || 0) + 1)
  }

  const cities = Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ru'))

  return { cities }
})