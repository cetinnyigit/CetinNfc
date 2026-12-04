'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { CopyButton } from '@/components/iban/CopyButton'
import { IbanView } from '@/components/iban/IbanView'
import { ArrowIcon } from '@/components/ui/Icons'
import { Field, inputClass } from '@/components/ui/Field'
import { buildAccountViews } from '@/lib/iban/accounts'
import { BANK_NAMES, guessBankFromIban } from '@/lib/iban/banks'
import { groupIban, isValidTrIban, normalizeIban } from '@/lib/iban/format'
import { evaluateNfcFit, NFC_TAGS } from '@/lib/iban/link'
import {
  SLUG_MAX,
  normalizeSlug,
  sanitizeSlugInput,
  suggestSlug,
} from '@/lib/iban/slug'
import { saveRecord, type RecordFormState } from '@/lib/actions/records'
import { siteConfig } from '@/lib/site-config'

/** Formdaki tek bir hesap satırı. */
export interface RecordAccountValues {
  /** React key'i ve hesap kimliği. Veritabanı id'si değil — satır kimliği. */
  key: string
  iban: string
  bank: string
  /** Boş bırakılırsa kaydın varsayılan hesap sahibi kullanılır. */
  holder: string
  /**
   * Banka alanına elle dokunuldu mu. Dokunulduysa IBAN değişince otomatik
   * doldurma devreye girmez — kullanıcının yazdığı isim silinmesin.
   */
  bankTouched: boolean
}

export interface RecordFormValues {
  id?: string
  slug: string
  businessName: string
  /** Hesapların varsayılan sahibi. */
  holder: string
  note: string
  internalNote: string
  active: boolean
  /** En az bir satır. Sıra, müşterinin göreceği liste sırasıdır. */
  accounts: RecordAccountValues[]
}

export function emptyAccount(key: string): RecordAccountValues {
  return { key, iban: '', bank: '', holder: '', bankTouched: false }
}

export const emptyRecordValues: RecordFormValues = {
  slug: '',
  businessName: '',
  holder: '',
  note: '',
  internalNote: '',
  active: true,
  accounts: [emptyAccount('hesap-1')],
}

const initialState: RecordFormState = { status: 'idle' }

/**
 * Kayıt oluşturma ve düzenleme formu.
 *
 * Aynı bileşen iki yerde kullanılır: /olustur (yeni) ve /kayitlar/[id]
 * (düzenleme). Fark yalnızca başlangıç değerleri ve gizli `id` alanı.
 *
 * Sağdaki önizleme, kart sayfasıyla aynı `buildAccountViews` ve aynı
 * `IbanView` üzerinden çizilir — yani müşterinin göreceği ekranla arasında
 * hiçbir ayrışma olamaz; birden fazla IBAN girildiğinde önizlemede de
 * hesap seçim listesi görünür.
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
  const [origin, setOrigin] = useState(siteConfig.url)
  const resultRef = useRef<HTMLDivElement>(null)
  // Yeni satırlara benzersiz key üretir. Mevcut satırların ardından sayar.
  const nextKey = useRef(initialValues.accounts.length + 1)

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

  const patchAccount = (
    index: number,
    patch: Partial<RecordAccountValues>
  ) =>
    setValues((current) => ({
      ...current,
      accounts: current.accounts.map((account, position) =>
        position === index ? { ...account, ...patch } : account
      ),
    }))

  /**
   * IBAN yazıldığında bankayı otomatik doldurur.
   * Effect yerine burada: hangi satırın değiştiği belli, döngü riski yok.
   */
  const changeIban = (index: number, raw: string) =>
    setValues((current) => ({
      ...current,
      accounts: current.accounts.map((account, position) => {
        if (position !== index) return account
        const guess = guessBankFromIban(normalizeIban(raw))
        return {
          ...account,
          iban: raw,
          bank: account.bankTouched ? account.bank : (guess ?? ''),
        }
      }),
    }))

  const addAccount = () =>
    setValues((current) => ({
      ...current,
      accounts: [
        ...current.accounts,
        emptyAccount(`hesap-${nextKey.current++}`),
      ],
    }))

  const removeAccount = (index: number) =>
    setValues((current) => ({
      ...current,
      accounts: current.accounts.filter((_, position) => position !== index),
    }))

  /** Satırı bir sıra yukarı/aşağı taşır — listede hangisi üstte görünecek. */
  const moveAccount = (index: number, direction: -1 | 1) =>
    setValues((current) => {
      const target = index + direction
      if (target < 0 || target >= current.accounts.length) return current

      const accounts = [...current.accounts]
      const [moved] = accounts.splice(index, 1)
      accounts.splice(target, 0, moved)
      return { ...current, accounts }
    })

  // Önizleme: kart sayfasının kullandığı fonksiyonun aynısı.
  const preview = useMemo(
    () =>
      buildAccountViews({
        businessName: values.businessName,
        holder: values.holder,
        note: values.note,
        accounts: values.accounts.map((account) => ({
          key: account.key,
          iban: account.iban,
          bank: account.bank,
          holder: account.holder,
        })),
      }),
    [values.businessName, values.holder, values.note, values.accounts]
  )

  const slug = normalizeSlug(values.slug)
  const liveUrl = `${origin.replace(/\/+$/, '')}/i/${slug}`
  const savedUrl =
    state.status === 'success' && state.slug
      ? `${origin.replace(/\/+$/, '')}/i/${state.slug}`
      : null

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(origin)
  const onlyAccount = values.accounts.length === 1

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
      <div>
        <form action={formAction} className="space-y-6">
          {values.id && <input type="hidden" name="id" value={values.id} />}

          {/* Hesaplar — kaydın asıl içeriği, bu yüzden en üstte */}
          <fieldset className="space-y-4">
            <legend className="mb-1 font-mono text-[10px] uppercase tracking-label text-ink-400">
              Hesaplar
              <span className="ml-2 text-brass">zorunlu</span>
            </legend>
            <p className="text-[13px] leading-relaxed text-ink-400">
              Tek IBAN girilirse kart okutulunca doğrudan o IBAN açılır. Birden
              fazla girilirse müşteri önce buradaki sırayla hesapları görür,
              birine dokununca IBAN’ı açılır.
            </p>

            {values.accounts.map((account, index) => {
              const normalized = normalizeIban(account.iban)
              const ibanState = getIbanState(normalized)

              return (
                <div
                  key={account.key}
                  className="border border-ink/15 bg-paper-200/40 p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-label text-ink-400">
                      {onlyAccount ? 'IBAN' : `${index + 1}. hesap`}
                    </p>

                    {!onlyAccount && (
                      <div className="flex items-center gap-1.5">
                        <RowButton
                          label="Yukarı taşı"
                          disabled={index === 0}
                          onClick={() => moveAccount(index, -1)}
                        >
                          <ArrowIcon className="h-3.5 w-3.5 -rotate-90" />
                        </RowButton>
                        <RowButton
                          label="Aşağı taşı"
                          disabled={index === values.accounts.length - 1}
                          onClick={() => moveAccount(index, 1)}
                        >
                          <ArrowIcon className="h-3.5 w-3.5 rotate-90" />
                        </RowButton>
                        <RowButton
                          label="Bu hesabı kaldır"
                          onClick={() => removeAccount(index)}
                        >
                          <span className="px-0.5 text-[12px] font-medium">
                            Kaldır
                          </span>
                        </RowButton>
                      </div>
                    )}
                  </div>

                  <div className="space-y-5">
                    <Field
                      label="IBAN"
                      required
                      hint={ibanState.hint}
                      tone={ibanState.tone}
                      error={state.errors?.accounts?.[index]}
                    >
                      <input
                        name="hesapIban"
                        value={groupIban(account.iban)}
                        onChange={(event) =>
                          changeIban(index, event.target.value)
                        }
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        placeholder="TR00 0000 0000 0000 0000 0000 00"
                        className={`tnum font-mono tracking-tight ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label="Banka"
                      hint={
                        !account.bankTouched && account.bank
                          ? 'IBAN’dan otomatik dolduruldu, değiştirebilirsiniz.'
                          : 'Müşteri listede bu adı görür.'
                      }
                    >
                      <input
                        name="hesapBanka"
                        value={account.bank}
                        list="banka-listesi"
                        onChange={(event) =>
                          patchAccount(index, {
                            bank: event.target.value,
                            bankTouched: true,
                          })
                        }
                        placeholder="Ziraat Bankası"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </Field>

                    <Field
                      label="Bu hesabın sahibi"
                      hint="Yalnızca aşağıdaki hesap sahibinden farklıysa doldurun."
                    >
                      <input
                        name="hesapSahibi"
                        value={account.holder}
                        onChange={(event) =>
                          patchAccount(index, { holder: event.target.value })
                        }
                        placeholder={values.holder || 'Ahmet Yılmaz'}
                        autoComplete="off"
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </div>
              )
            })}

            <button
              type="button"
              onClick={addAccount}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-sm border border-dashed border-ink/30 text-[15px] font-medium text-ink-600 transition-colors hover:border-ink hover:bg-ink/[0.03] hover:text-ink"
            >
              + IBAN ekle
            </button>

            <datalist id="banka-listesi">
              {BANK_NAMES.map((bank) => (
                <option key={bank} value={bank} />
              ))}
            </datalist>
          </fieldset>

          <div className="border-t border-rule pt-6">
            <Field
              label="Hesap sahibi"
              required
              hint="Tüm hesaplar için geçerli. Bir hesabın sahibi farklıysa o hesapta ayrıca yazın."
              error={state.errors?.holder}
            >
              <input
                name="holder"
                value={values.holder}
                onChange={(event) => set('holder')(event.target.value)}
                placeholder="Ahmet Yılmaz"
                autoComplete="off"
                className={inputClass}
              />
            </Field>
          </div>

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
            label="Not"
            hint="Müşteriye gösterilecek kısa açıklama. Tüm hesaplarda görünür. İsteğe bağlı."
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
            <IbanView
              businessName={preview.businessName}
              accounts={preview.accounts}
            />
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

/** Hesap satırı başlığındaki küçük eylem butonu. */
function RowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-8 min-w-8 items-center justify-center rounded-sm border border-ink/20 px-1.5 text-ink-600 transition-colors hover:border-ink hover:bg-paper hover:text-ink disabled:opacity-35 disabled:hover:border-ink/20 disabled:hover:bg-transparent"
    >
      {children}
    </button>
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
