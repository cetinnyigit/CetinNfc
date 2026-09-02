import { Section } from '@/components/ui/Section'

const faqs = [
  {
    q: 'Müşterinin telefonuna bir şey yüklemesi gerekiyor mu?',
    a: 'Hayır. NFC, temassız kredi kartı okuyan teknolojinin aynısı ve telefonlarda hazır geliyor. Müşteri telefonunu yaklaştırdığında ekranda bir bildirim çıkıyor, dokunuyor, sayfa açılıyor.',
  },
  {
    q: 'Kartın şarj edilmesi gerekiyor mu?',
    a: 'Hayır. Kartın içinde pil yok. Çalışması için gereken enerjiyi, yaklaştırılan telefondan alıyor. Bu yüzden bakım gerektirmiyor ve yıllarca çalışıyor.',
  },
  {
    q: 'Kart okutulduğunda açılan adresi sonradan değiştirebilir miyim?',
    a: 'Evet. Instagram hesabınız değişirse veya IBAN’ınız güncellenirse bize yazmanız yeterli; kartı yeniden basmaya gerek kalmadan yönlendirmeyi güncelliyoruz.',
  },
  {
    q: 'IBAN bilgim internette herkese açık mı olacak?',
    a: 'IBAN sayfası arama motorlarına kapalıdır, Google sonuçlarında çıkmaz. Sayfaya yalnızca kartı okutan ya da linki elinde olan kişi ulaşır. IBAN zaten ödeme almak için paylaştığınız bir bilgidir; bu sayfa onu yanlış yazılma riski olmadan iletir.',
  },
  {
    q: 'iPhone’da da çalışıyor mu?',
    a: 'Evet. iPhone 7 ve sonrası tüm modellerde, ayar yapmadan çalışır. Android tarafında da NFC’si olan tüm telefonlarda sorunsuz açılır.',
  },
  {
    q: 'Kaç günde elime ulaşır?',
    a: 'Kartlar size özel kodlandığı için sipariş sonrası hazırlanıp kargoya veriliyor. Güncel teslim süresi için WhatsApp’tan yazabilirsiniz.',
  },
  {
    q: 'Kart bozulur mu, ıslanırsa ne olur?',
    a: 'Kartlar plastik gövdelidir; silinebilir, ıslanmaya karşı dayanıklıdır. Kırılmadığı sürece çalışmaya devam eder.',
  },
]

export function Faq() {
  return (
    <Section
      id="sss"
      index="04"
      eyebrow="Sık sorulanlar"
      title="Aklınıza takılanlar"
    >
      <div className="border-t border-rule">
        {faqs.map((faq) => (
          <details
            key={faq.q}
            className="group border-b border-rule open:bg-paper-200/50"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[17px] font-medium leading-snug marker:hidden">
              <span>{faq.q}</span>
              <span
                className="mt-1.5 shrink-0 text-brass transition-transform duration-200 group-open:rotate-45"
                aria-hidden
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M8 2v12M2 8h12" />
                </svg>
              </span>
            </summary>
            <p className="max-w-prose pb-6 text-[15px] leading-relaxed text-ink-600">
              {faq.a}
            </p>
          </details>
        ))}
      </div>
    </Section>
  )
}
