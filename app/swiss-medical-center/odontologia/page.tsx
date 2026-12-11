import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/utils'
import { CENTROS_ODONTOLOGICOS, ODONTO_CONSULTADO, ODONTO_TEL, ODONTO_FUENTE_GENERAL, ODONTO_FUENTE_GUARDIA } from '@/lib/data/swiss-medical-odontologia'
import { BreadcrumbSchema } from '@/components/ui/BreadcrumbSchema'
import { BotonCotizarArriba } from '@/components/ui/BotonCotizarArriba'
import { ldJson } from '@/lib/jsonld'

// Odontología de Swiss Medical (11-dic-2026): "guardia odontológica swiss medical
// [barrio]", "swiss medical center charcas / caballito", "centro odontológico swiss
// medical" (~32 sugerencias del autocompletado). Una sola URL para todos los
// centros: cada uno tiene su ancla. Datos: lib/data/swiss-medical-odontologia.ts.

const URL = `${SITE_URL}/swiss-medical-center/odontologia`
const TITULO = 'Swiss Medical odontología: centros, guardia odontológica y horarios'

const unir = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''))
const conGuardia = CENTROS_ODONTOLOGICOS.filter((c) => c.guardia)
const corto = (n: string) => n.replace(/^Centro Odontológico /, '').replace(/^Swiss Medical Center /, '').replace(' (odontología)', '')

const RESPUESTA = `Swiss Medical tiene ${CENTROS_ODONTOLOGICOS.length} centros odontológicos: ${unir(CENTROS_ODONTOLOGICOS.map((c) => corto(c.nombre).replace(', sede 25 de Mayo', '')))}. Hay guardia odontológica en ${unir(conGuardia.map((c) => corto(c.nombre)))}: en Charcas (Charcas 3391), de lunes a domingo de 8 a 19:30 hs; en Caballito (Av. Pedro Goyena 1202), de lunes a viernes de 8 a 19 y sábados de 8 a 13. Los turnos se piden al ${ODONTO_TEL}.`

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: `Los ${CENTROS_ODONTOLOGICOS.length} centros odontológicos de Swiss Medical, con dirección, horarios, servicios y dónde hay guardia odontológica (Charcas, Caballito, Salta y Neuquén), según la web oficial.`,
  alternates: { canonical: URL },
  openGraph: { title: TITULO, url: URL, type: 'article' },
}

export default function OdontologiaSwissPage() {
  const faqs = [
    { q: '¿Dónde hay guardia odontológica de Swiss Medical?', a: `Según la web oficial de Swiss Medical: ${conGuardia.map((c) => `${corto(c.nombre)} (${c.direccion}): ${c.guardia}`).join('; ')}. Confirmá el horario al ${ODONTO_TEL} antes de ir.` },
    { q: '¿Cuántos centros odontológicos tiene Swiss Medical?', a: `En el menú de centros odontológicos de su web figuran ${CENTROS_ODONTOLOGICOS.length}: ${unir(CENTROS_ODONTOLOGICOS.map((c) => `${corto(c.nombre)} (${c.direccion}, ${c.lugar})`))}.` },
    { q: '¿Cómo saco turno en un centro odontológico de Swiss Medical?', a: `Por la central de turnos, al ${ODONTO_TEL}. En la mayoría de los centros también hay turnos online, que según la web de Swiss son exclusivos para asociados registrados en su sitio.` },
    { q: '¿Swiss Medical cubre implantes y ortodoncia?', a: 'Depende del plan. Según la web de Swiss Medical, todos sus asociados tienen valores preferenciales y financiación en prótesis, implantes, ortodoncia y blanqueamiento cuando el plan no los cubre. Qué incluye cada plan está en la ficha de Swiss Medical.' },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Centros odontológicos y guardia odontológica de Swiss Medical',
      description: RESPUESTA,
      url: URL,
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
            <BreadcrumbSchema crumbs={[{ label: 'Swiss Medical Center', href: '/swiss-medical-center' }, { label: 'Odontología' }]} />
          </div>
          <span className="inline-block text-xs font-semibold text-[#E8002D] bg-red-50 border border-red-100 rounded-full px-3 py-1 mb-4">
            Web oficial de Swiss Medical · consultada el {ODONTO_CONSULTADO}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Centros odontológicos y guardia odontológica de Swiss Medical</h1>
          <p className="text-gray-600 leading-relaxed">{RESPUESTA}</p>
          <BotonCotizarArriba desde="swiss-odonto" query="prepaga=swiss-medical" className="mt-5" />
        </div>
      </section>

      <div className="container py-12 max-w-4xl mx-auto space-y-12">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Guardia odontológica de Swiss Medical</h2>
          <p className="text-sm text-gray-500 mb-4">
            Según las páginas de cada centro. La{' '}
            <a href={ODONTO_FUENTE_GUARDIA.url} target="_blank" rel="noopener noreferrer" className="underline">nota de guardia de Swiss</a>
            {' '}todavía habla de horarios por la pandemia: confirmá al {ODONTO_TEL} antes de ir.
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <caption className="sr-only">Guardia odontológica de Swiss Medical: centros, dirección y horario</caption>
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Centro</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Dirección</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Guardia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 align-top">
                {conGuardia.map((c) => (
                  <tr key={c.id}>
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      <a href={`#${c.id}`} className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">{corto(c.nombre)}</a>
                    </th>
                    <td className="px-3 py-2 text-gray-600">{c.direccion}, {c.lugar}</td>
                    <td className="px-3 py-2 text-gray-700">{c.guardia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Los {CENTROS_ODONTOLOGICOS.length} centros odontológicos, uno por uno</h2>
          <div className="space-y-4">
            {CENTROS_ODONTOLOGICOS.map((c) => (
              <article key={c.id} id={c.id} className="scroll-mt-24 rounded-xl border border-gray-200 p-4 sm:p-5">
                <h3 className="font-bold text-gray-900">{c.nombre}</h3>
                <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[9rem_1fr]">
                  <dt className="text-gray-500">Dirección</dt>
                  <dd className="text-gray-800">{c.direccion}, {c.lugar}</dd>
                  <dt className="text-gray-500">Atención programada</dt>
                  <dd className="text-gray-800">{c.atencion}</dd>
                  <dt className="text-gray-500">Guardia</dt>
                  <dd className="text-gray-800">{c.guardia ?? 'No figura en la página del centro'}</dd>
                  <dt className="text-gray-500">Turnos</dt>
                  <dd className="text-gray-800">{ODONTO_TEL}{c.turnosOnline ? ' o turnos online para asociados registrados' : ''}</dd>
                  <dt className="text-gray-500">Servicios</dt>
                  <dd className="text-gray-800">{c.servicios.join(' · ')}</dd>
                </dl>
                {c.nota && <p className="mt-2 text-xs text-gray-500">{c.nota}</p>}
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  <a href={c.fuente} target="_blank" rel="noopener noreferrer" className="text-gray-400 underline">Fuente: página oficial del centro</a>
                  {c.sedeSMC && <Link href={`/swiss-medical-center/${c.sedeSMC}`} className="font-semibold text-[#E8002D] hover:underline">Especialidades médicas de esta sede →</Link>}
                </p>
              </article>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Lista: menú &quot;Centros odontológicos&quot; de la web de Swiss Medical, consultada el {ODONTO_CONSULTADO}. La{' '}
            <a href={ODONTO_FUENTE_GENERAL.url} target="_blank" rel="noopener noreferrer" className="underline">página general de odontología</a>
            {' '}también habla de 8 centros, pero su lista no coincide del todo con el menú (no incluye Lomas de Zamora y nombra un centro de implantes sin dirección).
          </p>
        </section>

        <section className="rounded-2xl border-2 border-[#E8002D]/25 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">¿Querés la odontología de Swiss Medical?</h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            Según la web de Swiss, sus asociados tienen valores preferenciales y financiación en prótesis, implantes, ortodoncia y blanqueamiento cuando el plan no los cubre. Te pasamos el precio de cada plan de Swiss Medical para tu edad, con 15% OFF cotizando online.
          </p>
          <BotonCotizarArriba desde="swiss-odonto-cierre" query="prepaga=swiss-medical" />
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
          <h2 className="text-lg font-bold text-gray-900 mb-2">Seguí leyendo</h2>
          <ul className="text-sm space-y-1.5">
            <li><Link href="/swiss-medical-center" className="text-[#E8002D] hover:underline">Swiss Medical Center: sedes y especialidades médicas</Link></li>
            <li><Link href="/prepagas/swiss-medical" className="text-[#E8002D] hover:underline">Swiss Medical: planes y precios</Link></li>
            <li><Link href="/guardias-cerca" className="text-[#E8002D] hover:underline">Guardias médicas cerca tuyo según tu prepaga</Link></li>
          </ul>
        </section>
      </div>
    </>
  )
}
