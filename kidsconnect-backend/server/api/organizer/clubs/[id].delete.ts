import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['ORGANIZER', 'ADMIN'])
  const id = Number(getRouterParam(event, 'id'))
  const existing = await prisma.club.findFirst({ where: { id, organizerId: user.id } })
  if (!existing && user.role !== 'ADMIN') {
    throw createError({ statusCode: 404, statusMessage: 'Кружок не найден или нет прав на удаление' })
  }
  await prisma.club.delete({ where: { id } })
  return { ok: true }
})