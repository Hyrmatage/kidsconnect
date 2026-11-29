import { z } from 'zod'
import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'
import { normalizeCity, yandexGeocodeQuery } from '../../../utils/helpers'

const updateClubSchema = z.object({
  title: z.string().min(3),
  categoryId: z.number().int().positive(),
  description: z.string().min(10),
  ageMin: z.number().int().min(3).max(18),
  ageMax: z.number().int().min(3).max(18),
  genderAllowed: z.enum(['ANY', 'MALE', 'FEMALE']),
  isFree: z.boolean(),
  firstFree: z.boolean(),
  priceAmount: z.number().int().min(0),
  priceUnit: z.string().optional().nullable(),
  enrollmentOpen: z.boolean().default(true),
  city: z.string().min(2),
  address: z.string().min(4),
  venueName: z.string().min(2),
  coachName: z.string().min(2),
  capacity: z.number().int().min(1).max(100),
  daysOfWeek: z.array(z.string()).min(1),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  programBasic: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['ORGANIZER', 'ADMIN'])
  const id = Number(getRouterParam(event, 'id'))
  if (!id || Number.isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректный ID кружка' })
  }

  const existing = await prisma.club.findUnique({
    where: { id },
    include: {
      groups: { include: { schedules: true }, orderBy: { id: 'asc' } },
      programLevels: { orderBy: { sortOrder: 'asc' } }
    }
  })

  if (!existing || (existing.organizerId !== user.id && user.role !== 'ADMIN')) {
    throw createError({ statusCode: 404, statusMessage: 'Кружок не найден или нет прав на редактирование' })
  }

  const body = await readBody(event)
  const parsed = updateClubSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const d = parsed.data
  const city = normalizeCity(d.city)
  let lat = existing.lat
  let lng = existing.lng

  if (city !== normalizeCity(existing.city) || d.address.trim() !== existing.address) {
    try {
      const geo = await yandexGeocodeQuery(`${city}, ${d.address}`)
      if (geo && geo.lat !== null && geo.lng !== null) {
        lat = geo.lat
        lng = geo.lng
      }
    } catch {
      // Оставляем прежние координаты при сбое сети
    }
  }

  const mainGroup = existing.groups[0]
  const mainSchedule = mainGroup?.schedules[0]
  const scheduleChanged = Boolean(
    mainSchedule &&
      (mainSchedule.startTime !== d.startTime ||
        mainSchedule.endTime !== d.endTime ||
        mainSchedule.daysOfWeek.join(',') !== d.daysOfWeek.join(','))
  )

  const club = await prisma.$transaction(async (tx) => {
    const updated = await tx.club.update({
      where: { id },
      data: {
        title: d.title.trim(),
        categoryId: d.categoryId,
        description: d.description.trim(),
        ageMin: d.ageMin,
        ageMax: d.ageMax,
        genderAllowed: d.genderAllowed,
        isFree: d.isFree,
        firstFree: d.firstFree,
        priceAmount: d.isFree ? 0 : d.priceAmount,
        priceUnit: d.isFree ? null : d.priceUnit || 'месяц',
        enrollmentOpen: d.enrollmentOpen,
        city,
        address: d.address.trim(),
        venueName: d.venueName.trim(),
        lat,
        lng
      }
    })

    if (mainGroup) {
      await tx.group.update({
        where: { id: mainGroup.id },
        data: { coachName: d.coachName.trim(), capacity: d.capacity }
      })
      if (mainSchedule) {
        await tx.schedule.update({
          where: { id: mainSchedule.id },
          data: { daysOfWeek: d.daysOfWeek, startTime: d.startTime, endTime: d.endTime }
        })
      }
    }

    if (d.programBasic?.trim()) {
      const firstLevel = existing.programLevels[0]
      if (firstLevel) {
        await tx.programLevel.update({
          where: { id: firstLevel.id },
          data: { contentText: d.programBasic.trim() }
        })
      } else {
        await tx.programLevel.create({
          data: { clubId: id, levelTitle: 'Базовый уровень', contentText: d.programBasic.trim(), sortOrder: 1 }
        })
      }
    }

    // Автоуведомление записанным родителям при изменении расписания
    if (scheduleChanged && mainGroup) {
      const activeEnrollments = await tx.enrollment.findMany({
        where: { groupId: mainGroup.id, status: { in: ['PENDING', 'APPROVED'] } },
        select: { userId: true }
      })
      const uniqueParentIds = Array.from(new Set(activeEnrollments.map((e) => e.userId)))
      if (uniqueParentIds.length) {
        await tx.notification.createMany({
          data: uniqueParentIds.map((userId) => ({
            userId,
            type: 'SCHEDULE_CHANGE',
            title: 'Изменение расписания',
            message: `В кружке «${updated.title}» обновилось расписание: ${d.daysOfWeek.join(', ')} (${d.startTime}–${d.endTime}).`,
            linkUrl: `/clubs/${id}`
          }))
        })
      }
    }

    return updated
  })

  return { club }
})