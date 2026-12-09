// A qué hora entran los leads (pedido de Darío, 9-dic-2026): cuenta los datos por hora del día en hora de
// Argentina (no la del navegador: el panel se mira desde cualquier lugar) para ver los picos. Sin dependencias de
// servidor: lo usa el panel en el navegador y lo prueba scripts/probar-horarios.mts.

export const ZONA_HORARIA = 'America/Argentina/Buenos_Aires'

/** 'todos' = toda la semana; 'semana' = lunes a viernes; 'finde' = sábado y domingo */
export type Dias = 'todos' | 'semana' | 'finde'

// en-US a propósito: el nombre del día ("Sat", "Sun") es estable; en es-AR cambia según el navegador.
const formato = new Intl.DateTimeFormat('en-US', { timeZone: ZONA_HORARIA, hour: '2-digit', hourCycle: 'h23', weekday: 'short' })

/** Hora (0-23) y si es fin de semana, en hora de Argentina. null si la fecha no es válida. */
export function horaYDia(iso: string): { hora: number; finde: boolean } | null {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const partes = formato.formatToParts(d)
  const hora = Number(partes.find((p) => p.type === 'hour')?.value)
  const dia = partes.find((p) => p.type === 'weekday')?.value
  if (!Number.isInteger(hora) || hora < 0 || hora > 23 || !dia) return null
  return { hora, finde: dia === 'Sat' || dia === 'Sun' }
}

/** Cantidad de datos por hora (24 casilleros) y el total. `desdeMs`: solo los posteriores a ese instante (null = todos). */
export function contarPorHora(fechas: string[], opciones: { dias?: Dias; desdeMs?: number | null } = {}): { horas: number[]; total: number } {
  const { dias = 'todos', desdeMs = null } = opciones
  const horas = new Array<number>(24).fill(0)
  let total = 0
  for (const iso of fechas) {
    if (desdeMs !== null && new Date(iso).getTime() < desdeMs) continue
    const x = horaYDia(iso)
    if (!x) continue
    if (dias === 'semana' && x.finde) continue
    if (dias === 'finde' && !x.finde) continue
    horas[x.hora]++
    total++
  }
  return { horas, total }
}

/** La franja de `largo` horas seguidas (sin cruzar la medianoche) con más datos. Con empate gana la más temprana. */
export function mejorFranja(horas: number[], largo = 3): { desde: number; hasta: number; suma: number } {
  let mejor = { desde: 0, suma: -1 }
  for (let d = 0; d + largo <= 24; d++) {
    let suma = 0
    for (let i = d; i < d + largo; i++) suma += horas[i]
    if (suma > mejor.suma) mejor = { desde: d, suma }
  }
  return { desde: mejor.desde, hasta: mejor.desde + largo - 1, suma: mejor.suma }
}

/** Hora con más datos (la más temprana si hay empate) o null si no hay ninguno. */
export function horaPico(horas: number[]): number | null {
  let pico = -1
  let max = 0
  horas.forEach((n, h) => { if (n > max) { max = n; pico = h } })
  return pico >= 0 ? pico : null
}

export const pct = (n: number, total: number) => (total > 0 ? Math.round((n / total) * 100) : 0)
