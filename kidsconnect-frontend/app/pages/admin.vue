<script setup lang="ts">
import { exportToExcelCsv, exportToWordDoc, exportToPdfPrint } from '~/utils/exportReports'

const tab = ref<'reports' | 'users' | 'categories' | 'audit' | 'backup'>('reports')
const user = ref<any>(null)
const notice = ref('')
const errorMsg = ref('')

const loginEmail = ref('admin@kidsconnect.ru')
const loginPassword = ref('123456')

const reports = ref<any>(null)
const users = ref<any[]>([])
const categories = ref<any[]>([])
const categoryTree = ref<any[]>([])
const newCatName = ref('')
const newCatParent = ref<number | ''>('')
const logs = ref<any[]>([])
const logFilter = ref('')

const setMsg = (ok: string, err = '') => { notice.value = ok; errorMsg.value = err }

async function loadMe() {
  const res: any = await $fetch('/api/auth/me')
  user.value = res?.user || null
  if (user.value?.role === 'ADMIN' || user.value?.role === 'ORGANIZER') {
    await loadAll()
  }
}

async function doLogin() {
  setMsg('')
  try {
    const res: any = await $fetch('/api/auth/login', { method: 'POST', body: { email: loginEmail.value, password: loginPassword.value } })
    user.value = res?.user || null
    await loadAll()
    setMsg(`Вы вошли как ${user.value.fullName} (${user.value.role})`)
  } catch (e: any) {
    setMsg('', e?.data?.statusMessage || 'Ошибка входа')
  }
}

async function loadAll() {
  try {
    reports.value = await $fetch('/api/admin/reports')
    if (user.value?.role === 'ADMIN') {
      const [uRes, cRes, lRes]: any[] = await Promise.all([
        $fetch('/api/admin/users'),
        $fetch('/api/admin/categories'),
        $fetch('/api/admin/audit-logs', { query: logFilter.value ? { q: logFilter.value } : {} })
      ])
      users.value = uRes.users || []
      categories.value = cRes.categories || []
      categoryTree.value = cRes.tree || []
      logs.value = lRes.logs || []
    }
  } catch (e: any) {
    setMsg('', e?.data?.statusMessage || 'Не удалось загрузить данные панели')
  }
}

async function updateUser(u: any, patch: any) {
  setMsg('')
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'PATCH', body: patch })
    await loadAll()
    setMsg(`Пользователь ${u.email} обновлён`)
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка обновления') }
}

async function deleteUser(u: any) {
  if (!confirm(`Удалить пользователя ${u.email}?`)) return
  setMsg('')
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    await loadAll()
    setMsg(`Пользователь ${u.email} удалён`)
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка удаления') }
}

async function createCategory() {
  setMsg('')
  try {
    await $fetch('/api/admin/categories', { method: 'POST', body: { name: newCatName.value, parentId: newCatParent.value || null } })
    newCatName.value = ''
    newCatParent.value = ''
    await loadAll()
    setMsg('Категория добавлена в справочник')
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка создания категории') }
}

async function renameCategory(c: any) {
  const name = prompt('Новое название категории:', c.name)
  if (!name || name.trim() === c.name) return
  try {
    await $fetch(`/api/admin/categories/${c.id}`, { method: 'PATCH', body: { name } })
    await loadAll()
    setMsg('Категория переименована')
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка') }
}

async function deleteCategory(c: any) {
  if (!confirm(`Удалить категорию «${c.name}»?`)) return
  try {
    await $fetch(`/api/admin/categories/${c.id}`, { method: 'DELETE' })
    await loadAll()
    setMsg('Категория удалена')
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка') }
}

function getClubsExportData() {
  const s = reports.value?.summary || {}
  const summary: [string, string | number][] = [
    ['Всего пользователей', s.totalUsers ?? 0],
    ['Всего кружков', s.totalClubs ?? 0],
    ['Всего заявок (одобрено / ожидает)', `${s.totalEnrollments ?? 0} (${s.approvedEnrollments ?? 0} / ${s.pendingEnrollments ?? 0})`],
    ['Средняя заполняемость групп', `${s.avgFillPercent ?? 0}% (${s.totalEnrolled ?? 0}/${s.totalCapacity ?? 0})`]
  ]
  const headers = ['ID', 'Название кружка', 'Город', 'Категория', 'Стоимость', 'Занято / Мест', 'Заполняемость', 'Рейтинг', 'Заявок']
  const rows = (reports.value?.clubsReport || []).map((c: any) => [
    c.id, c.title, c.city, c.category, c.price, `${c.enrolledCount}/${c.capacity}`, `${c.fillPercent}%`, c.rating, c.enrollmentsCount
  ])
  return { summary, headers, rows }
}

function getEnrollmentsExportData() {
  const headers = ['ID', 'Дата', 'Ребёнок', 'Родитель', 'Телефон', 'Кружок', 'Группа', 'Статус', 'Комментарий']
  const rows = (reports.value?.enrollmentsReport || []).map((e: any) => [
    e.id, new Date(e.createdAt).toLocaleDateString('ru-RU'), e.childName, e.parentName, e.parentPhone, e.clubTitle, e.groupTitle, e.status, e.comment
  ])
  return { headers, rows }
}

function downloadClubs(fmt: 'csv' | 'doc' | 'pdf') {
  const { summary, headers, rows } = getClubsExportData()
  if (fmt === 'csv') exportToExcelCsv('kidsconnect-clubs-report.csv', headers, rows)
  if (fmt === 'doc') exportToWordDoc('kidsconnect-clubs-report.doc', 'Сводный отчёт по кружкам ИС KidsConnect', summary, headers, rows)
  if (fmt === 'pdf') exportToPdfPrint('Сводный отчёт по кружкам ИС KidsConnect', summary, headers, rows)
}

function downloadEnrollments(fmt: 'csv' | 'doc' | 'pdf') {
  const { headers, rows } = getEnrollmentsExportData()
  if (fmt === 'csv') exportToExcelCsv('kidsconnect-enrollments.csv', headers, rows)
  if (fmt === 'doc') exportToWordDoc('kidsconnect-enrollments.doc', 'Реестр заявок на запись ИС KidsConnect', [], headers, rows)
  if (fmt === 'pdf') exportToPdfPrint('Реестр заявок на запись ИС KidsConnect', [], headers, rows)
}

async function downloadBackup() {
  setMsg('')
  try {
    const data = await $fetch('/api/admin/backup')
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kidsconnect-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    await loadAll()
    setMsg('Резервная копия БД успешно сформирована и скачана')
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка создания бэкапа') }
}

async function onRestoreFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  setMsg('')
  try {
    const parsed = JSON.parse(await file.text())
    const res: any = await $fetch('/api/admin/restore', { method: 'POST', body: parsed })
    await loadAll()
    setMsg(`БД восстановлена: кружков — ${res.restoredClubs}, пользователей — ${res.restoredUsers}`)
  } catch (e: any) { setMsg('', e?.data?.statusMessage || 'Ошибка восстановления из файла') }
}

onMounted(loadMe)
</script>

<template>
  <div class="adm-wrap">
    <div class="adm-head">
      <div>
        <h1>Панель администратора и отчётности — KidsConnect</h1>
        <p class="sub">Управление пользователями, справочником категорий, выгрузка отчётов, аудит и резервное копирование БД</p>
      </div>
      <NuxtLink to="/" class="btn-outline">← На главную</NuxtLink>
    </div>

    <div v-if="notice" class="alert ok">{{ notice }}</div>
    <div v-if="errorMsg" class="alert err">{{ errorMsg }}</div>

    <div v-if="!user || (user.role !== 'ADMIN' && user.role !== 'ORGANIZER')" class="card login-box">
      <h2>Вход в панель администратора</h2>
      <p class="sub">Тестовый администратор: <b>admin@kidsconnect.ru</b> / <b>123456</b> (для выгрузки отчётов также доступен педагог <b>coach@kidsconnect.ru</b>)</p>
      <div class="row">
        <input v-model="loginEmail" type="email" placeholder="Email" />
        <input v-model="loginPassword" type="password" placeholder="Пароль" />
        <button class="btn" @click="doLogin">Войти как администратор</button>
      </div>
    </div>

    <template v-else>
      <div class="tabs">
        <button :class="['tab', { active: tab === 'reports' }]" @click="tab = 'reports'">Отчёты и экспорт</button>
        <button v-if="user.role === 'ADMIN'" :class="['tab', { active: tab === 'users' }]" @click="tab = 'users'">Пользователи ({{ users.length }})</button>
        <button v-if="user.role === 'ADMIN'" :class="['tab', { active: tab === 'categories' }]" @click="tab = 'categories'">Категории ({{ categories.length }})</button>
        <button v-if="user.role === 'ADMIN'" :class="['tab', { active: tab === 'audit' }]" @click="tab = 'audit'">Журнал аудита ({{ logs.length }})</button>
        <button v-if="user.role === 'ADMIN'" :class="['tab', { active: tab === 'backup' }]" @click="tab = 'backup'">Бэкап и восстановление</button>
      </div>

      <!-- 1. ОТЧЁТЫ И ЭКСПОРТ -->
      <div v-if="tab === 'reports' && reports" class="card">
        <div class="kpi-grid">
          <div class="kpi"><span>Пользователей</span><b>{{ reports.summary.totalUsers }}</b></div>
          <div class="kpi"><span>Кружков</span><b>{{ reports.summary.totalClubs }}</b></div>
          <div class="kpi"><span>Заявок (одобрено)</span><b>{{ reports.summary.totalEnrollments }} ({{ reports.summary.approvedEnrollments }})</b></div>
          <div class="kpi"><span>Заполняемость</span><b>{{ reports.summary.avgFillPercent }}%</b></div>
        </div>

        <div class="export-bar">
          <div>
            <b>Сводка по кружкам:</b>
            <button class="btn-sm" @click="downloadClubs('csv')">Excel / CSV</button>
            <button class="btn-sm" @click="downloadClubs('doc')">Word (.doc)</button>
            <button class="btn-sm" @click="downloadClubs('pdf')">PDF / Печать</button>
          </div>
          <div>
            <b>Реестр заявок:</b>
            <button class="btn-sm" @click="downloadEnrollments('csv')">Excel / CSV</button>
            <button class="btn-sm" @click="downloadEnrollments('doc')">Word (.doc)</button>
            <button class="btn-sm" @click="downloadEnrollments('pdf')">PDF / Печать</button>
          </div>
        </div>

        <table class="tbl">
          <thead><tr><th>ID</th><th>Кружок</th><th>Город</th><th>Категория</th><th>Цена</th><th>Места</th><th>Заполн.</th><th>Рейтинг</th></tr></thead>
          <tbody>
            <tr v-for="c in reports.clubsReport" :key="c.id">
              <td>{{ c.id }}</td><td>{{ c.title }}</td><td>{{ c.city }}</td><td>{{ c.category }}</td>
              <td>{{ c.price }}</td><td>{{ c.enrolledCount }}/{{ c.capacity }}</td><td>{{ c.fillPercent }}%</td><td>{{ c.rating }} ★</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 2. ПОЛЬЗОВАТЕЛИ -->
      <div v-if="tab === 'users'" class="card">
        <table class="tbl">
          <thead><tr><th>ID</th><th>ФИО</th><th>Email</th><th>Роль</th><th>Статус</th><th>Действия</th></tr></thead>
          <tbody>
            <tr v-for="u in users" :key="u.id">
              <td>{{ u.id }}</td>
              <td>{{ u.fullName }}</td>
              <td>{{ u.email }}</td>
              <td>
                <select :value="u.role" @change="updateUser(u, { role: ($event.target as HTMLSelectElement).value })">
                  <option value="PARENT">PARENT</option>
                  <option value="ORGANIZER">ORGANIZER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </td>
              <td><span :class="['badge', u.isActive ? 'b-ok' : 'b-err']">{{ u.isActive ? 'Активен' : 'Заблокирован' }}</span></td>
              <td class="acts">
                <button class="btn-sm" @click="updateUser(u, { isActive: !u.isActive })">{{ u.isActive ? 'Блокировать' : 'Разблокировать' }}</button>
                <button class="btn-sm danger" @click="deleteUser(u)">Удалить</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 3. СПРАВОЧНИК КАТЕГОРИЙ -->
      <div v-if="tab === 'categories'" class="card">
        <div class="row" style="margin-bottom:14px">
          <input v-model="newCatName" placeholder="Название новой категории" />
          <select v-model="newCatParent">
            <option value="">Корневая категория</option>
            <option v-for="r in categoryTree" :key="r.id" :value="r.id">Подкатегория для: {{ r.name }}</option>
          </select>
          <button class="btn" @click="createCategory">Добавить категорию</button>
        </div>
        <table class="tbl">
          <thead><tr><th>ID</th><th>Название</th><th>Slug</th><th>Родитель</th><th>Действия</th></tr></thead>
          <tbody>
            <tr v-for="c in categories" :key="c.id">
              <td>{{ c.id }}</td><td>{{ c.name }}</td><td><code>{{ c.slug }}</code></td><td>{{ c.parent?.name || '—' }}</td>
              <td class="acts">
                <button class="btn-sm" @click="renameCategory(c)">Переименовать</button>
                <button class="btn-sm danger" @click="deleteCategory(c)">Удалить</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 4. ЖУРНАЛ АУДИТА -->
      <div v-if="tab === 'audit'" class="card">
        <div class="row" style="margin-bottom:12px">
          <input v-model="logFilter" placeholder="Поиск по действию, пользователю или описанию..." @keyup.enter="loadAll" />
          <button class="btn" @click="loadAll">Найти</button>
        </div>
        <table class="tbl">
          <thead><tr><th>Время</th><th>Уровень</th><th>Событие</th><th>Объект</th><th>Пользователь</th><th>Подробности</th></tr></thead>
          <tbody>
            <tr v-for="l in logs" :key="l.id">
              <td>{{ new Date(l.timestamp).toLocaleString('ru-RU') }}</td>
              <td><span :class="['badge', l.level === 'WARN' ? 'b-err' : 'b-ok']">{{ l.level }}</span></td>
              <td><code>{{ l.action }}</code></td><td>{{ l.entity }}</td><td>{{ l.actorEmail }}</td><td>{{ l.details }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 5. БЭКАП И ВОССТАНОВЛЕНИЕ -->
      <div v-if="tab === 'backup'" class="card">
        <h2>Резервное копирование и восстановление БД</h2>
        <p class="sub">Скачайте полный JSON-снимок базы данных или восстановите состояние из ранее сохранённого файла. Для PostgreSQL на сервере также доступны скрипты <code>kidsconnect-backend/backup-db.bat</code> и <code>restore-db.bat</code> (pg_dump / psql).</p>
        <div class="row" style="margin-top:16px">
          <button class="btn" @click="downloadBackup">Скачать резервную копию (.json)</button>
          <label class="btn-outline" style="cursor:pointer">
            Восстановить из файла (.json)
            <input type="file" accept=".json" style="display:none" @change="onRestoreFile" />
          </label>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.adm-wrap{max-width:1180px;margin:24px auto;padding:0 16px;font-family:Montserrat,Arial,sans-serif;color:#111827}
.adm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;flex-wrap:wrap}
.adm-head h1{font-size:22px;margin:0} .sub{color:#4b5563;font-size:13px;margin:4px 0 0}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px;box-shadow:0 1px 3px rgba(0,0,0,.05)}
.tabs{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}
.tab{padding:8px 14px;border:1px solid #d1d5db;border-radius:8px;background:#fff;cursor:pointer;font-weight:600;font-size:13px}
.tab.active{background:#111827;color:#fff;border-color:#111827}
.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:4px}
.kpi span{font-size:12px;color:#6b7280} .kpi b{font-size:20px}
.export-bar{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px;background:#f3f4f6;border-radius:8px;margin-bottom:14px;font-size:13px}
.export-bar>div{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
input,select{padding:8px 10px;border:1px solid #d1d5db;border-radius:8px;font-size:13px}
.btn{background:#2563eb;color:#fff;border:none;padding:9px 14px;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px}
.btn-outline{border:1px solid #d1d5db;background:#fff;color:#111827;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:600;font-size:13px}
.btn-sm{padding:5px 10px;border:1px solid #d1d5db;background:#fff;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600}
.btn-sm.danger{color:#b91c1c;border-color:#fecaca;background:#fef2f2}
.tbl{width:100%;border-collapse:collapse;font-size:13px}
.tbl th,.tbl td{border-bottom:1px solid #e5e7eb;padding:8px 10px;text-align:left}
.tbl th{background:#f9fafb;font-weight:600} .acts{display:flex;gap:6px;flex-wrap:wrap}
.badge{padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600}
.b-ok{background:#dcfce7;color:#166534} .b-err{background:#fee2e2;color:#991b1b}
.alert{padding:10px 14px;border-radius:8px;margin-bottom:12px;font-size:13px;font-weight:500}
.alert.ok{background:#dcfce7;color:#166534} .alert.err{background:#fee2e2;color:#991b1b}
</style>