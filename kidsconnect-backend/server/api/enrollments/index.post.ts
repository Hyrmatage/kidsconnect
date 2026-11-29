import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireUser } from '../../utils/auth'

const enrollSchema = z.object({
  groupId: z.number().int().positive(),
  scheduleId: z.number().int().positive().optional().nullable(),
  childId: z.number().int().positive().optional(),
  newChild: z
    .object({
      name: z.string().min(2, 'Укажите имя ребёнка'),
      birthDate: z.string().min(4, 'Укажите дату рождения'),
      gender: z.enum(['ANY', 'MALE', 'FEMALE']).default('ANY')
    })
    .optional(),
  parentPhone: z.string().min(6, 'Укажите телефон для связи'),
  comment: z.string().max(500).optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event) 
  const parsed = enrollSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const group = await prisma.group.findUnique({
    where: { id: parsed.data.groupId },
    include: { club: true }
  })
  if (!group || !group.club.enrollmentOpen) {
    throw createError({ statusCode: 404, statusMessage: 'Группа не найдена или набор закрыт' })
  }
  if (group.enrolledCount >= group.capacity) {
    throw createError({ statusCode: 409, statusMessage: 'В выбранной группе нет свободных мест' })
  }

  let childId = parsed.data.childId
  let childName = ''

  if (childId) {
    const child = await prisma.child.findFirst({ where: { id: childId, parentId: user.id } })
    if (!child) {
      throw createError({ statusCode: 404, statusMessage: 'Профиль ребёнка не найден' })
    }
    childName = child.name
  } else if (parsed.data.newChild) {
    const created = await prisma.child.create({
      data: {
        parentId: user.id,
        name: parsed.data.newChild.name.trim(),
        birthDate: new Date(parsed.data.newChild.birthDate),
        gender: parsed.data.newChild.gender
      }
    })
    childId = created.id
    childName = created.name
  } else {
    throw createError({ statusCode: 400, statusMessage: 'Выберите ребёнка или добавьте нового' })
  }

  const duplicate = await prisma.enrollment.findFirst({
    where: {
      childId,
      groupId: group.id,
      status: { in: ['PENDING', 'APPROVED'] }
    }
  })
  if (duplicate) {
    throw createError({ statusCode: 409, statusMessage: 'Ребёнок уже записан в эту группу или заявка на рассмотрении' })
  }

  const enrollment = await prisma.$transaction(async (tx) => {
    const created = await tx.enrollment.create({
      data: {
        userId: user.id,
        childId: childId!,
        groupId: group.id,
        scheduleId: parsed.data.scheduleId ?? null,
        parentPhone: parsed.data.parentPhone.trim(),
        comment: parsed.data.comment?.trim() || null
      }
    })

    await tx.notification.create({
      data: {
        userId: group.club.organizerId,
        type: 'NEW_ENROLLMENT',
        title: 'Новая заявка на запись',
        message: `${user.fullName} записал(а) ребёнка (${childName}) в кружок «${group.club.title}».`,
        linkUrl: '/cabinet'
      }
    })

    return created
  })

  return { enrollment }
})