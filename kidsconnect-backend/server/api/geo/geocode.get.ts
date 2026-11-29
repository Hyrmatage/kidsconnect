import { yandexGeocodeQuery } from '../../utils/helpers'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const address = typeof query.address === 'string' ? query.address.trim() : ''
  if (!address) {
    throw createError({ statusCode: 400, statusMessage: 'Укажите адрес или название города' })
  }

  const result = await yandexGeocodeQuery(address)
  if (!result || result.lat === null || result.lng === null) {
    throw createError({ statusCode: 404, statusMessage: 'Адрес не найден на карте' })
  }

  return result
})