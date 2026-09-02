'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { CopyButton } from '@/components/iban/CopyButton'
import { IbanPanel } from '@/components/iban/IbanPanel'
import { ArrowIcon } from '@/components/ui/Icons'
import { Field, inputClass } from '@/components/ui/Field'
import { BANK_NAMES, guessBankFromIban } from '@/lib/iban/banks'
import { groupIban, isValidTrIban, normalizeIban } from '@/lib/iban/format'
import { evaluateNfcFit, NFC_TAGS } from '@/lib/iban/link'
import { parseIbanSearchParams } from '@/lib/iban/parse'
import {
  SLUG_MAX,
  normalizeSlug,
  sanitizeSlugInput,
  suggestSlug,
} from '@/lib/iban/slug'
import { saveRecord, type RecordFormState } from '@/lib/actions/records'
import { siteConfig } from '@/lib/site-config'

export interface RecordFormValues {
  id?: string
  slug: string
  businessName: string
  iban: string
  holder: string
  bank: string
  note: string
  internalNote: string
  active: boolean
}

export const emptyRecordValues: RecordFormValues = {
  slug: '',
  businessName: '',
  iban: '',
  holder: '',
  bank: '',
  note: '',
  internalNote: '',
  active: true,
}

const initialState: RecordFormState = { status: 'idle' }

/**
 * Kayıt oluşturma ve düzenleme formu.
 *
 * Aynı bileşen iki yerde kullanılır: /olustur (yeni) ve /kayitlar/[id]
 * (düzenleme). Fark yalnızca başlangıç değerleri ve gizli `id` alanı.
 *
 * Sağdaki önizleme, kart sayfasıyla aynı `parseIbanSearchParams` ve aynı
 * `IbanPanel` üzerinden çizilir — yani müşterinin göreceği ekranla arasında
 * hiçbir ayrışma olamaz.
 */
export function RecordForm({
  initialValues = emptyRecordValues,
  mode,
}: {
  initialValues?: RecordFormValues
  mode: 'create' | 'edit'
}) {
  const [state, formAction] = useFormState(saveRecord, initialState)
  const [values, setValues] = useState(initialValues)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [bankTouched, setBankTouched] = useState(
    mode === 'edit' && Boolean(initialValues.bank)
  )
  const [origin, setOrigin] = useState(siteConfig.url)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  /** Sonuç kutusu ekranın dışında kalırsa görüş alanına getirilir. */
  useEffect(() => {
    if (state.status === 'success') {
      resultRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [state])

  const normalizedIban = normalizeIban(values.iban)

  // IBAN yapıştırıldığında bankayı bir kez otomatik doldur.
  useEffect(() => {
    if (bankTouched) return
    const guess = guessBankFromIban(normalizedIban) ?? ''
    setValues((current) =>
      current.bank === guess ? current : { ...current, bank: guess }
    )
  }, [normalizedIban, bankTouched])

  // Yeni kayıtta işletme adından adres önerisi üret; kullanıcı yazarsa dokunma.
  useEffect(() => {
    if (slugTouched) return
    const suggestion = suggestSlug(values.businessName)
    setValues((current) =>
      current.slug === suggestion ? current : { ...current, slug: suggestion }
    )
  }, [values.businessName, slugTouched])

  const set = (key: keyof RecordFormValues) => (value: string | boolean) =>
    setValues((current) => ({ ...current, [key]: value }))

  const preview = useMemo(
    () =>
      parseIbanSearchParams({
        i: normalizedIban,
        h: values.holder,
        n: values.businessName,
        b: values.bank,
        t: values.note,
      }),
    [normalizedIban, values.holder, values.businessName, values.bank, values.note]
  )

  const slug = normalizeSlug(values.slug)
  const liveUrl = `${origin.replace(/\/+$/, '')}/i/${slug}`
  const savedUrl =
    state.status === 'success' && state.slug
      ? `${origin.replace(/\/+$/, '')}/i/${state.slug}`
      : null

  const ibanState = getIbanState(normalizedIban)
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(origin)

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
      <div>
        <form action={formAction} className="space-y-6">
          {values.id && <input type="hidden" name="id" value={values.id} />}

          <Field
            label="IBAN"
            required
            hint={ibanState.hint}
            tone={ibanState.tone}
            error={state.errors?.iban}
          >
            <input
              name="iban"
              value={groupIban(values.iban)}
              onChange={(event) => set('iban')(event.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              className={`tnum font-mono tracking-tight ${inputClass}`}
            />
          </Field>

          <Field label="Hesap sahibi" required error={state.errors?.holder}>
            <input
              name="holder"
              value={values.holder}
              onChange={(event) => set('holder')(event.target.value)}
              placeholder="Ahmet Yılmaz"
              autoComplete="off"
              className={inputClass}
            />
          </Field>

          <Field
            label="İşletme adı"
            hint="Boş bırakılırsa hesap sahibinin adı başlık olur."
          >
            <input
              name="businessName"
              value={values.businessName}
              onChange={(event) => set('businessName')(event.target.value)}
              placeholder="Deneme Kahvecisi"
              autoComplete="off"
              className={inputClass}
            />
          </Field>

          <Field
            label="Kart adresi"
            required
            error={state.errors?.slug}
            hint={
              !slugTouched && slug
                ? 'İşletme adından önerildi — üzerine yazabilirsiniz.'
                : 'Karta bu adres yazılacak. Küçük harf, rakam ve tire.'
            }
          >
            <div className="flex items-stretch">
              <span className="flex shrink-0 items-center border border-r-0 border-ink/20 bg-paper-200 px-3 font-mono text-[13px] text-ink-400">
                /i/
              </span>
              <input
                name="slug"
                value={values.slug}
                onChange={(event) => {
                  setSlugTouched(true)
                  // Yazarken sadeleştirilir: kullanıcı ne görüyorsa
                  // veritabanına o kaydedilir, sessiz dönüşüm olmaz.
                  set('slug')(sanitizeSlugInput(event.target.value))
                }}
                placeholder="deneme-kahvecisi"
                autoComplete="off"
                spellCheck={false}
                maxLength={SLUG_MAX}
                className={`font-mono ${inputClass}`}
              />
            </div>
          </Field>

          <Field
            label="Banka"
            hint={
              !bankTouched && values.bank
                ? 'IBAN’dan otomatik dolduruldu, değiştirebilirsiniz.'
                : undefined
            }
          >
            <input
              name="bank"
              value={values.bank}
              list="banka-listesi"
              onChange={(event) => {
                setBankTouched(true)
                set('bank')(event.target.value)
              }}
              placeholder="Ziraat Bankası"
              autoComplete="off"
              className={inputClass}
            />
            <datalist id="banka-listesi">
              {BANK_NAMES.map((bank) => (
                <option key={bank} value={bank} />
              ))}
            </datalist>
          </Field>

          <Field
            label="Not"
            hint="Müşteriye gösterilecek kısa açıklama. İsteğe bağlı."
          >
            <input
              name="note"
              value={values.note}
              onChange={(event) => set('note')(event.target.value)}
              placeholder="Açıklamaya masa numaranızı yazınız."
              autoComplete="off"
              maxLength={160}
              className={inputClass}
            />
          </Field>

          <div className="border-t border-rule pt-6">
            <Field
              label="İç not"
              hint="Yalnızca siz görürsünüz. Sipariş numarası, telefon vb."
            >
              <input
                name="internalNote"
                value={values.internalNote}
                onChange={(event) => set('internalNote')(event.target.value)}
                placeholder="0532 000 00 00 — 12 Eylül siparişi"
                autoComplete="off"
                className={inputClass}
              />
            </Field>

            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="active"
                checked={values.active}
                onChange={(event) => set('active')(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-verd"
              />
              <span className="text-[15px] leading-snug text-ink">
                Yayında
                <span className="mt-0.5 block text-[13px] text-ink-400">
                  Kapatılırsa kart okutulduğunda sayfa bulunamadı döner. Kartı
                  teslim etmeden önce veya müşteri ayrıldığında kullanın.
                </span>
              </span>
            </label>
          </div>

          {state.errors?.genel && (
            <p className="border-l-2 border-brass bg-brass/[0.07] px-4 py-3 text-[13px] leading-relaxed text-ink-600">
              {state.errors.genel}
            </p>
          )}

          <SubmitButton mode={mode} />
        </form>

        {/*
         * Sonuç kutusu bilinçli olarak kaydet butonunun hemen altında:
         * kullanıcının gözü zaten burada. Yapışkan sağ sütuna konsaydı
         * kaydettikten sonra linki aramak için yukarı kaydırmak gerekirdi.
         */}
        {savedUrl && (
          <div
            ref={resultRef}
            className="mt-8 scroll-mt-8 border border-verd/40 bg-verd/[0.06]"
          >
            <p className="border-b border-verd/20 px-5 py-3 font-mono text-[10px] uppercase tracking-label text-verd">
              {state.message} — karta yazılacak link
            </p>
            <div className="p-5">
              <p className="break-all font-mono text-[13px] leading-relaxed text-ink">
                {savedUrl}
              </p>

              <div className="mt-4 grid gap-2.5">
                <CopyButton
                  value={savedUrl}
                  label="Linki kopyala"
                  size="md"
                  showStatus={false}
                />
                <a
                  href={savedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-ink/25 text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink/[0.04]"
                >
                  Sayfayı aç
                  <ArrowIcon className="h-4 w-4" />
                </a>
              </div>

              <NfcCapacity url={savedUrl} />

              {isLocalhost && (
                <p className="mt-4 border-l-2 border-brass bg-brass/[0.09] px-4 py-3 text-[13px] leading-relaxed text-ink-600">
                  Bu link <strong>localhost</strong> içeriyor; yalnızca bu
                  bilgisayarda açılır. Karta yazmadan önce aracı yayındaki
                  adresinizden açın.
                </p>
              )}

              {mode === 'create' && (
                <Link
                  href="/kayitlar"
                  className="mt-5 inline-block text-sm text-ink-400 underline decoration-rule underline-offset-4 hover:text-ink"
                >
                  Tüm kayıtlara git
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      <aside className="lg:sticky lg:top-8 lg:self-start">
        <div>
          <p className="mb-5 font-mono text-[10px] uppercase tracking-label text-ink-400">
            Müşterinin göreceği ekran
          </p>

          {preview.ok ? (
            <IbanPanel profile={preview.profile} warnings={preview.warnings} />
          ) : (
            <div className="flex min-h-[20rem] items-center justify-center border border-dashed border-rule bg-paper-200/50 px-6 text-center">
              <p className="max-w-[16rem] text-sm leading-relaxed text-ink-400">
                Alanları doldurdukça müşterinin göreceği ekran burada belirir.
              </p>
            </div>
          )}

          {!savedUrl && slug && (
            <p className="mt-4 break-all text-center font-mono text-[12px] text-ink-400">
              {liveUrl}
            </p>
          )}
        </div>
      </aside>
    </div>
  )
}

function SubmitButton({ mode }: { mode: 'create' | 'edit' }) {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-14 w-full items-center justify-center rounded-sm border border-ink bg-ink text-[16px] font-semibold text-paper transition-colors hover:bg-ink-800 disabled:opacity-60"
    >
      {pending
        ? 'Kaydediliyor…'
        : mode === 'create'
          ? 'Kaydet ve link oluştur'
          : 'Değişiklikleri kaydet'}
    </button>
  )
}

/** IBAN alanının anlık doğrulama durumu. */
function getIbanState(iban: string): {
  hint?: string
  tone: 'neutral' | 'ok' | 'warn'
} {
  if (!iban) return { tone: 'neutral' }
  if (!iban.startsWith('TR'))
    return { hint: 'TR ile başlayan bir IBAN bekleniyor.', tone: 'warn' }
  if (iban.length < 26)
    return { hint: `${iban.length}/26 karakter girildi.`, tone: 'neutral' }
  if (iban.length > 26)
    return { hint: 'IBAN 26 karakterden uzun.', tone: 'warn' }
  if (!isValidTrIban(iban))
    return {
      hint: 'Doğrulamadan geçmedi — rakamlarda hata olabilir.',
      tone: 'warn',
    }
  return { hint: 'IBAN doğrulandı.', tone: 'ok' }
}

/** NFC etiketine sığma göstergesi. */
function NfcCapacity({ url }: { url: string }) {
  const fit = evaluateNfcFit(url)
  const common = NFC_TAGS[0]
  const ratio = Math.min(fit.commonTagRatio, 1)

  return (
    <div className="mt-5 border-t border-verd/20 pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
          {common.name} doluluk
        </p>
        <p className="tnum font-mono text-[11px] text-ink-400">
          {fit.bytes} / {common.userMemory} bayt
        </p>
      </div>

      <div
        className="mt-2 h-1.5 w-full bg-rule"
        role="progressbar"
        aria-valuenow={fit.bytes}
        aria-valuemin={0}
        aria-valuemax={common.userMemory}
        aria-label={`${common.name} bellek doluluğu`}
      >
        <div
          className={`h-full ${fit.fitsCommonTag ? 'bg-verd' : 'bg-brass'}`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  )
}
