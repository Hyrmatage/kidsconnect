// @ts-nocheck
const STORAGE_KEY = 'kidsconnect_mock_db_v1'

const CITY_COORDS = {
  'Новосибирск': { lat: 55.0302, lng: 82.9204 },
  'Иркутск': { lat: 52.2869, lng: 104.3050 },
  'Москва': { lat: 55.7558, lng: 37.6173 },
  'Санкт-Петербург': { lat: 59.9343, lng: 30.3351 }
}

function calcAge(birthDate) {
  if (!birthDate) return 8
  const dob = new Date(birthDate)
  const diff = Date.now() - dob.getTime()
  return Math.max(3, Math.min(18, Math.floor(diff / (365.25 * 24 * 3600 * 1000))))
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (v) => (v * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10
}

function buildInitialState() {
  const categories = [
    {
      id: 1,
      name: 'Школы искусств и творчество',
      slug: 'art',
      children: [
        { id: 101, name: 'Художественные школы', slug: 'art-school', parentId: 1 },
        { id: 102, name: 'Хореография (танцы)', slug: 'dance', parentId: 1 },
        { id: 103, name: 'Музыкальные школы', slug: 'music', parentId: 1 }
      ]
    },
    {
      id: 2,
      name: 'Информационные технологии',
      slug: 'it',
      children: [
        { id: 201, name: 'Робототехника', slug: 'robotics', parentId: 2 },
        { id: 202, name: 'Программирование', slug: 'programming', parentId: 2 }
      ]
    },
    { id: 3, name: 'Дворцы творчества', slug: 'palace', children: [] },
    {
      id: 4,
      name: 'Спорт и единоборства',
      slug: 'sport',
      children: [
        { id: 401, name: 'Дзюдо и борьба', slug: 'judo', parentId: 4 },
        { id: 402, name: 'Плавание', slug: 'swimming', parentId: 4 },
        { id: 403, name: 'Лёгкая атлетика', slug: 'athletics', parentId: 4 }
      ]
    },
    {
      id: 5,
      name: 'Интеллект и языки',
      slug: 'intellect',
      children: [
        { id: 501, name: 'Шахматы', slug: 'chess', parentId: 5 },
        { id: 502, name: 'Иностранные языки', slug: 'languages', parentId: 5 }
      ]
    }
  ]

  const clubs = [
    {
      id: 1,
      title: 'Python и шахматы — KidsConnect Демо-клуб',
      tag: 'Python',
      categoryId: 202,
      city: 'Новосибирск',
      venueName: 'Учебный класс «Код и Логика»',
      address: 'г. Новосибирск, Красный проспект, д. 72',
      lat: 55.0415,
      lng: 82.9178,
      phone: '+7 (383) 200-11-22',
      email: 'coach@kidsconnect.ru',
      ageMin: 8,
      ageMax: 17,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: true,
      priceAmount: 4500,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/programming.svg',
      description: 'Практические занятия по программированию на Python, созданию игр и алгоритмическому мышлению с элементами шахматной тактики.',
      programs: [
        { id: 1, level: 'Базовый', title: 'Основы Python и логики (72 часа)', content: 'Переменные, циклы, функции, первые мини-игры и логические задачи.' },
        { id: 2, level: 'Продвинутый', title: 'Веб-приложения и алгоритмы (108 часов)', content: 'Работа с API, боты и участие в олимпиадах.' }
      ],
      groups: [
        {
          id: 11,
          title: 'Начальный поток (8–12 лет)',
          coachName: 'Петрова Елена Александровна',
          capacity: 20,
          enrolledCount: 14,
          duration: '9 месяцев',
          schedules: [
            { id: 101, daysOfWeek: ['Вт', 'Чт'], startTime: '16:00', endTime: '17:30' },
            { id: 102, daysOfWeek: ['Вт', 'Чт', 'Сб'], startTime: '18:00', endTime: '19:30' }
          ]
        }
      ],
      reviews: [
        { id: 1, userId: 1, authorName: 'Смирнова Анна', rating: 5, text: 'Сын в восторге, уже написал первую игру на Python!', createdAt: '2026-11-12T10:00:00.000Z' }
      ]
    },
    {
      id: 2,
      title: 'Дворец творчества «Юниор»',
      tag: 'ДворецЮниор',
      categoryId: 3,
      city: 'Новосибирск',
      venueName: 'ДТД УМ «Юниор»',
      address: 'г. Новосибирск, ул. Кирова, д. 44/1',
      lat: 55.0189,
      lng: 82.9379,
      phone: '+7 (383) 217-91-41',
      email: 'info@kidsconnect.ru',
      ageMin: 6,
      ageMax: 18,
      genderAllowed: 'ANY',
      isFree: true,
      firstFree: false,
      priceAmount: 0,
      priceUnit: 'месяц',
      enrollmentOpen: false,
      imagePath: 'images/clubs/creativity-palace.svg',
      description: 'Крупный муниципальный дворец детского творчества: технические кружки, изостудия, театр и спортивные секции.',
      programs: [
        { id: 3, level: 'Ознакомительный', title: 'Многопрофильная программа (144 часа)', content: 'Творческие и технические мастерские, городские фестивали.' }
      ],
      groups: [
        {
          id: 12,
          title: 'Основной учебный поток',
          coachName: 'Педагоги ДТД УМ «Юниор»',
          capacity: 25,
          enrolledCount: 19,
          duration: '12 месяцев',
          schedules: [
            { id: 103, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '15:00', endTime: '16:30' },
            { id: 104, daysOfWeek: ['Вт', 'Чт', 'Сб'], startTime: '10:00', endTime: '11:30' }
          ]
        }
      ],
      reviews: [
        { id: 2, userId: 1, authorName: 'Елена О.', rating: 5, text: 'Много бесплатных секций и внимательные педагоги.', createdAt: '2026-11-18T12:00:00.000Z' }
      ]
    },
    {
      id: 3,
      title: 'Школа робототехники «Лига Роботов»',
      tag: 'ЛигаРоботов',
      categoryId: 201,
      city: 'Новосибирск',
      venueName: 'Лига Роботов (Горский)',
      address: 'г. Новосибирск, ул. Немировича-Данченко, д. 142',
      lat: 54.9917,
      lng: 82.9059,
      phone: '+7 (383) 280-45-90',
      email: 'robotics@kidsconnect.ru',
      ageMin: 6,
      ageMax: 16,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: true,
      priceAmount: 4800,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/robotics.svg',
      description: 'Конструирование и программирование роботов на LEGO Education и Arduino, подготовка к соревнованиям.',
      programs: [
        { id: 4, level: 'Базовый', title: 'Механика и датчики (96 часов)', content: 'Сборка автономных роботов, алгоритмы движения по линии.' }
      ],
      groups: [
        {
          id: 13,
          title: 'Инженеры выходного дня',
          coachName: 'Петрова Елена Александровна',
          capacity: 16,
          enrolledCount: 11,
          duration: '9 месяцев',
          schedules: [
            { id: 105, daysOfWeek: ['Сб', 'Вс'], startTime: '11:00', endTime: '13:00' },
            { id: 106, daysOfWeek: ['Сб', 'Вс'], startTime: '14:00', endTime: '16:00' }
          ]
        }
      ],
      reviews: [
        { id: 3, userId: 1, authorName: 'Олег Б.', rating: 5, text: 'Отличные наборы деталей, дети реально понимают физику и код.', createdAt: '2026-11-10T14:00:00.000Z' }
      ]
    },
    {
      id: 4,
      title: 'Бассейн «Нептун» — Секция плавания',
      tag: 'Плавание',
      categoryId: 402,
      city: 'Новосибирск',
      venueName: 'Спорткомплекс «Нептун»',
      address: 'г. Новосибирск, ул. Богдана Хмельницкого, д. 25',
      lat: 55.0748,
      lng: 82.9482,
      phone: '+7 (383) 276-33-15',
      email: 'swim@kidsconnect.ru',
      ageMin: 6,
      ageMax: 17,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: false,
      priceAmount: 4400,
      priceUnit: '8 занятий',
      enrollmentOpen: true,
      imagePath: 'images/clubs/swimming.svg',
      description: 'Обучение спортивному плаванию всех стилей, укрепление осанки и выносливости под руководством тренеров СШОР.',
      programs: [
        { id: 5, level: 'Базовый', title: 'Кроль и плавание на спине', content: 'Постановка дыхания, техника старта и поворотов.' }
      ],
      groups: [
        {
          id: 14,
          title: 'Оздоровительная группа',
          coachName: 'Соколов Игорь Викторович',
          capacity: 15,
          enrolledCount: 10,
          duration: '10 месяцев',
          schedules: [
            { id: 107, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '17:30', endTime: '18:30' }
          ]
        }
      ],
      reviews: [
        { id: 4, userId: 1, authorName: 'Марина К.', rating: 5, text: 'Чистая вода, удобный график вечером после школы.', createdAt: '2026-11-05T09:00:00.000Z' }
      ]
    },
    {
      id: 5,
      title: 'Секция дзюдо (СК «Вымпел»)',
      tag: 'Дзюдо',
      categoryId: 401,
      city: 'Иркутск',
      venueName: 'Спортивный клуб «Вымпел»',
      address: 'г. Иркутск, ул. Ленина, д. 18',
      lat: 52.2855,
      lng: 104.2810,
      phone: '+7 (3952) 55-12-34',
      email: 'judo@kidsconnect.ru',
      ageMin: 7,
      ageMax: 16,
      genderAllowed: 'ANY',
      isFree: true,
      firstFree: true,
      priceAmount: 0,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/judo.svg',
      description: 'Дисциплина, безопасная техника падений, ОФП и подготовка к юношеским разрядам по дзюдо.',
      programs: [
        { id: 6, level: 'Начальный', title: 'Основы борьбы и страховки', content: 'Акробатика, координация, базовые броски.' }
      ],
      groups: [
        {
          id: 15,
          title: 'Младшая сборная (7–12 лет)',
          coachName: 'Петрова Елена Александровна',
          capacity: 20,
          enrolledCount: 15,
          duration: '12 месяцев',
          schedules: [
            { id: 108, daysOfWeek: ['Пн', 'Ср', 'Пт'], startTime: '18:00', endTime: '19:30' }
          ]
        }
      ],
      reviews: [
        { id: 5, userId: 1, authorName: 'Дмитрий В.', rating: 5, text: 'Тренер отлично держит дисциплину, ребёнок стал увереннее.', createdAt: '2026-11-02T16:00:00.000Z' }
      ]
    },
    {
      id: 6,
      title: 'Детская художественная студия «Палитра»',
      tag: 'Рисование',
      categoryId: 101,
      city: 'Иркутск',
      venueName: 'Арт-пространство «Палитра»',
      address: 'г. Иркутск, ул. Карла Маркса, д. 26',
      lat: 52.2830,
      lng: 104.2895,
      phone: '+7 (3952) 44-90-12',
      email: 'art@kidsconnect.ru',
      ageMin: 5,
      ageMax: 15,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: true,
      priceAmount: 3600,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/art-school.svg',
      description: 'Академический рисунок, акварель, гуашь, лепка и подготовка портфолио для художественных школ.',
      programs: [
        { id: 7, level: 'Базовый', title: 'Цвет и композиция', content: 'Работа с натурой, цветоведение, выставочные работы.' }
      ],
      groups: [
        {
          id: 16,
          title: 'Творческая мастерская',
          coachName: 'Морозова Ольга Игоревна',
          capacity: 12,
          enrolledCount: 8,
          duration: '9 месяцев',
          schedules: [
            { id: 109, daysOfWeek: ['Вт', 'Чт'], startTime: '15:30', endTime: '17:00' }
          ]
        }
      ],
      reviews: []
    },
    {
      id: 7,
      title: 'Студия современной хореографии «Импульс»',
      tag: 'Танцы',
      categoryId: 102,
      city: 'Москва',
      venueName: 'Культурный центр «Импульс»',
      address: 'г. Москва, ул. Тверская, д. 22',
      lat: 55.7652,
      lng: 37.6048,
      phone: '+7 (495) 510-22-11',
      email: 'dance@kidsconnect.ru',
      ageMin: 5,
      ageMax: 16,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: true,
      priceAmount: 5500,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/dance.svg',
      description: 'Современные танцы, ритмика, растяжка и выступления на сцене.',
      programs: [
        { id: 8, level: 'Базовый', title: 'Ритмика и эстрадный танец', content: 'Постановка корпуса, чувство ритма, отчётные концерты.' }
      ],
      groups: [
        {
          id: 17,
          title: 'Группа 6–11 лет',
          coachName: 'Волкова Дарья Сергеевна',
          capacity: 18,
          enrolledCount: 12,
          duration: '9 месяцев',
          schedules: [
            { id: 110, daysOfWeek: ['Пн', 'Ср'], startTime: '17:00', endTime: '18:30' }
          ]
        }
      ],
      reviews: []
    },
    {
      id: 8,
      title: 'Шахматная академия «Гроссмейстер»',
      tag: 'Шахматы',
      categoryId: 501,
      city: 'Санкт-Петербург',
      venueName: 'Клуб «Гроссмейстер»',
      address: 'г. Санкт-Петербург, Невский проспект, д. 88',
      lat: 59.9324,
      lng: 30.3519,
      phone: '+7 (812) 401-77-88',
      email: 'chess@kidsconnect.ru',
      ageMin: 5,
      ageMax: 16,
      genderAllowed: 'ANY',
      isFree: false,
      firstFree: true,
      priceAmount: 4200,
      priceUnit: 'месяц',
      enrollmentOpen: true,
      imagePath: 'images/clubs/chess.svg',
      description: 'Обучение шахматам от нуля до разрядов, турнирная практика и разбор классических партий.',
      programs: [
        { id: 9, level: 'Базовый', title: 'Дебют и тактические удары', content: 'Правила, мат в 2 хода, основы эндшпиля.' }
      ],
      groups: [
        {
          id: 18,
          title: 'Начинающие шахматисты',
          coachName: 'Громов Алексей Павлович',
          capacity: 16,
          enrolledCount: 9,
          duration: '9 месяцев',
          schedules: [
            { id: 111, daysOfWeek: ['Вт', 'Чт', 'Сб'], startTime: '16:30', endTime: '18:00' }
          ]
        }
      ],
      reviews: []
    }
  ]

  const users = [
    {
      id: 1,
      email: 'parent@kidsconnect.ru',
      password: '123456',
      fullName: 'Смирнова Анна Сергеевна',
      phone: '+7 (999) 123-45-67',
      role: 'PARENT',
      favoriteIds: [1, 2]
    },
    {
      id: 2,
      email: 'coach@kidsconnect.ru',
      password: '123456',
      fullName: 'Петрова Елена Александровна',
      phone: '+7 (999) 765-43-21',
      role: 'ORGANIZER',
      favoriteIds: []
    }
  ]

  const children = [
    { id: 1, userId: 1, name: 'Артём', birthDate: '2016-05-14', gender: 'MALE', interestIds: [201, 202, 401] },
    { id: 2, userId: 1, name: 'София', birthDate: '2019-09-20', gender: 'FEMALE', interestIds: [101, 102] }
  ]

  const enrollments = [
    {
      id: 1,
      userId: 1,
      childId: 1,
      clubId: 1,
      groupId: 11,
      scheduleId: 102,
      parentPhone: '+7 (999) 123-45-67',
      comment: 'Есть базовый опыт в Scratch',
      status: 'APPROVED',
      rejectionReason: null,
      createdAt: '2026-11-20T09:00:00.000Z'
    },
    {
      id: 2,
      userId: 1,
      childId: 1,
      clubId: 5,
      groupId: 15,
      scheduleId: 108,
      parentPhone: '+7 (999) 123-45-67',
      comment: 'Хотим прийти на пробное занятие',
      status: 'PENDING',
      rejectionReason: null,
      createdAt: '2026-11-25T14:30:00.000Z'
    }
  ]

  const notifications = [
    {
      id: 1,
      userId: 1,
      title: 'Заявка одобрена',
      message: 'Артём зачислен в кружок «Python и шахматы — KidsConnect Демо-клуб».',
      isRead: false,
      createdAt: '2026-11-21T11:00:00.000Z'
    },
    {
      id: 2,
      userId: 2,
      title: 'Новая заявка на запись',
      message: 'Смирнова Анна отправила заявку для ребёнка Артём в «Секция дзюдо (СК «Вымпел»)».',
      isRead: false,
      createdAt: '2026-11-25T14:31:00.000Z'
    }
  ]

  return {
    categories,
    clubs,
    users,
    children,
    enrollments,
    notifications,
    currentUserId: null,
    nextId: 500
  }
}

export function createMockApiHandler(options = {}) {
  const baseUrl = (options.baseUrl || '/').replace(/\/?$/, '/')
  const storage = options.storage || null

  let state = null
  if (storage) {
    try {
      const saved = storage.getItem(STORAGE_KEY)
      if (saved) state = JSON.parse(saved)
    } catch {
      state = null
    }
  }
  if (!state) state = buildInitialState()

  function save() {
    if (!storage) return
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore quota errors
    }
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

  function decorateClub(club, userLat = null, userLng = null) {
    const catMap = flatCategories()
    const cat = catMap.get(club.categoryId) || { id: club.categoryId, name: 'Кружок', slug: 'club' }
    const reviews = (club.reviews || []).map((r) => ({
      ...r,
      user: { fullName: r.authorName || 'Родитель' }
    }))
    const rating = reviews.length
      ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length) * 10) / 10
      : 4.8
    const img = club.imagePath
      ? (club.imagePath.startsWith('http') ? club.imagePath : `${baseUrl}${club.imagePath.replace(/^\/+/, '')}`)
      : `${baseUrl}images/clubs/creativity-palace.svg`
    const distanceKm =
      userLat !== null && userLng !== null && club.lat && club.lng
        ? haversineKm(userLat, userLng, club.lat, club.lng)
        : null
    return {
      ...club,
      imageUrl: img,
      category: cat,
      rating,
      reviewsCount: reviews.length,
      reviews,
      distanceKm
    }
  }

  function decorateChild(child) {
    const catMap = flatCategories()
    return {
      ...child,
      age: calcAge(child.birthDate),
      interests: (child.interestIds || [])
        .map((id) => catMap.get(id))
        .filter(Boolean)
        .map((c) => ({ id: c.id, name: c.name }))
    }
  }

  function getCurrentUser() {
    if (!state.currentUserId) return null
    return state.users.find((u) => u.id === state.currentUserId) || null
  }

  function buildAuthPayload(user) {
    if (!user) return { user: null, children: [], favoriteIds: [] }
    const kids = state.children.filter((c) => c.userId === user.id).map(decorateChild)
    const favs = user.favoriteIds || []
    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      children: kids,
      favoriteIds: favs
    }
    return { user: safeUser, children: kids, favoriteIds: favs }
  }

  function filterClubs(params) {
    const q = (params.get('q') || params.get('search') || '').trim().toLowerCase()
    const city = (params.get('city') || '').trim()
    const price = (params.get('price') || params.get('priceType') || '').toLowerCase()
    const isFreeParam = params.get('isFree')
    const age = params.get('age') ? Number(params.get('age')) : null
    const gender = (params.get('gender') || '').toUpperCase()
    const categoryId = params.get('categoryId') ? Number(params.get('categoryId')) : null
    const day = (params.get('day') || params.get('dayOfWeek') || '').trim()
    const timeOfDay = (params.get('timeOfDay') || '').trim().toLowerCase()
    const lat = params.get('lat') ? Number(params.get('lat')) : null
    const lng = params.get('lng') ? Number(params.get('lng')) : null
    const sort = (params.get('sort') || '').toLowerCase()

    const catMap = flatCategories()
    let list = state.clubs.map((c) => decorateClub(c, lat, lng))

    if (city && city !== 'Все города' && city.toLowerCase() !== 'all') {
      list = list.filter((c) => c.city.toLowerCase() === city.toLowerCase())
    }
    if (q) {
      list = list.filter((c) =>
        [c.title, c.description, c.address, c.venueName, c.city, c.category?.name, c.tag]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    }
    if (price === 'free' || isFreeParam === 'true') {
      list = list.filter((c) => c.isFree)
    } else if (price === 'paid' || isFreeParam === 'false') {
      list = list.filter((c) => !c.isFree)
    }
    if (age && !Number.isNaN(age)) {
      list = list.filter((c) => c.ageMin <= age && c.ageMax >= age)
    }
    if (gender === 'MALE' || gender === 'FEMALE') {
      list = list.filter((c) => c.genderAllowed === 'ANY' || c.genderAllowed === gender)
    }
    if (categoryId) {
      list = list.filter((c) => {
        if (c.categoryId === categoryId) return true
        const cat = catMap.get(c.categoryId)
        return cat?.parentId === categoryId
      })
    }
    if (day) {
      list = list.filter((c) =>
        (c.groups || []).some((g) => (g.schedules || []).some((s) => (s.daysOfWeek || []).includes(day)))
      )
    }
    if (timeOfDay) {
      list = list.filter((c) =>
        (c.groups || []).some((g) =>
          (g.schedules || []).some((s) => {
            const h = Number(String(s.startTime || '12:00').split(':')[0])
            if (timeOfDay === 'morning') return h < 12
            if (timeOfDay === 'afternoon' || timeOfDay === 'day') return h >= 12 && h < 17
            if (timeOfDay === 'evening') return h >= 17
            return true
          })
        )
      )
    }
    if ((sort === 'distance' || sort === 'nearby' || params.get('nearby') === 'true') && lat !== null && lng !== null) {
      list.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999))
    }
    return list
  }

  return function handle(methodRaw, pathWithQuery, body = {}) {
    const method = String(methodRaw || 'GET').toUpperCase()
    const u = new URL(pathWithQuery, 'http://mock.local')
    const path = u.pathname.replace(/\/+$/, '')
    const params = u.searchParams

    // 1. Health / Cities / Categories
    if (method === 'GET' && path === '/api/health') {
      return { status: 200, body: { ok: true, mode: 'mock-api' } }
    }

    if (method === 'GET' && path === '/api/cities') {
      const counts = new Map()
      for (const c of state.clubs) {
        counts.set(c.city, (counts.get(c.city) || 0) + 1)
      }
      const cities = Array.from(counts.entries()).map(([name, count]) => ({
        name,
        city: name,
        count,
        lat: CITY_COORDS[name]?.lat ?? 55.0302,
        lng: CITY_COORDS[name]?.lng ?? 82.9204
      }))
      return { status: 200, body: { cities } }
    }

    if (method === 'GET' && path === '/api/categories/tree') {
      const counts = new Map()
      for (const c of state.clubs) counts.set(c.categoryId, (counts.get(c.categoryId) || 0) + 1)
      const categories = state.categories.map((root) => {
        const children = (root.children || []).map((sub) => ({
          ...sub,
          count: counts.get(sub.id) || 0,
          clubsCount: counts.get(sub.id) || 0
        }))
        const total = (counts.get(root.id) || 0) + children.reduce((s, ch) => s + ch.count, 0)
        return { ...root, count: total, clubsCount: total, children }
      })
      return { status: 200, body: { categories } }
    }

    // 2. Auth
    if (method === 'GET' && path === '/api/auth/me') {
      return { status: 200, body: buildAuthPayload(getCurrentUser()) }
    }

    if (method === 'POST' && path === '/api/auth/login') {
      const email = String(body?.email || '').trim().toLowerCase()
      const password = String(body?.password || '')
      const user = state.users.find((x) => x.email.toLowerCase() === email && x.password === password)
      if (!user) return { status: 401, body: { statusMessage: 'Неверный email или пароль' } }
      state.currentUserId = user.id
      save()
      return { status: 200, body: buildAuthPayload(user) }
    }

    if (method === 'POST' && path === '/api/auth/register') {
      if (!body?.consentAccepted) {
        return { status: 400, body: { statusMessage: 'Необходимо согласие на обработку персональных данных' } }
      }
      const email = String(body?.email || '').trim().toLowerCase()
      if (!email || !body?.password || String(body.password).length < 6) {
        return { status: 400, body: { statusMessage: 'Проверьте корректность email и пароля (от 6 символов)' } }
      }
      if (state.users.some((x) => x.email.toLowerCase() === email)) {
        return { status: 409, body: { statusMessage: 'Пользователь с таким email уже существует' } }
      }
      const user = {
        id: state.nextId++,
        email,
        password: String(body.password),
        fullName: String(body.fullName || 'Новый пользователь'),
        phone: String(body.phone || ''),
        role: body.role === 'ORGANIZER' ? 'ORGANIZER' : 'PARENT',
        favoriteIds: []
      }
      state.users.push(user)
      state.currentUserId = user.id
      save()
      return { status: 201, body: buildAuthPayload(user) }
    }

    if (method === 'POST' && path === '/api/auth/logout') {
      state.currentUserId = null
      save()
      return { status: 200, body: { ok: true } }
    }

    // 3. Clubs & Map & Reviews
    if (method === 'GET' && (path === '/api/clubs' || path === '/api/clubs/map')) {
      const clubs = filterClubs(params)
      return { status: 200, body: { clubs, total: clubs.length } }
    }

    const clubReviewMatch = path.match(/^\/api\/clubs\/(\d+)\/reviews$/)
    if (method === 'POST' && clubReviewMatch) {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Войдите, чтобы оставить отзыв' } }
      const club = state.clubs.find((c) => c.id === Number(clubReviewMatch[1]))
      if (!club) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      const rev = {
        id: state.nextId++,
        userId: user.id,
        authorName: user.fullName,
        rating: Math.max(1, Math.min(5, Number(body?.rating || 5))),
        text: String(body?.text || '').trim(),
        createdAt: new Date().toISOString()
      }
      club.reviews = [rev, ...(club.reviews || [])]
      save()
      return { status: 201, body: { review: { ...rev, user: { fullName: user.fullName } }, club: decorateClub(club) } }
    }

    const clubIdMatch = path.match(/^\/api\/clubs\/(\d+)$/)
    if (method === 'GET' && clubIdMatch) {
      const club = state.clubs.find((c) => c.id === Number(clubIdMatch[1]))
      if (!club) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      return { status: 200, body: { club: decorateClub(club) } }
    }

    // 4. Recommendations
    if (method === 'GET' && path === '/api/recommendations') {
      const childId = params.get('childId') ? Number(params.get('childId')) : null
      const child = state.children.find((c) => c.id === childId) || null
      const clubs = filterClubs(params).map((c) => {
        const reasons = []
        let score = c.rating * 10
        if (child) {
          const age = calcAge(child.birthDate)
          if (c.ageMin <= age && c.ageMax >= age) {
            score += 20
            reasons.push('Подходит по возрасту')
          }
          if ((child.interestIds || []).includes(c.categoryId)) {
            score += 40
            reasons.push('Совпадает с интересами')
          }
        }
        if (c.firstFree) reasons.push('Первое занятие бесплатно')
        if (c.distanceKm !== null) reasons.push(`Рядом (${c.distanceKm} км)`)
        if (!reasons.length) reasons.push(`Высокий рейтинг ${c.rating} ★`)
        return { ...c, matchScore: score, matchReasons: reasons, reason: reasons.join(' • ') }
      })
      clubs.sort((a, b) => b.matchScore - a.matchScore)
      return { status: 200, body: { clubs, recommendations: clubs } }
    }

    // 5. Children
    if (method === 'GET' && path === '/api/children') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      return { status: 200, body: { children: state.children.filter((c) => c.userId === user.id).map(decorateChild) } }
    }

    if (method === 'POST' && path === '/api/children') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const child = {
        id: state.nextId++,
        userId: user.id,
        name: String(body?.name || 'Ребёнок'),
        birthDate: String(body?.birthDate || '2017-01-01'),
        gender: body?.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
        interestIds: Array.isArray(body?.interestIds) ? body.interestIds.map(Number) : []
      }
      state.children.push(child)
      save()
      return { status: 201, body: { child: decorateChild(child) } }
    }

    const childMatch = path.match(/^\/api\/children\/(\d+)$/)
    if (childMatch) {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const idx = state.children.findIndex((c) => c.id === Number(childMatch[1]) && c.userId === user.id)
      if (idx === -1) return { status: 404, body: { statusMessage: 'Профиль ребёнка не найден' } }
      if (method === 'PATCH') {
        const cur = state.children[idx]
        state.children[idx] = {
          ...cur,
          name: body?.name ?? cur.name,
          birthDate: body?.birthDate ?? cur.birthDate,
          gender: body?.gender ?? cur.gender,
          interestIds: Array.isArray(body?.interestIds) ? body.interestIds.map(Number) : cur.interestIds
        }
        save()
        return { status: 200, body: { child: decorateChild(state.children[idx]) } }
      }
      if (method === 'DELETE') {
        state.children.splice(idx, 1)
        save()
        return { status: 200, body: { ok: true } }
      }
    }

    // 6. Favorites
    if (method === 'GET' && path === '/api/favorites') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const ids = user.favoriteIds || []
      const clubs = state.clubs.filter((c) => ids.includes(c.id)).map((c) => decorateClub(c))
      return { status: 200, body: { clubs, favoriteIds: ids } }
    }

    if (method === 'POST' && path === '/api/favorites/toggle') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const clubId = Number(body?.clubId)
      user.favoriteIds = user.favoriteIds || []
      const idx = user.favoriteIds.indexOf(clubId)
      let isFavorite = false
      if (idx >= 0) {
        user.favoriteIds.splice(idx, 1)
      } else {
        user.favoriteIds.push(clubId)
        isFavorite = true
      }
      save()
      return { status: 200, body: { isFavorite, favoriteIds: user.favoriteIds } }
    }

    // 7. Enrollments
    if (method === 'GET' && path === '/api/enrollments') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const rows = user.role === 'ORGANIZER'
        ? state.enrollments
        : state.enrollments.filter((e) => e.userId === user.id)
      const enriched = rows
        .map((e) => {
          const club = state.clubs.find((c) => c.id === e.clubId) || state.clubs[0]
          const group = (club?.groups || []).find((g) => g.id === e.groupId) || club?.groups?.[0]
          const schedule = (group?.schedules || []).find((s) => s.id === e.scheduleId) || group?.schedules?.[0] || null
          const child = state.children.find((c) => c.id === e.childId) || { id: 0, name: 'Ребёнок', birthDate: '2016-01-01' }
          const parent = state.users.find((x) => x.id === e.userId) || { fullName: 'Родитель', email: '' }
          return {
            ...e,
            child: { ...child, age: calcAge(child.birthDate) },
            user: { fullName: parent.fullName, email: parent.email },
            schedule,
            group: {
              id: group?.id || 0,
              title: group?.title || 'Основная группа',
              club: {
                id: club?.id || 0,
                title: club?.title || 'Кружок',
                venueName: club?.venueName || '',
                address: club?.address || ''
              }
            }
          }
        })
        .reverse()
      return { status: 200, body: { enrollments: enriched } }
    }

    if (method === 'POST' && path === '/api/enrollments') {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Войдите в аккаунт для записи' } }
      let childId = body?.childId ? Number(body.childId) : null
      if (!childId && body?.newChild?.name) {
        const newKid = {
          id: state.nextId++,
          userId: user.id,
          name: String(body.newChild.name),
          birthDate: String(body.newChild.birthDate || '2017-01-01'),
          gender: body.newChild.gender === 'FEMALE' ? 'FEMALE' : 'MALE',
          interestIds: []
        }
        state.children.push(newKid)
        childId = newKid.id
      }
      const groupId = Number(body?.groupId)
      const club = state.clubs.find((c) => (c.groups || []).some((g) => g.id === groupId)) || state.clubs.find((c) => c.id === Number(body?.clubId))
      if (!club) return { status: 404, body: { statusMessage: 'Группа не найдена' } }
      const enr = {
        id: state.nextId++,
        userId: user.id,
        childId: childId || state.children.find((c) => c.userId === user.id)?.id || 1,
        clubId: club.id,
        groupId: groupId || club.groups[0]?.id,
        scheduleId: body?.scheduleId ? Number(body.scheduleId) : club.groups[0]?.schedules?.[0]?.id || null,
        parentPhone: String(body?.parentPhone || user.phone || '+7 (999) 000-00-00'),
        comment: String(body?.comment || ''),
        status: 'PENDING',
        rejectionReason: null,
        createdAt: new Date().toISOString()
      }
      state.enrollments.push(enr)
      state.notifications.unshift({
        id: state.nextId++,
        userId: user.id,
        title: 'Заявка отправлена',
        message: `Заявка в кружок «${club.title}» принята на рассмотрение.`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
      save()
      return { status: 201, body: { enrollment: enr } }
    }

    const enrMatch = path.match(/^\/api\/enrollments\/(\d+)$/)
    if (method === 'PATCH' && enrMatch) {
      const user = getCurrentUser()
      if (!user) return { status: 401, body: { statusMessage: 'Требуется авторизация' } }
      const enr = state.enrollments.find((e) => e.id === Number(enrMatch[1]))
      if (!enr) return { status: 404, body: { statusMessage: 'Заявка не найдена' } }
      enr.status = body?.status || enr.status
      if (body?.rejectionReason !== undefined) enr.rejectionReason = body.rejectionReason
      state.notifications.unshift({
        id: state.nextId++,
        userId: enr.userId,
        title: 'Обновление статуса заявки',
        message: `Статус вашей заявки изменён на: ${enr.status}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
      save()
      return { status: 200, body: { enrollment: enr } }
    }

    // 8. Notifications
    if (method === 'GET' && path === '/api/notifications') {
      const user = getCurrentUser()
      if (!user) return { status: 200, body: { notifications: [], unreadCount: 0 } }
      const list = state.notifications.filter((n) => n.userId === user.id)
      return { status: 200, body: { notifications: list, unreadCount: list.filter((n) => !n.isRead).length } }
    }

    if (method === 'POST' && path === '/api/notifications/read-all') {
      const user = getCurrentUser()
      if (user) {
        for (const n of state.notifications) {
          if (n.userId === user.id) n.isRead = true
        }
        save()
      }
      return { status: 200, body: { ok: true } }
    }

    const notifMatch = path.match(/^\/api\/notifications\/(\d+)\/read$/)
    if (method === 'PATCH' && notifMatch) {
      const n = state.notifications.find((x) => x.id === Number(notifMatch[1]))
      if (n) {
        n.isRead = true
        save()
      }
      return { status: 200, body: { ok: true } }
    }

    // 9. Organizer CRUD
    if (method === 'GET' && path === '/api/organizer/clubs') {
      return { status: 200, body: { clubs: state.clubs.map((c) => decorateClub(c)) } }
    }

    if (method === 'POST' && path === '/api/organizer/clubs') {
      const city = String(body?.city || 'Новосибирск')
      const baseCoords = CITY_COORDS[city] || CITY_COORDS['Новосибирск']
      const club = {
        id: state.nextId++,
        title: String(body?.title || 'Новый кружок'),
        tag: String(body?.title || 'Кружок').split(' ')[0],
        categoryId: Number(body?.categoryId || 202),
        city,
        venueName: String(body?.venueName || 'Учебный центр'),
        address: String(body?.address || `${city}, центр`),
        lat: body?.lat ?? baseCoords.lat + (Math.random() - 0.5) * 0.02,
        lng: body?.lng ?? baseCoords.lng + (Math.random() - 0.5) * 0.02,
        phone: '+7 (383) 200-00-00',
        email: 'coach@kidsconnect.ru',
        ageMin: Number(body?.ageMin || 7),
        ageMax: Number(body?.ageMax || 15),
        genderAllowed: body?.genderAllowed || 'ANY',
        isFree: Boolean(body?.isFree),
        firstFree: Boolean(body?.firstFree),
        priceAmount: Number(body?.priceAmount || 0),
        priceUnit: String(body?.priceUnit || 'месяц'),
        enrollmentOpen: body?.enrollmentOpen !== false,
        imagePath: 'images/clubs/creativity-palace.svg',
        description: String(body?.description || ''),
        programs: body?.programBasic
          ? [{ id: state.nextId++, level: 'Базовый', title: 'Базовая программа', content: String(body.programBasic) }]
          : [],
        groups: [
          {
            id: state.nextId++,
            title: 'Основная группа',
            coachName: String(body?.coachName || 'Педагог'),
            capacity: Number(body?.capacity || 20),
            enrolledCount: 0,
            duration: '9 месяцев',
            schedules: [
              {
                id: state.nextId++,
                daysOfWeek: Array.isArray(body?.daysOfWeek) ? body.daysOfWeek : ['Пн', 'Ср'],
                startTime: String(body?.startTime || '17:00'),
                endTime: String(body?.endTime || '18:30')
              }
            ]
          }
        ],
        reviews: []
      }
      state.clubs.unshift(club)
      save()
      return { status: 201, body: { club: decorateClub(club) } }
    }

    const orgClubMatch = path.match(/^\/api\/organizer\/clubs\/(\d+)$/)
    if (orgClubMatch) {
      const idx = state.clubs.findIndex((c) => c.id === Number(orgClubMatch[1]))
      if (idx === -1) return { status: 404, body: { statusMessage: 'Кружок не найден' } }
      if (method === 'PATCH') {
        const cur = state.clubs[idx]
        const updated = {
          ...cur,
          title: body?.title ?? cur.title,
          categoryId: body?.categoryId ? Number(body.categoryId) : cur.categoryId,
          genderAllowed: body?.genderAllowed ?? cur.genderAllowed,
          ageMin: body?.ageMin !== undefined ? Number(body.ageMin) : cur.ageMin,
          ageMax: body?.ageMax !== undefined ? Number(body.ageMax) : cur.ageMax,
          isFree: body?.isFree !== undefined ? Boolean(body.isFree) : cur.isFree,
          firstFree: body?.firstFree !== undefined ? Boolean(body.firstFree) : cur.firstFree,
          enrollmentOpen: body?.enrollmentOpen !== undefined ? Boolean(body.enrollmentOpen) : cur.enrollmentOpen,
          priceAmount: body?.priceAmount !== undefined ? Number(body.priceAmount) : cur.priceAmount,
          priceUnit: body?.priceUnit ?? cur.priceUnit,
          city: body?.city ?? cur.city,
          venueName: body?.venueName ?? cur.venueName,
          address: body?.address ?? cur.address,
          description: body?.description ?? cur.description
        }
        if (updated.groups?.[0]) {
          updated.groups[0].coachName = body?.coachName ?? updated.groups[0].coachName
          updated.groups[0].capacity = body?.capacity !== undefined ? Number(body.capacity) : updated.groups[0].capacity
          if (updated.groups[0].schedules?.[0]) {
            updated.groups[0].schedules[0].daysOfWeek = body?.daysOfWeek ?? updated.groups[0].schedules[0].daysOfWeek
            updated.groups[0].schedules[0].startTime = body?.startTime ?? updated.groups[0].schedules[0].startTime
            updated.groups[0].schedules[0].endTime = body?.endTime ?? updated.groups[0].schedules[0].endTime
          }
        }
        state.clubs[idx] = updated
        save()
        return { status: 200, body: { club: decorateClub(updated) } }
      }
      if (method === 'DELETE') {
        state.clubs.splice(idx, 1)
        save()
        return { status: 200, body: { ok: true } }
      }
    }

    // 10. Geo fallback
    if (method === 'GET' && path === '/api/geo/reverse') {
      const lat = Number(params.get('lat') || 55.0302)
      const lng = Number(params.get('lng') || 82.9204)
      let nearest = 'Новосибирск'
      let best = Infinity
      for (const [name, coords] of Object.entries(CITY_COORDS)) {
        const d = haversineKm(lat, lng, coords.lat, coords.lng)
        if (d < best) {
          best = d
          nearest = name
        }
      }
      return { status: 200, body: { city: nearest, address: `${nearest}, рядом с вами` } }
    }

    if (method === 'GET' && path === '/api/geo/geocode') {
      const q = (params.get('q') || '').toLowerCase()
      const found = Object.entries(CITY_COORDS).find(([name]) => q.includes(name.toLowerCase()))
      const [city, coords] = found || ['Новосибирск', CITY_COORDS['Новосибирск']]
      return { status: 200, body: { city, lat: coords.lat, lng: coords.lng, address: params.get('q') || city } }
    }

    return { status: 404, body: { statusMessage: `Mock API route not found: ${method} ${path}` } }
  }
}