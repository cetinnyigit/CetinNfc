import { Section } from '@/components/ui/Section'
import { TapIcon, NfcWaveIcon, CheckIcon } from '@/components/ui/Icons'

const steps = [
  {
    icon: TapIcon,
    title: 'Telefonu karta yaklaştırır',
    body: 'Müşteri telefonunu kartın üzerine tutar. Uygulama açmasına, kamera ile QR araması yapmasına gerek yoktur.',
  },
  {
    icon: NfcWaveIcon,
    title: 'Ekran kendiliğinden açılır',
    body: 'Kartın içindeki NFC çipi telefona adresi iletir. Ekranda bir bildirim çıkar, müşteri dokunur.',
  },
  {
    icon: CheckIcon,
    title: 'İşlem tamamlanır',
    body: 'Instagram sayfanız, Google yorum ekranınız veya IBAN bilginiz karşısındadır. Tek adımda iş biter.',
  },
]

export function HowItWorks() {
  return (
    <Section
      id="nasil-calisir"
      index="02"
      eyebrow="Nasıl çalışır"
      title="Üç saniyede biten bir işlem"
      lead="NFC, temassız kredi kartlarındaki teknolojinin aynısı. Kartın içinde pil yok, bakım gerektirmez, yıllarca çalışır."
    >
      <ol className="grid gap-px border border-rule bg-rule sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="bg-paper p-7 sm:p-8">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs tracking-label text-brass-dark">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="h-px flex-1 bg-rule" aria-hidden />
            </div>
            <step.icon className="mt-6 h-7 w-7 text-ink" strokeWidth={1.5} />
            <h3 className="mt-5 font-display text-lg font-semibold tracking-tight">
              {step.title}
            </h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-ink-600">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-sm text-ink-400">
        NFC, 2015 sonrası çıkan neredeyse tüm Android telefonlarda ve iPhone
        7’den itibaren tüm iPhone’larda hazır gelir. Müşterinin ayar yapması
        gerekmez.
      </p>
    </Section>
  )
}
