import type { Metadata } from 'next'
import { BarraCotizar } from '@/components/prepagas/BarraCotizar'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { perfiles } from '@/lib/data/perfiles'
import { PERFIL_IDIOMAS } from '@/lib/data/perfil-idiomas'
import { prepagas, PRECIO_ACTUALIZADO, nivelPrecio } from '@/lib/data/prepagas'
import { SITE_NAME, SITE_URL, formatPrecio, CONTENT_UPDATE, OG_IMAGE } from '@/lib/utils'
import { PrepagaLogo } from '@/components/ui/PrepagaLogo'
import { NivelPrecioBadge } from '@/components/ui/NivelPrecioBadge'
import { PreciosMayores, faqPreciosMayores, faqsMarcasMayores } from '@/components/perfiles/PreciosMayores'
import { faqAporteMonotributo, faqEstudiante, faqFamilia, faqUniversitario } from '@/lib/perfiles-faq'
import { ldJson } from '@/lib/jsonld'

const FAQ_CON_DATOS: Record<string, () => { q: string; a: string } | null> = {
  'adultos-mayores': faqPreciosMayores,
  familias: faqFamilia,
  monotributistas: faqAporteMonotributo,
  'estudiantes-extranjeros': faqEstudiante,
  'estudiantes-universitarios': faqUniversitario,
}

interface Props {
  params: Promise<{ perfil: string }>
}

export async function generateStaticParams() {
  return perfiles.map((p) => ({ perfil: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { perfil } = await params
  const perf = perfiles.find((p) => p.slug === perfil)
  if (!perf) return {}
  return {
    // Títulos con dos partes ("Prepagas para monotributistas: cómo usar…"):
    // el año va pegado a la primera y no se suma el mes, para no pasar los
    // 70 caracteres
    title: perf.tituloSeo
      ? { absolute: perf.tituloSeo }
      : perf.titulo.includes(': ') ? perf.titulo.replace(': ', ' 2026: ') : `${perf.titulo} (${PRECIO_ACTUALIZADO})`,
    description: perf.metaDescripcion,
    alternates: {
      canonical: `${SITE_URL}/para/${perfil}`,
      // Perfiles con versión dedicada en otro idioma (PERFIL_IDIOMAS): el
      // hreflang recíproco evita que Google las trate como contenido no
      // relacionado.
      ...(PERFIL_IDIOMAS[perfil]?.some((pi) => pi.hreflang !== false) ? { languages: {
        'es-AR': `${SITE_URL}/para/${perfil}`,
        ...Object.fromEntries(PERFIL_IDIOMAS[perfil].filter((pi) => pi.hreflang !== false).map((pi) => [pi.codigo, `${SITE_URL}${pi.href}`])),
      } } : {}),
    },
    keywords: perf.keywords,
    openGraph: {
      title: perf.titulo,
      description: perf.metaDescripcion,
      type: 'article',
      images: [OG_IMAGE],
    },
  }
}

export default async function PerfilPage({ params }: Props) {
  const { perfil } = await params
  const perf = perfiles.find((p) => p.slug === perfil)
  if (!perf) notFound()

  const recomendadas = perf.prepagasRecomendadas
    .map((rec) => {
      const prep = prepagas.find((p) => p.slug === rec.slug)
      return prep ? { rec, prep } : null
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)

  const planes = perf.planesRecomendados
    .map((pr) => {
      const prep = prepagas.find((p) => p.slug === pr.prepagaSlug)
      const plan = prep?.planes.find((pl) => pl.slug === pr.planSlug)
      return prep && plan ? { razon: pr.razon, prep, plan } : null
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    // Swiss Medical siempre encabeza la grilla (y se lleva el badge
    // "RECOMENDADO", que va sobre el primer elemento) cuando está en la
    // lista curada del perfil — pedido de Darío, 21-sep-2026. El resto
    // mantiene el orden en que está escrito en lib/data/perfiles.ts (sort
    // estable, no se reordena por precio).
    .sort((a, b) => Number(b.prep.slug === 'swiss-medical') - Number(a.prep.slug === 'swiss-medical'))

  const otrosPerfiles = perfiles.filter((p) => p.slug !== perfil).slice(0, 8)
  // Preguntas que se responden con datos oficiales (precios de la SSSalud,
  // cuadro de ARCA): van primeras y cambian solas con cada mes
  const faqDatos = FAQ_CON_DATOS[perf.slug]?.()
  const faqMarcas = perf.slug === 'adultos-mayores' ? faqsMarcasMayores() : []
  const faq = [...(faqDatos ? [faqDatos] : []), ...faqMarcas, ...perf.faq]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: perf.titulo,
      description: perf.metaDescripcion,
      url: `${SITE_URL}/para/${perfil}`,
      image: `${SITE_URL}/opengraph-image`,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/para/${perfil}` },
      dateModified: CONTENT_UPDATE,
      inLanguage: 'es-AR',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Prepagas por perfil', item: `${SITE_URL}/prepagas` },
        { '@type': 'ListItem', position: 3, name: perf.nombre },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-3">
        <div className="container">
          <nav className="text-sm text-gray-500 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-[#E8002D] transition-colors">{SITE_NAME}</Link>
            <span className="text-gray-300">›</span>
            <Link href="/prepagas" className="hover:text-[#E8002D] transition-colors">Prepagas</Link>
            <span className="text-gray-300">›</span>
            <span className="text-gray-700">Para {perf.nombre.toLowerCase()}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-red-50 to-white border-b border-gray-100 py-12">
        <div className="container max-w-4xl mx-auto">
          <span className="inline-block text-xs font-semibold text-[#E8002D] bg-red-100 px-3 py-1 rounded-full mb-4">
            Guía por perfil · {PRECIO_ACTUALIZADO}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
            {perf.titulo.includes(': ') ? (
              <>{perf.titulo.split(': ')[0]} <span className="text-[#E8002D]">2026</span>: {perf.titulo.split(': ').slice(1).join(': ')}</>
            ) : (
              <>{perf.titulo} <span className="text-[#E8002D]">2026</span></>
            )}
          </h1>
          <p className="text-gray-600 leading-relaxed max-w-3xl">{perf.descripcion}</p>
          {/* Cotizar desde el principio (métricas 19–25/10/2026: adultos mayores
              pasó de 55 a 132 visitas por semana con 1,5% de contactos; el
              primer botón estaba a mitad de página) */}
          <Link href="/comparador?desde=perfil"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8002D] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#B8001F]">
            {perf.slug === 'adultos-mayores' ? 'Ver mi precio según mi edad →' : 'Cotizar mi precio →'}
          </Link>
          {PERFIL_IDIOMAS[perfil] && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4">
              {PERFIL_IDIOMAS[perfil].map((pi) => (
                <Link key={pi.codigo} href={pi.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8002D] hover:underline">
                  {pi.etiqueta} →
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Adultos mayores: precios oficiales a los 55, 60 y 65 años (3-oct-2026),
          antes de las necesidades para responder primero lo que se busca */}
      {perf.slug === 'adultos-mayores' && <PreciosMayores />}

      {/* Necesidades del perfil */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Qué tiene que cubrir tu prepaga</h2>
          <p className="text-sm text-gray-500 mb-6">Los puntos que más importan para {perf.nombre.toLowerCase()}, según nuestra experiencia asesorando este perfil.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {perf.necesidades.map((n) => (
              <div key={n} className="flex items-start gap-3 bg-gray-50 rounded-xl border border-gray-100 p-4">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-gray-700 leading-relaxed">{n}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Monotributistas: la lista oficial de obras sociales y el aporte por categoría (24-sep-2026) */}
      {perf.slug === 'monotributistas' && (
        <section className="pb-10 bg-white">
          <div className="container max-w-4xl mx-auto">
            <Link href="/obras-sociales/monotributo" className="group flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border-2 border-[#E8002D]/20 bg-gradient-to-r from-red-50 to-white p-5 hover:border-[#E8002D] transition-colors">
              <div className="flex-1 min-w-0">
                <div className="font-bold text-gray-900">¿Cuánto pagás de obra social en tu categoría?</div>
                <div className="text-sm text-gray-600 mt-0.5">El aporte de cada categoría según ARCA, cuánto suma cada familiar y las obras sociales que aceptan monotributistas.</div>
              </div>
              <span className="shrink-0 text-sm font-bold text-[#E8002D]">Ver montos y lista oficial →</span>
            </Link>
          </div>
        </section>
      )}

      {/* Extranjeros: las guías por situación (29-oct-2026: Uruguay y Decreto 366) */}
      {perf.slug === 'extranjeros' && (
        <section className="pb-10 bg-white">
          <div className="container max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { href: '/guias/seguro-medico-obligatorio-extranjeros', t: 'Seguro médico obligatorio (Decreto 366/25)', d: 'Qué exige Migraciones y cuándo conviene una prepaga.' },
              { href: '/guias/prepaga-para-uruguayos-en-argentina', t: 'Prepaga para uruguayos en Argentina', d: 'Residencia Mercosur, afiliación sin DNI y precios.' },
              { href: '/guias/prepaga-cobertura-en-uruguay', t: '¿Tu prepaga te cubre en Uruguay?', d: 'Punta del Este y Montevideo, plan por plan.' },
            ].map((x) => (
              <Link key={x.href} href={x.href} className="group rounded-2xl border border-gray-200 bg-white p-4 hover:border-[#E8002D] transition-colors">
                <div className="font-bold text-sm text-gray-900 group-hover:text-[#E8002D]">{x.t} →</div>
                <div className="text-xs text-gray-600 mt-1">{x.d}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Planes recomendados con precio */}
      {planes.length > 0 && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Planes recomendados — {PRECIO_ACTUALIZADO}</h2>
            <p className="text-sm text-gray-500 mb-6">Nivel de precio relativo al resto del mercado. Cotizá tu precio exacto según tu edad.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {planes.map(({ prep, plan, razon }, i) => (
                <Link
                  key={`${prep.slug}-${plan.slug}`}
                  href={`/prepagas/${prep.slug}/${plan.slug}`}
                  className={`group relative bg-white rounded-2xl border-2 p-5 hover:shadow-lg transition-all ${
                    i === 0 ? 'border-[#E8002D]' : 'border-gray-200 hover:border-red-200'
                  }`}
                >
                  {i === 0 && (
                    <span className="absolute -top-3 left-5 bg-[#E8002D] text-white text-[10px] font-black px-3 py-1 rounded-full tracking-wide">
                      RECOMENDADO
                    </span>
                  )}
                  <div className="flex items-center gap-2.5 mb-3 mt-1">
                    <PrepagaLogo slug={prep.slug} nombre={prep.nombre} colorPrimario={prep.colorPrimario} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs text-gray-400 leading-none">{prep.nombre}</div>
                      <div className="font-bold text-gray-900 group-hover:text-[#E8002D] transition-colors">{plan.nombre}</div>
                    </div>
                  </div>
                  <div className="mb-3 flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">{formatPrecio(plan.precio)}</span>
                    <NivelPrecioBadge nivel={nivelPrecio(plan.precio)} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      plan.copago ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-700'
                    }`}>
                      {plan.copago ? 'Con copago' : 'Sin copago'}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      plan.redAbierta ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      Red {plan.redAbierta ? 'abierta' : 'cerrada'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">{razon}</p>
                  <div className="mt-3 text-xs font-bold text-[#E8002D]">Ver cobertura completa →</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mid CTA */}
      <div className="bg-gradient-to-r from-[#E8002D] to-[#B8001F] py-5">
        <div className="container max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 px-4">
          <div>
            <div className="text-white font-bold text-sm">¿Cuánto pagarías vos exactamente?</div>
            <div className="text-white text-xs">El precio cambia según tu edad y situación laboral. Cotizá gratis en 2 minutos.</div>
          </div>
          <Link
            href="/comparador?desde=perfil"
            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#E8002D] font-bold rounded-xl text-sm hover:bg-red-50 transition-colors shadow-sm"
          >
            Cotizar mi precio →
          </Link>
        </div>
      </div>

      {/* Prepagas recomendadas */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Las mejores prepagas para {perf.nombre.toLowerCase()}</h2>
          <div className="space-y-4">
            {recomendadas.map(({ rec, prep }, i) => {
              const planBase = [...prep.planes].sort((a, b) => a.precio - b.precio)[0]
              return (
                <div key={prep.slug} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-red-200 hover:shadow-sm transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 sm:w-52 flex-shrink-0">
                      <span className="w-7 h-7 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-xs font-bold text-[#E8002D] flex-shrink-0">
                        {i + 1}
                      </span>
                      <PrepagaLogo slug={prep.slug} nombre={prep.nombre} colorPrimario={prep.colorPrimario} size="md" />
                      <div className="min-w-0">
                        <Link href={`/prepagas/${prep.slug}`} className="font-bold text-gray-900 hover:text-[#E8002D] transition-colors block leading-tight">
                          {prep.nombre}
                        </Link>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-xs font-bold text-gray-700">{formatPrecio(planBase.precio)}</span>
                          <NivelPrecioBadge nivel={nivelPrecio(planBase.precio)} />
                        </div>
                      </div>
                    </div>
                    <p className="flex-1 text-sm text-gray-600 leading-relaxed">{rec.razon}</p>
                    <Link
                      href={`/prepagas/${prep.slug}`}
                      className="flex-shrink-0 text-xs font-bold text-[#E8002D] hover:underline"
                    >
                      Ver planes →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Condiciones específicas más relevantes para este perfil */}
      {perf.slug === 'adultos-mayores' && (
        <section className="py-8 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link href="/condiciones/enfermedad-renal-cronica" className="flex items-center justify-between gap-3 bg-rose-50 border border-rose-100 rounded-xl px-5 py-4 hover:border-rose-200 transition-colors">
                <div>
                  <div className="font-bold text-gray-900 text-sm">¿Tenés enfermedad renal o estás en diálisis?</div>
                  <div className="text-xs text-gray-500">Mejor prepaga para enfermedad renal crónica y diálisis</div>
                </div>
                <span className="flex-shrink-0 text-sm font-bold text-rose-700">Ver →</span>
              </Link>
              <Link href="/condiciones/discapacidad" className="flex items-center justify-between gap-3 bg-teal-50 border border-teal-100 rounded-xl px-5 py-4 hover:border-teal-200 transition-colors">
                <div>
                  <div className="font-bold text-gray-900 text-sm">¿Tenés Certificado Único de Discapacidad?</div>
                  <div className="text-xs text-gray-500">Mejor prepaga para discapacidad (cobertura 100% por ley)</div>
                </div>
                <span className="flex-shrink-0 text-sm font-bold text-teal-700">Ver →</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Páginas hermanas (26-nov-2026): extranjeros ↔ estudiantes ↔ portugués */}
      {perf.relacionados && perf.relacionados.length > 0 && (
        <section className="py-8 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
            {perf.relacionados.map((r) => (
              <Link key={r.href} href={r.href} className="flex items-center justify-between gap-3 bg-red-50/60 border border-red-100 rounded-xl px-5 py-4 hover:border-red-200 transition-colors">
                <div>
                  <div className="font-bold text-gray-900 text-sm">{r.titulo}</div>
                  <div className="text-xs text-gray-600">{r.texto}</div>
                </div>
                <span className="flex-shrink-0 text-sm font-bold text-[#E8002D]">Ver →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Secciones propias del perfil (26-nov-2026): texto, tabla en HTML y fuentes con link (GEO) */}
      {perf.secciones?.map((sec) => (
        <section key={sec.titulo} className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-3">{sec.titulo}</h2>
            {sec.parrafos.map((t) => (
              <p key={t.slice(0, 40)} className="text-sm text-gray-700 leading-relaxed mb-3 max-w-3xl">{t}</p>
            ))}
            {sec.tabla && (
              <div className="overflow-x-auto -mx-4 px-4 mt-4">
                <table className="w-full text-[13px] sm:text-sm border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>{sec.tabla.columnas.map((c) => <th key={c} className="text-left font-semibold px-3 sm:px-4 py-2.5">{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {sec.tabla.filas.map((f) => (
                      <tr key={f[0]} className="border-t border-gray-100 align-top">
                        {f.map((c, i) => <td key={i} className={`px-3 sm:px-4 py-2.5 ${i === 0 ? 'font-semibold text-gray-900 whitespace-nowrap' : 'text-gray-700'}`}>{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {sec.fuentes && sec.fuentes.length > 0 && (
              <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                Fuentes:{' '}
                {sec.fuentes.map((f, i) => (
                  <span key={f.url}>
                    {i > 0 && ' · '}
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">{f.texto}</a>
                  </span>
                ))}
              </p>
            )}
          </div>
        </section>
      ))}

      {/* FAQ */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Preguntas frecuentes</h2>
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

      {/* Otros perfiles */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Guías para otros perfiles</h2>
          <div className="flex flex-wrap gap-2">
            {otrosPerfiles.map((p) => (
              <Link
                key={p.slug}
                href={`/para/${p.slug}`}
                className="text-xs px-3 py-1.5 bg-red-50 text-[#B8001F] border border-red-100 rounded-full hover:bg-red-100 transition-colors font-medium"
              >
                {p.nombre} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="py-12 bg-[#E8002D] text-white">
        <div className="container max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-2">Encontrá tu prepaga ideal</h2>
          <p className="text-white text-sm mb-6">
            Compará precios reales de {PRECIO_ACTUALIZADO} para tu perfil. Gratis, sin DNI y sin compromiso.
          </p>
          <Link
            href="/comparador?desde=perfil"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#E8002D] font-bold rounded-2xl hover:bg-red-50 transition-all shadow-lg text-sm"
          >
            Comparar prepagas gratis →
          </Link>
        </div>
      </section>
      <BarraCotizar titulo="tu prepaga" origen={`perfil:${perfil}`} href="/comparador?prepaga=swiss-medical&desde=barra" />
    </>
  )
}
