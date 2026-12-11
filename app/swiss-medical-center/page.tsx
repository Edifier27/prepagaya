import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_URL } from '@/lib/utils'
import { SEDES_SMC, SMC_FUENTE, SMC_VIRTUAL_ESPECIALIDADES, SMC_ESPECIALIDADES_RELEVADAS, SMC_COLUMNAS, especialidadesDeSede, direccionesDeSede } from '@/lib/data/swiss-medical-center'
import { SMC_OFICIAL_CONSULTADO, SMC_OFICIAL_MENU } from '@/lib/data/swiss-medical-center-oficial'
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

const guardia = SEDES_SMC.filter((s) => s.oficial?.guardia)

const RESPUESTA = `Los Swiss Medical Center (también llamados SMG Center) son los centros médicos ambulatorios propios de Swiss Medical, exclusivos para sus socios. Entre la web y la cartilla oficial de Swiss figuran ${ubicaciones} sedes con atención presencial: ${caba} en la Ciudad de Buenos Aires y ${ubicaciones - caba} en el Gran Buenos Aires, Campana, Salta y Neuquén, más un centro virtual. ${guardia.length === 1 ? `La única con guardia médica es la de ${guardia[0].lugar}, las 24 horas.` : ''} Los turnos se piden a la central 0810-333-8876 (en Neuquén, al ${SEDES_SMC.find((s) => s.slug === 'neuquen')?.oficial?.tel ?? ''}).`

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: `Las ${ubicaciones} sedes del Swiss Medical Center con dirección, horarios, guardia y qué especialidades atiende cada una, según la web oficial de Swiss Medical. Exclusivas para socios.`,
  alternates: { canonical: URL },
  openGraph: { title: TITULO, url: URL, type: 'article' },
}

export default function SwissMedicalCenterPage() {
  const columnas = SMC_COLUMNAS
  // Para las sedes sin página oficial, la cartilla solo dice algo de las columnas que relevamos.
  const enCartilla = (c: (typeof SMC_COLUMNAS)[number]) => SMC_ESPECIALIDADES_RELEVADAS.some(c.test)
  const sinPagina = SEDES_SMC.filter((s) => !s.oficial)

  const faqs = [
    { q: '¿Qué es el Swiss Medical Center?', a: RESPUESTA },
    {
      q: '¿Qué especialidades atiende el Swiss Medical Center?',
      a: `Depende de la sede. Las más completas son ${unir([...SEDES_SMC].filter((s) => s.oficial).sort((a, b) => especialidadesDeSede(b).lista.length - especialidadesDeSede(a).lista.length).slice(0, 3).map((s) => `${s.lugar} (${especialidadesDeSede(s).lista.length} especialidades)`))}. Recoleta es un centro pediátrico. En la tabla de esta página está qué sede atiende clínica médica, pediatría, cardiología, ginecología y otras, según la web oficial de Swiss Medical (${SMC_OFICIAL_CONSULTADO}); la lista completa está en la página de cada sede.`,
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
      q: '¿Qué Swiss Medical Center tiene guardia?',
      a: guardia.length === 1
        ? `Solo ${guardia[0].nombre}: guardia de clínica médica, pediatría y traumatología las 24 horas, los 365 días, y de ginecología, oftalmología y otorrinolaringología de 8 a 21 todos los días, según la web oficial de Swiss Medical. Los demás centros no muestran guardia médica en su página; Salta y Neuquén tienen guardia odontológica.`
        : 'Depende de la sede: miralo en la página de cada una.',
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
            ✓ = la página oficial de la sede lista esa especialidad para adultos (Pediatría, para chicos). Son las {columnas.length} más consultadas: la lista completa de cada sede está en su página.
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <caption className="sr-only">Especialidades y guardia por sede del Swiss Medical Center, según la web oficial de Swiss Medical</caption>
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Sede</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Dirección</th>
                  <th scope="col" className="px-2 py-2 font-semibold text-center whitespace-nowrap">Guardia</th>
                  {columnas.map((c) => (
                    <th key={c.titulo} scope="col" className="px-2 py-2 font-semibold text-center whitespace-nowrap">{c.titulo}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 align-top">
                {SEDES_SMC.map((s) => {
                  const { lista, fuente } = especialidadesDeSede(s)
                  return (
                    <tr key={s.slug}>
                      <th scope="row" className="px-3 py-2 text-left font-normal whitespace-nowrap">
                        <Link href={`/swiss-medical-center/${s.slug}`} className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">{s.lugar}</Link>
                        {s.slug === 'recoleta' && <span className="block text-xs text-gray-500">Pediátrico</span>}
                        {fuente === 'cartilla' && <span className="block text-xs text-gray-500">Solo cartilla*</span>}
                      </th>
                      <td className="px-3 py-2 text-gray-600">{direccionesDeSede(s).join(' y ')}</td>
                      <td className="px-2 py-2 text-center whitespace-nowrap">{s.oficial?.guardia ? <span className="font-semibold text-green-700">24 hs</span> : <span className="text-gray-300">—</span>}</td>
                      {columnas.map((c) => (
                        <td key={c.titulo} className="px-2 py-2 text-center">
                          {lista.some(c.test) ? <span className="text-green-700">✓</span> : fuente === 'cartilla' && !enCartilla(c) ? <span className="text-xs text-gray-400">s/d</span> : <span className="text-gray-300">—</span>}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Fuente: la <a href={SMC_OFICIAL_MENU} target="_blank" rel="noopener noreferrer" className="underline">página oficial de cada Swiss Medical Center</a>, consultada el {SMC_OFICIAL_CONSULTADO}, y el <a href={SMC_FUENTE.url} target="_blank" rel="noopener noreferrer" className="underline">{SMC_FUENTE.texto.toLowerCase()}</a> ({SMC_FUENTE.vigencia}).
            {sinPagina.length > 0 && ` *${unir(sinPagina.map((s) => s.lugar))} figuran en la cartilla pero no en el menú de centros de la web de Swiss: de esas sedes solo sabemos lo que dice la cartilla, que relevamos para ${SMC_ESPECIALIDADES_RELEVADAS.length} especialidades (s/d = sin dato).`}
            {SMC_VIRTUAL_ESPECIALIDADES.length > 0 && ` También figura el centro virtual, para ${unir(SMC_VIRTUAL_ESPECIALIDADES.map((e) => e.toLowerCase()))}.`}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Las sedes, una por una</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {SEDES_SMC.map((s) => (
              <li key={s.slug} className="rounded-xl border border-gray-200 p-4">
                <Link href={`/swiss-medical-center/${s.slug}`} className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">{s.nombre}</Link>
                <p className="text-sm text-gray-600 mt-1">{direccionesDeSede(s).map((d) => `${d}, ${s.ubicaciones[0].localidad}`).join(' · ')}</p>
                <p className="text-xs text-gray-500 mt-1">{s.zona}{s.oficial && ` · ${especialidadesDeSede(s).lista.length} especialidades · ${s.oficial.atencion.split('.')[0]}`}</p>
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
