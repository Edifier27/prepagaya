import aumentosOficialesJson from './aumentos-oficiales.json'

// 13-dic-2026: se sacó la serie cargada a mano (aumentos2026, proyección e
// inflación ene-jul); /aumentos usa solo el dato oficial de abajo.

export interface AumentoOficialPrepaga {
  nombre: string
  mediana: number
  minimo: number
  maximo: number
  declaradas: number[]
  filas: number
}
export interface AumentoOficialMes {
  label: string
  promedio: number
  prepagas: Record<string, AumentoOficialPrepaga>
}
export const AUMENTOS_OFICIALES = aumentosOficialesJson as unknown as {
  fuente: string
  fuenteUrl: string
  metodo: string
  generado: string
  meses: Record<string, AumentoOficialMes>
}

/** Último mes con dato oficial por prepaga (el más reciente publicado). */
export function ultimoMesOficial(): (AumentoOficialMes & { periodo: string }) | null {
  const periodos = Object.keys(AUMENTOS_OFICIALES.meses).sort()
  const ultimo = periodos[periodos.length - 1]
  return ultimo ? { periodo: ultimo, ...AUMENTOS_OFICIALES.meses[ultimo] } : null
}

// Archivo mensual /aumentos/[mes] (14-oct-2026): "octubre-2026" ↔ "202610".
const MESES_SLUG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const slugMesAumento = (periodo: string) => `${MESES_SLUG[Number(periodo.slice(4)) - 1]}-${periodo.slice(0, 4)}`
export function periodoDeSlugAumento(slug: string): string | null {
  const [mes, anio] = slug.split('-')
  const i = MESES_SLUG.indexOf(mes)
  return i >= 0 && /^\d{4}$/.test(anio ?? '') ? `${anio}${String(i + 1).padStart(2, '0')}` : null
}
/** Meses oficiales anteriores al actual (los que tienen página de archivo), del más nuevo al más viejo. */
export function mesesArchivoAumentos(): { periodo: string; slug: string; label: string; promedio: number }[] {
  const actual = ultimoMesOficial()?.periodo
  return Object.keys(AUMENTOS_OFICIALES.meses).sort().reverse().filter((p) => p !== actual)
    .map((p) => ({ periodo: p, slug: slugMesAumento(p), label: AUMENTOS_OFICIALES.meses[p].label, promedio: AUMENTOS_OFICIALES.meses[p].promedio }))
}
