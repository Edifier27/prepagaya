import Link from 'next/link'
import { linkCartillaZona } from '@/lib/data/cartilla-zonas'
import { CartillaOficialLink } from '@/components/cartillas/CartillaOficialLink'
import { SucursalesBloque } from './SucursalesBloque'
import { SedesSMCBloque, sedesSMCEnLugar } from './SedesSMCBloque'
import { TelefonosMarca } from './TelefonosMarca'
import { metaMarcaLugar } from '@/lib/seo/marca-lugar'
import { sucursalesEnProvincia } from '@/lib/data/sucursales'
import type { Metadata } from 'next'
import { prepagas, PRECIO_ACTUALIZADO, nivelPrecio } from '@/lib/data/prepagas'
import { provinciasSEO, prepagaEnLocalidad, ZONA_CANONICA_FICHA, type PrepagaZona, type ProvinciaSEO } from '@/lib/data/zonas'
import { SITE_URL, formatPrecio } from '@/lib/utils'
import { preciosDeZona } from '@/lib/precios/zona'
import { NivelPrecioBadge } from '@/components/ui/NivelPrecioBadge'
import { ContratarPlanButton } from '@/components/prepagas/ContratarPlanButton'
import { BreadcrumbBar, CtaCotizador, FaqSection, FUERZA_LABEL, jsonLdArticle, jsonLdBreadcrumb, jsonLdFaq } from './shared'
import { ldJson } from '@/lib/jsonld'

export function prepagaZonaMetadata(prov: ProvinciaSEO, pz: PrepagaZona): Metadata {
  const canonical = ZONA_CANONICA_FICHA.includes(pz.slug) ? `${SITE_URL}/prepagas/${pz.slug}` : `${SITE_URL}/prepagas/${prov.slug}/${pz.slug}`
  // Mismo criterio de precio real "desde" que /prepagas/[slug] y el hub
  // provincial (Search Console, sept 2026): "sancor salud mendoza" y
  // similares ya rankeaban en página 1 con CTR bajo por un título sin
  // ningún dato concreto.
  const prepData = prepagas.find((p) => p.slug === pz.slug)
  // Con la lista oficial de la región (28-sep-2026): antes, el de CABA
  const precioMin = prepData ? preciosDeZona(prepData, prov.zonaKey).desde : null
  // Sucursales oficiales en la provincia (24-sep-2026): van en el título.
  const sucProv = sucursalesEnProvincia(pz.slug, prov, provinciasSEO)
  const nSuc = sucProv.length
  const propia = metaMarcaLugar({ slug: pz.slug, marca: pz.nombre, lugar: prov.nombre, sucursales: sucProv, precioDesde: precioMin, mes: PRECIO_ACTUALIZADO.toLowerCase() })
  if (propia) {
    return {
      title: { absolute: propia.title },
      description: propia.description,
      alternates: { canonical },
      keywords: [`${pz.nombre.toLowerCase()} ${prov.nombre.toLowerCase()}`, `${pz.nombre.toLowerCase()} ${prov.nombre.toLowerCase()} telefono`, `${pz.nombre.toLowerCase()} ${prov.capitalNombre.toLowerCase()}`, `${pz.nombre.toLowerCase()} ${prov.nombre.toLowerCase()} precios`],
    }
  }
  return {
    title: nSuc && precioMin
      ? `${pz.nombre} en ${prov.nombre}: ${nSuc === 1 ? 'sucursal' : 'sucursales'} y planes desde ${formatPrecio(precioMin)}/mes`
      : precioMin
        ? `${pz.nombre} en ${prov.nombre}: desde ${formatPrecio(precioMin)}/mes — Planes y precios`
        : `${pz.nombre} en ${prov.nombre}: ${nSuc ? 'sucursales, ' : ''}planes y precios ${new Date().getFullYear()}`,
    description: `¿Qué cubre ${pz.nombre} en ${prov.nombre}?${precioMin ? ` Planes desde ${formatPrecio(precioMin)}/mes.` : ''} Cobertura en la provincia y planes actualizados ${PRECIO_ACTUALIZADO.toLowerCase()}. Compará con las demás prepagas de ${prov.nombre} y cotizá online.`,
    alternates: { canonical },
    keywords: [`${pz.nombre.toLowerCase()} ${prov.nombre.toLowerCase()}`, `${pz.nombre.toLowerCase()} en ${prov.nombre.toLowerCase()}`, `${pz.nombre.toLowerCase()} ${prov.capitalNombre.toLowerCase()}`, `${pz.nombre.toLowerCase()} ${prov.nombre.toLowerCase()} precios`],
  }
}

export function PrepagaZonaPage({ prov, pz }: { prov: ProvinciaSEO; pz: PrepagaZona }) {
  const prepData = prepagas.find((p) => p.slug === pz.slug)
  const zona = prepData ? preciosDeZona(prepData, prov.zonaKey) : null
  const planesOrdenados = zona?.planes ?? []
  const lugar = prov.slug === 'buenos-aires' ? 'el GBA' : prov.nombre
  const hermanas = prov.prepagas.filter((h) => h.slug !== pz.slug && h.enSitio).slice(0, 3)
  const fuerza = FUERZA_LABEL[pz.fuerza]
  const cartillaLink = linkCartillaZona(pz.slug, prov.slug, prov.nombre)
  const crumbs = [
    { nombre: 'Prepagas', href: '/prepagas' },
    { nombre: prov.nombre, href: `/prepagas/${prov.slug}` },
    { nombre: pz.nombre },
  ]

  const precios = planesOrdenados.flatMap((x) => (x.precio !== null ? [x.precio] : []))
  const precioMin = precios.length ? Math.min(...precios) : null
  const precioMax = precios.length ? Math.max(...precios) : null

  const faq = [
    {
      q: `¿${pz.nombre} tiene buena cobertura en ${prov.nombre}?`,
      a: pz.fuerza === 'fuerte'
        ? `Sí, ${pz.nombre} tiene cartilla fuerte en ${prov.nombre}: ${pz.cartillaLocal.slice(0, 3).join(', ')}. Es una de las opciones con mejor presencia real en la provincia.`
        : pz.fuerza === 'media'
        ? `${pz.nombre} tiene presencia media en ${prov.nombre}, con cobertura en ${pz.cartillaLocal.slice(0, 2).join(' y ')}. Conviene confirmar la cartilla exacta de tu zona antes de contratar.`
        : `${pz.nombre} tiene presencia acotada en ${prov.nombre}. Antes de contratar, confirmá que la cartilla cubra los prestadores que usás habitualmente.`,
    },
    ...(precioMin !== null && precioMax !== null
      ? [{
          q: `¿Cuánto cuesta ${pz.nombre} en ${prov.nombre}?`,
          a: zona?.regional
            ? `Según la lista oficial de ${pz.nombre} para ${lugar} (${PRECIO_ACTUALIZADO.toLowerCase()}, 30 años, IVA incluido), los planes van de ${formatPrecio(precioMin)} a ${formatPrecio(precioMax)} por mes. El valor final depende de tu edad y tu grupo familiar: podés cotizarlo gratis y sin DNI.`
            : `En la lista de CABA (${PRECIO_ACTUALIZADO.toLowerCase()}, 30 años), los planes de ${pz.nombre} van de ${formatPrecio(precioMin)} a ${formatPrecio(precioMax)} por mes. En ${lugar} pueden ser distintos: cotizá y te pasamos el precio de tu zona.`,
        }]
      : []),
    {
      q: `¿${pz.nombre} es igual en toda la provincia de ${prov.nombre}?`,
      a: `Los planes son los mismos. El precio de lista depende de la región que ${pz.nombre} declara ante la Superintendencia de Servicios de Salud, y según la localidad cambia la cartilla de sanatorios y centros médicos disponibles cerca tuyo.`,
    },
    ...(hermanas.length > 0
      ? [{
          q: `¿Qué otras prepagas puedo comparar en ${prov.nombre}?`,
          a: `Además de ${pz.nombre}, en ${prov.nombre} tenés cobertura de ${hermanas.map((h) => h.nombre).join(', ')}. Te conviene comparar precios y cartilla de las tres antes de decidir.`,
        }]
      : []),
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([
        jsonLdBreadcrumb(crumbs),
        jsonLdFaq(faq),
        jsonLdArticle(`${pz.nombre} en ${prov.nombre}`, `Planes, precios y cobertura de ${pz.nombre} en ${prov.nombre}.`, `/prepagas/${prov.slug}/${pz.slug}`),
      ]) }} />
      <BreadcrumbBar crumbs={crumbs} />

      <div className="container py-10 max-w-4xl mx-auto">
        <header className="mb-8">
          <span className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full border mb-3 ${fuerza.cls}`}>{fuerza.label}</span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">{pz.nombre} en {prov.nombre}</h1>
          <p className="text-gray-600 leading-relaxed">{pz.resumen}</p>
          <p className="text-xs text-gray-400 mt-3">
            Cobertura verificada al {new Date(prov.fechaVerificacion + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
            {pz.verificado ? '' : ' · Detalle de cartilla local sujeto a confirmación al cotizar'}
          </p>
        </header>

        <SucursalesBloque prepagaSlug={pz.slug} prepagaNombre={pz.nombre} lugar={prov.nombre} sucursales={sucursalesEnProvincia(pz.slug, prov, provinciasSEO)} />
        <SedesSMCBloque lugar={prov.nombre} sedes={sedesSMCEnLugar(pz.slug, prov.slug)} />
        <TelefonosMarca prepagaSlug={pz.slug} prepagaNombre={pz.nombre} />

        {/* Link al silo de cartillas (datos oficiales por zona), si la prepaga lo tiene */}
        {cartillaLink && (
          <div className="mb-8">
            <CartillaOficialLink
              href={cartillaLink.href}
              titulo={cartillaLink.zonaNombre ? `Cartilla oficial de ${pz.nombre} en ${cartillaLink.zonaNombre}` : `Cartilla oficial de ${pz.nombre} por zona`}
              texto="Sanatorios para internación y guardias, con dirección, teléfono y qué plan incluye cada uno."
            />
          </div>
        )}

        {/* Cobertura provincial */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Cobertura de {pz.nombre} en {prov.nombre}</h2>
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <ul className="space-y-2.5">
              {pz.cartillaLocal.map((c) => (
                <li key={c} className="flex items-start gap-2 text-sm text-gray-700">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-[#00875A] flex-shrink-0 mt-0.5">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  {c}
                </li>
              ))}
            </ul>
            {prov.prestadoresClave.length > 0 && (
              <p className="text-xs text-gray-500 mt-4 pt-3 border-t border-gray-100">
                Red privada de referencia en {prov.nombre}: {prov.prestadoresClave.join(' · ')}. La inclusión de cada prestador depende del plan — verificala al cotizar.
              </p>
            )}
          </div>
        </section>

        {/* Planes y precios */}
        {prepData && planesOrdenados.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Planes de {pz.nombre} — {PRECIO_ACTUALIZADO}</h2>
            <p className="text-sm text-gray-500 mb-5">
              {zona?.regional
                ? `Precio de lista oficial para ${lugar} a los 30 años (contratación directa, IVA incluido). Tu edad y tu grupo familiar definen el valor final.`
                : `Precio de lista de CABA a los 30 años: en ${lugar} puede ser distinto. Cotizá y te pasamos el de tu zona.`}
            </p>
            <div className="space-y-3">
              {planesOrdenados.map(({ plan, precio }) => (
                <div key={plan.slug}
                  className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all cursor-pointer">
                  {/* Tarjeta entera clickeable (Clarity, 30-oct-2026) */}
                  <Link href={`/prepagas/${pz.slug}/${plan.slug}?provincia=${prov.slug}`} className="min-w-0 flex-1 group after:absolute after:inset-0 after:rounded-xl after:content-['']">
                    <div className="font-semibold text-gray-900 group-hover:text-[#E8002D] transition-colors">{plan.nombre}</div>
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{plan.descripcion}</div>
                  </Link>
                  <div className="relative z-10 flex items-center gap-2 flex-shrink-0 flex-wrap sm:flex-nowrap">
                    {precio !== null ? (
                      <>
                        <span className="text-sm font-bold text-gray-900">{formatPrecio(precio)}</span>
                        <NivelPrecioBadge nivel={nivelPrecio(precio)} />
                      </>
                    ) : (
                      <span className="text-xs text-gray-500">Sin precio oficial para esta zona</span>
                    )}
                    <Link href={`/prepagas/${pz.slug}/${plan.slug}?provincia=${prov.slug}`}
                      className="text-xs font-bold px-4 py-2 rounded-lg border-2 border-gray-200 hover:border-red-200 text-gray-700 hover:text-[#E8002D] transition-colors whitespace-nowrap flex-shrink-0">
                      Ver más →
                    </Link>
                    <ContratarPlanButton
                      prepagaNombre={pz.nombre}
                      planNombre={plan.nombre}
                      fuente="ficha-zona"
                      label="Cotizar plan"
                      className="text-xs font-bold px-4 py-2 rounded-lg bg-[#E8002D] hover:bg-[#B8001F] text-white transition-colors whitespace-nowrap flex-shrink-0"
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link href={`/prepagas/${pz.slug}`} className="text-sm font-semibold text-[#E8002D] hover:underline">
                Todos los planes de {pz.nombre}: precios, pros y contras →
              </Link>
            </div>
          </section>
        )}

        {/* Localidades: cruce prepaga × ciudad, para bajar de "en toda la provincia" a "en tu ciudad puntual" */}
        {/* Solo las ciudades donde la página existe (mismo filtro que el
            sitemap): antes linkeaba también las que redirigen, como Hospital
            Italiano en La Plata o Mar del Plata (auditoría 18-oct-2026). */}
        {prov.localidades.some((loc) => prepagaEnLocalidad(pz, loc.slug)) && (
          <section className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">{pz.nombre} en cada ciudad de {prov.nombre}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {prov.localidades.filter((loc) => prepagaEnLocalidad(pz, loc.slug)).map((loc) => (
                <Link key={loc.slug} href={`/prepagas/${prov.slug}/${loc.slug}/${pz.slug}`}
                  className="px-3 py-2.5 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:text-[#E8002D] transition-all text-sm text-gray-700 text-center truncate">
                  {loc.nombre.split(' (')[0]}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mb-10">
          <CtaCotizador zonaKey={prov.zonaKey} provinciaNombre={prov.nombre}
            titulo={`¿${pz.nombre} es tu mejor opción en ${prov.nombre}?`}
            subtitulo={`Compará ${pz.nombre} contra las otras ${prov.prepagas.length - 1} prepagas con cobertura en ${prov.nombre}, con precios por edad.`} />
        </div>

        {/* Hermanas del silo */}
        {hermanas.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Otras prepagas en {prov.nombre}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {hermanas.map((h) => (
                <Link key={h.slug} href={`/prepagas/${prov.slug}/${h.slug}`}
                  className="p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:bg-red-50 transition-all group">
                  <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">{h.nombre} en {prov.nombre}</div>
                  <div className="text-xs text-gray-400 mt-1">Ver planes y precios →</div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <FaqSection faq={faq} />

        <div className="mt-10 text-center">
          <Link href={`/prepagas/${prov.slug}`} className="text-sm text-gray-400 hover:text-[#E8002D] transition-colors">
            ← Prepagas en {prov.nombre}
          </Link>
        </div>
      </div>
    </>
  )
}
