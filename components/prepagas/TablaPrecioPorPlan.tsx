import Link from 'next/link'
import type { Prepaga } from '@/types'
import { formatPrecio } from '@/lib/utils'
import { PRECIOS_FUENTE_URL, PRECIOS_FUENTE, periodoTextoDe, preciosCargadosTexto } from '@/lib/data/prepagas'
import { DESCUENTO_SWISS } from '@/components/prepagas/ListaPlanesPrecios'

// Tabla HTML con un plan por fila (26-dic-2026, docs/seo/geo-2026-12-02.md): el resumen de IA de Google mostraba los
// precios de Swiss Medical (SMG30, SMG40) con MiObraSocial como fuente aunque son los del cuadro oficial de la SSSalud,
// el mismo que cargamos nosotros. Las IA citan mejor una tabla de datos con período, referencia y fuente que una lista
// con botones. Los números salen de prep.planes (precio de lista del cuadro oficial) y la fecha de carga del mismo
// archivo que el workflow "Cuadros SSSalud" regenera los días 1 y 15: no hay nada escrito a mano que se desactualice.
// Una sola tabla con los datos de lista; el precio con 15% OFF va aparte y solo en Swiss (la promo es solo de Swiss).
export function TablaPrecioPorPlan({ prep }: { prep: Prepaga }) {
  const planes = [...prep.planes].sort((a, b) => a.precio - b.precio)
  const conPrecio = planes.filter((pl) => Number.isFinite(pl.precio))
  if (conPrecio.length < 2) return null
  const conPromo = prep.slug === 'swiss-medical'
  const periodo = periodoTextoDe(prep.slug)
  // Si algún plan figura "A cotizar" (el Flux de OSDE), el título cuenta solo los que tienen precio oficial
  const titulo = conPrecio.length === planes.length
    ? `Precio de lista de los ${conPrecio.length} planes de ${prep.nombre} (${periodo})`
    : `Precio de lista de los ${conPrecio.length} planes de ${prep.nombre} con cuadro oficial (${periodo})`
  return (
    <div className="mt-8" id="tabla-precios-por-plan">
      <h3 className="text-base font-bold text-gray-900 mb-1">{titulo}</h3>
      <p className="text-sm text-gray-600 mb-3">
        Precio mensual de cada plan para una persona de 30 años, contratación directa, CABA y GBA, IVA incluido. Cuadro tarifario declarado ante la{' '}
        <a href={PRECIOS_FUENTE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-900">Superintendencia de Servicios de Salud</a>
        {' '}para {periodo.toLowerCase()}; datos cargados en PrepagaYa el {preciosCargadosTexto()}.
      </p>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm text-left">
          <caption className="sr-only">{titulo}. Fuente: {PRECIOS_FUENTE}.</caption>
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">Plan</th>
              <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">Precio de lista por mes</th>
              {conPromo && <th scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">Con 15% OFF cotizando online</th>}
              <th scope="col" className="px-3 py-2 font-semibold">Copago</th>
              <th scope="col" className="px-3 py-2 font-semibold">Red</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {planes.map((pl) => {
              const tienePrecio = Number.isFinite(pl.precio)
              return (
                <tr key={pl.slug}>
                  <th scope="row" className="px-3 py-2 font-semibold text-gray-900">
                    <Link href={`/prepagas/${prep.slug}/${pl.slug}`} className="hover:text-[#E8002D] hover:underline">{pl.nombre}</Link>
                  </th>
                  <td className="px-3 py-2 tabular-nums whitespace-nowrap">{tienePrecio ? formatPrecio(pl.precio) : 'A cotizar'}</td>
                  {conPromo && (
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">{tienePrecio ? formatPrecio(pl.precio * (1 - DESCUENTO_SWISS)) : 'A cotizar'}</td>
                  )}
                  <td className="px-3 py-2">{pl.copago ? 'Con copago' : 'Sin copago'}</td>
                  <td className="px-3 py-2">{pl.redAbierta ? 'Abierta' : 'Cerrada'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {planes.length > conPrecio.length && (
        <p className="text-xs text-gray-500 mt-2">Los planes marcados "A cotizar" no figuran en el cuadro oficial: el precio depende de tu edad y tu zona.</p>
      )}
    </div>
  )
}
