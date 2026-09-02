import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@/lib/generated/prisma/client'

/**
 * Prisma istemcisi (tekil).
 *
 * Geliştirmede Next.js modülleri sık sık yeniden yüklediği için istemci
 * global'e iliştirilir; aksi hâlde her sıcak yeniden yüklemede yeni bir
 * bağlantı havuzu açılır ve veritabanı bağlantı limitine takılırsınız.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error(
      'DATABASE_URL tanımlı değil. Yerelde .env dosyasına, Vercel’de proje ayarlarındaki Environment Variables bölümüne ekleyin.'
    )
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
