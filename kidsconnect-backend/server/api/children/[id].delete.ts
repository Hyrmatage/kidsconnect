import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const existing = await prisma.child.findFirst({ where: { id, parentId: user.id } })
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Профиль ребёнка не найден' })
  }
  await prisma.child.delete({ where: { id } })
  return { ok: true }
})