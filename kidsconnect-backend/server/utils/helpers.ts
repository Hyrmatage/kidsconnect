export function normalizeCity(raw?: string | null): string {
  if (!raw) return ''
  return raw.replace(/^(г\.?\s*|город\s+)/i, '').trim()
}

export function calcAge(birthDate: Date): number {
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const m = today.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return Math.max(0, age)
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10
}

export function extractCityFromGeoObject(geoObj: any): string {
  const components = geoObj?.metaDataProperty?.GeocoderMetaData?.Address?.Components || []
  const locality = components.find((c: any) => c.kind === 'locality')?.name
  if (locality) return normalizeCity(locality)

  const province = components.find(
    (c: any) =>
      c.kind === 'province' &&
      !String(c.name).toLowerCase().includes('округ') &&
      !String(c.name).toLowerCase().includes('область') &&
      !String(c.name).toLowerCase().includes('край')
  )?.name
  if (province) return normalizeCity(province)

  return normalizeCity(geoObj?.name || '')
}

export async function yandexGeocodeQuery(geocodeParam: string, kind?: string) {
  const config = useRuntimeConfig()
  const apiKey = config.yandexGeocoderApiKey || config.public.yandexMapsApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, statusMessage: 'Не задан ключ Яндекс Геокодера' })
  }

  const url = new URL('https://geocode-maps.yandex.ru/1.x/')
  url.searchParams.set('apikey', apiKey)
  url.searchParams.set('format', 'json')
  url.searchParams.set('lang', 'ru_RU')
  url.searchParams.set('results', '1')
  url.searchParams.set('geocode', geocodeParam)
  if (kind) url.searchParams.set('kind', kind)

  const res = await $fetch<any>(url.toString())
  const geoObj = res?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject
  if (!geoObj) return null

  const posStr: string = geoObj?.Point?.pos || ''
  const [lngStr, latStr] = posStr.split(' ')
  const lng = Number(lngStr)
  const lat = Number(latStr)
  const address = geoObj?.metaDataProperty?.GeocoderMetaData?.text || geoObj?.name || ''
  const city = extractCityFromGeoObject(geoObj)

  return {
    city,
    address,
    lat: Number.isNaN(lat) ? null : lat,
    lng: Number.isNaN(lng) ? null : lng
  }
}

export function formatClubCard(
  club: any,
  favoriteIds?: Set<number>,
  userCoords?: { lat: number; lng: number } | null
) {
  const ratings = (club.reviews || []).map((r: any) => r.rating)
  const avgRating = ratings.length
    ? Math.round((ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length) * 10) / 10
    : null

  const distanceKm =
    userCoords && typeof club.lat === 'number' && typeof club.lng === 'number'
      ? haversineKm(userCoords.lat, userCoords.lng, club.lat, club.lng)
      : null

  return {
    id: club.id,
    title: club.title,
    hashtag: club.hashtag,
    description: club.description,
    imageUrl: club.imageUrl,
    ageMin: club.ageMin,
    ageMax: club.ageMax,
    genderAllowed: club.genderAllowed,
    isFree: club.isFree,
    firstFree: club.firstFree,
    priceAmount: club.priceAmount,
    priceUnit: club.priceUnit,
    enrollmentOpen: club.enrollmentOpen,
    city: normalizeCity(club.city),
    address: club.address,
    venueName: club.venueName,
    lat: club.lat,
    lng: club.lng,
    contactPhone: club.contactPhone,
    contactEmail: club.contactEmail,
    category: club.category
      ? {
          id: club.category.id,
          name: club.category.name,
          slug: club.category.slug,
          parent: club.category.parent
            ? { id: club.category.parent.id, name: club.category.parent.name, slug: club.category.parent.slug }
            : null
        }
      : null,
    groups: (club.groups || []).map((g: any) => ({
      id: g.id,
      title: g.title,
      coachName: g.coachName,
      capacity: g.capacity,
      enrolledCount: g.enrolledCount,
      durationMonths: g.durationMonths,
      schedules: g.schedules || []
    })),
    avgRating,
    reviewsCount: ratings.length,
    isFavorite: favoriteIds ? favoriteIds.has(club.id) : false,
    distanceKm
  }
}