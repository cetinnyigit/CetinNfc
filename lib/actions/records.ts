'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth-server'
import { normalizeIban } from '@/lib/iban/format'
import { parseIbanSearchParams } from '@/lib/iban/parse'
import {
  createRecord,
  deleteRecord,
  getRecordById,
  isSlugTaken,
  updateRecord,
  type IbanAccountInput,
} from '@/lib/iban/records'
import { normalizeSlug, validateSlug } from '@/lib/iban/slug'

export interface RecordFormState {
  status: 'idle' | 'success' | 'error'
  /** Alan adı → hata mesajı. */
  errors?: Partial<Record<'slug' | 'holder' | 'genel', string>> & {
    /** Hesap satırı sırası → hata mesajı. */
    accounts?: Record<number, string>
  }
  /** Başarıda: kaydın yayındaki adresi. */
  slug?: string
  message?: string
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim()
}

/** Tekrarlanan alanın tüm değerleri, formdaki sırayla. */
function textList(formData: FormData, key: string): string[] {
  return formData.getAll(key).map((value) => String(value ?? '').trim())
}

/**
 * Hesap satırları.
 *
 * Form, hesap başına üç alan gönderir (`hesapIban`, `hesapBanka`,
 * `hesapSahibi`). Her satır üçünü de çizdiği için diziler aynı uzunlukta ve
 * aynı sıradadır; eşleştirme indeks üzerinden yapılır.
 *
 * Tamamen boş satırlar sessizce atılır: kullanıcı "IBAN ekle"ye basıp
 * doldurmadan kaydettiğinde hata vermek yerine satır yok sayılır.
 */
function readAccounts(formData: FormData): IbanAccountInput[] {
  const ibans = textList(formData, 'hesapIban')
  const banks = textList(formData, 'hesapBanka')
  const holders = textList(formData, 'hesapSahibi')

  return ibans
    .map((iban, index) => ({
      iban,
      bank: banks[index] ?? '',
      holder: holders[index] ?? '',
    }))
    .filter((account) => account.iban || account.bank || account.holder)
}

/** Kayıt oluşturur veya günceller. `id` boşsa yeni kayıt açılır. */
export async function saveRecord(
  _previous: RecordFormState,
  formData: FormData
): Promise<RecordFormState> {
  await requireAdmin()

  const id = text(formData, 'id')
  const slug = normalizeSlug(text(formData, 'slug'))
  const holder = text(formData, 'holder')
  const businessName = text(formData, 'businessName')
  const note = text(formData, 'note')
  const internalNote = text(formData, 'internalNote')
  const active = formData.get('active') !== null
  const accounts = readAccounts(formData)

  const errors: NonNullable<RecordFormState['errors']> = {}
  const accountErrors: Record<number, string> = {}

  const slugCheck = validateSlug(slug)
  if (!slugCheck.ok) {
    errors.slug = slugCheck.message
  } else if (await isSlugTaken(slug, id || undefined)) {
    errors.slug = 'Bu adres başka bir kayıtta kullanılıyor.'
  }

  if (!holder) {
    errors.holder = 'Hesap sahibi bilgisi eksik.'
  }

  if (accounts.length === 0) {
    errors.genel = 'En az bir IBAN girmelisiniz.'
  }

  // Her hesap, kart sayfasının kullandığı ayrıştırıcıdan geçer.
  const seenIbans = new Set<string>()
  accounts.forEach((account, index) => {
    const parsed = parseIbanSearchParams({
      i: account.iban,
      h: account.holder || holder,
    })

    if (!parsed.ok) {
      const ibanError = parsed.errors.find((error) => error.field === 'iban')
      if (ibanError) {
        accountErrors[index] = ibanError.message
        return
      }
      // IBAN sorunsuz ama sahip eksikse hata kaydın sahip alanına ait.
      errors.holder ??= 'Hesap sahibi bilgisi eksik.'
      return
    }

    const normalized = normalizeIban(account.iban)
    if (seenIbans.has(normalized)) {
      accountErrors[index] = 'Bu IBAN aynı kayıtta ikinci kez girilmiş.'
      return
    }
    seenIbans.add(normalized)
  })

  if (Object.keys(accountErrors).length > 0) {
    errors.accounts = accountErrors
  }

  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors }
  }

  const input = {
    slug,
    holder,
    businessName,
    note,
    internalNote,
    active,
    accounts,
  }

  try {
    if (id) {
      const existing = await getRecordById(id)
      if (!existing) {
        return {
          status: 'error',
          errors: { genel: 'Kayıt bulunamadı, silinmiş olabilir.' },
        }
      }

      await updateRecord(id, input)

      // Adres değiştiyse eski sayfanın önbelleği de tazelenmeli, yoksa eski
      // adres bir süre daha eski bilgiyi göstermeye devam eder.
      if (existing.slug !== slug) {
        revalidatePath(`/i/${existing.slug}`)
      }
    } else {
      await createRecord(input)
    }
  } catch (error) {
    return {
      status: 'error',
      errors: {
        genel:
          error instanceof Error
            ? `Kaydedilemedi: ${error.message}`
            : 'Kaydedilemedi.',
      },
    }
  }

  revalidatePath(`/i/${slug}`)
  revalidatePath('/kayitlar')

  return {
    status: 'success',
    slug,
    message: id ? 'Kayıt güncellendi.' : 'Kayıt oluşturuldu.',
  }
}

/** Kaydı siler ve listeye döner. */
export async function removeRecord(formData: FormData): Promise<void> {
  await requireAdmin()

  const id = text(formData, 'id')
  if (!id) return

  const existing = await getRecordById(id)
  if (existing) {
    await deleteRecord(id)
    revalidatePath(`/i/${existing.slug}`)
    revalidatePath('/kayitlar')
  }

  redirect('/kayitlar')
}
