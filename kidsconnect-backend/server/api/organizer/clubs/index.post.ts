import { z } from 'zod'
import { prisma } from '../../../utils/prisma'
import { requireUser } from '../../../utils/auth'
import { normalizeCity, yandexGeocodeQuery } from '../../../utils/helpers'

const createClubSchema = z.object({
  title: z.string().min(3, 'Укажите название кружка'),
  hashtag: z.string().optional(),
  categoryId: z.number().int().positive(),
  description: z.string().min(10, 'Добавьте описание кружка'),
  ageMin: z.number().int().min(3).max(18),
  ageMax: z.number().int().min(3).max(18),
  genderAllowed: z.enum(['ANY', 'MALE', 'FEMALE']).default('ANY'),
  isFree: z.boolean().default(true),
  firstFree: z.boolean().default(false),
  priceAmount: z.number().int().min(0).default(0),
  priceUnit: z.string().optional().nullable(),
  city: z.string().min(2, 'Укажите город').default('Иркутск'),
  address: z.string().min(4, 'Укажите адрес'),
  venueName: z.string().min(2, 'Укажите название площадки'),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().optional(),
  groupTitle: z.string().default('Этап начальной подготовки'),
  coachName: z.string().min(2, 'Укажите ФИО педагога'),
  capacity: z.number().int().min(1).max(100).default(20),
  durationMonths: z.number().int().min(1).max(60).default(12),
  daysOfWeek: z.array(z.string()).min(1, 'Укажите дни занятий'),
  startTime: z.string().min(4),
  endTime: z.string().min(4),
  programBasic: z.string().optional()
})

export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['ORGANIZER', 'ADMIN'])
  const body = await readBody(event)
  const parsed = createClubSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: parsed.error.issues[0]?.message || 'Ошибка валидации' })
  }

  const d = parsed.data
  let city = normalizeCity(d.city)
  let lat = d.lat ?? null
  let lng = d.lng ?? null

  // Если координаты не переданы — автоматически определяем их через Яндекс Геокодер
  if (lat === null || lng === null) {
    try {
      const geo = await yandexGeocodeQuery(`${city}, ${d.address}`)
      if (geo && geo.lat !== null && geo.lng !== null) {
        lat = geo.lat
        lng = geo.lng
        if (geo.city) city = geo.city
      }
    } catch {
      // Фоллбэк при сетевой ошибке
    }
  }

  const club = await prisma.club.create({
    data: {
      organizerId: user.id,
      categoryId: d.categoryId,
      title: d.title.trim(),
      hashtag: d.hashtag?.trim() || d.title.trim().split(' ')[0],
      description: d.description.trim(),
      ageMin: d.ageMin,
      ageMax: d.ageMax,
      genderAllowed: d.genderAllowed,
      isFree: d.isFree,
      firstFree: d.firstFree,
      priceAmount: d.isFree ? 0 : d.priceAmount,
      priceUnit: d.isFree ? null : d.priceUnit || 'месяц',
      city,
      address: d.address.trim(),
      venueName: d.venueName.trim(),
      lat: lat ?? 55.0302,
      lng: lng ?? 82.9204,
      contactPhone: d.contactPhone?.trim() || user.phone,
      contactEmail: d.contactEmail?.trim() || user.email,
      groups: {
        create: [
          {
            title: d.groupTitle.trim(),
            coachName: d.coachName.trim(),
            capacity: d.capacity,
            durationMonths: d.durationMonths,
            schedules: {
              create: [{ daysOfWeek: d.daysOfWeek, startTime: d.startTime, endTime: d.endTime }]
            }
          }
        ]
      },
      programLevels: d.programBasic?.trim()
        ? {
            create: [{ levelTitle: 'Базовый уровень', contentText: d.programBasic.trim(), sortOrder: 1 }]
          }
        : undefined
    }
  })

  return { club }
})