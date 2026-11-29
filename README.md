# KidsConnect — Интегратор детских кружков

Веб-приложение для поиска детских кружков и секций, просмотра на интерактивной Яндекс.Карте, персональных рекомендаций и онлайн-записи с разграничением ролей (Родитель / Педагог).

## Структура репозитория
- `kidsconnect-backend/` — серверная часть (Nitro REST API, TypeScript, PostgreSQL, Prisma, Яндекс Геокодер)
- `kidsconnect-frontend/` — клиентская часть (Vue 3, Nuxt 4, Pinia, Яндекс.Карты JS API 2.1)

## Быстрый запуск
1. **Backend** (`kidsconnect-backend/`):
   - Скопируйте `.env.example` в `.env` и укажите `DATABASE_URL` (PostgreSQL) и `YANDEX_GEOCODER_API_KEY`.
   - Выполните:
     ```bash
     npm install
     npx prisma migrate dev
     npm run db:seed
     npm run dev
     ```
   - API запустится на `http://localhost:4000`.

2. **Frontend** (`kidsconnect-frontend/`):
   - Скопируйте `.env.example` в `.env` и укажите `NUXT_PUBLIC_YANDEX_MAPS_API_KEY`.
   - Выполните:
     ```bash
     npm install
     npm run dev
     ```
   - Приложение откроется на `http://localhost:3000`.

## Демо-аккаунты (пароль `123456`)
- **Родитель:** `parent@kidsconnect.ru`
- **Педагог / руководитель:** `coach@kidsconnect.ru`