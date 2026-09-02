import { products } from './catalog'
import type { Product, ProductRepository } from './types'

/**
 * Statik katalog üzerinden çalışan repository.
 *
 * Veritabanına geçildiğinde bu dosyada yeni bir `prismaProductRepository`
 * tanımlanır ve aşağıdaki `productRepository` export'u ona bağlanır.
 * Sayfalar yalnızca aşağıdaki fonksiyonları çağırdığı için hiçbiri değişmez.
 *
 * Fonksiyonlar bugün senkron çalışsa da bilinçli olarak Promise döndürür;
 * böylece DB'ye geçiş çağrı tarafında imza değişikliği gerektirmez.
 */
const staticProductRepository: ProductRepository = {
  async list() {
    return products
      .filter((product) => product.published)
      .sort((a, b) => a.order - b.order)
  },

  async findBySlug(slug: string) {
    const product = products.find((item) => item.slug === slug && item.published)
    return product ?? null
  },

  async slugs() {
    return products.filter((product) => product.published).map((p) => p.slug)
  },
}

export const productRepository: ProductRepository = staticProductRepository

export async function getProducts(): Promise<Product[]> {
  return productRepository.list()
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return productRepository.findBySlug(slug)
}

export async function getProductSlugs(): Promise<string[]> {
  return productRepository.slugs()
}
