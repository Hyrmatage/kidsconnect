import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { isRead: true }
  })
  return { ok: true }
})