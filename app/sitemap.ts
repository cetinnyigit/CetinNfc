import type { MetadataRoute } from 'next'
import { getProductSlugs } from '@/lib/products/repository'
import { siteConfig } from '@/lib/site-config'

/** Katalogdan otomatik üretilir; yeni ürün eklendiğinde burası da güncellenir. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getProductSlugs()
  const now = new Date()

  return [
    {
      url: siteConfig.url,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...slugs.map((slug) => ({
      url: `${siteConfig.url}/urunler/${slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}
