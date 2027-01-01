import React from 'react'
import Link from 'next/link'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { ArrowRight, Sparkles } from 'lucide-react'

import type { Product } from '@/payload-types'
import { KraftiProductTile } from '@/components/ProductCard/KraftiProductTile'

const FEATURED_LIMIT = 4

export async function FeaturedProductsSection() {
  let products: Product[] = []

  try {
    const payload = await getPayload({ config: configPromise })

    const featuredRes = await payload.find({
      collection: 'products',
      depth: 2,
      limit: FEATURED_LIMIT,
      overrideAccess: true,
      sort: '-updatedAt',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { featured: { equals: true } },
        ],
      },
    })

    products = featuredRes.docs as Product[]

    // If fewer than 4 featured products exist, fill remaining slots with latest published pieces
    if (products.length < FEATURED_LIMIT) {
      const existingIds = products.map((p) => p.id)
      const fallbackRes = await payload.find({
        collection: 'products',
        depth: 2,
        limit: FEATURED_LIMIT - products.length,
        overrideAccess: true,
        sort: '-createdAt',
        where: {
          and: [
            { _status: { equals: 'published' } },
            ...(existingIds.length > 0 ? [{ id: { not_in: existingIds } }] : []),
          ],
        },
      })
      products = [...products, ...(fallbackRes.docs as Product[])]
    }
  } catch (err) {
    console.warn('[FeaturedProductsSection] Unable to query featured products:', err)
    return null
  }

  if (products.length === 0) {
    return null
  }

  return (
    <section
      id="destacados"
      aria-labelledby="featured-products-heading"
      className="py-16 lg:py-24 bg-[#FAF8F5] dark:bg-[#14091A] border-b border-brand/10"
    >
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Encabezado editorial */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/20 text-brand dark:text-[#FF4FA3] text-[11px] uppercase tracking-[0.2em] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Selección del Atelier
            </div>
            <h2
              id="featured-products-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl text-foreground font-normal tracking-tight"
            >
              Piezas Destacadas
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground dark:text-white/75 font-light leading-relaxed">
              Joyas únicas tejidas a mano en Cartagena. Explora una selección disponible hoy o déjanos tu WhatsApp si viste otra pieza en la feria.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-brand hover:text-brand-dark transition-colors shrink-0 group"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Grid uniforme de 4 piezas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <KraftiProductTile
              key={product.id}
              product={product}
              index={index}
              layoutMode="uniform"
            />
          ))}
        </div>

        {/* Puente directo al catálogo y a la captura de leads */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold bg-brand hover:bg-brand-dark text-white shadow-[0_4px_20px_rgba(233,30,140,0.28)] hover:shadow-[0_6px_28px_rgba(233,30,140,0.42)] transition-all duration-300"
          >
            <span>Ver catálogo completo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/#contacto"
            className="text-xs sm:text-sm text-muted-foreground hover:text-brand underline underline-offset-4 transition-colors"
          >
            ¿Viste otra pieza en la feria? Déjanos tu WhatsApp
          </Link>
        </div>
      </div>
    </section>
  )
}
