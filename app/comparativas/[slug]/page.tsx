import type { Metadata } from 'next'
import { BarraCotizar } from '@/components/prepagas/BarraCotizar'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { comparativas } from '@/lib/data/comparativas'
import { cambiosRecomendados } from '@/lib/data/cambios'
import { prepagas, PRECIO_ACTUALIZADO, nivelPrecio, periodoAtrasado, periodoTextoDe } from '@/lib/data/prepagas'
import { NIVEL_PRECIO_LABEL, SITE_NAME, SITE_URL, formatPrecio, CONTENT_UPDATE, OG_IMAGE, precioDesde } from '@/lib/utils'
import { PrepagaLogo } from '@/components/ui/PrepagaLogo'
import { NivelPrecioBadge } from '@/components/ui/NivelPrecioBadge'
import type { Prepaga } from '@/types'
import { PARES_CRUZADOS, comparacionCruzada, EQUIVALENCIAS_OSDE_SWISS } from '@/lib/comparativas-cruzadas'
import { escalaPorEdad } from '@/lib/precios/motor'
import { ComparacionCruzadaPage } from '@/components/comparativas/ComparacionCruzadaPage'
import { ldJson } from '@/lib/jsonld'
import { precioPlan } from '@/lib/precios/en'

// Título y descripción con el dato concreto (28-nov-2026): "Swiss Medical vs
// OSDE" convierte al 4% (97 visitantes/mes, 4 leads) pero tenía CTR 1,26% en
// posición 5,1, con un título genérico ("¿Cuál es mejor en 2026?"). Precios de
// lista a los 30 años del cuadro oficial; Swiss con el 15% OFF online.
const PAR_META: Record<string, { otraSlug: string; otraPlan: string; otraNombre: string; otraCorto: string; otraPlanNombre: string }> = {
  'swiss-medical-vs-osde': { otraSlug: 'osde', otraPlan: '210', otraNombre: 'OSDE', otraCorto: '210', otraPlanNombre: 'OSDE 210' },
  'swiss-medical-vs-sancor-salud': { otraSlug: 'sancor-salud', otraPlan: 'plan-3000', otraNombre: 'Sancor Salud', otraCorto: '3000', otraPlanNombre: 'Sancor Salud Plan 3000' },
}
const pesosAR = (n: number) => `$${Math.round(n).toLocaleString('es-AR')}`
function metaPar(slug: string): { titulo: string; descripcion: string } | null {
  const m = PAR_META[slug]
  if (!m) return null
  const sw = precioPlan('swiss-medical', 'smg20')
  const ot = precioPlan(m.otraSlug, m.otraPlan)
  if (!Number.isFinite(sw) || !Number.isFinite(ot)) return null
  return {
    titulo: `Swiss Medical vs ${m.otraNombre} 2026: SMG20 vs ${m.otraCorto}, precio y cartilla`,
    descripcion: `Precio oficial a los 30 años (${PRECIO_ACTUALIZADO.toLowerCase()}): Swiss Medical SMG20 ${pesosAR(sw)}, ${pesosAR(sw * 0.85)} con 15% OFF online; ${m.otraPlanNombre} ${pesosAR(ot)}. Cartilla y cuál te conviene.`,
  }
}

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return [...comparativas.map((c) => ({ slug: c.slug })), ...PARES_CRUZADOS.map((p) => ({ slug: p.slug }))]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cruzada = comparacionCruzada(slug)
  if (cruzada) {
    return {
      title: { absolute: cruzada.titulo },
      description: cruzada.descripcion,
      alternates: { canonical: `${SITE_URL}/comparativas/${slug}` },
      openGraph: { title: cruzada.titulo, description: cruzada.descripcion, type: 'article', images: [OG_IMAGE] },
    }
  }
  const comp = comparativas.find((c) => c.slug === slug)
  if (!comp) return {}
  const par = metaPar(slug)
  if (par) {
    return {
      title: { absolute: par.titulo },
      description: par.descripcion,
      alternates: { canonical: `${SITE_URL}/comparativas/${slug}` },
      openGraph: { title: par.titulo, description: par.descripcion, type: 'article', images: [OG_IMAGE] },
    }
  }
  return {
    title: comp.titulo,
    description: comp.descripcion,
    alternates: { canonical: `${SITE_URL}/comparativas/${slug}` },
    openGraph: {
      title: comp.titulo,
      description: comp.descripcion,
      type: 'article',
      images: [OG_IMAGE],
    },
  }
}

function precioMin(p: Prepaga): number {
  return precioDesde(p)
}

export default async function ComparativaPage({ params }: Props) {
  const { slug } = await params
  const cruzada = comparacionCruzada(slug)
  if (cruzada) return <ComparacionCruzadaPage c={cruzada} />
  const comp = comparativas.find((c) => c.slug === slug)
  if (!comp) notFound()

  const p1 = prepagas.find((p) => p.slug === comp.prepaga1Slug)
  const p2 = prepagas.find((p) => p.slug === comp.prepaga2Slug)
  if (!p1 || !p2) notFound()
  // Quién gana en precio sale del precio de lista "desde" que muestra la
  // tabla (24-sep-2026). Antes era un campo fijo y en 10 de 27 comparativas
  // el tilde quedaba al lado del precio más caro de la misma fila.
  // Sin precio oficial de alguna de las dos no hay ganador en precio (13-oct-2026)
  const ganadorPrecio = !Number.isFinite(precioMin(p1)) || !Number.isFinite(precioMin(p2)) ? null : precioMin(p1) <= precioMin(p2) ? p1.slug : p2.slug

  const filas: {
    label: string
    valor: (p: Prepaga) => string
    ganador?: string
  }[] = [
    { label: 'Plan sin copago disponible', valor: (p) => (p.planes.some((pl) => !pl.copago) ? 'Sí' : 'No') },
    { label: 'Red abierta disponible', valor: (p) => (p.planes.some((pl) => pl.redAbierta) ? 'Sí' : 'No') },
    // Sin ganador por red: las cifras anteriores no tenían fuente (auditoría 24-sep-2026)
    { label: 'Prestadores (dato oficial)', valor: (p) => (p.profesionales ? `${p.profesionales.toLocaleString('es-AR')}+` : 'Sin dato oficial') },
    { label: 'Sanatorios propios', valor: (p) => (p.sanatoriosPropios > 0 ? String(p.sanatoriosPropios) : 'Red por convenio') },
    { label: 'Cobertura nacional', valor: (p) => (p.caracteristicas.coberturaNacional ? 'Sí' : 'Limitada') },
    { label: 'Cantidad de planes', valor: (p) => String(p.planes.length) },
  ]

  const faqs = [
    {
      q: `¿Cuál es más barata: ${p1.nombre} o ${p2.nombre}?`,
      a: !Number.isFinite(precioMin(p1)) || !Number.isFinite(precioMin(p2))
        ? `${[p1, p2].filter((p) => !Number.isFinite(precioMin(p))).map((p) => p.nombre).join(' y ')} no ${[p1, p2].filter((p) => !Number.isFinite(precioMin(p))).length > 1 ? 'publican' : 'publica'} una lista de precios oficial, así que no se puede comparar el precio con datos oficiales. Cotizá gratis y te pasamos el valor de las dos para tu edad.`
        : `En ${PRECIO_ACTUALIZADO}, ${p1.nombre} es de nivel de precio ${NIVEL_PRECIO_LABEL[nivelPrecio(precioMin(p1))].label.toLowerCase()} y ${p2.nombre} de nivel ${NIVEL_PRECIO_LABEL[nivelPrecio(precioMin(p2))].label.toLowerCase()} en su plan de entrada. ${
        ganadorPrecio === p1.slug ? p1.nombre : p2.nombre
      } gana en precio. Cotizá gratis para ver el monto exacto a tu edad.`,
    },
    {
      q: `¿Cuál tiene más red de prestadores?`,
      a: p1.profesionales && p2.profesionales
        ? `Según lo que informa cada una, ${p1.nombre} tiene más de ${p1.profesionales.toLocaleString('es-AR')} prestadores y ${p2.nombre} más de ${p2.profesionales.toLocaleString('es-AR')}. Más que el total, importa que estén los sanatorios que usás en tu zona: miralo en la cartilla por zona.`
        : `Más que el total de la red, importa que estén los sanatorios que usás en tu zona. Miralo en la cartilla de cada una por zona y por plan, y si querés te lo confirmamos al cotizar.`,
    },
    {
      q: `¿Cuál conviene: ${p1.nombre} o ${p2.nombre}?`,
      a: comp.veredicto,
    },
  ]

  const otrasComparativas = comparativas
    .filter((c) => c.slug !== slug && (
      [c.prepaga1Slug, c.prepaga2Slug].includes(p1.slug) ||
      [c.prepaga1Slug, c.prepaga2Slug].includes(p2.slug)
    ))
    .slice(0, 4)
  const comparativasParaMostrar = otrasComparativas.length >= 2
    ? otrasComparativas
    : comparativas.filter((c) => c.slug !== slug).slice(0, 4)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: comp.titulo,
      description: comp.descripcion,
      url: `${SITE_URL}/comparativas/${slug}`,
      image: `${SITE_URL}/opengraph-image`,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/comparativas/${slug}` },
      dateModified: CONTENT_UPDATE,
      inLanguage: 'es-AR',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Comparativas', item: `${SITE_URL}/comparativas` },
        { '@type': 'ListItem', position: 3, name: comp.titulo },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ]

  const CheckBadge = () => (
    <span className="inline-flex items-center gap-1 text-[10px] font-black text-green-700 bg-green-100 border border-green-200 px-2 py-0.5 rounded-full ml-2">
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
      GANA
    </span>
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-3">
        <div className="container">
          <nav className="text-sm text-gray-500 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-[#E8002D] transition-colors">{SITE_NAME}</Link>
            <span className="text-gray-300">›</span>
            <Link href="/comparativas" className="hover:text-[#E8002D] transition-colors">Comparativas</Link>
            <span className="text-gray-300">›</span>
            <span className="text-gray-700">{p1.nombre} vs {p2.nombre}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 py-12">
        <div className="container max-w-4xl mx-auto text-center">
          <span className="inline-block text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full mb-4">
            Comparativa actualizada · {PRECIO_ACTUALIZADO}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">{comp.titulo}</h1>
          <p className="text-gray-600 leading-relaxed max-w-2xl mx-auto mb-8">{comp.descripcion}</p>

          {/* VS header */}
          <div className="flex items-center justify-center gap-6 sm:gap-10">
            {[p1, p2].map((p, i) => (
              <div key={p.slug} className="flex items-center gap-6 sm:gap-10">
                <Link href={`/prepagas/${p.slug}`} className="group flex flex-col items-center gap-2">
                  <PrepagaLogo slug={p.slug} nombre={p.nombre} colorPrimario={p.colorPrimario} size="lg" className="shadow-sm" />
                  <div className="font-bold text-gray-900 group-hover:text-[#E8002D] transition-colors">{p.nombre}</div>
                  <div className="text-sm font-black text-gray-900">{formatPrecio(precioMin(p))}</div>
                  <NivelPrecioBadge nivel={nivelPrecio(precioMin(p))} />
                </Link>
                {i === 0 && (
                  <div className="w-12 h-12 rounded-full bg-[#E8002D] text-white font-black text-sm flex items-center justify-center flex-shrink-0 shadow-md">
                    VS
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tabla comparativa */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">{p1.nombre} vs {p2.nombre}: números frente a frente</h2>
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left p-4 font-semibold text-gray-500 text-xs uppercase tracking-wider">Criterio</th>
                  <th className="text-left p-4 font-bold text-gray-900">{p1.nombre}</th>
                  <th className="text-left p-4 font-bold text-gray-900">{p2.nombre}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-4 text-gray-500 font-medium">Precio de lista desde</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="font-bold text-gray-900 mr-2">{formatPrecio(precioMin(p1))}</span>
                    <NivelPrecioBadge nivel={nivelPrecio(precioMin(p1))} />
                    {ganadorPrecio === p1.slug && <CheckBadge />}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="font-bold text-gray-900 mr-2">{formatPrecio(precioMin(p2))}</span>
                    <NivelPrecioBadge nivel={nivelPrecio(precioMin(p2))} />
                    {ganadorPrecio === p2.slug && <CheckBadge />}
                  </td>
                </tr>
                {filas.map((fila, i) => (
                  <tr key={fila.label} className={i % 2 === 0 ? 'bg-gray-50/50' : ''}>
                    <td className="p-4 text-gray-500 font-medium">{fila.label}</td>
                    <td className="p-4 text-gray-900 font-semibold whitespace-nowrap">
                      {fila.valor(p1)}
                      {fila.ganador === p1.slug && <CheckBadge />}
                    </td>
                    <td className="p-4 text-gray-900 font-semibold whitespace-nowrap">
                      {fila.valor(p2)}
                      {fila.ganador === p2.slug && <CheckBadge />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            * Nivel de precio relativo al resto del mercado, plan de entrada de cada prepaga · {PRECIO_ACTUALIZADO}. Cotizá tu precio exacto según tu edad.{' '}
            <span className="block mt-1">Fuente de los precios: cuadros tarifarios que las prepagas declaran ante la Superintendencia de Servicios de Salud (SSSalud), período {PRECIO_ACTUALIZADO}. Si una prepaga no tiene cuadro oficial, mostramos su precio de referencia.
              {[p1, p2].filter((p) => periodoAtrasado(p.slug)).map((p) => ` Los precios de ${p.nombre} son del cuadro de ${periodoTextoDe(p.slug)}, el último que tenemos cargado.`)}</span>{' '}
            <Link href="/metodologia" className="text-[#E8002D] font-semibold hover:underline">Cómo calculamos la calidad de cartilla →</Link>
          </p>
        </div>
      </section>

      {/* Veredicto */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl border-2 border-[#E8002D] p-7">
            <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-red-50 border border-red-100 flex items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-[#E8002D]">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </span>
              Nuestro veredicto
            </h2>
            <p className="text-gray-700 leading-relaxed">{comp.veredicto}</p>
            {/* Botón en el momento de decidir (17-nov-2026, auditoría de
                navegación): el primero, fuera de la barra, estaba en la
                pantalla 7 del celular; 429 visitas y 2 leads en el mes. */}
            <Link
              href="/comparador?desde=veredicto"
              className="mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl transition-all shadow-md text-sm"
            >
              Ver el precio de las dos para mi edad →
            </Link>
          </div>

          {/* Link cruzado a la página de cambio, si existe para este par */}
          {(() => {
            const cambio = cambiosRecomendados.find(
              (c) =>
                (c.origenSlug === comp.prepaga1Slug && c.destinoSlug === comp.prepaga2Slug) ||
                (c.origenSlug === comp.prepaga2Slug && c.destinoSlug === comp.prepaga1Slug)
            )
            if (!cambio) return null
            return (
              <Link href={`/cambios/${cambio.slug}`}
                className="mt-4 flex items-center justify-between p-5 bg-white rounded-2xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all group">
                <div>
                  <div className="font-semibold text-gray-900 group-hover:text-[#E8002D] transition-colors">
                    ¿Estás en {cambio.origenNombre}? Mirá si te conviene cambiarte a {cambio.destinoNombre}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">{cambio.gancho} →</div>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="w-5 h-5 text-gray-300 group-hover:text-[#E8002D] flex-shrink-0">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </Link>
            )
          })()}
        </div>
      </section>

      {/* Cards de ambas prepagas */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Conocé cada una en detalle</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[p1, p2].map((p) => {
              const planBase = [...p.planes].sort((a, b) => a.precio - b.precio)[0]
              const planEstrella = p.planes.find((pl) => pl.destacado) ?? planBase
              return (
                <Link
                  key={p.slug}
                  href={`/prepagas/${p.slug}`}
                  className="group bg-white rounded-2xl border border-gray-200 p-6 hover:border-red-200 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <PrepagaLogo slug={p.slug} nombre={p.nombre} colorPrimario={p.colorPrimario} size="md" />
                    <div>
                      <div className="font-bold text-gray-900 group-hover:text-[#E8002D] transition-colors">{p.nombre}</div>
                      <div className="text-xs text-gray-400">{p.planes.length} planes</div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-4">{p.descripcion}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <div className="text-xs text-gray-400 mb-1.5">Plan más elegido: {planEstrella.nombre}</div>
                      <div className="font-bold text-gray-900 text-sm">{formatPrecio(planEstrella.precio)}</div>
                      <NivelPrecioBadge nivel={nivelPrecio(planEstrella.precio)} />
                    </div>
                    <span className="text-xs font-bold text-[#E8002D]">Ver planes →</span>
                  </div>
                </Link>
              )
            })}
          </div>
          {/* Enlaces a cada plan (26-sep-2026): la comparativa no enlazaba a ningún plan */}
          <div className="mt-5 space-y-2">
            {[p1, p2].map((p) => (
              <div key={p.slug} className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-gray-700">Planes de {p.nombre}:</span>
                {p.planes.map((pl) => (
                  <Link key={pl.slug} href={`/prepagas/${p.slug}/${pl.slug}`} className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700 hover:border-[#E8002D] hover:text-[#E8002D]">
                    {pl.nombre.replace(/^Plan /, '')}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Equivalencias OSDE ↔ Swiss Medical (Darío, 3-nov-2026): "¿cuál es como el OSDE 310?" sale seguido en los chats */}
      {[p1.slug, p2.slug].sort().join() === 'osde,swiss-medical' && (() => {
        const precio30 = (pre: string, plan: string) => escalaPorEdad(pre, plan, 'caba')?.rangos.find((x) => x.desde <= 30 && 30 <= x.hasta)?.precio
        const filas = EQUIVALENCIAS_OSDE_SWISS.map((e) => ({ ...e, pOsde: precio30('osde', e.osde), pSwiss: precio30('swiss-medical', e.swiss) }))
        return (
          <section className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-4xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Qué plan de Swiss Medical equivale a cada plan de OSDE</h2>
              <p className="text-sm text-gray-500 mb-4">
                Equivalencia de nivel según nuestros asesores oficiales de Swiss Medical. Precio de lista a los 30 años, cuadro oficial de la Superintendencia de Servicios de Salud ({PRECIO_ACTUALIZADO}, CABA y GBA, contratación directa, IVA incluido).
              </p>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left text-gray-500">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-semibold">Si tenés OSDE</th>
                      <th scope="col" className="px-3 py-2 font-semibold">El equivalente en Swiss Medical</th>
                      <th scope="col" className="px-3 py-2 font-semibold text-right">OSDE, 30 años</th>
                      <th scope="col" className="px-3 py-2 font-semibold text-right">Swiss Medical, 30 años</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filas.map((f) => (
                      <tr key={f.osde}>
                        <td className="px-3 py-2 font-medium text-gray-900"><Link href={`/prepagas/osde/${f.osde}`} className="hover:text-[#E8002D] hover:underline">OSDE {f.osde}</Link></td>
                        <td className="px-3 py-2">
                          <Link href={`/comparativas/${f.slug}`} className="font-semibold text-[#E8002D] hover:underline">{f.swiss.toUpperCase()}</Link>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-gray-600">{f.pOsde ? formatPrecio(f.pOsde) : '—'}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-gray-600">{f.pSwiss ? formatPrecio(f.pSwiss) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 mt-2">Tocá el plan de Swiss Medical para ver la comparación punto por punto: precio por edad, sanatorios y cobertura.</p>
            </div>
          </section>
        )
      })()}

      {/* FAQ */}
      {/* Plan por plan (11-oct-2026): comparaciones entre planes de las dos marcas */}
      {PARES_CRUZADOS.some((x) => [x.a[0], x.b[0]].sort().join() === [p1.slug, p2.slug].sort().join()) && (
        <section className="py-8 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-3">Plan por plan</h2>
            <div className="flex flex-wrap gap-2">
              {PARES_CRUZADOS.filter((x) => [x.a[0], x.b[0]].sort().join() === [p1.slug, p2.slug].sort().join()).map((x) => {
                const cc = comparacionCruzada(x.slug)
                return cc ? (
                  <Link key={x.slug} href={`/comparativas/${x.slug}`} className="text-sm px-4 py-2 rounded-xl border border-gray-200 hover:border-[#E8002D] hover:text-[#E8002D] font-semibold text-gray-800">
                    {cc.a.nombre} vs {cc.b.nombre} →
                  </Link>
                ) : null
              })}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Preguntas frecuentes</h2>
          <div className="space-y-2">
            {faqs.map(({ q, a }) => (
              <details key={q} className="group bg-white rounded-xl border border-gray-200 overflow-hidden">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-semibold text-sm text-gray-900 select-none list-none">
                  <h3 className="font-semibold text-sm text-gray-900 m-0">{q}</h3>
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0 ml-3 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">{a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Otras comparativas */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Otras comparativas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {comparativasParaMostrar.map((c) => (
              <Link
                key={c.slug}
                href={`/comparativas/${c.slug}`}
                className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all group"
              >
                <span className="text-sm font-medium text-gray-700 group-hover:text-[#E8002D] transition-colors leading-snug">{c.titulo}</span>
                <span className="text-[#E8002D] font-bold flex-shrink-0 ml-2">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-12 bg-[#E8002D] text-white">
        <div className="container max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-2">¿Todavía no te decidís?</h2>
          <p className="text-white text-sm mb-6">
            Cotizá {p1.nombre} y {p2.nombre} con tu edad real y compará el precio exacto. Gratis y sin compromiso.
          </p>
          <Link
            href="/comparador"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#E8002D] font-bold rounded-2xl hover:bg-red-50 transition-all shadow-lg text-sm"
          >
            Cotizar mi precio →
          </Link>
        </div>
      </section>
      <BarraCotizar titulo={`${p1.nombre} o ${p2.nombre}`} origen={`comparativa:${slug}`} href={`/comparador?prepaga=${p1.slug === 'swiss-medical' ? p2.slug : p1.slug}&desde=barra`} />
    </>
  )
}
