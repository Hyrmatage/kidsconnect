import { yandexGeocodeQuery } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const lat = Number(query.lat)
  const lng = Number(query.lng)
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    throw createError({ statusCode: 400, statusMessage: 'Некорректные координаты' })
  }

  // В Яндекс HTTP Геокодере порядок координат строго: долгота,широта (lng,lat)
  const localityResult = await yandexGeocodeQuery(`${lng},${lat}`, 'locality')
  const result = localityResult?.city ? localityResult : await yandexGeocodeQuery(`${lng},${lat}`)

  if (!result) {
    throw createError({ statusCode: 404, statusMessage: 'Не удалось определить город по координатам' })
  }

  return {
    city: result.city,
    address: result.address,
    lat,
    lng
  }
})