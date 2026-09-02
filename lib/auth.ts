/**
 * Yönetim ekranları için basit parola koruması.
 *
 * Neden gerekli: /olustur artık veritabanına yazıyor. Korumasız bırakılırsa
 * adresi bulan biri SİZİN alan adınız altında sahte bir IBAN sayfası
 * oluşturabilir. Bu, marka adınıza kesilmiş bir dolandırıcılık aracı demek.
 *
 * Yöntem: parolanın SHA-256 özeti httpOnly bir çerezde tutulur. Parola
 * değiştiğinde tüm oturumlar kendiliğinden geçersiz olur.
 *
 * Web Crypto kullanılıyor çünkü bu kod hem Node hem Edge (middleware)
 * çalışma ortamında çalışmak zorunda.
 */

export const SESSION_COOKIE = 'nfc_admin'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 gün

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

/** Parola tanımlı mı. Tanımsızsa yönetim ekranları tamamen kapalıdır. */
export function isAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD)
}

/** Doğru parolaya karşılık gelen oturum değeri. Parola yoksa null. */
export async function expectedSessionValue(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return null

  const secret = process.env.AUTH_SECRET ?? 'nfc-admin'
  return sha256Hex(`${password}:${secret}`)
}

/** Uzunluk sızdırmayan sabit zamanlı karşılaştırma. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index)
  }
  return diff === 0
}

/** Çerezdeki oturum değeri geçerli mi. */
export async function isValidSession(
  cookieValue: string | undefined
): Promise<boolean> {
  if (!cookieValue) return false

  const expected = await expectedSessionValue()
  // Parola tanımlı değilse hiçbir oturum geçerli sayılmaz (fail-closed).
  if (!expected) return false

  return timingSafeEqual(cookieValue, expected)
}

/** Girilen parola doğru mu. */
export async function isValidPassword(password: string): Promise<boolean> {
  const actual = process.env.ADMIN_PASSWORD
  if (!actual) return false

  // Parolaları doğrudan karşılaştırmak yerine özetleri karşılaştırılır ki
  // uzunluk farkı üzerinden bilgi sızmasın.
  const [givenHash, actualHash] = await Promise.all([
    sha256Hex(password),
    sha256Hex(actual),
  ])
  return timingSafeEqual(givenHash, actualHash)
}
