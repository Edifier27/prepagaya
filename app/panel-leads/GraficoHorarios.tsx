'use client'

import { useMemo, useState } from 'react'
import { contarPorHora, horaPico, mejorFranja, pct, type Dias } from '@/lib/horarios-leads'

// Gráfico de barras: cuántos datos entran en cada hora del día (hora de Argentina). Una sola serie en el rojo del
// sitio; el énfasis va en la franja de 3 horas con más datos (fondo suave), no en cambiar colores. Cada barra
// se puede tocar o enfocar para ver el número exacto, y hay vista de tabla para quien no ve bien el gráfico.

type Rango = '7' | '30' | 'todo'
const RANGOS: { id: Rango; label: string }[] = [
  { id: '7', label: 'Últimos 7 días' },
  { id: '30', label: 'Últimos 30 días' },
  { id: 'todo', label: 'Todo' },
]
const DIAS: { id: Dias; label: string }[] = [
  { id: 'todos', label: 'Todos los días' },
  { id: 'semana', label: 'Lunes a viernes' },
  { id: 'finde', label: 'Fin de semana' },
]
const DIA_MS = 24 * 60 * 60 * 1000
const hh = (h: number) => `${String(h).padStart(2, '0')}`

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`text-[11px] font-semibold rounded-full px-2.5 py-1 transition-colors ${activo ? 'bg-[#E8002D] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
    >
      {children}
    </button>
  )
}

export default function GraficoHorarios({ fechas }: { fechas: string[] }) {
  const [rango, setRango] = useState<Rango>('30')
  const [dias, setDias] = useState<Dias>('todos')
  const [sel, setSel] = useState<number | null>(null)
  const [tabla, setTabla] = useState(false)

  const { horas, total } = useMemo(() => {
    const desdeMs = rango === 'todo' ? null : Date.now() - Number(rango) * DIA_MS
    return contarPorHora(fechas, { dias, desdeMs })
  }, [fechas, rango, dias])

  const max = Math.max(...horas, 0)
  const pico = horaPico(horas)
  const franja = useMemo(() => mejorFranja(horas, 3), [horas])
  const haceDatos = total > 0
  // Lo que se lee arriba del gráfico: lo seleccionado, o si no el resumen
  const detalle = (h: number) => `${hh(h)}:00 a ${hh(h)}:59 · ${horas[h]} ${horas[h] === 1 ? 'dato' : 'datos'} (${pct(horas[h], total)} %)`

  return (
    <div className="mb-4">
      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-2">A qué hora entran los datos</div>

      <div className="flex flex-wrap gap-1.5 mb-1.5">
        {RANGOS.map((r) => <Chip key={r.id} activo={rango === r.id} onClick={() => setRango(r.id)}>{r.label}</Chip>)}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {DIAS.map((d) => <Chip key={d.id} activo={dias === d.id} onClick={() => setDias(d.id)}>{d.label}</Chip>)}
      </div>

      {!haceDatos ? (
        <p className="rounded-xl bg-gray-50 px-3 py-4 text-xs text-gray-500">Todavía no hay datos en este período. Probá con un rango más largo.</p>
      ) : (
        <>
          <p className="text-xs text-gray-700 mb-1" aria-live="polite">
            {sel !== null
              ? <><strong className="text-gray-900">{detalle(sel)}</strong></>
              : <>
                  Hora pico: <strong className="text-gray-900">{hh(pico ?? 0)} h</strong> ({horas[pico ?? 0]} datos, {pct(horas[pico ?? 0], total)} %).
                  {' '}Franja de 3 horas con más datos: <strong className="text-gray-900">{hh(franja.desde)}:00 a {hh(franja.hasta)}:59</strong> ({pct(franja.suma, total)} % del total).
                </>}
          </p>
          <p className="text-[11px] text-gray-400 mb-2">
            {total} {total === 1 ? 'dato' : 'datos'} en hora de Argentina.{total < 30 ? ' Son pocos datos: tomalo como orientativo.' : ''}
          </p>

          {!tabla ? (
            <div role="group" aria-label="Datos por hora del día">
              <div className="flex items-end gap-[2px] h-32 border-b border-gray-200">
                {horas.map((n, h) => {
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setSel(sel === h ? null : h)}
                      onMouseEnter={() => setSel(h)}
                      onMouseLeave={() => setSel(null)}
                      onFocus={() => setSel(h)}
                      onBlur={() => setSel(null)}
                      aria-label={detalle(h)}
                      className={`flex-1 h-full flex items-end rounded-t-[4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-900 ${sel === h ? 'bg-red-50' : ''}`}
                    >
                      <span
                        className="block w-full rounded-t-[4px] bg-[#E8002D]"
                        style={{ height: n > 0 ? `${Math.max((n / max) * 100, 3)}%` : 0 }}
                      />
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-[2px] mt-1" aria-hidden>
                {horas.map((_, h) => (
                  <span key={h} className="flex-1 text-center text-[9px] leading-none text-gray-400">{h % 3 === 0 ? h : ''}</span>
                ))}
              </div>
              <div className="relative h-7 mt-0.5" aria-hidden>
                <div
                  className="absolute top-0 h-[3px] rounded-full bg-gray-900"
                  style={{ left: `${(franja.desde / 24) * 100}%`, width: `${((franja.hasta - franja.desde + 1) / 24) * 100}%` }}
                />
                <span
                  className="absolute top-1 text-[10px] font-semibold text-gray-700 whitespace-nowrap"
                  style={franja.desde > 16 ? { right: `${((24 - (franja.hasta + 1)) / 24) * 100}%` } : { left: `${(franja.desde / 24) * 100}%` }}
                >
                  franja pico
                </span>
              </div>
              <p className="text-[10px] text-gray-400">Hora del día, de 0 a 23 h. La línea oscura marca la franja de 3 horas con más datos.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-xs">
                <caption className="sr-only">Datos por hora del día, en hora de Argentina</caption>
                <thead>
                  <tr className="bg-gray-50 text-left text-[10px] uppercase tracking-wide text-gray-500">
                    <th scope="col" className="px-3 py-2">Hora</th>
                    <th scope="col" className="px-3 py-2 text-right">Datos</th>
                    <th scope="col" className="px-3 py-2 text-right">% del total</th>
                  </tr>
                </thead>
                <tbody>
                  {horas.map((n, h) => (
                    <tr key={h} className={`border-t border-gray-100 ${h >= franja.desde && h <= franja.hasta ? 'bg-red-50' : ''}`}>
                      <th scope="row" className="px-3 py-1.5 font-semibold text-gray-700 text-left">{hh(h)}:00 a {hh(h)}:59</th>
                      <td className="px-3 py-1.5 text-right text-gray-900">{n}</td>
                      <td className="px-3 py-1.5 text-right text-gray-500">{pct(n, total)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <button type="button" onClick={() => setTabla((v) => !v)} className="mt-2 text-[11px] font-semibold text-gray-500 underline hover:text-gray-800">
            {tabla ? 'Ver como gráfico' : 'Ver como tabla'}
          </button>
        </>
      )}
    </div>
  )
}
