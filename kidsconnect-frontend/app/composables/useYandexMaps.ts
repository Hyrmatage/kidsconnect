export function loadYandexMaps(apiKey: string): Promise<any> {
  if (!import.meta.client) return Promise.resolve(null)

  const win = window as any
  if (win.ymaps && typeof win.ymaps.Map === 'function') {
    return Promise.resolve(win.ymaps)
  }
  if (win.__ymapsPromise) {
    return win.__ymapsPromise
  }

  win.__ymapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(apiKey)}&lang=ru_RU`
    script.async = true
    script.onload = () => {
      if (!win.ymaps) {
        reject(new Error('Яндекс.Карты не инициализировались'))
        return
      }
      win.ymaps.ready(() => resolve(win.ymaps))
    }
    script.onerror = () => {
      win.__ymapsPromise = null
      reject(new Error('Не удалось загрузить скрипт Яндекс.Карт'))
    }
    document.head.appendChild(script)
  })

  return win.__ymapsPromise
}