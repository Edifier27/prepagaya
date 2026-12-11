import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/utils'
import { SEDES_SMC, SMC_FUENTE, SMC_VIRTUAL_ESPECIALIDADES, especialidadesEnSedes } from '@/lib/data/swiss-medical-center'
import { estructuraPrepagas } from '@/lib/data/estructura-prepagas'
import { BreadcrumbSchema } from '@/components/ui/BreadcrumbSchema'
import { BotonCotizarArriba } from '@/components/ui/BotonCotizarArriba'
import { ldJson } from '@/lib/jsonld'

// Hub de los Swiss Medical Center (= SMG Center), 11-dic-2026. Responde "swiss
// medical center", "centros médicos de swiss medical" y "qué especialidades
// atiende cada uno". Cada sede tiene su página (/swiss-medical-center/[sede]).
// No compite con /prepagas-con-sanatorios-propios/swiss-medical (sanatorios con
// internación) ni con /guardias-cerca. Ver docs/seo/swiss-medical-center-2026-12-11.md.

const URL = `${SITE_URL}/swiss-medical-center`
const TITULO = 'Swiss Medical Center: sedes, direcciones y especialidades 2026'

const unir = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''))

const swiss = estructuraPrepagas.find((p) => p.slug === 'swiss-medical')
const ubicaciones = SEDES_SMC.reduce((n, s) => n + s.ubicaciones.length, 0)
const caba = SEDES_SMC.filter((s) => s.zona === 'Ciudad de Buenos Aires').reduce((n, s) => n + s.ubicaciones.length, 0)

const RESPUESTA = `Los Swiss Medical Center (también llamados SMG Center) son los centros médicos ambulatorios propios de Swiss Medical, exclusivos para sus socios. En la cartilla oficial figuran ${ubicaciones} sedes con atención presencial: ${caba} en la Ciudad de Buenos Aires y ${ubicaciones - caba} en el Gran Buenos Aires, Campana y Salta, más un centro virtual. La mayoría da turnos al 0810-333-8876 y todas figuran con turno digital.`

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: `Las ${ubicaciones} sedes del Swiss Medical Center con dirección, teléfono y qué especialidades atiende cada una, según la cartilla oficial de Swiss Medical. Son exclusivas para socios.`,
  alternates: { canonical: URL },
  openGraph: { title: TITULO, url: URL, type: 'article' },
}

export default function SwissMedicalCenterPage() {
  const columnas = especialidadesEnSedes()

  const faqs = [
    { q: '¿Qué es el Swiss Medical Center?', a: RESPUESTA },
    {
      q: '¿Qué especialidades atiende el Swiss Medical Center?',
      a: `Depende de la sede. En la tabla de esta página está qué sede atiende ${unir(columnas.map((c) => c.toLowerCase()))}, según la cartilla oficial de Swiss Medical (${SMC_FUENTE.vigencia}). Las sedes pueden atender otras especialidades que no relevamos: confirmalo al pedir el turno.`,
    },
    {
      q: '¿Puedo atenderme en el Swiss Medical Center si no soy socio?',
      a: `No. ${swiss?.nota?.split('.')[0] ?? 'Los centros médicos de Swiss Medical son exclusivos para socios'}, según nuestros asesores oficiales de Swiss Medical. Para atenderte ahí necesitás un plan de Swiss Medical.`,
    },
    {
      q: '¿Qué planes de Swiss Medical incluyen el Swiss Medical Center?',
      a: 'En la cartilla oficial que relevamos, las sedes figuran para los planes SMG02, SMG20 y SMG30. El S1 tiene la misma cartilla que el SMG02.',
    },
    {
      q: '¿SMG Center y Swiss Medical Center son lo mismo?',
      a: `Sí. Son los mismos centros médicos propios de Swiss Medical, que informa ${swiss?.centrosMedicos ?? 20} en total.`,
    },
  ]

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Swiss Medical Center: sedes, direcciones y especialidades',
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
            <BreadcrumbSchema crumbs={[{ label: 'Swiss Medical', href: '/prepagas/swiss-medical' }, { label: 'Swiss Medical Center' }]} />
          </div>
          <span className="inline-block text-xs font-semibold text-[#E8002D] bg-red-50 border border-red-100 rounded-full px-3 py-1 mb-4">
            Cartilla oficial · {SMC_FUENTE.vigencia}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Swiss Medical Center: sedes y especialidades</h1>
          <p className="text-gray-600 leading-relaxed">{RESPUESTA}</p>
          <BotonCotizarArriba desde="swiss-center" query="prepaga=swiss-medical" className="mt-5" />
        </div>
      </section>

      <div className="container py-12 max-w-4xl mx-auto space-y-12">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Qué especialidades atiende cada Swiss Medical Center</h2>
          <p className="text-sm text-gray-500 mb-4">
            ✓ = la sede figura en la cartilla oficial para esa especialidad. Relevamos {columnas.length} especialidades: una sede puede atender otras que no están en la tabla.
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <caption className="sr-only">Especialidades por sede del Swiss Medical Center, según la cartilla oficial de Swiss Medical</caption>
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Sede</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Dirección</th>
                  {columnas.map((c) => (
                    <th key={c} scope="col" className="px-2 py-2 font-semibold text-center whitespace-nowrap">{c.replace(' y Ortopedia', '').replace(' y Fisiatría', '')}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 align-top">
                {SEDES_SMC.map((s) => (
                  <tr key={s.slug}>
                    <th scope="row" className="px-3 py-2 text-left font-normal whitespace-nowrap">
                      <Link href={`/swiss-medical-center/${s.slug}`} className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">{s.lugar}</Link>
                    </th>
                    <td className="px-3 py-2 text-gray-600">{s.ubicaciones.map((u) => u.direccion).join(' y ')}</td>
                    {columnas.map((c) => (
                      <td key={c} className="px-2 py-2 text-center">{s.especialidades.includes(c) ? <span className="text-green-700">✓</span> : <span className="text-gray-300">—</span>}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Fuente: <a href={SMC_FUENTE.url} target="_blank" rel="noopener noreferrer" className="underline">{SMC_FUENTE.texto}</a>, {SMC_FUENTE.vigencia}. Centros marcados como &quot;Centro propio de Swiss Medical&quot;.
            {SMC_VIRTUAL_ESPECIALIDADES.length > 0 && ` También figura el centro virtual, para ${unir(SMC_VIRTUAL_ESPECIALIDADES.map((e) => e.toLowerCase()))}.`}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Las sedes, una por una</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {SEDES_SMC.map((s) => (
              <li key={s.slug} className="rounded-xl border border-gray-200 p-4">
                <Link href={`/swiss-medical-center/${s.slug}`} className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">{s.nombre}</Link>
                <p className="text-sm text-gray-600 mt-1">{s.ubicaciones.map((u) => `${u.direccion}, ${u.localidad}`).join(' · ')}</p>
                <p className="text-xs text-gray-500 mt-1">{s.zona}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Odontología y guardia odontológica</h2>
          <p className="text-gray-600 leading-relaxed">
            Swiss Medical tiene centros odontológicos aparte, con guardia odontológica en Charcas, Caballito, Salta y Neuquén. Están en{' '}
            <Link href="/swiss-medical-center/odontologia" className="text-[#E8002D] hover:underline">centros odontológicos y guardia odontológica de Swiss Medical</Link>.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Centros médicos y sanatorios: no son lo mismo</h2>
          <p className="text-gray-600 leading-relaxed">
            Los Swiss Medical Center son ambulatorios: consultas, especialistas y estudios. Según nuestro asesor oficial de Swiss Medical, al lado de cada sanatorio Swiss arma un Swiss Medical Center y deriva ahí todo lo ambulatorio. La internación y las cirugías van a los{' '}
            <Link href="/prepagas-con-sanatorios-propios/swiss-medical" className="text-[#E8002D] hover:underline">sanatorios propios de Swiss Medical</Link>
            , como la Clínica y Maternidad Suizo Argentina o el Sanatorio Los Arcos. Ojo con los nombres: el Swiss Medical Center Los Arcos (Guatemala 5455) es el ambulatorio y el Sanatorio Los Arcos (Av. Juan B. Justo 909), la internación; y el Swiss Medical Center Olivos (Av. Maipú 1641) no es la Clínica Olivos.
            Para una urgencia, mirá las <Link href="/guardias-cerca" className="text-[#E8002D] hover:underline">guardias de Swiss Medical cerca tuyo</Link>.
          </p>
        </section>

        <section className="rounded-2xl border-2 border-[#E8002D]/25 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">¿No sos socio de Swiss Medical?</h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            Los Swiss Medical Center atienden solo a socios. Te pasamos el precio de cada plan de Swiss Medical para tu edad, con 15% OFF cotizando online.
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
          <h2 className="text-lg font-bold text-gray-900 mb-2">Seguí leyendo</h2>
          <ul className="text-sm space-y-1.5">
            <li><Link href="/prepagas/swiss-medical" className="text-[#E8002D] hover:underline">Swiss Medical: planes y precios</Link></li>
            <li><Link href="/swiss-medical-center/odontologia" className="text-[#E8002D] hover:underline">Centros odontológicos y guardia odontológica de Swiss Medical</Link></li>
            <li><Link href="/prepagas-con-sanatorios-propios/swiss-medical" className="text-[#E8002D] hover:underline">Clínicas y sanatorios de Swiss Medical</Link></li>
            <li><Link href="/cartillas/swiss-medical" className="text-[#E8002D] hover:underline">Cartilla de Swiss Medical por plan</Link></li>
            <li><Link href="/guardias-cerca" className="text-[#E8002D] hover:underline">Guardias cerca tuyo según tu prepaga</Link></li>
          </ul>
        </section>
      </div>
    </>
  )
}
