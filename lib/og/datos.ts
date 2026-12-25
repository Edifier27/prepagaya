import type { Metadata } from 'next'
import { PRECIO_ACTUALIZADO, periodoTextoDe, prepagas } from '@/lib/data/prepagas'
import { formatPrecio, precioDesde, SITE_NAME, SITE_URL } from '@/lib/utils'
import type { Prepaga } from '@/types'

// Direcciones, tamaño y texto alternativo de la imagen de cada plan y ficha.
// Aparte de lib/og/tarjeta.tsx para que las páginas no carguen next/og.

type Plan = Prepaga['planes'][number]

export const OG_SIZE = { width: 1200, height: 630 }

export const rutaOgPlan = (prepSlug: string, planSlug: string) => `/og/${prepSlug}/${planSlug}`
export const urlOgPlan = (prepSlug: string, planSlug: string) => `${SITE_URL}${rutaOgPlan(prepSlug, planSlug)}`
export const urlOgPrepaga = (prepSlug: string) => `${SITE_URL}/og/${prepSlug}`

export const mes = (slug?: string) => (slug ? periodoTextoDe(slug) : PRECIO_ACTUALIZADO).toLowerCase()

export function altOgPlan(prep: Prepaga, plan: Plan) {
  return Number.isFinite(plan.precio)
    ? `Precio del ${plan.nombre} de ${prep.nombre}: ${formatPrecio(plan.precio)} por mes a los 30 años (${mes(prep.slug)}), ${plan.copago ? 'con' : 'sin'} copago`
    : `${plan.nombre} de ${prep.nombre}: ${plan.copago ? 'con' : 'sin'} copago, red ${plan.redAbierta ? 'abierta' : 'cerrada'}, precio a cotizar`
}

export function altOgPrepaga(prep: Prepaga) {
  const desde = precioDesde(prep)
  return Number.isFinite(desde)
    ? `Planes y precios de ${prep.nombre} en ${mes(prep.slug)}: ${prep.planes.length} planes desde ${formatPrecio(desde)} por mes`
    : `Planes de ${prep.nombre}: ${prep.planes.length} planes, precio a cotizar`
}

// Vista previa de las páginas de cartilla (10-dic-2026). Antes no declaraban nada y heredaban las etiquetas del sitio
// entero: og:url apuntaba a la home, og:title decía "Comparador de Prepagas Argentina" y la imagen era la banda roja
// genérica. Se arma a partir del título, la descripción y la canónica que la página ya declara, sin cambiarlos.
export const urlOgCartilla = (prepSlug: string) => `${SITE_URL}/og/cartilla/${prepSlug}`

export function conVistaPreviaCartilla(m: Metadata, prepSlug: string): Metadata {
  const t = m.title
  const titulo = typeof t === 'string' ? t : t && typeof t === 'object' && 'absolute' in t ? t.absolute : null
  const prep = prepagas.find((p) => p.slug === prepSlug)
  if (!titulo || !prep) return m
  const description = typeof m.description === 'string' ? m.description : undefined
  const canonica = typeof m.alternates?.canonical === 'string' ? m.alternates.canonical : `${SITE_URL}/cartillas/${prepSlug}`
  const imagen = { url: urlOgCartilla(prepSlug), ...OG_SIZE, alt: `Cartilla médica ${prep.nombre} 2026: sanatorios, clínicas y guardias por zona y por plan` }
  return {
    ...m,
    openGraph: { type: 'website', locale: 'es_AR', siteName: SITE_NAME, url: canonica, title: titulo, description, images: [imagen] },
    twitter: { card: 'summary_large_image', title: titulo, description, images: [imagen.url] },
  }
}
