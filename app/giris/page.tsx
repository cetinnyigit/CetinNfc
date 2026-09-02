import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { NfcWaveIcon } from '@/components/ui/Icons'
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  expectedSessionValue,
  isAuthConfigured,
  isValidPassword,
} from '@/lib/auth'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Giriş',
  robots: { index: false, follow: false },
}

/** Açık yönlendirme (open redirect) olmasın diye yalnızca kendi yollarımız. */
function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/olustur'
  }
  return value
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: { devam?: string; hata?: string }
}) {
  const next = safeNext(searchParams.devam)
  const configured = isAuthConfigured()

  async function login(formData: FormData) {
    'use server'

    const password = String(formData.get('parola') ?? '')
    const target = safeNext(String(formData.get('devam') ?? ''))

    if (!(await isValidPassword(password))) {
      redirect(`/giris?devam=${encodeURIComponent(target)}&hata=1`)
    }

    const value = await expectedSessionValue()
    if (!value) {
      redirect(`/giris?devam=${encodeURIComponent(target)}&hata=2`)
    }

    cookies().set(SESSION_COOKIE, value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    })

    redirect(target)
  }

  return (
    <main className="paper-grid flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <NfcWaveIcon className="h-5 w-5 text-brass" strokeWidth={1.75} />
          <span className="font-display text-[15px] font-semibold uppercase tracking-[0.18em] text-ink">
            {siteConfig.name}
          </span>
        </Link>

        <div className="mt-8 border border-ink/15 bg-paper">
          <header className="border-b border-ink bg-ink px-6 py-6 text-paper">
            <div className="h-1 w-10 bg-brass" aria-hidden />
            <h1 className="mt-4 font-display text-xl font-semibold tracking-tight">
              Yönetim girişi
            </h1>
          </header>

          {configured ? (
            <form action={login} className="p-6">
              <input type="hidden" name="devam" value={next} />

              <label className="block">
                <span className="mb-2 block font-mono text-[10px] uppercase tracking-label text-ink-400">
                  Parola
                </span>
                <input
                  type="password"
                  name="parola"
                  autoFocus
                  autoComplete="current-password"
                  className="h-14 w-full rounded-sm border border-ink/20 bg-paper px-4 text-[17px] text-ink focus:border-ink focus:outline-none"
                />
              </label>

              {searchParams.hata && (
                <p className="mt-4 border-l-2 border-brass bg-brass/[0.07] px-4 py-3 text-[13px] leading-relaxed text-ink-600">
                  {searchParams.hata === '2'
                    ? 'Sunucu tarafında parola tanımlı değil.'
                    : 'Parola hatalı.'}
                </p>
              )}

              <button
                type="submit"
                className="mt-6 flex h-12 w-full items-center justify-center rounded-sm border border-ink bg-ink text-[15px] font-semibold text-paper transition-colors hover:bg-ink-800"
              >
                Giriş yap
              </button>
            </form>
          ) : (
            <div className="p-6">
              <p className="text-[15px] leading-relaxed text-ink-600">
                Yönetim ekranları kapalı. Açmak için ortam değişkenlerine bir
                parola tanımlayın:
              </p>
              <pre className="mt-4 overflow-x-auto border border-rule bg-paper-200 p-4 font-mono text-[12px] text-ink">
                ADMIN_PASSWORD=&quot;güçlü-bir-parola&quot;{'\n'}
                AUTH_SECRET=&quot;rastgele-uzun-bir-metin&quot;
              </pre>
              <p className="mt-4 text-[13px] leading-relaxed text-ink-400">
                Yerelde <code className="font-mono">.env</code> dosyasına,
                Vercel’de proje ayarlarındaki Environment Variables bölümüne
                eklenir. Parola tanımlı değilken hiç kimse giriş yapamaz.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
