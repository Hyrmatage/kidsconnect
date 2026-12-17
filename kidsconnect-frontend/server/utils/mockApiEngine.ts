// @ts-nocheck
const STORAGE_KEY = 'kidsconnect_mock_db_v3'
const CITY_COORDS = {
  'Новосибирск': { lat: 55.0302, lng: 82.9204 },
  'Иркутск': { lat: 52.2869, lng: 104.3050 },
  'Москва': { lat: 55.7558, lng: 37.6173 },
  'Санкт-Петербург': { lat: 59.9343, lng: 30.3351 }
}

export function calcAge(birthDate) {
  if (!birthDate) return 8
  const dob = new Date(birthDate)
  if (Number.isNaN(dob.getTime())) return 8
  return Math.max(3, Math.min(18, Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000))))
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const rad = (v) => (v * Math.PI) / 180
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10
}

const slugify = (s) => String(s || 'cat').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-').replace(/^-+|-+$/g, '') || `cat-${Date.now()}`

function buildInitialState() {
  return {
    categories: [
      { id: 1, name: 'Школы искусств и творчество', slug: 'art', children: [
        { id: 101, name: 'Художественные школы', slug: 'art-school', parentId: 1 },
        { id: 102, name: 'Хореография (танцы)', slug: 'dance', parentId: 1 }
      ]},
      { id: 2, name: 'Информационные технологии', slug: 'it', children: [
        { id: 201, name: 'Робототехника', slug: 'robotics', parentId: 2 },
        { id: 202, name: 'Программирование', slug: 'programming', parentId: 2 }
      ]},
      { id: 3, name: 'Дворцы творчества', slug: 'palace', children: [] },
      { id: 4, name: 'Спорт и единоборства', slug: 'sport', children: [
        { id: 401, name: 'Дзюдо и борьба', slug: 'judo', parentId: 4 },
        { id: 402, name: 'Плавание', slug: 'swimming', parentId: 4 }
      ]},
      { id: 5, name: 'Интеллект и языки', slug: 'intellect', children: [
        { id: 501, name: 'Шахматы', slug: 'chess', parentId: 5 }
      ]}
    ],
    clubs: [
      {
        id: 1, organizerId: 2, title: 'Клуб «Код и Логика» — Python и шахматы', tag: 'Python', categoryId: 202,
        city: 'Новосибирск', venueName: 'Учебный класс «Код и Логика»', address: 'г. Новосибирск, Красный пр., 72',
        lat: 55.0415, lng: 82.9178, phone: '+7 (383) 200-11-22', email: 'coach@kidsconnect.ru',
        ageMin: 8, ageMax: 17, genderAllowed: 'ANY', isFree: false, firstFree: true, priceAmount: 4500, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/programming.svg',
        description: 'Практические занятия по Python, созданию игр и алгоритмическому мышлению.',
        programs: [{ id: 1, level: 'Базовый', title: 'Основы Python (72 ч)', content: 'Циклы, функции, мини-игры.' }],
        groups: [{ id: 11, title: 'Начальный поток (8–12 лет)', coachName: 'Петрова Елена Александровна', capacity: 20, enrolledCount: 14, duration: '9 мес.',
          schedules: [{ id: 101, daysOfWeek: ['Вт', 'Чт'], startTime: '16:00', endTime: '17:30' }, { id: 102, daysOfWeek: ['Сб'], startTime: '11:00', endTime: '12:30' }]
        }],
        reviews: [{ id: 1, userId: 1, authorName: 'Смирнова Анна', rating: 5, text: 'Сын уже написал первую игру на Python!', createdAt: '2026-11-12T10:00:00.000Z' }]
      },
      {
        id: 2, organizerId: 10, title: 'Дворец творчества «Юниор»', tag: 'Юниор', categoryId: 3,
        city: 'Новосибирск', venueName: 'ДТД УМ «Юниор»', address: 'г. Новосибирск, ул. Кирова, 44/1',
        lat: 55.0189, lng: 82.9379, phone: '+7 (383) 217-91-41', email: 'info@kidsconnect.ru',
        ageMin: 6, ageMax: 18, genderAllowed: 'ANY', isFree: true, firstFree: false, priceAmount: 0, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/creativity-palace.svg',
        description: 'Муниципальный дворец творчества: технические кружки, изостудия и спорт.',
        programs: [{ id: 2, level: 'Ознакомительный', title: 'Многопрофильная программа', content: 'Творческие и технические мастерские.' }],
        groups: [{ id: 12, title: 'Основной поток', coachName: 'Педагоги ДТД УМ «Юниор»', capacity: 25, enrolledCount: 19, duration: '12 мес.',
          schedules: [{ id: 103, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '15:00', endTime: '16:30' }]
        }],
        reviews: [{ id: 2, userId: 1, authorName: 'Елена О.', rating: 5, text: 'Много бесплатных секций.', createdAt: '2026-11-18T12:00:00.000Z' }]
      },
      {
        id: 3, organizerId: 2, title: 'Школа робототехники «Лига Роботов»', tag: 'Роботы', categoryId: 201,
        city: 'Новосибирск', venueName: 'Лига Роботов', address: 'г. Новосибирск, ул. Немировича-Данченко, 142',
        lat: 54.9917, lng: 82.9059, phone: '+7 (383) 280-45-90', email: 'coach@kidsconnect.ru',
        ageMin: 6, ageMax: 16, genderAllowed: 'ANY', isFree: false, firstFree: true, priceAmount: 4800, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/robotics.svg',
        description: 'Конструирование и программирование роботов на LEGO Education и Arduino.',
        programs: [{ id: 3, level: 'Базовый', title: 'Механика и датчики', content: 'Сборка автономных роботов.' }],
        groups: [{ id: 13, title: 'Инженеры выходного дня', coachName: 'Петрова Елена Александровна', capacity: 16, enrolledCount: 11, duration: '9 мес.',
          schedules: [{ id: 104, daysOfWeek: ['Сб', 'Вс'], startTime: '11:00', endTime: '13:00' }]
        }],
        reviews: []
      },
      {
        id: 4, organizerId: 11, title: 'Бассейн «Нептун» — Секция плавания', tag: 'Плавание', categoryId: 402,
        city: 'Новосибирск', venueName: 'СК «Нептун»', address: 'г. Новосибирск, ул. Б. Хмельницкого, 25',
        lat: 55.0748, lng: 82.9482, phone: '+7 (383) 276-33-15', email: 'swim@kidsconnect.ru',
        ageMin: 6, ageMax: 17, genderAllowed: 'ANY', isFree: false, firstFree: false, priceAmount: 4400, priceUnit: '8 занятий',
        enrollmentOpen: true, imagePath: 'images/clubs/swimming.svg',
        description: 'Спортивное плавание всех стилей, укрепление осанки и выносливости.',
        programs: [{ id: 4, level: 'Базовый', title: 'Кроль и спина', content: 'Постановка дыхания и техники.' }],
        groups: [{ id: 14, title: 'Оздоровительная группа', coachName: 'Соколов Игорь Викторович', capacity: 15, enrolledCount: 10, duration: '10 мес.',
          schedules: [{ id: 105, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '17:30', endTime: '18:30' }]
        }],
        reviews: []
      },
      {
        id: 5, organizerId: 2, title: 'Секция дзюдо (СК «Вымпел»)', tag: 'Дзюдо', categoryId: 401,
        city: 'Иркутск', venueName: 'СК «Вымпел»', address: 'г. Иркутск, ул. Ленина, 18',
        lat: 52.2855, lng: 104.2810, phone: '+7 (3952) 55-12-34', email: 'coach@kidsconnect.ru',
        ageMin: 7, ageMax: 16, genderAllowed: 'ANY', isFree: true, firstFree: true, priceAmount: 0, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/judo.svg',
        description: 'Дисциплина, безопасная техника падений, ОФП и юношеские разряды.',
        programs: [{ id: 5, level: 'Начальный', title: 'Основы борьбы', content: 'Акробатика и базовые броски.' }],
        groups: [{ id: 15, title: 'Младшая сборная (7–12 лет)', coachName: 'Петрова Елена Александровна', capacity: 20, enrolledCount: 15, duration: '12 мес.',
          schedules: [{ id: 106, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '18:00', endTime: '19:30' }]
        }],
        reviews: []
      },
      {
        id: 6, organizerId: 12, title: 'Студия современной хореографии «Импульс»', tag: 'Танцы', categoryId: 102,
        city: 'Москва', venueName: 'КЦ «Импульс»', address: 'г. Москва, ул. Тверская, 22',
        lat: 55.7652, lng: 37.6048, phone: '+7 (495) 510-22-11', email: 'dance@kidsconnect.ru',
        ageMin: 5, ageMax: 16, genderAllowed: 'ANY', isFree: false, firstFree: true, priceAmount: 5500, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/dance.svg',
        description: 'Современные танцы, ритмика, растяжка и отчётные концерты.',
        programs: [{ id: 6, level: 'Базовый', title: 'Эстрадный танец', content: 'Постановка корпуса и ритмика.' }],
        groups: [{ id: 16, title: 'Группа 6–11 лет', coachName: 'Волкова Дарья Сергеевна', capacity: 18, enrolledCount: 12, duration: '9 мес.',
          schedules: [{ id: 107, daysOfWeek: ['Пн', 'Ср'], startTime: '17:00', endTime: '18:30' }]
        }],
        reviews: []
      },
      {
        id: 7, organizerId: 13, title: 'Шахматная академия «Гроссмейстер»', tag: 'Шахматы', categoryId: 501,
        city: 'Санкт-Петербург', venueName: 'Клуб «Гроссмейстер»', address: 'г. Санкт-Петербург, Невский пр., 88',
        lat: 59.9324, lng: 30.3519, phone: '+7 (812) 401-77-88', email: 'chess@kidsconnect.ru',
        ageMin: 5, ageMax: 16, genderAllowed: 'ANY', isFree: false, firstFree: true, priceAmount: 4200, priceUnit: 'месяц',
        enrollmentOpen: true, imagePath: 'images/clubs/chess.svg',
        description: 'Обучение шахматам от нуля до разрядов и турнирная практика.',
        programs: [{ id: 7, level: 'Базовый', title: 'Дебют и тактика', content: 'Правила и основы эндшпиля.' }],
        groups: [{ id: 17, title: 'Начинающие шахматисты', coachName: 'Громов Алексей Павлович', capacity: 16, enrolledCount: 9, duration: '9 мес.',
          schedules: [{ id: 108, daysOfWeek: ['Вт', 'Чт', 'Сб'], startTime: '16:30', endTime: '18:00' }]
        }],
        reviews: []
      }
    ],
    users: [
      { id: 1, email: 'parent@kidsconnect.ru', password: '123456', fullName: 'Смирнова Анна Сергеевна', phone: '+7 (999) 123-45-67', role: 'PARENT', isActive: true, favoriteIds: [1, 2], createdAt: '2026-11-01T09:00:00.000Z' },
      { id: 2, email: 'coach@kidsconnect.ru', password: '123456', fullName: 'Петрова Елена Александровна', phone: '+7 (999) 765-43-21', role: 'ORGANIZER', isActive: true, favoriteIds: [], createdAt: '2026-11-01T09:05:00.000Z' },
      { id: 3, email: 'admin@kidsconnect.ru', password: '123456', fullName: 'Администратор ИС KidsConnect', phone: '+7 (383) 200-00-01', role: 'ADMIN', isActive: true, favoriteIds: [], createdAt: '2026-11-01T08:00:00.000Z' }
    ],
    children: [
      { id: 1, userId: 1, name: 'Артём', birthDate: '2016-05-14', gender: 'MALE', interestIds: [201, 202, 401], wishlistIds: [3] },
      { id: 2, userId: 1, name: 'София', birthDate: '2019-09-20', gender: 'FEMALE', interestIds: [101, 102], wishlistIds: [6] }
    ],
    enrollments: [
      { id: 1, userId: 1, childId: 1, clubId: 1, groupId: 11, scheduleId: 102, parentPhone: '+7 (999) 123-45-67', comment: 'Опыт в Scratch', status: 'APPROVED', rejectionReason: null, createdAt: '2026-11-20T09:00:00.000Z' },
      { id: 2, userId: 1, childId: 1, clubId: 5, groupId: 15, scheduleId: 106, parentPhone: '+7 (999) 123-45-67', comment: 'На пробное занятие', status: 'PENDING', rejectionReason: null, createdAt: '2026-11-25T14:30:00.000Z' }
    ],
    notifications: [
      { id: 1, userId: 1, title: 'Заявка одобрена', message: 'Артём зачислен в клуб «Код и Логика» — Python и шахматы.', isRead: false, createdAt: '2026-11-21T11:00:00.000Z' },
      { id: 2, userId: 2, title: 'Новая заявка', message: 'Поступила заявка для ребёнка Артём в «Секция дзюдо (СК «Вымпел»)».', isRead: false, createdAt: '2026-11-25T14:31:00.000Z' }
    ],
    auditLogs: [
      { id: 1, timestamp: '2026-11-20T09:00:05.000Z', level: 'INFO', action: 'ENROLLMENT_CREATE', entity: 'Enrollment#1', actorEmail: 'parent@kidsconnect.ru', actorRole: 'PARENT', details: 'Создана заявка ребёнка Артём в кружок #1' },
      { id: 2, timestamp: '2026-11-21T11:00:00.000Z', level: 'INFO', action: 'ENROLLMENT_UPDATE', entity: 'Enrollment#1', actorEmail: 'coach@kidsconnect.ru', actorRole: 'ORGANIZER', details: 'Статус заявки #1 изменён на APPROVED' }
    ],
    currentUserId: null,
    nextId: 500
  }
}

export function createMockApiHandler(options = {}) {
  const baseUrl = (options.baseUrl || '/').replace(/\/?$/, '/')
  const storage = options.storage || null
  let state = null
  if (storage) {
    try { const s = storage.getItem(STORAGE_KEY); if (s) state = JSON.parse(s) } catch { state = null }
  }
  if (!state) state = buildInitialState()
  if (!Array.isArray(state.auditLogs)) state.auditLogs = []

  const save = () => { if (storage) { try { storage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {} } }
  const getCurrentUser = () => state.users.find((u) => u.id === state.currentUserId) || null

  function writeAudit(action, entity, details, level = 'INFO', actorOverride = null) {
    const actor = actorOverride || getCurrentUser()
    state.auditLogs.unshift({
      id: state.nextId++, timestamp: new Date().toISOString(), level, action, entity,
      actorEmail: actor?.email || 'anonymous', actorRole: actor?.role || 'GUEST', details: String(details || '')
    })
    if (state.auditLogs.length > 300) state.auditLogs = state.auditLogs.slice(0, 300)
  }

  function requireAuth() {
    const user = getCurrentUser()
    if (!user) return { error: { status: 401, body: { statusMessage: 'Требуется авторизация' } } }
    if (user.isActive === false) return { error: { status: 403, body: { statusMessage: 'Учётная запись заблокирована администратором' } } }
    return { user }
  }

  function requireRole(roles) {
    const auth = requireAuth()
    if (auth.error) return auth
    if (!roles.includes(auth.user.role)) {
      writeAudit('ACCESS_DENIED', 'Security', `Отказано в доступе роли ${auth.user.role}`, 'WARN', auth.user)
      save()
      return { error: { status: 403, body: { statusMessage: 'Недостаточно прав доступа' } } }
    }
    return auth
  }

  function flatCategories() {
    const map = new Map()
    for (const root of state.categories) {
      map.set(root.id, { id: root.id, name: root.name, slug: root.slug, parentId: null })
      for (const sub of root.children || []) {
        map.set(sub.id, { id: sub.id, name: sub.name, slug: sub.slug, parentId: root.id, parent: { id: root.id, name: root.name } })
      }
    }
    return map
  }

  function decorateClub(club, uLat = null, uLng = null) {
    const cat = flatCategories().get(club.categoryId) || { id: club.categoryId, name: 'Кружок', slug: 'club' }
    const reviews = (club.reviews || []).map((r) => ({ ...r, user: { fullName: r.authorName || 'Родитель' } }))
    const rating = reviews.length ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length) * 10) / 10 : 4.8
    const img = club.imagePath?.startsWith('http') ? club.imagePath : `${baseUrl}${(club.imagePath || 'images/clubs/creativity-palace.svg').replace(/^\/+/, '')}`
    const distanceKm = uLat !== null && uLng !== null && club.lat && club.lng ? haversineKm(uLat, uLng, club.lat, club.lng) : null
    return { ...club, imageUrl: img, category: cat, rating, reviewsCount: reviews.length, reviews, distanceKm }
  }

  const decorateChild = (c) => {
    const cm = flatCategories()
    const wIds = Array.isArray(c.wishlistIds) ? c.wishlistIds : []
    const wishlistClubs = state.clubs.filter((cl) => wIds.includes(cl.id)).map((cl) => decorateClub(cl))
    return {
      ...c,
      age: calcAge(c.birthDate),
      wishlistIds: wIds,
      wishlistClubs,
      interests: (c.interestIds || []).map((id) => cm.get(id)).filter(Boolean).map((x) => ({ id: x.id, name: x.name }))
    }
  }

  const buildAuth = (u) => {
    if (!u) return { user: null, children: [], favoriteIds: [] }
    const kids = state.children.filter((c) => c.userId === u.id).map(decorateChild)
    const favs = u.favoriteIds || []
    return { user: { id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, role: u.role, isActive: u.isActive !== false, children: kids, favoriteIds: favs }, children: kids, favoriteIds: favs }
  }

  function validateClubInput(body, isPatch = false) {
    if (!isPatch && (!body?.title || String(body.title).trim().length < 2)) return 'Название кружка должно содержать минимум 2 символа'
    if (body?.ageMin !== undefined || body?.ageMax !== undefined) {
      const aMin = Number(body?.ageMin ?? 6), aMax = Number(body?.ageMax ?? 18)
      if (Number.isNaN(aMin) || Number.isNaN(aMax) || aMin < 0 || aMax > 18 || aMin > aMax) return 'Возраст должен быть от 0 до 18 лет (ageMin <= ageMax)'
    }
    if (body?.capacity !== undefined) {
      const cap = Number(body.capacity)
      if (Number.isNaN(cap) || cap < 1 || cap > 500) return 'Вместимость группы должна быть от 1 до 500'
    }
    if (body?.priceAmount !== undefined) {
      const pr = Number(body.priceAmount)
      if (Number.isNaN(pr) || pr < 0 || pr > 1000000) return 'Стоимость не может быть отрицательной'
    }
    return null
  }

  function filterClubs(p) {
    const q = (p.get('q') || p.get('search') || '').trim().toLowerCase()
    const city = (p.get('city') || '').trim()
    const price = (p.get('price') || p.get('priceType') || '').toLowerCase()
    const isFreeP = p.get('isFree')
    const age = p.get('age') ? Number(p.get('age')) : null
    const gender = (p.get('gender') || '').toUpperCase()
    const catId = p.get('categoryId') ? Number(p.get('categoryId')) : null
    const day = (p.get('day') || p.get('dayOfWeek') || '').trim()
    const tod = (p.get('timeOfDay') || '').trim().toLowerCase()
    const lat = p.get('lat') ? Number(p.get('lat')) : null
    const lng = p.get('lng') ? Number(p.get('lng')) : null
    const sort = (p.get('sort') || '').toLowerCase()
    const cm = flatCategories()

    let list = state.clubs.map((c) => decorateClub(c, lat, lng))
    if (city && city !== 'Все города' && city.toLowerCase() !== 'all') list = list.filter((c) => c.city.toLowerCase() === city.toLowerCase())
    if (q) list = list.filter((c) => [c.title, c.description, c.address, c.venueName, c.city, c.category?.name, c.tag].filter(Boolean).join(' ').toLowerCase().includes(q))
    if (price === 'free' || isFreeP === 'true') list = list.filter((c) => c.isFree)
    else if (price === 'paid' || isFreeP === 'false') list = list.filter((c) => !c.isFree)
    if (age !== null && !Number.isNaN(age)) list = list.filter((c) => c.ageMin <= age && c.ageMax >= age)
    if (gender === 'MALE' || gender === 'FEMALE') list = list.filter((c) => c.genderAllowed === 'ANY' || c.genderAllowed === gender)
    if (catId) list = list.filter((c) => c.categoryId === catId || cm.get(c.categoryId)?.parentId === catId)
    if (day) list = list.filter((c) => (c.groups || []).some((g) => (g.schedules || []).some((s) => (s.daysOfWeek || []).includes(day))))
    if (tod) list = list.filter((c) => (c.groups || []).some((g) => (g.schedules || []).some((s) => {
      const h = Number(String(s.startTime || '12:00').split(':')[0])
      return tod === 'morning' ? h < 12 : (tod === 'evening' ? h >= 17 : h >= 12 && h < 17)
    })))
    if ((sort === 'distance' || sort === 'nearby' || p.get('nearby') === 'true') && lat !== null && lng !== null) list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
    else if (sort === 'price_asc') list.sort((a, b) => (a.priceAmount ?? 0) - (b.priceAmount ?? 0))
    else if (sort === 'price_desc') list.sort((a, b) => (b.priceAmount ?? 0) - (a.priceAmount ?? 0))
    else if (sort === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    return list
  }

  return function handle(methodRaw, pathWithQuery, body = {}) {
    const method = String(methodRaw || 'GET').toUpperCase()
    const u = new URL(pathWithQuery, 'http://mock.local')
    const path = u.pathname.replace(/\/+$/, '')
    const p = u.searchParams

    if (method === 'GET' && path === '/api/health') return { status: 200, body: { ok: true, mode: 'api' } }
    if (method === 'GET' && path === '/api/cities') {
      const m = new Map(); for (const c of state.clubs) m.set(c.city, (m.get(c.city) || 0) + 1)
      return { status: 200, body: { cities: Array.from(m.entries()).map(([name, count]) => ({ name, city: name, count, lat: CITY_COORDS[name]?.lat ?? 55.0302, lng: CITY_COORDS[name]?.lng ?? 82.9204 })) } }
    }
    if (method === 'GET' && path === '/api/categories/tree') {
      const m = new Map(); for (const c of state.clubs) m.set(c.categoryId, (m.get(c.categoryId) || 0) + 1)
      const categories = state.categories.map((r) => {
        const children = (r.children || []).map((s) => ({ ...s, count: m.get(s.id) || 0, clubsCount: m.get(s.id) || 0 }))
        const total = (m.get(r.id) || 0) + children.reduce((a, b) => a + b.count, 0)
        return { ...r, count: total, clubsCount: total, children }
      })
      return { status: 200, body: { categories } }
    }

    // AUTH
    if (method === 'GET' && path === '/api/auth/me') return { status: 200, body: buildAuth(getCurrentUser()) }
    if (method === 'POST' && path === '/api/auth/login') {
      const email = String(body?.email || '').trim().toLowerCase(), pass = String(body?.password || '')
      const user = state.users.find((x) => x.email.toLowerCase() === email && x.password === pass)
      if (!user) { writeAudit('LOGIN_FAILED', 'Auth', `Неудачный вход: ${email}`, 'WARN'); save(); return { status: 401, body: { statusMessage: 'Неверный email или пароль' } } }
      if (user.isActive === false) { writeAudit('LOGIN_BLOCKED', `User#${user.id}`, `Заблокированный аккаунт: ${user.email}`, 'WARN', user); save(); return { status: 403, body: { statusMessage: 'Аккаунт заблокирован администратором' } } }
      state.currentUserId = user.id
      writeAudit('LOGIN', `User#${user.id}`, `Вход ${user.email} (${user.role})`, 'INFO', user)
      save()
      return { status: 200, body: buildAuth(user) }
    }
    if (method === 'POST' && path === '/api/auth/register') {
      if (!body?.consentAccepted) return { status: 400, body: { statusMessage: 'Необходимо согласие на обработку ПДн (ФЗ-152)' } }
      const email = String(body?.email || '').trim().toLowerCase()
      if (!email || !email.includes('@') || !body?.password || String(body.password).length < 6) return { status: 400, body: { statusMessage: 'Некорректный email или пароль (минимум 6 символов)' } }
      if (state.users.some((x) => x.email.toLowerCase() === email)) return { status: 409, body: { statusMessage: 'Пользователь с таким email уже существует' } }
      const user = { id: state.nextId++, email, password: String(body.password), fullName: String(body.fullName || 'Пользователь').trim(), phone: String(body.phone || ''), role: body.role === 'ORGANIZER' ? 'ORGANIZER' : 'PARENT', isActive: true, favoriteIds: [], createdAt: new Date().toISOString() }
      state.users.push(user); state.currentUserId = user.id
      writeAudit('REGISTER', `User#${user.id}`, `Регистрация ${user.email} (${user.role})`, 'INFO', user); save()
      return { status: 201, body: buildAuth(user) }
    }
    if (method === 'POST' && path === '/api/auth/logout') {
      const u0 = getCurrentUser(); if (u0) writeAudit('LOGOUT', `User#${u0.id}`, `Выход ${u0.email}`, 'INFO', u0)
      state.currentUserId = null; save(); return { status: 200, body: { ok: true } }
    }

    // CLUBS & MAP & REVIEWS & RECOMMENDATIONS (единый источник цен)
    if (method === 'GET' && (path === '/api/clubs' || path === '/api/clubs/map')) { const clubs = filterClubs(p); return { status: 200, body: { clubs, total: clubs.length } } }
    const revM = path.match(/^\/api\/clubs\/(\d+)\/reviews$/)
    if (method === 'POST' && revM) {
      const auth = requireAuth(); if (auth.error) return auth.error
      const club = state.clubs.find((c) => c.id === Number(revM[1])); if (!club) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      const rating = Number(body?.rating), text = String(body?.text || '').trim()
      if (Number.isNaN(rating) || rating < 1 || rating > 5) return { status: 400, body: { statusMessage: 'Оценка должна быть от 1 до 5' } }
      if (text.length < 3) return { status: 400, body: { statusMessage: 'Отзыв должен содержать минимум 3 символа' } }
      const rev = { id: state.nextId++, userId: auth.user.id, authorName: auth.user.fullName, rating, text, createdAt: new Date().toISOString() }
      club.reviews = [rev, ...(club.reviews || [])]; writeAudit('REVIEW_CREATE', `Club#${club.id}`, `Отзыв ${rating}`, 'INFO', auth.user); save()
      return { status: 201, body: { review: { ...rev, user: { fullName: auth.user.fullName } }, club: decorateClub(club) } }
    }
    const clubM = path.match(/^\/api\/clubs\/(\d+)$/)
    if (method === 'GET' && clubM) { const club = state.clubs.find((c) => c.id === Number(clubM[1])); return club ? { status: 200, body: { club: decorateClub(club) } } : { status: 404, body: { statusMessage: 'Кружок не найден' } } }
    if (method === 'GET' && path === '/api/recommendations') {
      const child = state.children.find((c) => c.id === Number(p.get('childId'))) || null
      const clubs = filterClubs(p).map((c) => {
        const reasons = []; let score = c.rating * 10
        if (child) {
          const age = calcAge(child.birthDate)
          if (c.ageMin <= age && c.ageMax >= age) { score += 20; reasons.push('Подходит по возрасту') }
          if ((child.interestIds || []).includes(c.categoryId)) { score += 40; reasons.push('Совпадает с интересами') }
          if ((child.wishlistIds || []).includes(c.id)) { score += 50; reasons.push('Выбрано ребёнком') }
        }
        if (c.firstFree) reasons.push('Первое занятие бесплатно')
        if (!reasons.length) reasons.push(`Высокий рейтинг ${c.rating}`)
        return { ...c, matchScore: score, matchReasons: reasons, reason: reasons.join(' • ') }
      }).sort((a, b) => b.matchScore - a.matchScore)
      return { status: 200, body: { clubs, recommendations: clubs } }
    }

    // CHILDREN + CHILD WISHLIST ("ХОЧУ СЮДА")
    if (method === 'GET' && path === '/api/children') {
      const auth = requireAuth(); if (auth.error) return auth.error
      return { status: 200, body: { children: state.children.filter((c) => c.userId === auth.user.id).map(decorateChild) } }
    }
    if (method === 'POST' && path === '/api/children') {
      const auth = requireAuth(); if (auth.error) return auth.error
      const name = String(body?.name || '').trim(); if (name.length < 2) return { status: 400, body: { statusMessage: 'Имя ребёнка должно быть от 2 символов' } }
      const child = { id: state.nextId++, userId: auth.user.id, name, birthDate: String(body?.birthDate || '2017-01-01'), gender: body?.gender === 'FEMALE' ? 'FEMALE' : 'MALE', interestIds: Array.isArray(body?.interestIds) ? body.interestIds.map(Number) : [], wishlistIds: [] }
      state.children.push(child); writeAudit('CHILD_CREATE', `Child#${child.id}`, `Добавлен ребёнок ${name}`, 'INFO', auth.user); save()
      return { status: 201, body: { child: decorateChild(child) } }
    }
    const chWishToggle = path.match(/^\/api\/children\/(\d+)\/wishlist\/toggle$/)
    if (method === 'POST' && chWishToggle) {
      const auth = requireAuth(); if (auth.error) return auth.error
      const child = state.children.find((c) => c.id === Number(chWishToggle[1]) && c.userId === auth.user.id)
      if (!child) return { status: 404, body: { statusMessage: 'Профиль ребёнка не найден' } }
      const clubId = Number(body?.clubId)
      const club = state.clubs.find((cl) => cl.id === clubId)
      if (!club) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      child.wishlistIds = Array.isArray(child.wishlistIds) ? child.wishlistIds : []
      const idx = child.wishlistIds.indexOf(clubId)
      let savedInWishlist = false
      if (idx >= 0) {
        child.wishlistIds.splice(idx, 1)
      } else {
        child.wishlistIds.push(clubId)
        savedInWishlist = true
        state.notifications.unshift({
          id: state.nextId++,
          userId: auth.user.id,
          title: `Выбор ребёнка: ${child.name}`,
          message: `${child.name} отметил(а) понравившийся кружок «${club.title}».`,
          isRead: false,
          createdAt: new Date().toISOString()
        })
      }
      writeAudit('CHILD_WISHLIST', `Child#${child.id}`, `${child.name}: ${savedInWishlist ? 'добавлен' : 'убран'} кружок #${clubId}`, 'INFO', auth.user)
      save()
      return { status: 200, body: { saved: savedInWishlist, wishlistIds: child.wishlistIds, child: decorateChild(child) } }
    }
    const chM = path.match(/^\/api\/children\/(\d+)$/)
    if (chM) {
      const auth = requireAuth(); if (auth.error) return auth.error
      const idx = state.children.findIndex((c) => c.id === Number(chM[1]) && c.userId === auth.user.id)
      if (idx === -1) return { status: 404, body: { statusMessage: 'Ребёнок не найден' } }
      if (method === 'PATCH') {
        state.children[idx] = { ...state.children[idx], name: body?.name ?? state.children[idx].name, birthDate: body?.birthDate ?? state.children[idx].birthDate, gender: body?.gender ?? state.children[idx].gender, interestIds: Array.isArray(body?.interestIds) ? body.interestIds.map(Number) : state.children[idx].interestIds }
        writeAudit('CHILD_UPDATE', `Child#${state.children[idx].id}`, `Обновлён профиль ребёнка`, 'INFO', auth.user); save()
        return { status: 200, body: { child: decorateChild(state.children[idx]) } }
      }
      if (method === 'DELETE') { const r = state.children.splice(idx, 1)[0]; writeAudit('CHILD_DELETE', `Child#${r.id}`, `Удалён ребёнок ${r.name}`, 'WARN', auth.user); save(); return { status: 200, body: { ok: true } } }
    }

    // FAVORITES
    if (method === 'GET' && path === '/api/favorites') {
      const auth = requireAuth(); if (auth.error) return auth.error
      const ids = auth.user.favoriteIds || []; return { status: 200, body: { clubs: state.clubs.filter((c) => ids.includes(c.id)).map((c) => decorateClub(c)), favoriteIds: ids } }
    }
    if (method === 'POST' && path === '/api/favorites/toggle') {
      const auth = requireAuth(); if (auth.error) return auth.error
      const cid = Number(body?.clubId); auth.user.favoriteIds = auth.user.favoriteIds || []
      const i = auth.user.favoriteIds.indexOf(cid); const isFav = i < 0
      if (isFav) auth.user.favoriteIds.push(cid); else auth.user.favoriteIds.splice(i, 1)
      save(); return { status: 200, body: { isFavorite: isFav, favoriteIds: auth.user.favoriteIds } }
    }

    // ENROLLMENTS & NOTIFICATIONS (педагог видит заявки только по СВОИМ кружкам)
    if (method === 'GET' && path === '/api/enrollments') {
      const auth = requireAuth(); if (auth.error) return auth.error
      let rows = state.enrollments
      if (auth.user.role === 'PARENT') {
        rows = state.enrollments.filter((e) => e.userId === auth.user.id)
      } else if (auth.user.role === 'ORGANIZER') {
        const myClubIds = new Set(state.clubs.filter((c) => c.organizerId === auth.user.id).map((c) => c.id))
        rows = state.enrollments.filter((e) => myClubIds.has(e.clubId))
      }
      const enrollments = rows.map((e) => {
        const club = state.clubs.find((c) => c.id === e.clubId) || state.clubs[0]
        const group = (club?.groups || []).find((g) => g.id === e.groupId) || club?.groups?.[0]
        const schedule = (group?.schedules || []).find((s) => s.id === e.scheduleId) || group?.schedules?.[0] || null
        const child = state.children.find((c) => c.id === e.childId) || { id: 0, name: 'Ребёнок', birthDate: '2016-01-01' }
        const parent = state.users.find((x) => x.id === e.userId) || { fullName: 'Родитель', email: '' }
        return { ...e, child: { ...child, age: calcAge(child.birthDate) }, user: { fullName: parent.fullName, email: parent.email }, schedule, group: { id: group?.id || 0, title: group?.title || 'Группа', club: { id: club?.id || 0, title: club?.title || 'Кружок', venueName: club?.venueName || '', address: club?.address || '' } } }
      }).reverse()
      return { status: 200, body: { enrollments } }
    }
    if (method === 'POST' && path === '/api/enrollments') {
      const auth = requireAuth(); if (auth.error) return auth.error
      let childId = body?.childId ? Number(body.childId) : null
      if (!childId && body?.newChild?.name) { const k = { id: state.nextId++, userId: auth.user.id, name: String(body.newChild.name), birthDate: String(body.newChild.birthDate || '2017-01-01'), gender: body.newChild.gender === 'FEMALE' ? 'FEMALE' : 'MALE', interestIds: [], wishlistIds: [] }; state.children.push(k); childId = k.id }
      const gId = Number(body?.groupId)
      const club = state.clubs.find((c) => (c.groups || []).some((g) => g.id === gId)) || state.clubs.find((c) => c.id === Number(body?.clubId))
      if (!club) return { status: 404, body: { statusMessage: 'Группа не найдена' } }
      const enr = { id: state.nextId++, userId: auth.user.id, childId: childId || state.children.find((c) => c.userId === auth.user.id)?.id || 1, clubId: club.id, groupId: gId || club.groups[0]?.id, scheduleId: body?.scheduleId ? Number(body.scheduleId) : club.groups[0]?.schedules?.[0]?.id || null, parentPhone: String(body?.parentPhone || auth.user.phone || ''), comment: String(body?.comment || ''), status: 'PENDING', rejectionReason: null, createdAt: new Date().toISOString() }
      state.enrollments.push(enr)
      state.notifications.unshift({ id: state.nextId++, userId: auth.user.id, title: 'Заявка отправлена', message: `Заявка в «${club.title}» принята.`, isRead: false, createdAt: new Date().toISOString() })
      writeAudit('ENROLLMENT_CREATE', `Enrollment#${enr.id}`, `Заявка в «${club.title}»`, 'INFO', auth.user); save()
      return { status: 201, body: { enrollment: enr } }
    }
    const enrM = path.match(/^\/api\/enrollments\/(\d+)$/)
    if (method === 'PATCH' && enrM) {
      const auth = requireAuth(); if (auth.error) return auth.error
      const enr = state.enrollments.find((e) => e.id === Number(enrM[1])); if (!enr) return { status: 404, body: { statusMessage: 'Заявка не найдена' } }
      const prev = enr.status, next = body?.status || enr.status
      const grp = (state.clubs.find((c) => c.id === enr.clubId)?.groups || []).find((g) => g.id === enr.groupId)
      if (prev !== 'APPROVED' && next === 'APPROVED' && grp) {
        if (grp.enrolledCount >= grp.capacity) return { status: 400, body: { statusMessage: 'В выбранной группе нет свободных мест' } }
        grp.enrolledCount += 1
      } else if (prev === 'APPROVED' && next !== 'APPROVED' && grp && grp.enrolledCount > 0) grp.enrolledCount -= 1
      enr.status = next; if (body?.rejectionReason !== undefined) enr.rejectionReason = body.rejectionReason
      state.notifications.unshift({ id: state.nextId++, userId: enr.userId, title: 'Статус заявки обновлён', message: `Новый статус заявки: ${next}`, isRead: false, createdAt: new Date().toISOString() })
      writeAudit('ENROLLMENT_UPDATE', `Enrollment#${enr.id}`, `Статус ${prev} -> ${next}`, 'INFO', auth.user); save()
      return { status: 200, body: { enrollment: enr } }
    }
    if (method === 'GET' && path === '/api/notifications') {
      const u0 = getCurrentUser(); if (!u0) return { status: 200, body: { notifications: [], unreadCount: 0 } }
      const list = state.notifications.filter((n) => n.userId === u0.id); return { status: 200, body: { notifications: list, unreadCount: list.filter((n) => !n.isRead).length } }
    }
    if (method === 'POST' && path === '/api/notifications/read-all') { const u0 = getCurrentUser(); if (u0) { state.notifications.forEach((n) => { if (n.userId === u0.id) n.isRead = true }); save() } return { status: 200, body: { ok: true } } }
    const nM = path.match(/^\/api\/notifications\/(\d+)\/read$/)
    if (method === 'PATCH' && nM) { const n = state.notifications.find((x) => x.id === Number(nM[1])); if (n) { n.isRead = true; save() } return { status: 200, body: { ok: true } } }

    // ORGANIZER CRUD (педагог видит и редактирует только СВОИ кружки; ADMIN — все)
    if (method === 'GET' && path === '/api/organizer/clubs') {
      const auth = requireRole(['ORGANIZER', 'ADMIN']); if (auth.error) return auth.error
      const owned = auth.user.role === 'ADMIN' ? state.clubs : state.clubs.filter((c) => c.organizerId === auth.user.id)
      return { status: 200, body: { clubs: owned.map((c) => decorateClub(c)) } }
    }
    if (method === 'POST' && path === '/api/organizer/clubs') {
      const auth = requireRole(['ORGANIZER', 'ADMIN']); if (auth.error) return auth.error
      const err = validateClubInput(body, false); if (err) return { status: 400, body: { statusMessage: err } }
      const city = String(body?.city || 'Новосибирск'), bc = CITY_COORDS[city] || CITY_COORDS['Новосибирск']
      const club = { id: state.nextId++, organizerId: auth.user.id, title: String(body.title).trim(), tag: String(body.title).trim().split(' ')[0], categoryId: Number(body?.categoryId || 202), city, venueName: String(body?.venueName || 'Учебный центр'), address: String(body?.address || `${city}, центр`), lat: body?.lat ?? bc.lat, lng: body?.lng ?? bc.lng, phone: '+7 (383) 200-00-00', email: auth.user.email, ageMin: Number(body?.ageMin ?? 7), ageMax: Number(body?.ageMax ?? 15), genderAllowed: body?.genderAllowed || 'ANY', isFree: Boolean(body?.isFree), firstFree: Boolean(body?.firstFree), priceAmount: Number(body?.priceAmount ?? 0), priceUnit: String(body?.priceUnit || 'месяц'), enrollmentOpen: body?.enrollmentOpen !== false, imagePath: 'images/clubs/creativity-palace.svg', description: String(body?.description || ''), programs: [], groups: [{ id: state.nextId++, title: 'Основная группа', coachName: String(body?.coachName || auth.user.fullName), capacity: Number(body?.capacity ?? 20), enrolledCount: 0, duration: '9 мес.', schedules: [{ id: state.nextId++, daysOfWeek: Array.isArray(body?.daysOfWeek) ? body.daysOfWeek : ['Пн', 'Ср'], startTime: String(body?.startTime || '17:00'), endTime: String(body?.endTime || '18:30') }] }], reviews: [] }
      state.clubs.unshift(club); writeAudit('CLUB_CREATE', `Club#${club.id}`, `Создан кружок «${club.title}»`, 'INFO', auth.user); save()
      return { status: 201, body: { club: decorateClub(club) } }
    }
    const orgM = path.match(/^\/api\/organizer\/clubs\/(\d+)$/)
    if (orgM) {
      const auth = requireRole(['ORGANIZER', 'ADMIN']); if (auth.error) return auth.error
      const idx = state.clubs.findIndex((c) => c.id === Number(orgM[1])); if (idx === -1) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      if (auth.user.role === 'ORGANIZER' && state.clubs[idx].organizerId !== auth.user.id) {
        return { status: 403, body: { statusMessage: 'Нельзя изменять чужой кружок' } }
      }
      if (method === 'PATCH') {
        const err = validateClubInput(body, true); if (err) return { status: 400, body: { statusMessage: err } }
        const cur = state.clubs[idx]
        state.clubs[idx] = { ...cur, ...['title','genderAllowed','priceUnit','city','venueName','address','description'].reduce((a,k)=>body[k]!==undefined?(a[k]=body[k],a):a,{}), ...['categoryId','ageMin','ageMax','priceAmount'].reduce((a,k)=>body[k]!==undefined?(a[k]=Number(body[k]),a):a,{}), ...['isFree','firstFree','enrollmentOpen'].reduce((a,k)=>body[k]!==undefined?(a[k]=Boolean(body[k]),a):a,{}) }
        if (state.clubs[idx].groups?.[0] && body?.capacity !== undefined) state.clubs[idx].groups[0].capacity = Number(body.capacity)
        writeAudit('CLUB_UPDATE', `Club#${cur.id}`, `Обновлён кружок «${state.clubs[idx].title}»`, 'INFO', auth.user); save()
        return { status: 200, body: { club: decorateClub(state.clubs[idx]) } }
      }
      if (method === 'DELETE') { const r = state.clubs.splice(idx, 1)[0]; writeAudit('CLUB_DELETE', `Club#${r.id}`, `Удалён кружок «${r.title}»`, 'WARN', auth.user); save(); return { status: 200, body: { ok: true } } }
    }

    // ADMIN: USERS, CATEGORIES, AUDIT LOGS, REPORTS, BACKUP & RESTORE
    if (method === 'GET' && path === '/api/admin/users') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      return { status: 200, body: { users: state.users.map(({ password, ...safe }) => ({ ...safe, isActive: safe.isActive !== false, childrenCount: state.children.filter((c) => c.userId === safe.id).length, enrollmentsCount: state.enrollments.filter((e) => e.userId === safe.id).length })) } }
    }
    const auM = path.match(/^\/api\/admin\/users\/(\d+)$/)
    if (auM) {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      const id = Number(auM[1]), idx = state.users.findIndex((x) => x.id === id)
      if (idx === -1) return { status: 404, body: { statusMessage: 'Пользователь не найден' } }
      if (method === 'PATCH') {
        if (id === auth.user.id && (body?.isActive === false || (body?.role && body.role !== 'ADMIN'))) return { status: 400, body: { statusMessage: 'Нельзя заблокировать или понизить собственного администратора' } }
        if (body?.role && !['PARENT', 'ORGANIZER', 'ADMIN'].includes(body.role)) return { status: 400, body: { statusMessage: 'Недопустимая роль' } }
        if (body?.role) state.users[idx].role = body.role
        if (body?.isActive !== undefined) state.users[idx].isActive = Boolean(body.isActive)
        writeAudit('USER_UPDATE', `User#${id}`, `role=${state.users[idx].role}, active=${state.users[idx].isActive}`, 'INFO', auth.user); save()
        const { password, ...safe } = state.users[idx]; return { status: 200, body: { user: safe } }
      }
      if (method === 'DELETE') {
        if (id === auth.user.id) return { status: 400, body: { statusMessage: 'Нельзя удалить текущую учётную запись' } }
        const r = state.users.splice(idx, 1)[0]; writeAudit('USER_DELETE', `User#${id}`, `Удалён ${r.email}`, 'WARN', auth.user); save()
        return { status: 200, body: { ok: true } }
      }
    }

    if (method === 'GET' && path === '/api/admin/categories') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      return { status: 200, body: { categories: Array.from(flatCategories().values()), tree: state.categories } }
    }
    if (method === 'POST' && path === '/api/admin/categories') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      const name = String(body?.name || '').trim(); if (name.length < 2) return { status: 400, body: { statusMessage: 'Название категории от 2 символов' } }
      const parentId = body?.parentId ? Number(body.parentId) : null
      const cat = { id: state.nextId++, name, slug: slugify(name), parentId }
      if (parentId) { const pr = state.categories.find((c) => c.id === parentId); if (!pr) return { status: 404, body: { statusMessage: 'Родительская категория не найдена' } }; (pr.children ||= []).push(cat) }
      else state.categories.push({ ...cat, children: [] })
      writeAudit('CATEGORY_CREATE', `Category#${cat.id}`, `Добавлена категория «${name}»`, 'INFO', auth.user); save()
      return { status: 201, body: { category: cat } }
    }
    const acM = path.match(/^\/api\/admin\/categories\/(\d+)$/)
    if (acM) {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      const cid = Number(acM[1])
      if (method === 'PATCH') {
        const name = String(body?.name || '').trim(); if (name.length < 2) return { status: 400, body: { statusMessage: 'Название от 2 символов' } }
        let found = null
        for (const r of state.categories) {
          if (r.id === cid) { r.name = name; r.slug = slugify(name); found = r; break }
          const sub = (r.children || []).find((c) => c.id === cid)
          if (sub) { sub.name = name; sub.slug = slugify(name); found = sub; break }
        }
        if (!found) return { status: 404, body: { statusMessage: 'Категория не найдена' } }
        writeAudit('CATEGORY_UPDATE', `Category#${cid}`, `Переименована в «${name}»`, 'INFO', auth.user); save()
        return { status: 200, body: { category: found } }
      }
      if (method === 'DELETE') {
        let del = null
        const ri = state.categories.findIndex((c) => c.id === cid)
        if (ri >= 0) del = state.categories.splice(ri, 1)[0].name
        else for (const r of state.categories) { const si = (r.children || []).findIndex((c) => c.id === cid); if (si >= 0) { del = r.children.splice(si, 1)[0].name; break } }
        if (!del) return { status: 404, body: { statusMessage: 'Категория не найдена' } }
        writeAudit('CATEGORY_DELETE', `Category#${cid}`, `Удалена категория «${del}»`, 'WARN', auth.user); save()
        return { status: 200, body: { ok: true } }
      }
    }

    if (method === 'GET' && path === '/api/admin/audit-logs') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      const act = (p.get('action') || '').trim().toUpperCase(), q = (p.get('q') || '').trim().toLowerCase()
      let logs = state.auditLogs || []
      if (act) logs = logs.filter((l) => l.action.includes(act))
      if (q) logs = logs.filter((l) => [l.action, l.entity, l.actorEmail, l.details].join(' ').toLowerCase().includes(q))
      return { status: 200, body: { logs } }
    }

    if (method === 'GET' && path === '/api/admin/reports') {
      const auth = requireRole(['ADMIN', 'ORGANIZER']); if (auth.error) return auth.error
      const scopedClubs = auth.user.role === 'ADMIN' ? state.clubs : state.clubs.filter((c) => c.organizerId === auth.user.id)
      const scopedIds = new Set(scopedClubs.map((c) => c.id))
      const scopedEnr = auth.user.role === 'ADMIN' ? state.enrollments : state.enrollments.filter((e) => scopedIds.has(e.clubId))
      let totalCapacity = 0, totalEnrolled = 0
      const clubsReport = scopedClubs.map((c) => decorateClub(c)).map((c) => {
        const cap = (c.groups || []).reduce((s, g) => s + Number(g.capacity || 0), 0)
        const enr = (c.groups || []).reduce((s, g) => s + Number(g.enrolledCount || 0), 0)
        totalCapacity += cap; totalEnrolled += enr
        return { id: c.id, title: c.title, city: c.city, category: c.category?.name || '—', price: c.isFree ? 'Бесплатно' : `${c.priceAmount} ₽`, capacity: cap, enrolledCount: enr, fillPercent: cap ? Math.round((enr / cap) * 100) : 0, rating: c.rating, enrollmentsCount: scopedEnr.filter((e) => e.clubId === c.id).length }
      })
      const enrollmentsReport = scopedEnr.map((e) => {
        const club = state.clubs.find((c) => c.id === e.clubId), grp = (club?.groups || []).find((g) => g.id === e.groupId)
        const ch = state.children.find((x) => x.id === e.childId), par = state.users.find((x) => x.id === e.userId)
        return { id: e.id, createdAt: e.createdAt, childName: ch?.name || '—', parentName: par?.fullName || '—', parentPhone: e.parentPhone || par?.phone || '—', clubTitle: club?.title || '—', groupTitle: grp?.title || '—', status: e.status, comment: e.comment || '' }
      })
      return { status: 200, body: { summary: { generatedAt: new Date().toISOString(), totalUsers: state.users.length, totalClubs: scopedClubs.length, totalChildren: state.children.length, totalEnrollments: scopedEnr.length, pendingEnrollments: scopedEnr.filter((e) => e.status === 'PENDING').length, approvedEnrollments: scopedEnr.filter((e) => e.status === 'APPROVED').length, rejectedEnrollments: scopedEnr.filter((e) => e.status === 'REJECTED').length, totalCapacity, totalEnrolled, avgFillPercent: totalCapacity ? Math.round((totalEnrolled / totalCapacity) * 100) : 0 }, clubsReport, enrollmentsReport } }
    }

    if (method === 'GET' && path === '/api/admin/backup') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      writeAudit('BACKUP_CREATE', 'Database', `Экспорт БД (${state.clubs.length} кружков, ${state.users.length} пользователей)`, 'INFO', auth.user); save()
      return { status: 200, body: { version: '1.0', app: 'KidsConnect', exportedAt: new Date().toISOString(), data: JSON.parse(JSON.stringify(state)) } }
    }

    if (method === 'POST' && path === '/api/admin/restore') {
      const auth = requireRole(['ADMIN']); if (auth.error) return auth.error
      const payload = body?.data
      if (!payload || !Array.isArray(payload.users) || !Array.isArray(payload.clubs) || !Array.isArray(payload.categories)) {
        return { status: 400, body: { statusMessage: 'Некорректный формат резервной копии' } }
      }
      const actor = auth.user
      state = JSON.parse(JSON.stringify(payload))
      state.currentUserId = actor.id
      if (!Array.isArray(state.auditLogs)) state.auditLogs = []
      writeAudit('BACKUP_RESTORE', 'Database', `Восстановлено из бэкапа (${state.clubs.length} кружков, ${state.users.length} пользователей)`, 'WARN', actor)
      save()
      return { status: 200, body: { ok: true, restoredClubs: state.clubs.length, restoredUsers: state.users.length } }
    }

    if (method === 'GET' && path === '/api/geo/reverse') return { status: 200, body: { city: 'Новосибирск', address: 'Новосибирск, центр' } }
    if (method === 'GET' && path === '/api/geo/geocode') return { status: 200, body: { city: 'Новосибирск', lat: 55.0302, lng: 82.9204, address: p.get('q') || 'Новосибирск' } }

    return { status: 404, body: { statusMessage: `Route not found: ${method} ${path}` } }
  }
}