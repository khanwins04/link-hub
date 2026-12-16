/**
 * Konfiguratsiya ma’lumotlarini yuklaydi.
 * Statik rejimda to‘g‘ridan-to‘g‘ri `./src/data/links.json` ni o‘qiydi (404 xatosiz),
 * Node.js serveri ishlayotganda esa server shu manzil orqali MongoDB ma’lumotlarini uzatadi.
 */
export async function loadHubConfig() {
  const response = await fetch('./src/data/links.json', {
    headers: { Accept: 'application/json' },
    cache: 'no-cache',
  });

  if (!response.ok) {
    throw new Error('Konfiguratsiya faylini yuklab bo‘lmadi (src/data/links.json).');
  }

  const data = await response.json();
  if (!data || !data.profile || !Array.isArray(data.links)) {
    throw new Error('Konfiguratsiya tuzilmasi noto‘g‘ri.');
  }

  return data;
}
