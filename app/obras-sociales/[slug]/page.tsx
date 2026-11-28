import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BarraCotizar } from '@/components/prepagas/BarraCotizar'
import { obrasSociales } from '@/lib/data/obras-sociales'
import { prepagas } from '@/lib/data/prepagas'
import { provinciasSEO } from '@/lib/data/zonas'
import { SITE_NAME, SITE_URL, CONTENT_UPDATE, OG_IMAGE } from '@/lib/utils'
import { ObraSocialIcon } from '@/components/ui/CategoryIcon'
import { registroDeObraSocial, codigoSeisDigitos, nombreLegible } from '@/lib/data/registro-sssalud'
import { FICHAS_REGISTRO, fichaRegistro } from '@/lib/data/fichas-registro'
import { FichaRegistroPage } from '@/components/obras-sociales/FichaRegistro'
import { DelegacionesOsecac } from '@/components/obras-sociales/DelegacionesOsecac'
import {
  delegacionesPorProvincia,
  DESCARGADO_OSECAC_DELEGACIONES,
  NOTA_PROVINCIAS_PARCIALES_OSECAC,
  PROVINCIAS_PARCIALES_OSECAC,
} from '@/lib/data/sindicales-zonas/osecac'
import { PasateConTusAportes, faqPasarseASwiss, faqCoseguros } from '@/components/obras-sociales/PasateConTusAportes'
import { GuiaObraSocial, faqsGuia } from '@/components/obras-sociales/GuiaObraSocial'
import { CARTILLAS_SINDICALES, getCartillaSindical, provinciasConPagina, totales } from '@/lib/data/sindicales-cartillas'
import { ldJson } from '@/lib/jsonld'
import { totalCentros } from '@/lib/data/osecac-centros'
import { tieneComplementaria, urlComplementaria } from '@/lib/data/prepaga-complementaria'

// Mapea el slug de obra social al slug de prepaga cuando la misma marca
// opera de las dos formas (la mayoría comparte slug; estas son las excepciones).
const OS_A_PREPAGA_SLUG: Record<string, string> = {
  'sancor-os': 'sancor-salud',
}
function prepagaHermana(osSlug: string) {
  const prepagaSlug = OS_A_PREPAGA_SLUG[osSlug] ?? osSlug
  return prepagas.find((p) => p.slug === prepagaSlug)
}

interface Props {
  params: Promise<{ slug: string }>
}

const tiposLabels: Record<string, string> = {
  sindical: 'Sindical / Nacional',
  provincial: 'Provincial',
  estatal: 'Estatal',
  jubilados: 'Jubilados y pensionados',
  empresarial: 'Empresarial',
}

export async function generateStaticParams() {
  return [...obrasSociales.map((os) => ({ slug: os.slug })), ...FICHAS_REGISTRO.map((f) => ({ slug: f.slug }))]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const os = obrasSociales.find((o) => o.slug === slug)
  if (!os) {
    // Fichas armadas con el registro de la SSSalud (lib/data/fichas-registro.ts)
    const r = fichaRegistro(slug)
    if (!r) return {}
    const { ficha: f, entidad: e } = r
    // Intenciones de búsqueda (autocompletado de Google, 1-oct-2026): teléfono,
    // código, afiliación/baja, discapacidad, monotributo y "¿es buena?"
    // 28-nov-2026: se busca "[sigla] obra social" ("osmata obra social" 2.205
    // impresiones, CTR 0,23%; "osuomra obra social" 706, 0,28%). El título arranca así.
    const sigla = f.nombreCorto.replace(/\s*\(.*\)$/, '')
    const quien = f.nombreCorto.match(/\(([^)]*)\)/)?.[1]
    const title = `${sigla} obra social${quien ? ` (${quien})` : ''}: teléfono, código y cómo cambiarte`
    const description = `${f.nombreCorto}: código ${codigoSeisDigitos(e.codigo!)}${e.telefono ? `, teléfono ${e.telefono}` : ''}, cómo darte de baja, qué cubre en discapacidad y si acepta monotributistas. Y cómo pasar tus aportes a Swiss Medical pagando solo la diferencia.`
    return {
      title,
      description,
      alternates: { canonical: `${SITE_URL}/obras-sociales/${slug}` },
      keywords: [...f.keywords, ...['baja', 'discapacidad', 'monotributo', 'credencial'].map((k) => `${f.keywords[0]} ${k}`)],
      openGraph: { title, description, type: 'article', images: [OG_IMAGE] },
    }
  }
  return {
    title: os.titulo,
    description: os.metaDescripcion,
    alternates: { canonical: `${SITE_URL}/obras-sociales/${slug}` },
    keywords: os.keywords,
    openGraph: {
      title: os.titulo,
      description: os.metaDescripcion,
      type: 'article',
      images: [OG_IMAGE],
    },
  }
}

// Barra fija "Cotizá" en el celular (4-oct-2026): las fichas de obras
// sociales tienen tráfico y casi no dejaban contactos. Lleva al comparador
// con Swiss Medical, la opción que se promociona con los aportes. "Con tus
// aportes" solo donde se puede derivar (sindicales, empresariales y fichas
// del registro); provinciales, estatales y PAMI no están en la opción de cambio.
function BarraOs({ slug, derivable }: { slug: string; derivable: boolean }) {
  return <BarraCotizar titulo={derivable ? 'Swiss Medical con tus aportes' : 'Swiss Medical'} origen={`obra-social:${slug}`} href="/comparador?prepaga=swiss-medical&desde=barra" />
}

export default async function ObraSocialPage({ params }: Props) {
  const { slug } = await params
  const os = obrasSociales.find((o) => o.slug === slug)
  if (!os) {
    const r = fichaRegistro(slug)
    if (!r) notFound()
    return (
      <>
        <FichaRegistroPage ficha={r.ficha} entidad={r.entidad} />
        <BarraOs slug={slug} derivable />
      </>
    )
  }

  // Relacionadas (1-oct-2026): del mismo tipo primero y, entre esas, las que
  // tienen cartilla oficial; así el enlace interno va a fichas más completas.
  const otras = obrasSociales
    .filter((o) => o.slug !== slug)
    .map((o) => ({ o, peso: (o.tipo === os.tipo ? 2 : 0) + (CARTILLAS_SINDICALES[o.slug] ? 1 : 0) }))
    .sort((a, b) => b.peso - a.peso)
    .slice(0, 12)
    .map((x) => x.o)
  const cartilla = getCartillaSindical(os.slug)
  const cartillaTot = cartilla ? totales(cartilla) : null
  const prepagaMatch = prepagaHermana(os.slug)
  const provinciaMatch = provinciasSEO.find((p) => p.obraSocialProvincial?.slug === os.slug)
  // Código del registro de la SSSalud (24-sep-2026): "código [obra social]"
  // tiene búsquedas propias. Las provinciales no tienen: se dice por qué.
  const registro = registroDeObraSocial(os.slug)
  const codigo = registro?.codigo ? codigoSeisDigitos(registro.codigo) : null
  const faqCodigo = registro ? {
    q: `¿Cuál es el código de obra social de ${os.nombre}?`,
    a: codigo
      ? `${codigo} (RNAS ${registro.codigo}). Es el número con el que figura en el Registro Nacional de Agentes del Seguro de la Superintendencia de Servicios de Salud: el que carga tu empleador en tu alta en ARCA (ex AFIP) y el que se usa en la opción de cambio.`
      : `${os.nombre} no tiene código en el Registro Nacional de Agentes del Seguro de la Superintendencia de Servicios de Salud: es una obra social con régimen propio, así que no se puede elegir con la opción de cambio de obra social.`,
  } : null
  // "¿Qué sanatorios tiene X?" con los números de su cartilla oficial
  const faqCartilla = cartilla && cartillaTot ? {
    q: `¿Qué sanatorios tiene ${os.nombre}?`,
    a: `Según la cartilla oficial que presentó ante la Superintendencia de Servicios de Salud, ${os.nombre} tiene ${cartillaTot.internacion.toLocaleString('es-AR')} sanatorios y clínicas con internación, ${cartillaTot.guardia.toLocaleString('es-AR')} guardias y ${cartillaTot.diagnostico.toLocaleString('es-AR')} centros de diagnóstico en ${cartillaTot.provincias} provincias. Donde más tiene: ${provinciasConPagina(cartilla).slice(0, 3).map((p) => p.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}. En PrepagaYa podés ver cada uno por provincia y localidad, con dirección y teléfono.`,
  } : null
  // Sindicales con código (se pueden dejar con la opción de cambio): guía por
  // intención de búsqueda y bloque para pasarse a Swiss Medical (1-oct-2026)
  const conversion = os.tipo === 'sindical' && !!registro?.codigo
  const datosGuia = { osNombre: os.nombre, osSlug: os.slug, codigo: registro?.codigo, conCartilla: !!cartilla }
  // "¿Puedo tener X y una prepaga?" vive en /obras-sociales/[slug]/prepaga
  // (18-oct-2026): se saca de la ficha para que no compitan por la misma
  // consulta. La ficha queda para la marca (teléfono, cartilla, credencial).
  const faqOs = tieneComplementaria(os.slug) ? os.faq.filter((f) => !/y una prepaga/i.test(f.q)) : os.faq
  const preguntasOs = new Set(faqOs.map((f) => f.q))
  const faqCos = faqCoseguros(os.nombre, os.slug)
  const faqsExtra = conversion ? [...(faqCos ? [faqCos] : []), ...faqsGuia(datosGuia), faqPasarseASwiss(os.nombre)].filter((f) => !preguntasOs.has(f.q)) : []
  const faq = [...faqOs, ...(faqCartilla ? [faqCartilla] : []), ...faqsExtra, ...(faqCodigo ? [faqCodigo] : [])]

  // La obra social como entidad (1-oct-2026): nombre legal, código RNAS, sede,
  // teléfono y web oficial, para que buscadores e IA la identifiquen.
  const entidad = {
    '@type': 'Organization',
    name: registro?.razonSocial ? nombreLegible(registro.razonSocial) : os.nombre,
    alternateName: os.nombre,
    ...(os.web ? { url: `https://www.${os.web.replace(/^www\./, '')}` } : {}),
    ...(os.telefonos?.[0] ? { telephone: os.telefonos[0].valor } : registro?.telefono ? { telephone: registro.telefono } : {}),
    ...(registro?.codigo ? { identifier: { '@type': 'PropertyValue', propertyID: 'RNAS', value: registro.codigo } } : {}),
    ...(registro?.domicilio ? { address: { '@type': 'PostalAddress', streetAddress: registro.domicilio, addressLocality: registro.localidadSede, addressCountry: 'AR' } } : {}),
  }

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: os.titulo,
      description: os.metaDescripcion,
      url: `${SITE_URL}/obras-sociales/${slug}`,
      image: `${SITE_URL}/opengraph-image`,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/obras-sociales/${slug}` },
      dateModified: os.verificado ?? CONTENT_UPDATE,
      inLanguage: 'es-AR',
      about: entidad,
      ...(os.fuenteOficial ? { isBasedOn: os.fuenteOficial } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Obras Sociales', item: `${SITE_URL}/obras-sociales` },
        { '@type': 'ListItem', position: 3, name: os.nombre },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ]

  return (
    <>
      <BarraOs slug={os.slug} derivable={os.tipo === 'sindical' || os.tipo === 'empresarial'} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-3">
        <div className="container">
          <nav className="text-sm text-gray-500 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-[#E8002D] transition-colors">{SITE_NAME}</Link>
            <span className="text-gray-300">›</span>
            <Link href="/obras-sociales" className="hover:text-[#E8002D] transition-colors">Obras Sociales</Link>
            <span className="text-gray-300">›</span>
            <span className="text-gray-700">{os.nombre}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 py-12">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <ObraSocialIcon slug={os.slug} size="lg" />
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {tiposLabels[os.tipo] ?? os.tipo}
              </span>
              {os.derivacion && (
                <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">
                  Acepta derivación de aportes
                </span>
              )}
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">{os.titulo}</h1>
          <p className="text-gray-600 leading-relaxed max-w-3xl mb-6">{os.intro}</p>
          {/* Cotizar arriba de todo (métricas 19–25/10/2026: Unión Personal
              pasó a 296 visitas por semana, con 29% de scroll y sin contactos).
              Lleva al comparador, que es donde más contactos se concretan. Solo
              donde los aportes se pueden pasar: agentes del seguro nacionales
              (con código), no las provinciales ni PAMI. */}
          {codigo && os.slug !== 'pami' && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border-2 border-[#E8002D]/25 bg-white p-4 sm:flex-row sm:items-center sm:p-5 shadow-sm">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-gray-900">¿Tenés {os.nombre}? Con tus mismos aportes podés tener {os.tipo === 'sindical' || os.tipo === 'empresarial' ? 'Swiss Medical' : 'una prepaga'}</div>
                <div className="mt-0.5 text-sm text-gray-600">Tus aportes se descuentan de la cuota y pagás solo la diferencia. Mirá tu precio en 1 minuto, cotizando online.</div>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
                <Link href={`/comparador?prepaga=swiss-medical&desde=obra-social`}
                  className="inline-flex items-center justify-center rounded-xl bg-[#E8002D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B8001F]">
                  Ver mi precio con mis aportes →
                </Link>
                <Link href={`/calculadora-aportes?os=${os.slug}`} className="text-center text-xs font-semibold text-gray-500 hover:text-[#E8002D] hover:underline sm:text-right">
                  o calculá tu diferencia según tu sueldo
                </Link>
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-lg">
            {typeof os.beneficiarios === 'number' && (
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-lg font-bold text-gray-900">
                  {os.beneficiarios >= 1000000
                    ? `${(os.beneficiarios / 1000000).toLocaleString('es-AR', { maximumFractionDigits: 1 })}M`
                    : `${Math.round(os.beneficiarios / 1000)}k`}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">Beneficiarios</div>
              </div>
            )}
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <div className="text-lg font-bold text-gray-900">{os.derivacion ? 'Sí' : 'No'}</div>
              <div className="text-xs text-gray-500 mt-0.5">Derivación</div>
            </div>
            {codigo && (
              <Link href="/obras-sociales/codigos" className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm hover:border-gray-400 transition-colors" title={`RNAS ${registro?.codigo}`}>
                <div className="text-lg font-bold text-[#E8002D] tabular-nums">{codigo}</div>
                <div className="text-xs text-gray-500 mt-0.5">Código de obra social <span className="font-semibold text-[#E8002D]">· ver todos →</span></div>
              </Link>
            )}
            {/* En mobile (2 columnas) "Tipo" ocupa la fila entera solo si quedaría sola. */}
            <div className={`bg-gray-50 rounded-xl p-4 text-center ${(typeof os.beneficiarios === 'number' ? 1 : 0) + (codigo ? 1 : 0) === 1 ? 'col-span-2 sm:col-span-1' : ''}`}>
              <div className="text-lg font-bold text-gray-900">{tiposLabels[os.tipo]?.split(' ')[0] ?? os.tipo}</div>
              <div className="text-xs text-gray-500 mt-0.5">Tipo</div>
            </div>
          </div>
        </div>
      </section>

      {/* Teléfonos (23-sep-2026): "osecac teléfono", "pami 138"... tienen mucho
          volumen. Solo números copiados de la web oficial. */}
      {os.telefonos && os.telefonos.length > 0 && (
        <section id="telefonos" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Teléfonos de {os.nombre}</h2>
            <p className="text-sm text-gray-500 mb-5">Publicados por {os.nombre} en su web oficial{os.verificado ? ` (verificados el ${new Date(os.verificado + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })})` : ''}.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {os.telefonos.map((tl) => {
                const numero = tl.valor.replace(/\(0800[^)]*\)/, '').replace(/[^\d+]/g, '')
                return (
                  <div key={tl.etiqueta} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="text-xs font-semibold text-gray-500">{tl.etiqueta}</div>
                    {numero.length >= 3 ? (
                      <a href={`tel:${numero}`} className="block mt-1 font-bold text-gray-900 tabular-nums hover:text-[#E8002D]">{tl.valor}</a>
                    ) : (
                      <div className="mt-1 font-semibold text-gray-900 text-sm">{tl.valor}</div>
                    )}
                    {tl.detalle && <div className="text-xs text-gray-500 mt-1">{tl.detalle}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Cartilla oficial (1-oct-2026): sindicales que publican el Anexo III
          de la Res. SSSalud 2165/21. Silo /obras-sociales/[slug]/cartilla. */}
      {cartilla && cartillaTot && (
        <section id="cartilla" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Cartilla de {os.nombre}</h2>
            <p className="text-sm text-gray-600 mb-5 max-w-3xl">
              {cartillaTot.internacion.toLocaleString('es-AR')} sanatorios con internación, {cartillaTot.guardia.toLocaleString('es-AR')} guardias y {cartillaTot.diagnostico.toLocaleString('es-AR')} centros de diagnóstico en {cartillaTot.provincias} provincias, según el listado oficial que presentó ante la Superintendencia.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/obras-sociales/${os.slug}/cartilla`} className="text-sm px-4 py-1.5 rounded-full bg-[#E8002D] text-white font-semibold hover:bg-[#B8001F]">Ver la cartilla completa →</Link>
              {provinciasConPagina(cartilla).slice(0, 8).map((p) => (
                <Link key={p.slug} href={`/obras-sociales/${os.slug}/cartilla/${p.slug}`} className="text-sm px-3 py-1.5 rounded-full border border-gray-200 hover:border-[#E8002D] text-gray-700">{p.nombre}</Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cartilla de OSECAC (18-oct-2026): centros de atención del buscador oficial */}
      {os.slug === 'osecac' && (
        <section id="cartilla" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Cartilla de OSECAC</h2>
            <p className="text-sm text-gray-600 mb-5 max-w-3xl">
              OSECAC no publica una cartilla única: ofrece buscadores. Reunimos los {totalCentros()} centros de atención que muestra su buscador oficial sin ingresar, con dirección, teléfono, horario y especialidades, más salud mental y farmacias.
            </p>
            <Link href="/obras-sociales/osecac/cartilla" className="inline-block text-sm px-4 py-2 rounded-full bg-[#E8002D] text-white font-semibold hover:bg-[#B8001F]">Ver la cartilla de OSECAC →</Link>
          </div>
        </section>
      )}

      {/* Delegaciones de OSECAC (1-oct-2026): 382 delegaciones/agencias/sub-agencias/
          corresponsalías reales, scrapeadas del buscador oficial. "osecac
          delegaciones" y "osecac [ciudad]" son búsquedas reales — ver
          scripts/sindicales-osecac/scrape.py. */}
      {os.slug === 'osecac' && (
        <section id="delegaciones" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Delegaciones y agencias de OSECAC en todo el país</h2>
            <p className="text-sm text-gray-500 mb-5">Buscá la más cercana por provincia o localidad: dirección, teléfono y horario.</p>
            <DelegacionesOsecac
              grupos={delegacionesPorProvincia()}
              descargado={DESCARGADO_OSECAC_DELEGACIONES}
              notaProvinciasParciales={NOTA_PROVINCIAS_PARCIALES_OSECAC}
              provinciasParciales={PROVINCIAS_PARCIALES_OSECAC}
            />
          </div>
        </section>
      )}

      {/* Quiénes pueden afiliarse */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Quiénes pueden afiliarse</h2>
          <ul className="space-y-3">
            {os.quienesPuedenAfiliarse.map((item) => (
              <li key={item} className="flex items-start gap-3 bg-gray-50 rounded-xl border border-gray-100 p-4">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-gray-700 leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Aportes */}
      {os.aportes && (
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Cuánto se aporta</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Trabajador</div>
              <div className="text-sm font-semibold text-gray-900">{os.aportes.trabajador}</div>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Empleador</div>
              <div className="text-sm font-semibold text-gray-900">{os.aportes.empleador}</div>
            </div>
            {os.aportes.monotributista && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Monotributista</div>
                <div className="text-sm font-semibold text-gray-900">{os.aportes.monotributista}</div>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Cobertura y diferenciadores */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Qué cubre {os.nombre}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            {os.cobertura.map((c) => (
              <div key={c} className="flex items-start gap-2.5 p-3 rounded-xl border border-green-100 bg-green-50 text-sm text-green-900">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {c}
              </div>
            ))}
          </div>
          {os.diferenciadores.length > 0 && (
            <>
              <h3 className="text-sm font-bold text-gray-900 mb-3">Qué la diferencia</h3>
              <div className="flex flex-wrap gap-2">
                {os.diferenciadores.map((d) => (
                  <span key={d} className="text-xs px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full font-medium">
                    {d}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {conversion && <PasateConTusAportes osNombre={os.nombre} osSlug={os.slug} sanatoriosOs={cartillaTot?.internacion} />}

      {/* PAMI → prepagas para jubilados (20-oct-2026): la ficha de PAMI no
          enlazaba a la página de jubilados ni a la nota de PAMI y prepaga. */}
      {os.slug === 'pami' && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">¿Querés sumar una prepaga a PAMI?</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                  Se pueden tener las dos: PAMI sigue siendo tu obra social y la prepaga se contrata aparte, como particular. Ninguna prepaga puede rechazarte por la edad (Ley 26.682); lo que cambia es el precio.
                </p>
                <Link href="/blog/pami-y-prepaga-al-mismo-tiempo" className="inline-block mt-2 text-sm font-semibold text-gray-500 hover:text-[#E8002D] hover:underline">
                  ¿Se puede tener PAMI y una prepaga al mismo tiempo? →
                </Link>
              </div>
              <Link
                href="/para/adultos-mayores"
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors"
              >
                Prepagas para jubilados →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Cross-link a la cobertura de prepagas de la provincia, cuando es la obra social provincial */}
      {provinciaMatch && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">¿Buscás complementar {os.nombre} con una prepaga en {provinciaMatch.nombre}?</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                  {os.nombre} no es de contratación voluntaria ni se puede derivar: es un aporte fijo si trabajás para el Estado provincial. Muchos afiliados la mantienen como base y suman una prepaga privada para acceder sin restricciones a la cartilla de {provinciaMatch.capitalNombre} y el interior.
                </p>
                <Link href={`/obras-sociales/provincia/${provinciaMatch.slug}`} className="inline-block mt-2 text-sm font-semibold text-gray-500 hover:text-[#E8002D] hover:underline">
                  Otras obras sociales en {provinciaMatch.nombre} →
                </Link>
              </div>
              {/* Página propia "prepaga para afiliados a X" (18-oct-2026) */}
              {tieneComplementaria(os.slug) ? (
                <Link
                  href={urlComplementaria(os.slug)}
                  className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors"
                >
                  Prepaga además de {os.nombre} →
                </Link>
              ) : (
                <Link
                  href={`/prepagas/${provinciaMatch.slug}`}
                  className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-200 hover:border-red-200 text-gray-700 hover:text-[#E8002D] font-bold rounded-xl text-sm transition-colors"
                >
                  Ver prepagas en {provinciaMatch.nombre} →
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Obras sociales sin hub provincial (OSFA, IPROSS): mismo llamado a la
          página "prepaga para afiliados a X" (18-oct-2026) */}
      {!provinciaMatch && tieneComplementaria(os.slug) && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">¿Querés una prepaga además de {os.nombre}?</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                  Tus aportes a {os.nombre} no se pueden pasar a una prepaga, pero podés contratar una aparte y quedarte con las dos. Mirá cuánto cuesta y qué prepagas tienen buena red.
                </p>
              </div>
              <Link
                href={urlComplementaria(os.slug)}
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors"
              >
                Prepaga además de {os.nombre} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Cross-link a la ficha de prepaga de la misma marca, cuando existe */}
      {prepagaMatch && (
        <section className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">{os.nombre} también existe como prepaga privada</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                  Con tu aporte derivado a {os.nombre} tenés <Link href="/pmo" className="font-semibold text-gray-800 hover:text-[#E8002D] hover:underline">cobertura del PMO</Link>. Si además querés contratar {prepagaMatch.nombre} de forma directa —sin depender de un aporte en blanco— podés ver sus planes, precios y cartilla en la ficha de prepaga.
                </p>
                {/* Enlaces a cada plan (24-sep-2026): "osde 210 precio" y
                    similares están en el borde de la página 1 (Search Console). */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {prepagaMatch.planes.map((pl) => (
                    <Link key={pl.slug} href={`/prepagas/${prepagaMatch.slug}/${pl.slug}`} className="text-xs px-3 py-1.5 bg-white text-gray-700 border border-gray-200 rounded-full hover:border-red-200 hover:text-[#E8002D] font-medium">
                      {pl.nombre.startsWith(prepagaMatch.nombre) ? pl.nombre : `${prepagaMatch.nombre} ${pl.nombre.replace(/^Plan /, '')}`}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                href={`/prepagas/${prepagaMatch.slug}`}
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-200 hover:border-red-200 text-gray-700 hover:text-[#E8002D] font-bold rounded-xl text-sm transition-colors"
              >
                Ver {prepagaMatch.nombre} como prepaga →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Mid CTA */}
      <div className="bg-gradient-to-r from-[#E8002D] to-[#B8001F] py-5">
        <div className="container max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 px-4">
          <div>
            <div className="text-white font-bold text-sm">¿Te conviene {os.nombre} o una prepaga?</div>
            <div className="text-white text-xs">Compará precios y coberturas reales antes de decidir. Gratis y sin compromiso.</div>
          </div>
          <Link
            href="/comparador"
            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#E8002D] font-bold rounded-xl text-sm hover:bg-red-50 transition-colors shadow-sm"
          >
            Comparar opciones →
          </Link>
        </div>
      </div>

      {/* Pros y contras */}
      <section className="py-10 bg-gray-50">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">{os.nombre}: pros y contras</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-green-100 p-6">
              <h3 className="font-bold text-green-700 mb-4 flex items-center gap-2 text-sm">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-500">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Ventajas
              </h3>
              <ul className="space-y-2.5">
                {os.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-red-100 p-6">
              <h3 className="font-bold text-red-700 mb-4 flex items-center gap-2 text-sm">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-red-400">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                Desventajas
              </h3>
              <ul className="space-y-2.5">
                {os.contras.map((contra) => (
                  <li key={contra} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    {contra}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {conversion && <GuiaObraSocial {...datosGuia} />}

      {/* FAQ */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Preguntas frecuentes sobre {os.nombre}</h2>
          <div className="space-y-2">
            {faq.map(({ q, a }) => (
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

      {/* Otras obras sociales */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Otras obras sociales</h2>
          <div className="flex flex-wrap gap-2">
            {otras.map((o) => (
              <Link
                key={o.slug}
                href={`/obras-sociales/${o.slug}`}
                className="text-xs px-3 py-1.5 bg-white text-gray-700 border border-gray-200 rounded-full hover:border-red-200 hover:text-[#E8002D] transition-colors font-medium"
              >
                {o.nombre} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-12 bg-[#E8002D] text-white">
        <div className="container max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-2">Compará {os.nombre} con las prepagas del mercado</h2>
          <p className="text-white text-sm mb-6">
            {os.ganchoConversion ?? 'Precios reales actualizados. Sin DNI y sin compromiso. Decidí con toda la información.'}
          </p>
          {/* Fuente propia para medirlo (23-nov-2026): el lead llega como "... · cierre-os". Con aportes derivables, a Swiss primero. */}
          <Link
            href={`/comparador?${conversion ? 'prepaga=swiss-medical&' : ''}desde=cierre-os`}
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#E8002D] font-bold rounded-2xl hover:bg-red-50 transition-all shadow-lg text-sm"
          >
            {conversion ? 'Ver prepagas que aceptan tus aportes →' : 'Comparar gratis →'}
          </Link>
        </div>
      </section>
    </>
  )
}
