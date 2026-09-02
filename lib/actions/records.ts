'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth-server'
import { parseIbanSearchParams } from '@/lib/iban/parse'
import {
  createRecord,
  deleteRecord,
  getRecordById,
  isSlugTaken,
  updateRecord,
} from '@/lib/iban/records'
import { normalizeSlug, validateSlug } from '@/lib/iban/slug'

export interface RecordFormState {
  status: 'idle' | 'success' | 'error'
  /** Alan adı → hata mesajı. */
  errors?: Partial<Record<'slug' | 'iban' | 'holder' | 'genel', string>>
  /** Başarıda: kaydın yayındaki adresi. */
  slug?: string
  message?: string
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim()
}

/** Kayıt oluşturur veya günceller. `id` boşsa yeni kayıt açılır. */
export async function saveRecord(
  _previous: RecordFormState,
  formData: FormData
): Promise<RecordFormState> {
  await requireAdmin()

  const id = text(formData, 'id')
  const slug = normalizeSlug(text(formData, 'slug'))
  const iban = text(formData, 'iban')
  const holder = text(formData, 'holder')
  const businessName = text(formData, 'businessName')
  const bank = text(formData, 'bank')
  const note = text(formData, 'note')
  const internalNote = text(formData, 'internalNote')
  const active = formData.get('active') !== null

  const errors: NonNullable<RecordFormState['errors']> = {}

  const slugCheck = validateSlug(slug)
  if (!slugCheck.ok) {
    errors.slug = slugCheck.message
  } else if (await isSlugTaken(slug, id || undefined)) {
    errors.slug = 'Bu adres başka bir kayıtta kullanılıyor.'
  }

  // IBAN ve hesap sahibi doğrulaması, kart sayfasıyla aynı ayrıştırıcıdan.
  const parsed = parseIbanSearchParams({ i: iban, h: holder })
  if (!parsed.ok) {
    for (const error of parsed.errors) {
      if (error.field === 'iban') errors.iban = error.message
      if (error.field === 'holder') errors.holder = error.message
    }
  }

  if (Object.keys(errors).length > 0) {
    return { status: 'error', errors }
  }

  const input = {
    slug,
    iban,
    holder,
    businessName,
    bank,
    note,
    internalNote,
    active,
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
