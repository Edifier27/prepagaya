// Solo del lado del servidor (la usa app/api/precios): no importar desde client components.
import tarifasJson from '@/lib/data/tarifas-oficiales.json'
import { EDAD_MAX_INGRESO } from '@/lib/utils'
import { proporcionHijo, tarifaHijoPorIntegrante } from '@/lib/precios/tarifa-hijo'

// Motor de precios oficial (23-sep-2026, pedido de Darío: "un solo motor de
// precios"). Calcula el precio de lista de un plan para un grupo con la
// escala etaria PROPIA de cada prepaga — cada una declara sus rangos ante la
// SSSalud según su estrategia comercial (ej. OSDE deja de subir después de
// los 36; Swiss sube cada ~5 años) — en vez de la tabla genérica de
// multiplicadores que usaba el comparador.
//
// Fuente: lib/data/tarifas-oficiales.json (scripts/cuadros-sssalud/generar.py).
// Valores declarados SIN IVA: la modalidad directa (particular) lleva IVA
// 10,5%; el desregulado (derivando aportes) se devuelve tal cual declarado.
// Solo cubre los planes mapeados en generar.py; para el resto devuelve null
// y quien llama decide el fallback. Nunca inventa: si una zona no tiene
// región equivalente clara o una edad cae fuera de los rangos declarados,
// devuelve null.

type Banda = [desde: number, hasta: number, valor: number]
type TablaPlan = Record<string, { d?: Banda[]; r?: Banda[] }>

const DATOS = tarifasJson as unknown as {
  fuente: string
  iva: number
  periodoPorPrepaga: Record<string, number>
  tarifas: Record<string, Record<string, TablaPlan>>
}

export type Modalidad = 'directo' | 'desregulado'

// Zona del comparador (zonaKey de ComparadorWizard) → regiones candidatas de
// cada prepaga, en orden de preferencia. Solo lo que el nombre de la región
// declarada deja claro; 'otras' mezcla Patagonia con el norte, así que solo
// se mapea donde la prepaga tiene una región nacional única.
const INTERIOR = ['cordoba', 'santa-fe', 'mendoza', 'tucuman', 'entre-rios', 'salta', 'misiones', 'chaco', 'corrientes', 'jujuy']

function regionesDe(prepaga: string, zona: string): string[] {
  switch (prepaga) {
    case 'swiss-medical':
      if (zona === 'caba' || zona === 'buenos-aires') return ['AMBA']
      if (zona === 'buenos-aires-interior' || zona === 'santa-fe') return ['BsAs Interior - Santa Fe']
      if (zona === 'cordoba') return ['Cordoba']
      if (zona === 'salta' || zona === 'neuquen' || zona === 'rio-negro') return ['Patagonia - Salta']
      if (['mendoza', 'tucuman', 'entre-rios', 'misiones', 'chaco', 'corrientes', 'jujuy'].includes(zona)) return ['Interior pais']
      return []
    case 'osde':
      if (zona === 'caba' || zona === 'buenos-aires' || zona === 'buenos-aires-interior')
        return ['CABA, Provincia de Bs As y Ciudad de Viedma', 'Pais excepto region Patagonia']
      if (INTERIOR.includes(zona)) return ['Pais excepto Patagonia, Bs As y CABA', 'Pais excepto region Patagonia']
      return []
    case 'premedic': {
      const m: Record<string, string> = { caba: 'CAPITAL FEDERAL', 'buenos-aires': 'BUENOS AIRES', cordoba: 'CORDOBA', mendoza: 'MENDOZA', misiones: 'MISIONES', tucuman: 'TUCUMAN' }
      return m[zona] ? [m[zona]] : []
    }
    case 'medife': {
      const m: Record<string, string> = {
        caba: 'BUENOS AIRES', 'buenos-aires': 'BUENOS AIRES', 'buenos-aires-interior': 'BUENOS AIRES', cordoba: 'CORDOBA',
        'santa-fe': 'SANTA FE', mendoza: 'MENDOZA', tucuman: 'TUCUMAN', 'entre-rios': 'ENTRE RIOS', salta: 'SALTA',
        neuquen: 'NEUQUEN', misiones: 'MISIONES', chaco: 'CHACO', corrientes: 'CORRIENTES', 'rio-negro': 'RIO NEGRO', jujuy: 'JUJUY',
      }
      return m[zona] ? [`PROVINCIA DE ${m[zona]}`] : []
    }
    case 'galeno':
      return ['Pais']
    case 'sancor-salud': {
      const propias: Record<string, string> = { 'entre-rios': 'ENTRE RIOS', salta: 'SALTA', tucuman: 'TUCUMAN', neuquen: 'NEUQUEN', 'rio-negro': 'RIO NEGRO' }
      if (propias[zona]) return [propias[zona]]
      if (zona === 'buenos-aires-interior' || zona === 'santa-fe') return [] // varias listas según la ciudad
      if (zona === 'caba' || zona === 'buenos-aires' || INTERIOR.includes(zona)) return ['GENERAL']
      return []
    }
    case 'prevencion-salud': {
      // Regiones declaradas por provincia (Córdoba y Santa Fe se parten por
      // departamento → sin dato; la provincia de Buenos Aires no figura).
      const R: Record<string, string> = {
        caba: 'CABA, SAN JUAN, SAN LUIS, SANTA FE (ROSARIO Y DPTOS SAN LORENZO, CASEROS, CASTELLANOS, GRAL LOPEZ Y CONSTITUCION) Y CORDOBA (SOLO DPTOS RIO CUARTO, MARCOS JUAREZ, GRAL ROCA Y LABOULAYE)',
        corrientes: 'CORRIENTES, LA RIOJA, CATAMARCA, SGO DEL ESTERO Y CORDOBA (EXCLUYE DPTOS RIO CUARTO, MARCOS JUAREZ, GRAL ROCA Y LABOULAYE)',
        mendoza: 'LA PAMPA, ENTRE RIOS, MENDOZA Y STA FE (EXCLUYE ROSARIO Y DPTOS SAN LORENZO, CASEROS, CASTELLANOS, GRAL LOPEZ Y CONSTITUCION)',
        'entre-rios': 'LA PAMPA, ENTRE RIOS, MENDOZA Y STA FE (EXCLUYE ROSARIO Y DPTOS SAN LORENZO, CASEROS, CASTELLANOS, GRAL LOPEZ Y CONSTITUCION)',
        neuquen: 'RIO NEGRO, NEUQUEN, CHUBUT, SANTA CRUZ, TIERRA DEL FUEGO',
        'rio-negro': 'RIO NEGRO, NEUQUEN, CHUBUT, SANTA CRUZ, TIERRA DEL FUEGO',
        salta: 'SALTA, JUJUY, TUCUMAN, MISIONES, CHACO, FORMOSA', jujuy: 'SALTA, JUJUY, TUCUMAN, MISIONES, CHACO, FORMOSA',
        tucuman: 'SALTA, JUJUY, TUCUMAN, MISIONES, CHACO, FORMOSA', misiones: 'SALTA, JUJUY, TUCUMAN, MISIONES, CHACO, FORMOSA',
        chaco: 'SALTA, JUJUY, TUCUMAN, MISIONES, CHACO, FORMOSA',
      }
      return R[zona] ? [R[zona]] : []
    }
    case 'avalian':
      // No declara regiones geográficas sino listas; se usa la base.
      return ['Avalian']
    default:
      return []
  }
}

function valorParaEdad(bandas: Banda[] | undefined, edad: number): number | null {
  const b = bandas?.find(([desde, hasta]) => desde <= edad && edad <= hasta)
  return b ? b[2] : null
}

export interface PrecioGrupo {
  total: number
  porPersona: { edad: number; precio: number }[]
  region: string
  periodo: number
}

/** Precio de lista mensual de un plan para un grupo (edad de cada integrante). */
export function precioGrupo(
  prepaga: string,
  plan: string,
  edades: number[],
  zona: string,
  modalidad: Modalidad = 'directo',
): PrecioGrupo | null {
  // Sin precios de 66 años en adelante: el plan integral se contrata hasta los 65 años y 11 meses
  if (edades.some((e) => e > EDAD_MAX_INGRESO)) return null
  const tabla = DATOS.tarifas[prepaga]?.[plan]
  if (!tabla || edades.length === 0) return null
  const clave = modalidad === 'directo' ? 'd' : 'r'
  const factor = modalidad === 'directo' ? DATOS.iva : 1
  for (const region of regionesDe(prepaga, zona)) {
    const bandas = tabla[region]?.[clave]
    if (!bandas) continue
    // Tarifa de hijo de la lista comercial (hoy solo Swiss, ver tarifa-hijo.ts):
    // los hijos menores de 21 pagan una proporción del adulto de la primera franja
    const prop = proporcionHijo(prepaga, plan, modalidad)
    const tarifas = prop ? tarifaHijoPorIntegrante(edades) : []
    const primeraFranja = valorParaEdad(bandas, 0)
    const porPersona: { edad: number; precio: number }[] = []
    for (const [i, edad] of edades.entries()) {
      const v = valorParaEdad(bandas, edad)
      if (v === null) return null // edad fuera de los rangos declarados: sin dato
      const t = tarifas[i]
      porPersona.push({ edad, precio: Math.round((prop && t && primeraFranja ? primeraFranja * prop[t] : v) * factor) })
    }
    return { total: porPersona.reduce((s, p) => s + p.precio, 0), porPersona, region, periodo: DATOS.periodoPorPrepaga[prepaga] }
  }
  return null
}

/** Todos los planes con precio oficial para ese grupo y zona: { "prepaga/plan": total }. */
export function preciosParaGrupo(edades: number[], zona: string, modalidad: Modalidad = 'directo'): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [prepaga, planes] of Object.entries(DATOS.tarifas)) {
    for (const plan of Object.keys(planes)) {
      const r = precioGrupo(prepaga, plan, edades, zona, modalidad)
      if (r) out[`${prepaga}/${plan}`] = r.total
    }
  }
  return out
}

// Zonas del comparador con su nombre, en el orden en que se muestran
const ZONAS: [string, string][] = [
  ['caba', 'CABA'], ['buenos-aires', 'GBA'], ['buenos-aires-interior', 'Interior de Buenos Aires'], ['cordoba', 'Córdoba'],
  ['santa-fe', 'Santa Fe'], ['mendoza', 'Mendoza'], ['tucuman', 'Tucumán'], ['entre-rios', 'Entre Ríos'], ['salta', 'Salta'],
  ['neuquen', 'Neuquén'], ['rio-negro', 'Río Negro'], ['misiones', 'Misiones'], ['chaco', 'Chaco'], ['corrientes', 'Corrientes'], ['jujuy', 'Jujuy'],
]

/**
 * Precio de lista (directo, con IVA) de un plan a una edad en cada región
 * que declara la prepaga, con las zonas que caen en cada una — para la
 * tabla "precio por zona" de las páginas de plan (28-sep-2026). Vacío si la
 * prepaga declara una sola región o no hay cuadro.
 */
export function preciosPorRegion(prepaga: string, plan: string, edad = 30): { region: string; zonas: string[]; precio: number }[] {
  const tabla = DATOS.tarifas[prepaga]?.[plan]
  if (!tabla) return []
  const out = new Map<string, { region: string; zonas: string[]; precio: number }>()
  for (const [zona, nombre] of ZONAS) {
    const region = regionesDe(prepaga, zona).find((r) => tabla[r]?.d?.length)
    if (!region) continue
    const v = valorParaEdad(tabla[region].d, edad)
    if (v === null) continue
    const fila = out.get(region) ?? { region, zonas: [], precio: Math.round(v * DATOS.iva) }
    fila.zonas.push(nombre)
    out.set(region, fila)
  }
  return out.size > 1 ? [...out.values()] : []
}

export const FUENTE_PRECIOS = DATOS.fuente

/** Planes con cuadro oficial, por prepaga, y el período del cuadro (AAAAMM). */
export function planesConTarifa(): Record<string, { planes: string[]; periodo: number }> {
  return Object.fromEntries(Object.entries(DATOS.tarifas).map(([prepaga, planes]) => [prepaga, { planes: Object.keys(planes), periodo: DATOS.periodoPorPrepaga[prepaga] }]))
}

/**
 * Escala de precio por edad de un plan (modalidad directa, con IVA) en la
 * región equivalente a la zona dada — para las tablas "precio por edad" de
 * las páginas de plan. null si el plan no tiene cuadro oficial.
 */
export function escalaPorEdad(prepaga: string, plan: string, zona = 'caba'): { region: string; periodo: number; rangos: { desde: number; hasta: number; precio: number }[] } | null {
  const tabla = DATOS.tarifas[prepaga]?.[plan]
  if (!tabla) return null
  for (const region of regionesDe(prepaga, zona)) {
    const bandas = tabla[region]?.d
    if (!bandas?.length) continue
    // Hasta EDAD_MAX_INGRESO: la última franja del cuadro ("61 a 100") se
    // muestra como "61 a 65" y las que empiezan después no se muestran
    return {
      region,
      periodo: DATOS.periodoPorPrepaga[prepaga],
      rangos: bandas
        .filter(([desde]) => desde <= EDAD_MAX_INGRESO)
        .map(([desde, hasta, valor]) => ({ desde, hasta: Math.min(hasta, EDAD_MAX_INGRESO), precio: Math.round(valor * DATOS.iva) })),
    }
  }
  return null
}
