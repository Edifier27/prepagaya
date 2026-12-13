import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SITE_URL } from '@/lib/utils'
import { SEDES_SMC, SMC_FUENTE, SMC_ESPECIALIDADES_RELEVADAS, getSedeSMC, especialidadesDeSede, direccionesDeSede, type SedeSMC } from '@/lib/data/swiss-medical-center'
import { SMC_OFICIAL_CONSULTADO } from '@/lib/data/swiss-medical-center-oficial'
import { odontologiaDeSede } from '@/lib/data/swiss-medical-odontologia'
import { BreadcrumbSchema } from '@/components/ui/BreadcrumbSchema'
import { BotonCotizarArriba } from '@/components/ui/BotonCotizarArriba'
import { ldJson } from '@/lib/jsonld'
import { CARTILLAS } from '@/lib/data/cartilla-zonas'

// Una página por sede del Swiss Medical Center (11-dic-2026). Responde
// "swiss medical center [barrio]" (+ teléfono, dirección, especialidades).
// Datos: página oficial de cada centro (especialidades, horarios, guardia, estudios;
// lib/data/swiss-medical-center-oficial.ts) y cartilla oficial (teléfono, planes).

export const dynamicParams = false
export function generateStaticParams() {
  return SEDES_SMC.map((s) => ({ sede: s.slug }))
}

type Props = { params: Promise<{ sede: string }> }

const unir = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''))
const lugarDe = (u: SedeSMC['ubicaciones'][number], s: SedeSMC) => (s.zona === 'Ciudad de Buenos Aires' ? 'CABA' : u.localidad)

const tels = (s: SedeSMC) => [...new Set(s.ubicaciones.map((u) => u.tel).filter(Boolean))] as string[]

function respuesta(s: SedeSMC): string {
  const o = s.oficial
  const dirs = direccionesDeSede(s)
  const lugar = lugarDe(s.ubicaciones[0], s)
  const donde = s.ubicaciones.length > 1
    ? `tiene ${s.ubicaciones.length} sedes: ${unir(s.ubicaciones.map((u) => `${u.direccion} (${lugarDe(u, s)})`))}`
    : `está en ${dirs[0]}, ${lugar}${o?.direccionCartilla ? ` (la cartilla oficial lo lista en ${o.direccionCartilla})` : ''}`
  const horario = o ? ` Horario${o.sede ? ` de la ${o.sede}` : ''}: ${o.atencion.charAt(0).toLowerCase()}${o.atencion.slice(1)}.` : ''
  const guardia = o?.guardia ? ` Tiene guardia las 24 horas de clínica médica, pediatría y traumatología.` : o && !o.sede ? ' No tiene guardia médica.' : ''
  const t = tels(s)
  const tel = t.length ? ` Turnos al ${unir(t)}${o?.turnosOnline ? ' o por internet' : ''}.` : ''
  const { lista, fuente } = especialidadesDeSede(s)
  const esp = !lista.length ? '' : fuente === 'oficial'
    ? ` Según la web de Swiss Medical, atiende ${lista.length} especialidades${o?.nota ? '' : `, entre ellas ${unir(lista.slice(0, 5).map((e) => e.toLowerCase()))}`}.`
    : ` Según la cartilla oficial, atiende ${unir(lista.map((e) => e.toLowerCase()))}.`
  return `El ${s.nombre} ${donde}. Es un centro médico propio de Swiss Medical, exclusivo para sus socios.${o?.nota ? ` ${o.nota}` : ''}${horario}${guardia}${tel}${esp}`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sede } = await params
  const s = getSedeSMC(sede)
  if (!s) return {}
  const url = `${SITE_URL}/swiss-medical-center/${s.slug}`
  const titulo = `${s.nombre}: dirección, teléfono y especialidades`
  return {
    title: { absolute: titulo },
    description: `${s.nombre}: ${unir(direccionesDeSede(s))}. ${s.oficial ? 'Horarios, teléfono y especialidades según la web oficial' : 'Teléfono, turnos y especialidades según la cartilla oficial'} de Swiss Medical. Exclusivo para socios.`,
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
  const o = s.oficial
  const { lista: especialidades, fuente: fuenteEsp } = especialidadesDeSede(s)
  const faqGuardia = o?.guardia
    ? `Sí. ${o.guardiaDetalle?.map((g) => `${g.titulo}: ${g.items.map((i) => i.charAt(0).toLowerCase() + i.slice(1)).join('; ')}`).join('. ')}. Según la web oficial de Swiss Medical (${SMC_OFICIAL_CONSULTADO}).`
    : o
      ? `No. En su página oficial no figura guardia médica. El único Swiss Medical Center con guardia es el de Barrio Norte (Av. Pueyrredón 1441, CABA), las 24 horas.`
      : null
  const cercanas = SEDES_SMC.filter((x) => x.zona === s.zona && x.slug !== s.slug)
  const otras = cercanas.length ? cercanas : SEDES_SMC.filter((x) => x.slug !== s.slug).slice(0, 6)
  // Guardias de la cartilla en la zona del centro, con teléfono (13-dic-2026)
  const zonaCartilla = CARTILLAS['swiss-medical']?.zonas.find((z) => z.nombre === s.zona && z.centros.some((c) => c.guardia.length > 0))

  const faqs = [
    { q: `¿Dónde queda el ${s.nombre}?`, a: (o ? o.direccion : s.ubicaciones.map((u) => `${u.direccion}, ${u.localidad}`).join('; ')) + ` (${s.zona}).${o?.direccionCartilla ? ` La cartilla oficial lo lista en ${o.direccionCartilla}.` : ''}` },
    ...(tels(s).length ? [{ q: `¿Cuál es el teléfono del ${s.nombre}?`, a: `${unir(tels(s))}${s.slug === 'neuquen' ? ', según su página oficial' : ', la central de turnos de Swiss Medical'}.${o?.turnosOnline ? ' También se puede pedir turno por internet.' : ''}` }] : []),
    ...(o ? [{ q: `¿Qué horario tiene el ${s.nombre}?`, a: `${o.atencion}${o.sede ? ` (${o.sede})` : ''}, según la web oficial de Swiss Medical.` }] : []),
    ...(faqGuardia ? [{ q: `¿El ${s.nombre} tiene guardia?`, a: faqGuardia }] : []),
    {
      q: `¿Qué especialidades atiende el ${s.nombre}?`,
      a: !especialidades.length
        ? 'No lo tenemos relevado: confirmalo al pedir el turno.'
        : fuenteEsp === 'oficial'
          ? `Según la web oficial de Swiss Medical${o?.sede ? ` (${o.sede})` : ''}: ${unir(especialidades.map((e) => e.toLowerCase()))}.`
          : `En la cartilla oficial (${SMC_FUENTE.vigencia}) figura para ${unir(especialidades.map((e) => e.toLowerCase()))}. Puede atender otras especialidades que no relevamos: confirmalo al pedir el turno.`,
    },
    { q: `¿Puedo atenderme en el ${s.nombre} si no soy socio de Swiss Medical?`, a: 'No. Los Swiss Medical Center son exclusivos para socios de Swiss Medical, según nuestros asesores oficiales.' },
    {
      q: `¿Qué planes cubren el ${s.nombre}?`,
      a: s.planes.length
        ? `En la cartilla oficial figura para los planes ${unir(s.planes)}. El S1 tiene la misma cartilla que el SMG02.`
        : 'La cartilla de Swiss que relevamos no incluye esta sede: confirmá con Swiss Medical si tu plan la incluye.',
    },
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
            {o ? `Web oficial de Swiss · ${SMC_OFICIAL_CONSULTADO}` : `Cartilla oficial · ${SMC_FUENTE.vigencia}`}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">{s.nombre}</h1>
          <p className="text-gray-600 leading-relaxed">{resp}</p>
          <BotonCotizarArriba desde="swiss-center-sede" query="prepaga=swiss-medical" className="mt-5" />
        </div>
      </section>

      <div className="container py-12 max-w-3xl mx-auto space-y-12">
        {(o?.aviso || s.fueraDelMenu) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {o?.aviso}
            {s.fueraDelMenu && `El ${s.nombre} figura en la cartilla oficial, pero no en el menú de centros médicos de la web de Swiss Medical (${SMC_OFICIAL_CONSULTADO}): confirmá en la central de turnos antes de ir.`}
          </div>
        )}

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Dirección, teléfono y horario</h2>
          <p className="text-sm text-gray-500 mb-4">
            {o ? 'Según la página oficial del centro y la cartilla de Swiss Medical.' : `Según el buscador oficial de cartilla de Swiss Medical (${SMC_FUENTE.vigencia}).`}
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <caption className="sr-only">{s.nombre}: dirección, teléfono y horario</caption>
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">Dirección</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Teléfono</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Horario</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 align-top">
                {s.ubicaciones.map((u, i) => {
                  // La página oficial de Microcentro es la de la sede Sarmiento: su horario va solo en esa fila.
                  const horario = o && (!o.sede || u.nombreCartilla.toLowerCase().includes(o.sede.replace('sede ', '').toLowerCase())) ? o.atencion : null
                  const direccion = o?.direccionCartilla && i === 0 ? direccionesDeSede(s)[0] : u.direccion
                  return (
                    <tr key={u.direccion}>
                      <th scope="row" className="px-3 py-2 text-left font-normal text-gray-900">
                        {direccion}<span className="block text-xs text-gray-500">{u.localidad}, {s.zona}</span>
                        {o?.direccionCartilla && <span className="block text-xs text-gray-500">La cartilla dice {o.direccionCartilla}</span>}
                        {u.lat != null && u.lon != null && !o?.direccionCartilla && (
                          <a href={`https://www.google.com/maps/search/?api=1&query=${u.lat},${u.lon}`} target="_blank" rel="noopener noreferrer" className="text-xs text-[#E8002D] hover:underline">Ver en el mapa</a>
                        )}
                      </th>
                      <td className="px-3 py-2 text-gray-700 whitespace-nowrap">
                        {u.tel ?? '—'}
                        {(o ? o.turnosOnline : u.turnoDigital) && <span className="block text-xs text-gray-500">{o ? 'Turnos online' : 'Turno digital'}</span>}
                      </td>
                      <td className="px-3 py-2 text-gray-700">{horario ?? (o ? 'Sin dato: confirmalo en la central' : '—')}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {o?.guardiaDetalle && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Guardia del {s.nombre}</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Es el único Swiss Medical Center con guardia médica: la web de Swiss no nombra guardia en ningún otro centro. Según su{' '}
              <a href={o.guardiaUrl ?? o.url} target="_blank" rel="noopener noreferrer" className="text-[#E8002D] hover:underline">página oficial de emergencias y urgencias</a>:
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {o.guardiaDetalle.map((g) => (
                <div key={g.titulo} className="rounded-xl border border-gray-200 p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{g.titulo}</h3>
                  <ul className="text-sm text-gray-700 space-y-1 list-disc pl-5">
                    {g.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            {o.guardiaNotas && o.guardiaNotas.length > 0 && (
              <>
                <h3 className="font-semibold text-gray-900 mt-5 mb-2">Qué no se hace en la guardia</h3>
                <ul className="text-sm text-gray-700 space-y-1 list-disc pl-5">
                  {o.guardiaNotas.map((n) => <li key={n.texto}>{n.texto}</li>)}
                </ul>
                <p className="text-xs text-gray-400 mt-2">
                  Fuente: <a href={o.guardiaNotas[0].url} target="_blank" rel="noopener noreferrer" className="underline">preguntas frecuentes de los Swiss Medical Center</a>, consultadas el 12 de diciembre de 2026.
                </p>
              </>
            )}
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Especialidades del {s.nombre}</h2>
          <p className="text-sm text-gray-500 mb-4">
            {fuenteEsp === 'oficial'
              ? `${especialidades.length} especialidades según la página oficial${o?.sede ? ` de la ${o.sede}` : ''}.${o?.guardia ? ' Atención programada, con turno.' : ''}`
              : `Las que figuran en la cartilla oficial, de las ${SMC_ESPECIALIDADES_RELEVADAS.length} que relevamos: puede atender otras.`}
          </p>
          <ul className="grid gap-x-6 gap-y-1 text-sm text-gray-700 sm:grid-cols-2 list-disc pl-5">
            {(o ? o.especialidades : especialidades).map((e) => <li key={e}>{e}</li>)}
          </ul>
          {o?.especialidadesExtra?.map((g) => (
            <div key={g.titulo} className="mt-5">
              <h3 className="font-semibold text-gray-900 mb-2">{g.titulo}</h3>
              <ul className="grid gap-x-6 gap-y-1 text-sm text-gray-700 sm:grid-cols-2 list-disc pl-5">
                {g.items.map((e) => <li key={e}>{e}</li>)}
              </ul>
            </div>
          ))}
        </section>

        {o && (o.estudios.length > 0 || (o.servicios?.length ?? 0) > 0) && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Estudios y servicios</h2>
            {o.estudios.length > 0 && <p className="text-gray-600 leading-relaxed mb-3"><strong className="text-gray-900">Estudios de diagnóstico:</strong> {o.estudios.join(', ')}.</p>}
            {o.servicios && o.servicios.length > 0 && (
              <ul className="text-sm text-gray-700 space-y-1 list-disc pl-5">
                {o.servicios.map((x) => <li key={x}>{x}</li>)}
              </ul>
            )}
          </section>
        )}

        {o && (
          <p className="text-xs text-gray-400 -mt-6">
            Fuente: <a href={o.url} target="_blank" rel="noopener noreferrer" className="underline">página oficial del {s.nombre}</a>, consultada el {SMC_OFICIAL_CONSULTADO}. Teléfono y planes: <a href={SMC_FUENTE.url} target="_blank" rel="noopener noreferrer" className="underline">cartilla oficial</a> ({SMC_FUENTE.vigencia}).
          </p>
        )}

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">Qué planes de Swiss Medical lo incluyen</h2>
          <p className="text-gray-600 leading-relaxed">
            {s.planes.length
              ? `En la cartilla oficial, el ${s.nombre} figura para los planes ${unir(s.planes)}. El S1 tiene la misma cartilla que el SMG02.`
              : 'La cartilla de Swiss que relevamos no incluye esta sede: confirmá con Swiss Medical si tu plan la incluye.'}{' '}
            Mirá qué incluye cada plan en la{' '}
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
              <li key={x.slug}><Link href={`/swiss-medical-center/${x.slug}`} className="text-[#E8002D] hover:underline">{x.nombre}</Link> <span className="text-gray-500">· {direccionesDeSede(x)[0]}</span></li>
            ))}
          </ul>
          <ul className="text-sm space-y-1.5">
            <li><Link href="/swiss-medical-center" className="text-[#E8002D] hover:underline">Todas las sedes del Swiss Medical Center y sus especialidades</Link></li>
            <li><Link href="/prepagas-con-sanatorios-propios/swiss-medical" className="text-[#E8002D] hover:underline">Clínicas y sanatorios de Swiss Medical</Link></li>
            {zonaCartilla && (
              <li><Link href={`/cartillas/swiss-medical/${zonaCartilla.slug}#guardias`} className="text-[#E8002D] hover:underline">Guardias de Swiss Medical en {s.zona}, con teléfono</Link></li>
            )}
            <li><Link href="/guardias-cerca" className="text-[#E8002D] hover:underline">Guardias de Swiss Medical cerca tuyo</Link></li>
          </ul>
        </section>
      </div>
    </>
  )
}
