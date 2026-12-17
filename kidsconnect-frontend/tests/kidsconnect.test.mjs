import test from 'node:test'
import assert from 'node:assert/strict'
import { createMockApiHandler, calcAge, haversineKm } from '../app/utils/mockApiEngine.mjs'

test('1. Граничные значения calcAge (мин=3, макс=18, невалидная дата)', () => {
  assert.equal(calcAge('2025-01-01'), 3)
  assert.equal(calcAge('1990-01-01'), 18)
  assert.equal(calcAge('invalid-date'), 8)
})

test('2. Расчёт гео-расстояния haversineKm', () => {
  assert.equal(haversineKm(55.03, 82.92, 55.03, 82.92), 0)
  assert.ok(haversineKm(55.03, 82.92, 55.75, 37.61) > 2500)
})

test('3. Поиск, фильтрация и сортировка каталога кружков', () => {
  const api = createMockApiHandler()
  const free = api('GET', '/api/clubs?isFree=true&city=Новосибирск')
  assert.equal(free.status, 200)
  assert.ok(free.body.clubs.length >= 1 && free.body.clubs.every((c) => c.isFree && c.city === 'Новосибирск'))
  const sorted = api('GET', '/api/clubs?sort=price_desc')
  assert.ok(sorted.body.clubs[0].priceAmount >= sorted.body.clubs.at(-1).priceAmount)
})

test('4. Негативный тест: регистрация без согласия ФЗ-152 отклоняется (400)', () => {
  const api = createMockApiHandler()
  const res = api('POST', '/api/auth/register', { email: 'new@test.ru', password: 'password1', consentAccepted: false })
  assert.equal(res.status, 400)
})

test('5. Негативный тест: короткий пароль (<6) и дубликат email (400 / 409)', () => {
  const api = createMockApiHandler()
  assert.equal(api('POST', '/api/auth/register', { email: 'short@test.ru', password: '123', consentAccepted: true }).status, 400)
  assert.equal(api('POST', '/api/auth/register', { email: 'parent@kidsconnect.ru', password: '123456', consentAccepted: true }).status, 409)
})

test('6. Негативный тест: неверный пароль (401) фиксируется в журнале аудита', () => {
  const api = createMockApiHandler()
  assert.equal(api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: 'wrong' }).status, 401)
  api('POST', '/api/auth/login', { email: 'admin@kidsconnect.ru', password: '123456' })
  const logs = api('GET', '/api/admin/audit-logs?action=LOGIN_FAILED')
  assert.ok(logs.body.logs.length >= 1)
})

test('7. Ролевой доступ (RBAC): PARENT не имеет доступа к админке и панели педагога (403)', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' })
  assert.equal(api('GET', '/api/admin/users').status, 403)
  assert.equal(api('GET', '/api/organizer/clubs').status, 403)
  assert.equal(api('GET', '/api/admin/backup').status, 403)
})

test('8. Полный CRUD профиля ребёнка + граничная проверка имени', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' })
  assert.equal(api('POST', '/api/children', { name: 'А' }).status, 400)
  const created = api('POST', '/api/children', { name: 'Максим', birthDate: '2018-04-10', gender: 'MALE' })
  assert.equal(created.status, 201)
  const id = created.body.child.id
  assert.equal(api('PATCH', `/api/children/${id}`, { name: 'Максимка' }).body.child.name, 'Максимка')
  assert.equal(api('DELETE', `/api/children/${id}`).status, 200)
})

test('9. Граничные значения отзыва (рейтинг 0/6 -> 400, рейтинг 1/5 -> 201)', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' })
  assert.equal(api('POST', '/api/clubs/1/reviews', { rating: 0, text: 'Плохо' }).status, 400)
  assert.equal(api('POST', '/api/clubs/1/reviews', { rating: 6, text: 'Отлично' }).status, 400)
  assert.equal(api('POST', '/api/clubs/1/reviews', { rating: 5, text: 'Очень хороший кружок' }).status, 201)
})

test('10. Граничные значения кружка (возраст, вместимость, цена)', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'coach@kidsconnect.ru', password: '123456' })
  assert.equal(api('POST', '/api/organizer/clubs', { title: 'Тест', ageMin: 15, ageMax: 8 }).status, 400)
  assert.equal(api('POST', '/api/organizer/clubs', { title: 'Тест', ageMin: 6, ageMax: 19 }).status, 400)
  assert.equal(api('POST', '/api/organizer/clubs', { title: 'Тест', capacity: 0 }).status, 400)
  assert.equal(api('POST', '/api/organizer/clubs', { title: 'Тест', priceAmount: -50 }).status, 400)
  const ok = api('POST', '/api/organizer/clubs', { title: 'Кружок 3D-моделирования', ageMin: 7, ageMax: 18, capacity: 1, priceAmount: 0, isFree: true })
  assert.equal(ok.status, 201)
})

test('11. Контроль заполняемости группы при одобрении заявок', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'coach@kidsconnect.ru', password: '123456' })
  const c = api('POST', '/api/organizer/clubs', { title: 'Мини-группа', capacity: 1 }).body.club
  const gId = c.groups[0].id
  api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' })
  const e1 = api('POST', '/api/enrollments', { clubId: c.id, groupId: gId, childId: 1 }).body.enrollment.id
  const e2 = api('POST', '/api/enrollments', { clubId: c.id, groupId: gId, childId: 2 }).body.enrollment.id
  api('POST', '/api/auth/login', { email: 'coach@kidsconnect.ru', password: '123456' })
  assert.equal(api('PATCH', `/api/enrollments/${e1}`, { status: 'APPROVED' }).status, 200)
  assert.equal(api('PATCH', `/api/enrollments/${e2}`, { status: 'APPROVED' }).status, 400)
})

test('12. Панель администратора: смена роли, блокировка и защита от самоблокировки', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'admin@kidsconnect.ru', password: '123456' })
  assert.equal(api('PATCH', '/api/admin/users/3', { isActive: false }).status, 400)
  assert.equal(api('PATCH', '/api/admin/users/1', { isActive: false }).status, 200)
  api('POST', '/api/auth/logout')
  assert.equal(api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' }).status, 403)
})

test('13. Панель администратора: CRUD справочника категорий', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'admin@kidsconnect.ru', password: '123456' })
  const cr = api('POST', '/api/admin/categories', { name: 'Астрономия' })
  assert.equal(cr.status, 201)
  const id = cr.body.category.id
  assert.equal(api('PATCH', `/api/admin/categories/${id}`, { name: 'Космонавтика' }).body.category.name, 'Космонавтика')
  assert.equal(api('DELETE', `/api/admin/categories/${id}`).status, 200)
})

test('14. Формирование аналитической сводки /api/admin/reports', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'admin@kidsconnect.ru', password: '123456' })
  const rep = api('GET', '/api/admin/reports')
  assert.equal(rep.status, 200)
  assert.ok(rep.body.summary.totalClubs >= 7 && rep.body.clubsReport.length >= 7)
})

test('15. Резервное копирование и восстановление БД (/api/admin/backup и /restore)', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'admin@kidsconnect.ru', password: '123456' })
  const backup = api('GET', '/api/admin/backup')
  assert.equal(backup.status, 200)
  const initialCount = backup.body.data.clubs.length
  api('DELETE', '/api/organizer/clubs/1')
  assert.equal(api('GET', '/api/clubs').body.clubs.length, initialCount - 1)
  const restored = api('POST', '/api/admin/restore', backup.body)
  assert.equal(restored.status, 200)
  assert.equal(api('GET', '/api/clubs').body.clubs.length, initialCount)
})

test('16. Изоляция кружков педагога и единая цена «Лига Роботов» (каталог = карта = 4800)', () => {
  const api = createMockApiHandler()
  const cat = api('GET', '/api/clubs').body.clubs.find((c) => c.title.includes('Лига Роботов'))
  const map = api('GET', '/api/clubs/map').body.clubs.find((c) => c.title.includes('Лига Роботов'))
  assert.equal(cat.priceAmount, 4800)
  assert.equal(map.priceAmount, 4800)

  api('POST', '/api/auth/login', { email: 'coach@kidsconnect.ru', password: '123456' })
  const orgClubs = api('GET', '/api/organizer/clubs').body.clubs
  const allClubs = api('GET', '/api/clubs').body.clubs
  assert.ok(orgClubs.length > 0 && orgClubs.length < allClubs.length)
  assert.ok(orgClubs.every((c) => c.organizerId === 2))
})

test('17. Режим ребёнка: сохранение «Хочу сюда» и уведомление родителю', () => {
  const api = createMockApiHandler()
  api('POST', '/api/auth/login', { email: 'parent@kidsconnect.ru', password: '123456' })
  const res = api('POST', '/api/children/1/wishlist/toggle', { clubId: 2 })
  assert.equal(res.status, 200)
  assert.equal(res.body.saved, true)
  assert.ok(res.body.wishlistIds.includes(2))
  const notifs = api('GET', '/api/notifications').body.notifications
  assert.ok(notifs.some((n) => n.title.includes('Выбор ребёнка')))
})