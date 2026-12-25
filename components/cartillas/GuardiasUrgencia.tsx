import Link from 'next/link'
import { contactos, CONTACTOS_VERIFICADOS } from '@/lib/data/contactos'
import type { CartillaPrepaga, CentroCartilla } from '@/lib/data/cartilla-zonas'
import { telHref } from './CentrosLista'

// Guardias para quien tiene una urgencia ahora (13-dic-2026, pedido de Darío). Va dentro de la sección de guardias de
// la cartilla por zona, que es la URL dueña de "guardia [prepaga] [zona]": no se crean páginas nuevas de guardias para no
// competir con /cartillas/[prepaga]/[zona]. Lo que se busca (autocompletado de Google, 13-dic):
//  · "guardia pediatrica swiss medical zona sur / nordelta / mar del plata", "sancor salud guardia pediatrica"
//  · "guardia swiss medical belgrano / caballito / palermo", "guardia osde belgrano"
//  · "swiss medical urgencias teléfono", "osde urgencias teléfono"
// Todo sale de la cartilla oficial (servicios y localidad de cada sede) y de los teléfonos que publica cada prepaga
// (lib/data/contactos.ts). El tipo de guardia solo lo publican Swiss Medical y Premedic; el barrio, Swiss y Sancor.

const PEDIATRICA = /pediátric|pediatric/i

function Tel({ tel }: { tel: string }) {
  const href = telHref(tel)
  // Algunas cartillas traen varios números en el mismo campo: esos tienen que poder cortar de línea.
  return href ? <a href={href} className={`font-semibold text-[#E8002D] hover:underline ${tel.length <= 22 ? 'whitespace-nowrap' : ''}`}>{tel}</a> : <span>{tel}</span>
}

interface FilaGuardia {
  centro: string
  direccion: string | null
  localidad: string | null
  tel: string | null
  tipos: string[]
}

function filasGuardia(centros: CentroCartilla[]): FilaGuardia[] {
  return centros
    .filter((c) => c.guardia.length > 0)
    .flatMap((c) => c.sedes
      .filter((s) => s.servicios.includes('guardia'))
      .map((s) => ({
        centro: c.nombre,
        direccion: s.direccion,
        localidad: s.localidad,
        tel: s.tel,
        tipos: (c.servicios ?? []).filter((x) => /guardia|urgencia/i.test(x)),
      })))
}

/** Centros con guardia pediátrica según la cartilla (solo Swiss Medical y Premedic la detallan) */
export function guardiasPediatricas(centros: CentroCartilla[]): CentroCartilla[] {
  return centros.filter((c) => c.guardia.length > 0 && (c.servicios ?? []).some((s) => PEDIATRICA.test(s)))
}

/** Teléfonos de urgencias que publica la prepaga */
export function telefonosUrgencia(prepagaSlug: string) {
  return contactos[prepagaSlug]?.canales.filter((x) => x.tipo === 'emergencias') ?? []
}

export function GuardiasUrgencia({ c, centros, lugar, zonaSlug, nombre = c.prepagaNombre, propias = true }: {
  c: CartillaPrepaga
  centros: CentroCartilla[]
  lugar: string
  zonaSlug: string
  /** "Swiss Medical" en la zona; "Swiss Medical SMG20" en la página de un plan */
  nombre?: string
  /** Centros propios fuera de la cartilla (SMC Barrio Norte): solo en la página de la zona */
  propias?: boolean
}) {
  const urgencia = telefonosUrgencia(c.prepagaSlug)
  const filas = filasGuardia(centros)
  const pediatricas = filasGuardia(guardiasPediatricas(centros))
  const localidades = [...new Set(filas.map((f) => f.localidad).filter((l): l is string => !!l))].sort((a, b) => a.localeCompare(b, 'es'))
  const porBarrio = localidades.length >= 3
  const esCaba = zonaSlug === 'caba'
  // Guardia propia de Swiss (Swiss Medical Center Barrio Norte, web oficial consultada el 12-dic-2026): no figura en la cartilla
  const smcBarrioNorte = propias && c.prepagaSlug === 'swiss-medical' && esCaba
  return (
    <div className="space-y-6 mb-6">
      {urgencia.length > 0 && (
        <div className="rounded-2xl border-2 border-[#E8002D]/30 bg-white p-4 sm:p-5">
          <p className="font-bold text-gray-900">¿Es una urgencia? Teléfonos de {c.prepagaNombre}</p>
          <ul className="mt-2 space-y-1 text-sm text-gray-700">
            {urgencia.map((u) => (
              <li key={u.valor}>
                {u.etiqueta}: {u.valor.split(' / ').map((t, i) => <span key={t}>{i > 0 && ' / '}<Tel tel={t} /></span>)}
                {u.detalle ? <span className="text-gray-500"> ({u.detalle})</span> : null}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-500">
            Si hay riesgo de vida, llamá al <a href="tel:107" className="font-semibold underline">107</a> o al <a href="tel:911" className="font-semibold underline">911</a>.
            {' '}Teléfonos publicados por {c.prepagaNombre} en su <a href={contactos[c.prepagaSlug].fuente} target="_blank" rel="noopener noreferrer" className="underline">web oficial</a> (verificados el {CONTACTOS_VERIFICADOS}).
          </p>
        </div>
      )}

      {(pediatricas.length > 0 || smcBarrioNorte) && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Guardia pediátrica de {nombre} en {lugar}</h3>
          <p className="text-sm text-gray-500 mb-3">Centros que figuran con guardia pediátrica en la cartilla oficial. Llamá antes de ir: el servicio puede no estar las 24 horas.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {smcBarrioNorte && (
              <li className="rounded-xl border border-gray-200 bg-white p-3 text-sm">
                <Link href="/swiss-medical-center/barrio-norte" className="font-semibold text-gray-900 hover:text-[#E8002D] hover:underline">Swiss Medical Center Barrio Norte</Link>
                <div className="text-gray-700">Av. Santa Fe 2479, 1° piso · Recoleta</div>
                <div className="text-xs text-gray-500 mt-0.5">Guardia propia de Swiss: pediatría las 24 horas, según su web oficial</div>
              </li>
            )}
            {pediatricas.map((f) => (
              <li key={`${f.centro}-${f.direccion}`} className="rounded-xl border border-gray-200 bg-white p-3 text-sm">
                <div className="font-semibold text-gray-900">{f.centro}</div>
                <div className="text-gray-700">{f.direccion}{f.localidad ? ` · ${f.localidad}` : ''}</div>
                {f.tel && <div className="mt-0.5"><Tel tel={f.tel} /></div>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {porBarrio && (
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Guardias de {nombre} por {esCaba ? 'barrio' : 'localidad'}</h3>
          <p className="text-sm text-gray-500 mb-3">Con dirección, teléfono y tipo de guardia, según la cartilla oficial.</p>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <caption className="sr-only">Guardias de {nombre} en {lugar} por {esCaba ? 'barrio' : 'localidad'}</caption>
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left px-3 py-2">{esCaba ? 'Barrio' : 'Localidad'}</th>
                  <th className="text-left px-3 py-2">Centro y dirección</th>
                  <th className="text-left px-3 py-2">Teléfono</th>
                </tr>
              </thead>
              <tbody>
                {localidades.flatMap((l) => filas.filter((f) => f.localidad === l).map((f, i) => (
                  <tr key={`${l}-${f.centro}-${f.direccion}`} className="border-t border-gray-100 align-top">
                    <td className="px-3 py-2 font-semibold text-gray-900">{i === 0 ? l : ''}</td>
                    <td className="px-3 py-2 text-gray-700">
                      {f.centro}
                      <div className="text-xs text-gray-500">{f.direccion}{f.tipos.length > 0 ? ` · ${f.tipos.join(', ')}` : ''}</div>
                    </td>
                    <td className="px-3 py-2">{f.tel ? <Tel tel={f.tel} /> : '—'}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
