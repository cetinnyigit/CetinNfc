import 'server-only'

import { prisma } from '@/lib/db'
import { normalizeIban } from './format'
// Prisma 7 model tiplerini `<Model>Model` adıyla üretir.
import type { IbanRecordModel } from '@/lib/generated/prisma/models'

export type IbanRecord = IbanRecordModel

export interface IbanRecordInput {
  slug: string
  iban: string
  holder: string
  businessName?: string
  bank?: string
  note?: string
  internalNote?: string
  active?: boolean
}

/** Boş metinleri null'a çevirir; veritabanında '' ile null karışmasın. */
function orNull(value: string | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

/** Kart sayfası için tek kayıt. Pasif kayıtlar bulunmamış sayılır. */
export async function getRecordBySlug(
  slug: string
): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findFirst({
    where: { slug, active: true },
  })
}

/** Yönetim panelinde düzenleme için — pasif kayıtlar da döner. */
export async function getRecordBySlugAnyState(
  slug: string
): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findUnique({ where: { slug } })
}

export async function getRecordById(id: string): Promise<IbanRecord | null> {
  return prisma.ibanRecord.findUnique({ where: { id } })
}

/** Liste ekranı. `query` verilirse işletme adı, sahip ve adreste arar. */
export async function listRecords(query?: string): Promise<IbanRecord[]> {
  const term = query?.trim()

  return prisma.ibanRecord.findMany({
    where: term
      ? {
          OR: [
            { businessName: { contains: term, mode: 'insensitive' } },
            { holder: { contains: term, mode: 'insensitive' } },
            { slug: { contains: term, mode: 'insensitive' } },
            { iban: { contains: normalizeIban(term) } },
          ],
        }
      : undefined,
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
      iban: normalizeIban(input.iban),
      holder: input.holder.trim(),
      businessName: orNull(input.businessName),
      bank: orNull(input.bank),
      note: orNull(input.note),
      internalNote: orNull(input.internalNote),
      active: input.active ?? true,
    },
  })
}

export async function updateRecord(
  id: string,
  input: IbanRecordInput
): Promise<IbanRecord> {
  return prisma.ibanRecord.update({
    where: { id },
    data: {
      slug: input.slug,
      iban: normalizeIban(input.iban),
      holder: input.holder.trim(),
      businessName: orNull(input.businessName),
      bank: orNull(input.bank),
      note: orNull(input.note),
      internalNote: orNull(input.internalNote),
      active: input.active ?? true,
    },
  })
}

export async function deleteRecord(id: string): Promise<void> {
  await prisma.ibanRecord.delete({ where: { id } })
}
