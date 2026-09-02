import 'server-only'

import { cookies } from 'next/headers'
import { SESSION_COOKIE, isValidSession } from './auth'

/**
 * Sunucu tarafı oturum kontrolü.
 *
 * middleware zaten yönetim sayfalarını koruyor; bu kontrol Server Action'lar
 * için ikinci bir kilit. Action'lar doğrudan çağrılabilen uç noktalar olduğu
 * için yetkiyi tek bir katmana bırakmıyoruz.
 */
export async function isAdmin(): Promise<boolean> {
  return isValidSession(cookies().get(SESSION_COOKIE)?.value)
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error('Bu işlem için giriş yapmanız gerekiyor.')
  }
}
