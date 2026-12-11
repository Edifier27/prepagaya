import swiss from './cartilla-zonas/swiss-medical-especialidades.json'
import type { ZonaEspecialidades } from './cartilla-zonas/especialidades'

// Swiss Medical Center (= SMG Center, confirmado por Darío el 11-dic-2026).
// Pedido de Darío: una página por sede con sus especialidades. La gente busca
// por sede ("swiss medical center barrio norte", "… olivos"), no por especialidad
// (docs/seo/swiss-medical-center-2026-12-11.md).
//
// Todo sale del buscador oficial de cartilla de Swiss Medical (bajado el 2-nov-2026,
// swiss-medical-especialidades.json): centros con la nota "Centro propio de Swiss
// Medical" cuyo nombre empieza con "Centro Médico". Esa descarga cubre solo algunas
// especialidades, así que la lista por sede es parcial: se dice en la página.
// Nada a mano salvo el slug, el nombre comercial, el barrio y el sanatorio de Swiss
// que queda a la vuelta (dirección de la misma cartilla).

export interface UbicacionSMC {
  /** Nombre tal cual figura en la cartilla oficial */
  nombreCartilla: string
  direccion: string
  localidad: string
  tel: string | null
  turnoDigital: boolean
  lat: number | null
  lon: number | null
  especialidades: string[]
}

export interface SedeSMC {
  slug: string
  /** "Swiss Medical Center Barrio Norte" */
  nombre: string
  /** Barrio o ciudad para el título */
  lugar: string
  /** Una, salvo Microcentro (dos sedes: una sola URL para la búsqueda "microcentro") */
  ubicaciones: UbicacionSMC[]
  /** Unión de las especialidades de sus ubicaciones */
  especialidades: string[]
  planes: string[]
  zona: string
  /** Sanatorio propio de Swiss cercano, con página en /sanatorios */
  sanatorioCercano?: { slug: string; nombre: string; nota: string }
  /** Otras búsquedas con que se la conoce (autocompletado de Google) */
  alias: string[]
}

// Orden = demanda en el autocompletado de Google (11-dic-2026), de más a menos.
const SEDES_META: { slug: string; nombreCartilla: string[]; lugar: string; alias: string[]; sanatorioCercano?: SedeSMC['sanatorioCercano'] }[] = [
  { slug: 'barrio-norte', nombreCartilla: ['Centro Médico Barrio Norte'], lugar: 'Barrio Norte', alias: ['Pueyrredón'],
    sanatorioCercano: { slug: 'clinica-suizo-argentina', nombre: 'Clínica y Maternidad Suizo Argentina', nota: 'en la misma cuadra, Av. Pueyrredón 1461' } },
  { slug: 'olivos', nombreCartilla: ['Centro Médico Olivos'], lugar: 'Olivos', alias: ['Vicente López', 'Maipú'],
    sanatorioCercano: { slug: 'clinica-olivos', nombre: 'Clínica Olivos', nota: 'es otro lugar: Arenales 1517, Florida' } },
  { slug: 'recoleta', nombreCartilla: ['Centro Médico Recoleta'], lugar: 'Recoleta', alias: ['Larrea'] },
  { slug: 'lomas-de-zamora', nombreCartilla: ['Centro Médico LOMAS'], lugar: 'Lomas de Zamora', alias: ['Lomas'] },
  { slug: 'dot', nombreCartilla: ['Centro Médico DOT Baires'], lugar: 'DOT Baires', alias: ['Saavedra', 'DOT'] },
  { slug: 'los-arcos', nombreCartilla: ['Centro Médico los ARCOS'], lugar: 'Los Arcos', alias: ['Guatemala', 'Palermo'],
    sanatorioCercano: { slug: 'sanatorio-los-arcos', nombre: 'Sanatorio Los Arcos', nota: 'es otro lugar: Av. Juan B. Justo 909, donde está la internación' } },
  { slug: 'almagro', nombreCartilla: ['Centro Médico Almagro'], lugar: 'Almagro', alias: ['Pringles'] },
  { slug: 'microcentro', nombreCartilla: ['Centro Médico Microcentro SEDE 25 de MAYO', 'Centro Médico Microcentro SEDE Sarmiento'], lugar: 'Microcentro', alias: ['25 de Mayo', 'Sarmiento'] },
  { slug: 'campana', nombreCartilla: ['Centro Médico Campana'], lugar: 'Campana', alias: [] },
  { slug: 'salta', nombreCartilla: ['Centro Médico SALTA'], lugar: 'Salta', alias: [],
    sanatorioCercano: { slug: 'sanatorio-altos-de-salta', nombre: 'Sanatorio Altos de Salta', nota: 'la internación de Swiss en Salta, Laprida 145' } },
  { slug: 'alto-avellaneda', nombreCartilla: ['Centro Médico ALTO Avellaneda'], lugar: 'Alto Avellaneda', alias: ['Avellaneda'] },
  { slug: 'barrio-parque', nombreCartilla: ['Centro Médico Barrio Parque'], lugar: 'Barrio Parque', alias: ['Palermo Chico', 'San Martín de Tours'] },
  { slug: 'berazategui', nombreCartilla: ['Centro Médico Berazategui'], lugar: 'Berazategui', alias: [] },
  { slug: 'tortuguitas', nombreCartilla: ['Centro Médico Tortuguitas'], lugar: 'Tortuguitas', alias: ['TOM'] },
]

const data = swiss as unknown as { fuente: string; vigencia: string[]; especialidades: string[]; zonas: ZonaEspecialidades[] }

export const SMC_FUENTE = {
  texto: 'Buscador oficial de cartilla de Swiss Medical',
  url: 'https://www.swissmedical.com.ar/prepagaclientes/cartilla',
  vigencia: data.vigencia[data.vigencia.length - 1] ?? '',
}

/** Especialidades que relevamos de la cartilla (las únicas que podemos afirmar por sede). */
export const SMC_ESPECIALIDADES_RELEVADAS = data.especialidades

function ubicacion(nombreCartilla: string): UbicacionSMC | null {
  const esp = new Set<string>()
  let sede: { direccion: string | null; localidad: string | null; tel: string | null; turnoDigital: boolean; lat: number | null; lon: number | null } | undefined
  for (const z of data.zonas) {
    for (const [e, d] of Object.entries(z.especialidades)) {
      for (const c of d.centros) {
        if (c.nombre !== nombreCartilla || !c.notas.some((n) => /propio/i.test(n))) continue
        esp.add(e)
        sede ??= c.sedes[0]
      }
    }
  }
  if (!sede?.direccion) return null
  return {
    nombreCartilla,
    direccion: sede.direccion,
    localidad: sede.localidad ?? '',
    tel: sede.tel,
    turnoDigital: sede.turnoDigital,
    lat: sede.lat,
    lon: sede.lon,
    especialidades: data.especialidades.filter((e) => esp.has(e)),
  }
}

function construir(): SedeSMC[] {
  const out: SedeSMC[] = []
  for (const m of SEDES_META) {
    const ubicaciones = m.nombreCartilla.map(ubicacion).filter((u): u is UbicacionSMC => Boolean(u))
    if (ubicaciones.length === 0) continue
    const esp = new Set(ubicaciones.flatMap((u) => u.especialidades))
    const planes = new Set<string>()
    let zona = ''
    for (const z of data.zonas) for (const d of Object.values(z.especialidades)) for (const c of d.centros) {
      if (!m.nombreCartilla.includes(c.nombre)) continue
      c.planes.forEach((p) => planes.add(p))
      zona ||= z.nombre
    }
    out.push({
      slug: m.slug,
      nombre: `Swiss Medical Center ${m.lugar}`,
      lugar: m.lugar,
      ubicaciones,
      especialidades: data.especialidades.filter((e) => esp.has(e)),
      planes: [...planes].sort(),
      zona,
      sanatorioCercano: m.sanatorioCercano,
      alias: m.alias,
    })
  }
  return out
}

export const SEDES_SMC: SedeSMC[] = construir()

export function getSedeSMC(slug: string): SedeSMC | undefined {
  return SEDES_SMC.find((s) => s.slug === slug)
}

/** Especialidades que aparecen en al menos una sede (columnas de la tabla). */
export function especialidadesEnSedes(): string[] {
  return SMC_ESPECIALIDADES_RELEVADAS.filter((e) => SEDES_SMC.some((s) => s.especialidades.includes(e)))
}

/** El centro virtual figura en la cartilla, pero no tiene dirección: va en el hub, sin página. */
export const SMC_VIRTUAL_ESPECIALIDADES: string[] = (() => {
  const esp = new Set<string>()
  for (const z of data.zonas) for (const [e, d] of Object.entries(z.especialidades)) for (const c of d.centros) if (c.nombre === 'Centro Médico Virtual') esp.add(e)
  return data.especialidades.filter((e) => esp.has(e))
})()

/** Sede de Swiss Medical Center que enlaza desde la página de un sanatorio propio. */
export function sedesCercaDeSanatorio(sanatorioSlug: string): SedeSMC[] {
  return SEDES_SMC.filter((s) => s.sanatorioCercano?.slug === sanatorioSlug)
}
