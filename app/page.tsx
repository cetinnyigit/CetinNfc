import { Header } from '@/components/site/Header'
import { Hero } from '@/components/site/Hero'
import { ProductGrid } from '@/components/site/ProductGrid'
import { HowItWorks } from '@/components/site/HowItWorks'
import { Pricing } from '@/components/site/Pricing'
import { Faq } from '@/components/site/Faq'
import { OrderSection } from '@/components/site/OrderSection'
import { Footer } from '@/components/site/Footer'
import { getProducts } from '@/lib/products/repository'

export default async function HomePage() {
  // Tek veri okuması; tüm bölümler aynı katalogdan besleniyor.
  const products = await getProducts()

  return (
    <>
      <Header />
      <main>
        <Hero />
        <ProductGrid products={products} />
        <HowItWorks />
        <Pricing products={products} />
        <Faq />
        <OrderSection products={products} />
      </main>
      <Footer products={products} />
    </>
  )
}
