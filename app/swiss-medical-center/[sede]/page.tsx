import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SITE_URL } from '@/lib/utils'
import { SEDES_SMC, SMC_FUENTE, SMC_ESPECIALIDADES_RELEVADAS, getSedeSMC, type SedeSMC } from '@/lib/data/swiss-medical-center'
import { odontologiaDeSede } from '@/lib/data/swiss-medical-odontologia'
import { BreadcrumbSchema } from '@/components/ui/BreadcrumbSchema'
import { BotonCotizarArriba } from '@/components/ui/BotonCotizarArriba'
import { ldJson } from '@/lib/jsonld'

// Una página por sede del Swiss Medical Center (11-dic-2026). Responde
// "swiss medical center [barrio]" (+ teléfono, dirección, especialidades).
// Datos: cartilla oficial de Swiss (lib/data/swiss-medical-center.ts).

export const dynamicParams = false
export function generateStaticParams() {
  return SEDES_SMC.map((s) => ({ sede: s.slug }))
}

type Props = { params: Promise<{ sede: string }> }

const unir = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''))
const lugarDe = (u: SedeSMC['ubicaciones'][number], s: SedeSMC) => (s.zona === 'Ciudad de Buenos Aires' ? 'CABA' : u.localidad)

function respuesta(s: SedeSMC): string {
  const donde = s.ubicaciones.length > 1
    ? `tiene ${s.ubicaciones.length} sedes: ${unir(s.ubicaciones.map((u) => `${u.direccion} (${lugarDe(u, s)})`))}`
    : `está en ${s.ubicaciones[0].direccion}, ${lugarDe(s.ubicaciones[0], s)}`
  const tels = [...new Set(s.ubicaciones.map((u) => u.tel).filter(Boolean))] as string[]
  const tel = tels.length ? ` Turnos al ${unir(tels)}${s.ubicaciones.every((u) => u.turnoDigital) ? ' o con turno digital' : ''}.` : ''
  const esp = s.especialidades.length ? ` Según la cartilla oficial, atiende ${unir(s.especialidades.map((e) => e.toLowerCase()))}.` : ''
  return `El ${s.nombre} ${donde}. Es un centro médico propio de Swiss Medical, exclusivo para sus socios.${tel}${esp}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sede } = await params
  const s = getSedeSMC(sede)
  if (!s) return {}
  const url = `${SITE_URL}/swiss-medical-center/${s.slug}`
  const titulo = `${s.nombre}: dirección, teléfono y especialidades`
  return {
    title: { absolute: titulo },
    description: `${s.nombre}: ${unir(s.ubicaciones.map((u) => u.direccion))}. Teléfono, turnos y especialidades según la cartilla oficial de Swiss Medical. Exclusivo para socios.`,
    alternates: { canonical: url },
    openGraph: { title: titulo, url, type: 'article' },
  }
}

export default async function SedeSMCPage({ params }: Props) {
  const { sede } = await params
  const s = getSedeSMC(sede)
  if (!s) notFound()
  const url = `${SITE_URL}/swiss-medical-center/${s.slug}`
  const resp = respuesta(s)
  const cercanas = SEDES_SMC.filter((x) => x.zona === s.zona && x.slug !== s.slug)
  const otras = cercanas.length ? cercanas : SEDES_SMC.filter((x) => x.slug !== s.slug).slice(0, 6)

  const faqs = [
    { q: `¿Dónde queda el ${s.nombre}?`, a: s.ubicaciones.map((u) => `${u.direccion}, ${u.localidad} (${s.zona})`).join('; ') + '.' },
    ...(s.ubicaciones.some((u) => u.tel) ? [{ q: `¿Cuál es el teléfono del ${s.nombre}?`, a: `Según la cartilla oficial de Swiss Medical: ${unir([...new Set(s.ubicaciones.map((u) => u.tel).filter(Boolean))] as string[])}.` }] : []),
    {
      q: `¿Qué especialidades atiende el ${s.nombre}?`,
      a: s.especialidades.length
        ? `En la cartilla oficial (${SMC_FUENTE.vigencia}) figura para ${unir(s.especialidades.map((e) => e.toLowerCase()))}. Puede atender otras especialidades que no relevamos: confirmalo al pedir el turno.`
        : 'No lo tenemos relevado: confirmalo al pedir el turno.',
    },
    { q: `¿Puedo atenderme en el ${s.nombre} si no soy socio de Swiss Medical?`, a: 'No. Los Swiss Medical Center son exclusivos para socios de Swiss Medical, según nuestros asesores oficiales.' },
    { q: `¿Qué planes cubren el ${s.nombre}?`, a: `En la cartilla oficial figura para los planes ${unir(s.planes)}. El S1 tiene la misma cartilla que el SMG02.` },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${s.nombre}: dirección, teléfono y especialidades`,
      description: resp,
      url,
      dateModified: '2026-12-11',
      author: { '@type': 'Organization', name: 'PrepagaYa', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />

      <section className="bg-gradient-to-b from-gray-50 to-white py-12 border-b border-gray-200">
        <div className="container max-w-3xl mx-auto">
          <div className="mb-4">
            <BreadcrumbSchema crumbs={[{ label: 'Swiss Medical Center', href: '/swiss-medical-center' }, { label: s.lugar }]} />
          </div>
          <span className="inline-block text-xs font-semibold text-[#E8002D] bg-red-50 border border-red-100 rounded-full px-3 py-1 mb-4">
            Cartilla oficial · {SMC_FUENTE.vigencia}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{s.nombre}</h1>
          <p className="text-gray-600 leading-relaxed">{resp}</p>
          <BotonCotizarArriba desde="swiss-center-sede" query="prepaga=swiss-medical" className="mt-5" />
        </div>
      </section>

      <div className="container py-12 max-w-3xl mx-auto space-y-12">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Dirección, teléfono y especialidades</h2>
          <p className="text-sm text-gray-500 mb-4">Según el buscador oficial de cartilla de Swiss Medical ({SMC_FUENTE.vigencia}).</p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <caption className="sr-only">{s.nombre}: dirección, teléfono y especialidades según la cartilla oficial</caption>
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Dirección</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Teléfono</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Especialidades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 align-top">
                {s.ubicaciones.map((u) => (
                  <tr key={u.nombreCartilla}>
                    <th scope="row" className="px-3 py-2 text-left font-normal text-gray-900">
                      {u.direccion}<span className="block text-xs text-gray-500">{u.localidad}, {s.zona}</span>
                      {u.lat != null && u.lon != null && (
                        <a href={`https://www.google.com/maps/search/?api=1&query=${u.lat},${u.lon}`} target="_blank" rel="noopener noreferrer" className="text-xs text-[#E8002D] hover:underline">Ver en el mapa</a>
                      )}
                    </th>
                    <td className="px-3 py-2 text-gray-700 whitespace-nowrap">{u.tel ?? '—'}{u.turnoDigital && <span className="block text-xs text-gray-500">Turno digital</span>}</td>
                    <td className="px-3 py-2 text-gray-700">{u.especialidades.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Relevamos {SMC_ESPECIALIDADES_RELEVADAS.length} especialidades de la <a href={SMC_FUENTE.url} target="_blank" rel="noopener noreferrer" className="underline">cartilla oficial</a>.
            {' '}Puede atender otras especialidades que no están en la lista: confirmalo al pedir el turno.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Qué planes de Swiss Medical lo incluyen</h2>
          <p className="text-gray-600 leading-relaxed">
            En la cartilla oficial, el {s.nombre} figura para los planes {unir(s.planes)}. El S1 tiene la misma cartilla que el SMG02. Mirá qué incluye cada uno en la{' '}
            <Link href="/cartillas/swiss-medical" className="text-[#E8002D] hover:underline">cartilla de Swiss Medical por plan</Link>.
          </p>
        </section>

        {(() => {
          const odo = odontologiaDeSede(s.slug)
          if (!odo) return null
          return (
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-3">Odontología en {s.lugar}</h2>
              <p className="text-gray-600 leading-relaxed">
                Según la web de Swiss Medical, el {s.nombre} también tiene odontología, en {odo.direccion}: {odo.servicios.slice(0, 4).join(', ').toLowerCase()}{odo.servicios.length > 4 ? ' y más' : ''}. Atención: {odo.atencion.toLowerCase()}.{' '}
                <Link href={`/swiss-medical-center/odontologia#${odo.id}`} className="text-[#E8002D] hover:underline">Centros odontológicos de Swiss Medical</Link>.
              </p>
            </section>
          )
        })()}

        {s.sanatorioCercano && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Internación: {s.sanatorioCercano.nombre}</h2>
            <p className="text-gray-600 leading-relaxed">
              El {s.nombre} es ambulatorio. Para internación y cirugías, Swiss tiene {/^cl[ií]nica/i.test(s.sanatorioCercano.nombre) ? 'la' : 'el'}{' '}
              <Link href={`/sanatorios/${s.sanatorioCercano.slug}`} className="text-[#E8002D] hover:underline">{s.sanatorioCercano.nombre}</Link>
              {' '}({s.sanatorioCercano.nota}).
            </p>
          </section>
        )}

        <section className="rounded-2xl border-2 border-[#E8002D]/25 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">¿No sos socio de Swiss Medical?</h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            El {s.nombre} atiende solo a socios. Te pasamos el precio de cada plan de Swiss Medical para tu edad, con 15% OFF cotizando online.
          </p>
          <BotonCotizarArriba desde="swiss-center-cierre" query="prepaga=swiss-medical" />
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-gray-900">{f.q}</h3>
                <p className="text-gray-600 text-sm leading-relaxed mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-gray-50 border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">{cercanas.length ? `Otros Swiss Medical Center en ${s.zona}` : 'Otros Swiss Medical Center'}</h2>
          <ul className="text-sm space-y-1.5 mb-4">
            {otras.map((x) => (
              <li key={x.slug}><Link href={`/swiss-medical-center/${x.slug}`} className="text-[#E8002D] hover:underline">{x.nombre}</Link> <span className="text-gray-500">· {x.ubicaciones[0].direccion}</span></li>
            ))}
          </ul>
          <ul className="text-sm space-y-1.5">
            <li><Link href="/swiss-medical-center" className="text-[#E8002D] hover:underline">Todas las sedes del Swiss Medical Center y sus especialidades</Link></li>
            <li><Link href="/prepagas-con-sanatorios-propios/swiss-medical" className="text-[#E8002D] hover:underline">Clínicas y sanatorios de Swiss Medical</Link></li>
            <li><Link href="/guardias-cerca" className="text-[#E8002D] hover:underline">Guardias de Swiss Medical cerca tuyo</Link></li>
          </ul>
        </section>
      </div>
    </>
  )
}
