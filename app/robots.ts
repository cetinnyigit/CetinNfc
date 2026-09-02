import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/site-config'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // IBAN sayfaları müşteriye özeldir; /olustur ise yönetim aracıdır.
      disallow: ['/iban', '/olustur'],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
