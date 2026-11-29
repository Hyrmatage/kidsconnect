import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'

const patchSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'CANCELLED']),
  rejectionReason: z.string().max(300).optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!id || Number.isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID заявки' })
  }

  const body = await readBody(event)
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { id },
    include: { child: true, group: { include: { club: true } } }
  })
  if (!enrollment) {
    throw createError({ statusCode: 404, statusMessage: 'Заявка не найдена' })
  }

  const nextStatus = parsed.data.status
  const isOwnerParent = enrollment.userId === user.id
  const isClubOrganizer = enrollment.group.club.organizerId === user.id || user.role === 'ADMIN'

  if (nextStatus === 'CANCELLED') {
    if (!isOwnerParent && !isClubOrganizer) {
      throw createError({ statusCode: 403, statusMessage: 'Нет прав на отмену этой заявки' })
    }
  } else {
    if (!isClubOrganizer) {
      throw createError({ statusCode: 403, statusMessage: 'Только педагог кружка может одобрять или отклонять заявки' })
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (nextStatus === 'APPROVED' && enrollment.status !== 'APPROVED') {
      if (enrollment.group.enrolledCount >= enrollment.group.capacity) {
        throw createError({ statusCode: 409, statusMessage: 'В группе закончились свободные места' })
      }
      await tx.group.update({
        where: { id: enrollment.groupId },
        data: { enrolledCount: { increment: 1 } }
      })
    }

    if (enrollment.status === 'APPROVED' && nextStatus !== 'APPROVED') {
      await tx.group.update({
        where: { id: enrollment.groupId },
        data: { enrolledCount: { decrement: 1 } }
      })
    }

    const res = await tx.enrollment.update({
      where: { id },
      data: {
        status: nextStatus,
        rejectionReason: nextStatus === 'REJECTED' ? parsed.data.rejectionReason?.trim() || null : null
      }
    })

    if (nextStatus === 'APPROVED' || nextStatus === 'REJECTED') {
      const title = nextStatus === 'APPROVED' ? 'Заявка одобрена' : 'Заявка отклонена'
      const reasonPart = res.rejectionReason ? ` Причина: ${res.rejectionReason}` : ''
      await tx.notification.create({
        data: {
          userId: enrollment.userId,
          type: 'ENROLLMENT_STATUS',
          title,
          message:
            nextStatus === 'APPROVED'
              ? `${enrollment.child.name} зачислен(а) в «${enrollment.group.club.title}».`
              : `Заявка для ${enrollment.child.name} в «${enrollment.group.club.title}» отклонена.${reasonPart}`,
          linkUrl: '/cabinet'
        }
      })
    }

    return res
  })

  return { enrollment: updated }
})