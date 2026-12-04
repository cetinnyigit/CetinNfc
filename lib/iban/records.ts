import 'server-only'

import { prisma } from '@/lib/db'
import { normalizeIban } from './format'
// Prisma 7 model tiplerini `<Model>Model` adıyla üretir.
import type {
  IbanAccountModel,
  IbanRecordModel,
} from '@/lib/generated/prisma/models'

/**
 * Kayıt her zaman hesaplarıyla birlikte okunur.
 *
 * Hesapsız bir kayıt gösterilemez (kart boş bir sayfa açardı), bu yüzden
 * "hesapları ayrıca yükle" diye bir yol bilinçli olarak bırakılmadı.
 */
export type IbanRecord = IbanRecordModel & { accounts: IbanAccountModel[] }

const WITH_ACCOUNTS = {
  accounts: { orderBy: { position: 'asc' } },
} as const

export interface IbanAccountInput {
  iban: string
  bank?: string
  /** Yalnızca bu hesabın sahibi kaydın varsayılan sahibinden farklıysa. */
  holder?: string
}

export interface IbanRecordInput {
  slug: string
  holder: string
  businessName?: string
  note?: string
  internalNote?: string
  active?: boolean
  /** En az bir eleman. Dizi sırası kart sayfasındaki sıradır. */
  accounts: IbanAccountInput[]
}

/** Boş metinleri null'a çevirir; veritabanında '' ile null karışmasın. */
function orNull(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Hesap satırlarını Prisma'nın beklediği hâle getirir; sıra korunur. */
function accountRows(accounts: IbanAccountInput[]) {
  return accounts.map((account, index) => ({
    iban: normalizeIban(account.iban),
    bank: orNull(account.bank),
    holder: orNull(account.holder),
    position: index,
  }))
}

/** Kart sayfası için tek kayıt. Pasif kayıtlar bulunmamış sayılır. */
export async function getRecordBySlug(
  slug: string
): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findFirst({
    where: { slug, active: true },
    include: WITH_ACCOUNTS,
  })
}

/** Yönetim panelinde düzenleme için — pasif kayıtlar da döner. */
export async function getRecordBySlugAnyState(
  slug: string
): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findUnique({
    where: { slug },
    include: WITH_ACCOUNTS,
  })
}

export async function getRecordById(id: string): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findUnique({
    where: { id },
    include: WITH_ACCOUNTS,
  })
}

/** Liste ekranı. `query` verilirse işletme adı, sahip, adres ve IBAN'larda arar. */
export async function listRecords(query?: string): Promise<IbanRecord[]> {
  const term = query?.trim()

  return prisma.ibanRecord.findMany({
    where: term
      ? {
          OR: [
            { businessName: { contains: term, mode: 'insensitive' } },
            { holder: { contains: term, mode: 'insensitive' } },
            { slug: { contains: term, mode: 'insensitive' } },
            // Kaydın hesaplarından herhangi birinde eşleşme yeter.
            { accounts: { some: { iban: { contains: normalizeIban(term) } } } },
            {
              accounts: {
                some: { bank: { contains: term, mode: 'insensitive' } },
              },
            },
          ],
        }
      : undefined,
    include: WITH_ACCOUNTS,
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
}

export async function isSlugTaken(
  slug: string,
  exceptId?: string
): Promise<boolean> {
  const existing = await prisma.ibanRecord.findUnique({
    where: { slug },
    select: { id: true },
  })
  if (!existing) return false
  return existing.id !== exceptId
}

export async function createRecord(
  input: IbanRecordInput
): Promise<IbanRecord> {
  return prisma.ibanRecord.create({
    data: {
      slug: input.slug,
      holder: input.holder.trim(),
      businessName: orNull(input.businessName),
      note: orNull(input.note),
      internalNote: orNull(input.internalNote),
      active: input.active ?? true,
      accounts: { create: accountRows(input.accounts) },
    },
    include: WITH_ACCOUNTS,
  })
}

/**
 * Kaydı ve hesaplarını günceller.
 *
 * Hesaplar tek tek eşleştirilmek yerine silinip yeniden yazılır. Gerekçe:
 * hesap satırlarının kendi başına bir ömrü yok (dışarıdan hiçbir şey onlara
 * id ile bağlanmıyor), sıralama formdaki diziden geliyor ve "hangi satır
 * hangi kayda karşılık geliyor" eşleştirmesi silip yazmaktan daha kırılgan
 * olurdu. İkisi aynı işlemde (transaction) yapılır: yarı yazılmış bir kayıt
 * kalmaz.
 */
export async function updateRecord(
  id: string,
  input: IbanRecordInput
): Promise<IbanRecord> {
  return prisma.$transaction(async (tx) => {
    await tx.ibanAccount.deleteMany({ where: { recordId: id } })

    return tx.ibanRecord.update({
      where: { id },
      data: {
        slug: input.slug,
        holder: input.holder.trim(),
        businessName: orNull(input.businessName),
        note: orNull(input.note),
        internalNote: orNull(input.internalNote),
        active: input.active ?? true,
        accounts: { create: accountRows(input.accounts) },
      },
      include: WITH_ACCOUNTS,
    })
  })
}

export async function deleteRecord(id: string): Promise<void> {
  // Hesaplar `onDelete: Cascade` ile birlikte silinir.
  await prisma.ibanRecord.delete({ where: { id } })
}
