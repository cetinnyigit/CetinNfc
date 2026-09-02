import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, isValidSession } from '@/lib/auth'

/**
 * Yönetim ekranlarını parola arkasına alır.
 * Oturum yoksa /giris sayfasına yönlendirir ve dönüş adresini taşır.
 */
export async function middleware(request: NextRequest) {
  const session = request.cookies.get(SESSION_COOKIE)?.value

  if (await isValidSession(session)) {
    return NextResponse.next()
  }

  const loginUrl = new URL('/giris', request.url)
  loginUrl.searchParams.set(
    'devam',
    request.nextUrl.pathname + request.nextUrl.search
  )
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/olustur/:path*', '/kayitlar/:path*'],
}
