import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function loadEnvKey(name: string): string {
  if (process.env[name]) return process.env[name]!
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return ''
  const line = fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith(`${name}=`))
  return line ? line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '') : ''
}

const API_KEY = loadEnvKey('YANDEX_GEOCODER_API_KEY') || loadEnvKey('NUXT_PUBLIC_YANDEX_MAPS_API_KEY')

async function geocodeYandex(address: string) {
  const url = new URL('https://geocode-maps.yandex.ru/1.x/')
  url.searchParams.set('apikey', API_KEY)
  url.searchParams.set('format', 'json')
  url.searchParams.set('lang', 'ru_RU')
  url.searchParams.set('results', '1')
  url.searchParams.set('geocode', address)

  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data: any = await res.json()
  const geo = data?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject
  if (!geo) return null

  const [lngStr, latStr] = String(geo.Point?.pos || '').split(' ')
  const lat = Number(latStr)
  const lng = Number(lngStr)
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null

  return {
    lat,
    lng,
    precision: geo.metaDataProperty?.GeocoderMetaData?.precision || 'unknown',
    matchedAddress: geo.metaDataProperty?.GeocoderMetaData?.text || ''
  }
}

async function main() {
  if (!API_KEY) {
    console.error('Ошибка: не найден YANDEX_GEOCODER_API_KEY в файле .env')
    process.exit(1)
  }

  const clubs = await prisma.club.findMany({ orderBy: { id: 'asc' } })
  console.log(`Сверяем ${clubs.length} адресов через Яндекс Геокодер...\n`)

  let updated = 0
  let warnings = 0

  for (const club of clubs) {
    try {
      const query = club.address.toLowerCase().includes(club.city.toLowerCase())
        ? club.address
        : `${club.city}, ${club.address}`

      const geo = await geocodeYandex(query)
      if (!geo) {
        console.warn(`[НЕ НАЙДЕН] #${club.id} ${club.title} — "${query}"`)
        warnings++
        continue
      }

      await prisma.club.update({
        where: { id: club.id },
        data: { lat: geo.lat, lng: geo.lng }
      })

      const mark = geo.precision === 'exact' || geo.precision === 'number' ? 'OK' : `ПРОВЕРИТЬ (${geo.precision})`
      if (mark !== 'OK') warnings++
      console.log(`[${mark}] #${club.id} ${club.title}`)
      console.log(`   Адрес: ${club.address} -> Яндекс: ${geo.matchedAddress} [${geo.lat}, ${geo.lng}]`)
      updated++
    } catch (err: any) {
      console.error(`[ОШИБКА] #${club.id} ${club.address}:`, err.message)
      warnings++
    }

    // Небольшая пауза, чтобы Яндекс не ограничивал частоту запросов
    await new Promise((r) => setTimeout(r, 150))
  }

  console.log(`\nГотово! Обновлено: ${updated}/${clubs.length}. Требуют проверки: ${warnings}.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())