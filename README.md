# KidsConnect — Интегратор детских кружков

Веб-приложение для поиска детских кружков и секций, просмотра на интерактивной Яндекс.Карте, персональных рекомендаций и онлайн-записи с разграничением ролей (Родитель / Педагог).

## Структура репозитория
- `kidsconnect-backend/` — серверная часть (Nitro REST API, TypeScript, PostgreSQL, Prisma, Яндекс Геокодер)
- `kidsconnect-frontend/` — клиентская часть (Vue 3, Nuxt 4, Pinia, Яндекс.Карты JS API 2.1)

## Быстрый запуск

Перед запуском установите **Node.js (v20+)** и **PostgreSQL**, затем создайте в PostgreSQL пустую базу данных с названием `kidsconnect`.

### 1. Настройка Backend (`kidsconnect-backend`)

1. В папке `kidsconnect-backend/` скопируйте `.env.example` и переименуйте копию в `.env`.
2. Откройте `.env` и подставьте свои значения:

```env
DATABASE_URL="postgresql://postgres:ВАШ_ПАРОЛЬ@127.0.0.1:5432/kidsconnect?schema=public"
JWT_SECRET="kidsconnect-secret-2026"
YANDEX_GEOCODER_API_KEY="ваш-ключ-яндекс-геокодера"
```

**Что менять:**
- `ВАШ_ПАРОЛЬ` — пароль от вашего PostgreSQL (и `postgres`, если логин другой).
- `JWT_SECRET` — любая случайная строка для подписи токенов.
- `YANDEX_GEOCODER_API_KEY` — ключ Яндекс Геокодера *(необязательно для первого запуска: координаты для 42 кружков уже есть в базе)*.

### 2. Настройка Frontend (`kidsconnect-frontend`)

1. В папке `kidsconnect-frontend/` скопируйте `.env.example` и переименуйте копию в `.env`.
2. Откройте `.env` и подставьте свои значения:

```env
NUXT_BACKEND_URL="http://localhost:4000"
NUXT_PUBLIC_YANDEX_MAPS_API_KEY="ваш-ключ-яндекс-карт"
```

**Что менять:**
- `NUXT_BACKEND_URL` — менять не нужно, если Backend запущен локально.
- `NUXT_PUBLIC_YANDEX_MAPS_API_KEY` — ключ Яндекс.Карт JS API 2.1 (для работы карты `/map`).

### 3. Запуск

**Вариант А — автозапуск на Windows:**
1. Запустите `kidsconnect-backend\start-backend.bat` — скрипт установит зависимости, создаст таблицы, загрузит 42 кружка и запустит API на `http://localhost:4000`.
2. Не закрывая первое окно, запустите `kidsconnect-frontend\start-frontend.bat` — сайт откроется на `http://localhost:3000`.

**Вариант Б — вручную через два терминала:**

*Терминал 1 (Backend, порт `4000`):*
```bash
cd kidsconnect-backend
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

*Терминал 2 (Frontend, порт `3000`):*
```bash
cd kidsconnect-frontend
npm install
npm run dev
```

После запуска откройте в браузере `http://localhost:3000`.

## Демо-аккаунты (пароль `123456`)
- **Родитель:** `parent@kidsconnect.ru`
- **Педагог / руководитель:** `coach@kidsconnect.ru`
