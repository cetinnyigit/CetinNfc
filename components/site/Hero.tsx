import { Container } from '@/components/ui/Section'
import { ButtonLink } from '@/components/ui/Button'
import { NfcWaveIcon, ShieldIcon, WhatsAppIcon } from '@/components/ui/Icons'
import { defaultOrderMessage, whatsappHref } from '@/lib/site-config'

const assurances = [
  'Uygulama indirmek gerekmez',
  'Şarj veya internet gerektirmez',
  'Kart size kodlanmış gelir',
]

export function Hero() {
  return (
    <section className="paper-grid relative overflow-hidden border-b border-rule">
      <Container>
        <div className="grid gap-14 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 border border-brass/30 bg-paper px-3 py-1.5">
              <NfcWaveIcon className="h-3.5 w-3.5 text-brass" />
              <span className="font-mono text-[11px] uppercase tracking-label text-brass-dark">
                Temassız NFC Kart
              </span>
            </div>

            <h1 className="font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Telefonu yaklaştırsın,
              <br />
              <span className="relative inline-block">
                gerisini kart halletsin.
                <span
                  className="absolute -bottom-1 left-0 h-[3px] w-full bg-brass/50"
                  aria-hidden
                />
              </span>
            </h1>

            <p className="mt-7 max-w-prose text-lg leading-relaxed text-ink-600">
              Müşteriniz telefonunu masadaki karta yaklaştırır. Instagram
              sayfanız, Google yorum ekranınız ya da IBAN bilginiz saniyesinde
              açılır. Ne uygulama indirmesi, ne QR arayışı, ne de{' '}
              <span className="text-ink">“bir daha söyler misiniz?”</span>
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink
                href={whatsappHref(defaultOrderMessage)}
                size="lg"
                className="w-full sm:w-auto"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
                WhatsApp’tan sipariş ver
              </ButtonLink>
              <ButtonLink
                href="#urunler"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                Kartları incele
              </ButtonLink>
            </div>

            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5">
              {assurances.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[13px] text-ink-400"
                >
                  <ShieldIcon className="h-4 w-4 shrink-0 text-verd" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <HeroCardVisual />
        </div>
      </Container>
    </section>
  )
}

/**
 * Fiziksel kartın soyutlanmış hâli + üzerinde açılan ekranın temsili.
 * Stok görsel yerine saf CSS/SVG: hızlı yükler, markanın rengini taşır.
 */
function HeroCardVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      {/* Kart */}
      <div className="relative border border-ink/15 bg-paper-200 p-8 sm:p-10">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-brass" aria-hidden />

        <p className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-5xl">
          IBAN
        </p>
        <p className="mt-2 font-display text-lg font-medium uppercase leading-tight tracking-tight text-ink-600">
          için telefonunuzu
          <br />
          yaklaştırın
        </p>

        <div className="my-8 h-px w-full bg-rule" aria-hidden />

        <div className="flex items-center gap-5">
          <NfcWaveIcon className="h-12 w-12 shrink-0 text-brass" strokeWidth={1.5} />
          <div className="relative h-20 w-12 shrink-0 border border-ink/70 bg-paper">
            <span className="absolute left-1/2 top-1.5 h-1 w-4 -translate-x-1/2 rounded-full bg-ink/70" />
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-mono text-[9px] font-semibold tracking-wider text-ink">
              NFC
            </span>
          </div>
          <p className="font-mono text-[11px] uppercase leading-relaxed tracking-label text-ink-400">
            Ödeme
            <br />
            bilgilerine
            <br />
            tek dokunuşla
          </p>
        </div>
      </div>

      {/* Kartın açtığı ekranın temsili — kartın üzerine binen küçük panel */}
      <div className="absolute -bottom-8 -right-3 w-[62%] border border-ink bg-ink p-4 text-paper sm:-right-8">
        <p className="font-mono text-[10px] uppercase tracking-label text-brass-light">
          Deneme Kahvecisi
        </p>
        <p className="tnum mt-2 font-mono text-[13px] font-medium leading-snug text-paper sm:text-sm">
          TR33 0006 1005
          <br />
          1978 6457 8413 26
        </p>
        <div className="mt-3 flex h-8 items-center justify-center border border-brass-light/40 bg-brass-light/10 text-[11px] font-medium text-brass-light">
          Kopyalandı ✓
        </div>
      </div>
    </div>
  )
}
