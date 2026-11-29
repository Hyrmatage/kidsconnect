import { prisma } from '../../utils/prisma'
import { normalizeCity } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const rawCity = typeof query.city === 'string' ? query.city : ''
  const city = rawCity && rawCity !== 'all' ? normalizeCity(rawCity) : ''

  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: {
          clubs: city ? { where: { city: { contains: city, mode: 'insensitive' } } } : true
        }
      }
    },
    orderBy: { id: 'asc' }
  })

  const map = new Map<number, any>()
  for (const c of categories) {
    map.set(c.id, {
      id: c.id,
      parentId: c.parentId,
      name: c.name,
      slug: c.slug,
      directCount: c._count.clubs,
      count: c._count.clubs,
      children: []
    })
  }

  const roots: any[] = []
  for (const node of map.values()) {
    if (node.parentId && map.has(node.parentId)) {
      const parent = map.get(node.parentId)
      parent.children.push(node)
      parent.count += node.directCount
    } else {
      roots.push(node)
    }
  }

  return { categories: roots }
})