import { normalizarTexto, type PlanCartilla } from '@/lib/cartilla-zonas-geo'
import { CARTILLAS, textoFecha, type CentroCartilla } from './cartilla-zonas'
import { nucleoNombre } from './cartilla-zonas/cruce'

// Páginas "¿Qué prepagas atienden en el Hospital X?" (23-sep-2026). La
// competencia las escribe a mano; acá salen SOLO de las cartillas oficiales
// que ya bajamos (lib/data/cartilla-zonas): qué prepaga lo tiene, desde qué
// plan, para internación y guardia. Si una prepaga no aparece, no afirmamos
// que no lo tenga (puede figurar con otro nombre): simplemente no se lista.

/** Fecha en que se cruzaron las cartillas oficiales (actualizar al re-bajarlas) */
export const SANATORIOS_ACTUALIZADO = '2026-09-23'

export interface SanatorioSEO {
  slug: string
  nombre: string
  /** Palabras que tienen que estar TODAS en el nombre del centro (normalizado) */
  claves: string[]
  /** Si el nombre tiene alguna de estas palabras, no es este sanatorio */
  excluir?: string[]
  /** Interior (23-sep-2026): se buscan zonas cuyo nombre contenga este texto
   *  normalizado (ej. 'rosario'). Sin ciudad = CABA y GBA. */
  ciudad?: string
  /** Cómo se muestra la ciudad: "Rosario", "Córdoba"... */
  ciudadNombre?: string
  /** Especialidad por la que se lo busca (solo si es su especialidad
   *  institucional: lo dice su nombre o es un instituto monotemático) */
  especialidad?: Especialidad
}

export const ESPECIALIDADES = ['Cardiología', 'Neurología', 'Oncología', 'Traumatología', 'Maternidad', 'Pediatría'] as const
export type Especialidad = (typeof ESPECIALIDADES)[number]

export const SANATORIOS_SEO: SanatorioSEO[] = [
  { slug: 'hospital-italiano', nombre: 'Hospital Italiano', claves: ['italiano'], excluir: ['plata', 'rosario', 'cordoba', 'mendoza'] },
  { slug: 'hospital-aleman', nombre: 'Hospital Alemán', claves: ['aleman'] },
  { slug: 'hospital-britanico', nombre: 'Hospital Británico', claves: ['britanico'] },
  { slug: 'hospital-austral', nombre: 'Hospital Universitario Austral', claves: ['austral'] },
  { slug: 'fleni', nombre: 'FLENI', claves: ['fleni'], especialidad: 'Neurología' },
  { slug: 'fundacion-favaloro', nombre: 'Hospital Universitario Fundación Favaloro', claves: ['favaloro'], especialidad: 'Cardiología' },
  { slug: 'sanatorio-otamendi', nombre: 'Sanatorio Otamendi', claves: ['otamendi'] },
  { slug: 'sanatorio-mater-dei', nombre: 'Sanatorio Mater Dei', claves: ['mater', 'dei'] },
  { slug: 'sanatorio-guemes', nombre: 'Sanatorio Güemes', claves: ['guemes'] },
  { slug: 'sanatorio-de-la-trinidad', nombre: 'Sanatorio de la Trinidad', claves: ['trinidad'] },
  { slug: 'sanatorio-finochietto', nombre: 'Sanatorio Finochietto', claves: ['finochietto'] },
  { slug: 'clinica-suizo-argentina', nombre: 'Clínica y Maternidad Suizo Argentina', claves: ['suizo'], especialidad: 'Maternidad' },
  { slug: 'sanatorio-anchorena', nombre: 'Sanatorio Anchorena', claves: ['anchorena'] },
  { slug: 'sanatorio-los-arcos', nombre: 'Sanatorio Los Arcos', claves: ['arcos'] },
  { slug: 'clinica-bazterrica', nombre: 'Clínica Bazterrica', claves: ['bazterrica'] },
  { slug: 'sanatorio-agote', nombre: 'Sanatorio Agote', claves: ['agote'] },
  { slug: 'instituto-alexander-fleming', nombre: 'Instituto Alexander Fleming', claves: ['fleming'], excluir: ['trinidad'], especialidad: 'Oncología' },
  { slug: 'hospital-cemic', nombre: 'Hospital Universitario CEMIC', claves: ['cemic'] },
  { slug: 'sanatorio-las-lomas', nombre: 'Sanatorio Las Lomas', claves: ['lomas'], excluir: ['zamora', 'policl', 'ojos', 'odontolog', 'centro', 'mirador'] },
  // AMBA, 3-oct-2026: los que figuran en 2 o más cartillas oficiales
  // (cruce de lib/data/cartilla-zonas con las claves de abajo)
  { slug: 'instituto-cardiovascular-de-buenos-aires', nombre: 'ICBA Instituto Cardiovascular de Buenos Aires', claves: ['cardiovascular'], especialidad: 'Cardiología' },
  { slug: 'instituto-dupuytren', nombre: 'Instituto Dupuytren', claves: ['dupuytren'], especialidad: 'Traumatología' },
  { slug: 'sanatorio-san-lucas', nombre: 'Sanatorio San Lucas', claves: ['san', 'lucas'] },
  // 11-dic-2026: propio de Swiss (confirmado por Darío). Figura en Swiss ("Sanatorio Nordelta") y OSDE
  // ("Sanatorio Swiss Medical Nordelta"), Av. de los Lagos 2485. El "Centro Medico Nordelta" de Avalian es otro lugar.
  { slug: 'sanatorio-nordelta', nombre: 'Sanatorio Nordelta', claves: ['nordelta'], excluir: ['centro'] },
  { slug: 'clinica-santa-isabel', nombre: 'Clínica Santa Isabel', claves: ['santa', 'isabel'] },
  { slug: 'sanatorio-de-la-providencia', nombre: 'Sanatorio de la Providencia', claves: ['providencia'] },
  { slug: 'clinica-la-sagrada-familia', nombre: 'Clínica La Sagrada Familia', claves: ['sagrada', 'familia'] },
  { slug: 'clinica-adventista-belgrano', nombre: 'Clínica Adventista Belgrano', claves: ['adventista'] },
  { slug: 'clinica-san-camilo', nombre: 'Clínica San Camilo', claves: ['camilo'] },
  { slug: 'sanatorio-colegiales', nombre: 'Sanatorio Colegiales', claves: ['colegiales'] },
  { slug: 'hospital-sirio-libanes', nombre: 'Hospital Sirio Libanés', claves: ['sirio'] },
  { slug: 'clinica-zabala', nombre: 'Clínica Zabala', claves: ['zabala'] },
  { slug: 'clinica-olivos', nombre: 'Clínica Olivos', claves: ['olivos'], excluir: ['sanatorio'] },
  { slug: 'sanatorio-juncal', nombre: 'Sanatorio Juncal', claves: ['juncal'] },
  { slug: 'sanatorio-modelo-quilmes', nombre: 'Sanatorio Modelo Quilmes', claves: ['modelo', 'quilmes'] },
  // Chats del CRM (3-nov-2026): "que tenga Clínica Modelo y/o Trinidad de Quilmes"
  { slug: 'sanatorio-de-la-trinidad-quilmes', nombre: 'Sanatorio de la Trinidad Quilmes', claves: ['trinidad', 'quilmes'] },
  { slug: 'sanatorio-bernal', nombre: 'Sanatorio Bernal', claves: ['bernal'] },
  { slug: 'sanatorio-itoiz', nombre: 'Sanatorio Itoiz', claves: ['itoiz'] },
  // 28-nov-2026 (Darío): zona sur. IMA está en las cartillas; Espora, en la de Sancor y en Swiss según el asesor
  { slug: 'clinica-ima', nombre: 'Clínica IMA (Adrogué)', claves: ['ima'] },
  { slug: 'clinica-espora', nombre: 'Clínica Espora', claves: ['espora'] },
  { slug: 'clinica-bessone', nombre: 'Clínica Bessone', claves: ['bessone'] },
  // Interior: los que figuran en 3 o más cartillas oficiales de su ciudad
  { slug: 'sanatorio-allende', nombre: 'Sanatorio Allende', claves: ['allende'], excluir: ['transito', 'caceres'], ciudad: 'cordoba', ciudadNombre: 'Córdoba' },
  { slug: 'clinica-reina-fabiola', nombre: 'Clínica Universitaria Reina Fabiola', claves: ['reina', 'fabiola'], ciudad: 'cordoba', ciudadNombre: 'Córdoba' },
  { slug: 'sanatorio-del-salvador', nombre: 'Sanatorio del Salvador', claves: ['salvador'], ciudad: 'cordoba', ciudadNombre: 'Córdoba' },
  { slug: 'instituto-modelo-de-cardiologia', nombre: 'Instituto Modelo de Cardiología', claves: ['modelo', 'cardiologia'], ciudad: 'cordoba', ciudadNombre: 'Córdoba', especialidad: 'Cardiología' },
  { slug: 'sanatorio-britanico-rosario', nombre: 'Sanatorio Británico de Rosario', claves: ['britanico'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'sanatorio-parque-rosario', nombre: 'Sanatorio Parque de Rosario', claves: ['parque'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'sanatorio-de-la-mujer-rosario', nombre: 'Sanatorio de la Mujer (Rosario)', claves: ['mujer'], ciudad: 'rosario', ciudadNombre: 'Rosario', especialidad: 'Maternidad' },
  { slug: 'hospital-espanol-rosario', nombre: 'Hospital Español de Rosario', claves: ['espanol'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'sanatorio-americano-rosario', nombre: 'Sanatorio Americano (Rosario)', claves: ['americano'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'centro-medico-ipam', nombre: 'Centro Médico IPAM (Rosario)', claves: ['ipam'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'instituto-cardiovascular-de-rosario', nombre: 'Instituto Cardiovascular de Rosario', claves: ['cardiovascular'], ciudad: 'rosario', ciudadNombre: 'Rosario', especialidad: 'Cardiología' },
  { slug: 'hospital-italiano-garibaldi-rosario', nombre: 'Hospital Italiano Garibaldi (Rosario)', claves: ['italiano'], excluir: ['sanatorio'], ciudad: 'rosario', ciudadNombre: 'Rosario' },
  { slug: 'maternidad-orono', nombre: 'Maternidad Oroño', claves: ['maternidad', 'orono'], ciudad: 'rosario', ciudadNombre: 'Rosario', especialidad: 'Maternidad' },
  { slug: 'go-sanatorio-funes', nombre: 'GO Sanatorio Funes', claves: ['go', 'funes'], excluir: ['dean'], ciudad: 'funes', ciudadNombre: 'Funes' },
  { slug: 'sanatorio-de-ninos-rosario', nombre: 'Sanatorio de Niños (Rosario)', claves: ['ninos'], excluir: ['vilela'], ciudad: 'rosario', ciudadNombre: 'Rosario', especialidad: 'Pediatría' },
  { slug: 'clinica-de-cuyo', nombre: 'Clínica de Cuyo', claves: ['cuyo'], excluir: ['oftalmologico'], ciudad: 'mendoza', ciudadNombre: 'Mendoza' },
  { slug: 'clinica-mayo-tucuman', nombre: 'Clínica Mayo (Tucumán)', claves: ['mayo'], excluir: ['sanatorio'], ciudad: 'tucuman', ciudadNombre: 'Tucumán' },
  { slug: 'sanatorio-del-norte-tucuman', nombre: 'Sanatorio del Norte (Tucumán)', claves: ['norte'], ciudad: 'tucuman', ciudadNombre: 'Tucumán' },
  { slug: 'hospital-italiano-la-plata', nombre: 'Hospital Italiano de La Plata', claves: ['italiano', 'plata'], ciudad: 'plata', ciudadNombre: 'La Plata' },
  { slug: 'instituto-medico-platense', nombre: 'Instituto Médico Platense', claves: ['platense'], ciudad: 'plata', ciudadNombre: 'La Plata' },
  { slug: 'clinica-colon-mar-del-plata', nombre: 'Clínica y Maternidad Colón (Mar del Plata)', claves: ['colon'], ciudad: 'mar del plata', ciudadNombre: 'Mar del Plata', especialidad: 'Maternidad' },
  { slug: 'hospital-regional-espanol-bahia-blanca', nombre: 'Hospital Regional Español (Bahía Blanca)', claves: ['regional', 'espanol'], ciudad: 'bahia blanca', ciudadNombre: 'Bahía Blanca' },
  { slug: 'hospital-privado-del-sur', nombre: 'Hospital Privado del Sur (Bahía Blanca)', claves: ['privado', 'sur'], excluir: ['italiano'], ciudad: 'bahia blanca', ciudadNombre: 'Bahía Blanca' },
  { slug: 'sanatorio-altos-de-salta', nombre: 'Sanatorio Altos de Salta', claves: ['altos', 'salta'], ciudad: 'salta', ciudadNombre: 'Salta' },
  { slug: 'sanatorio-tandil', nombre: 'Sanatorio Tandil', claves: ['tandil'], excluir: ['chacabuco', 'agremiacion'], ciudad: 'tandil', ciudadNombre: 'Tandil' },
]

export interface PrepagaEnSanatorio {
  prepagaSlug: string
  prepagaNombre: string
  /** Plan más bajo (según la escalera de la prepaga) que lo incluye para internación */
  desde: PlanCartilla | null
  internacion: PlanCartilla[]
  guardia: PlanCartilla[]
  sedes: { nombre: string; direccion: string | null; zona: string }[]
  fuenteUrl: string
  fecha: string
  /** Dato de nuestro asesor oficial, cuando el buscador relevado no lo mostraba */
  asesor?: string
}

const esAmba = (s: string) => s === 'caba' || s.startsWith('gba-')

function coincide(s: SanatorioSEO, c: CentroCartilla): boolean {
  const palabras = nucleoNombre(c.nombre)
  const texto = normalizarTexto(c.nombre)
  if (s.excluir?.some((x) => texto.includes(x))) return false
  return s.claves.every((k) => palabras.includes(k))
}

// Sanatorios que la prepaga cubre según nuestro asesor oficial (Darío,
// 28-nov-2026) y que el buscador oficial de Swiss relevado el 22-sep no
// mostraba. todos: desde el plan más bajo (todos los planes: el S1 comparte
// cartilla con el SMG02); si no, cubierto sin el plan confirmado.
export const ASESOR_FECHA = '28 de noviembre de 2026'
const ALTAS_ASESOR: Record<string, { prepagaSlug: string; todos: boolean }[]> = {
  'sanatorio-anchorena': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'sanatorio-colegiales': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'hospital-sirio-libanes': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'sanatorio-bernal': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'sanatorio-itoiz': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'clinica-espora': [{ prepagaSlug: 'swiss-medical', todos: true }],
  // Grupo Oroño (Rosario), de Swiss Medical y Chicago Capital desde nov-2026
  'maternidad-orono': [{ prepagaSlug: 'swiss-medical', todos: true }],
  'go-sanatorio-funes': [{ prepagaSlug: 'swiss-medical', todos: true }],
}
/** Sin convenio según nuestro asesor oficial (Darío, 28-nov-2026) */
export const SIN_CONVENIO: Record<string, string[]> = {
  'clinica-bazterrica': ['swiss-medical'],
}

const cache = new Map<string, PrepagaEnSanatorio[]>()

export function prepagasEnSanatorio(slug: string): PrepagaEnSanatorio[] {
  const hit = cache.get(slug)
  if (hit) return hit
  const s = SANATORIOS_SEO.find((x) => x.slug === slug)
  if (!s) return []
  const out: PrepagaEnSanatorio[] = []
  for (const cart of Object.values(CARTILLAS)) {
    const internacion = new Set<string>()
    const guardia = new Set<string>()
    const sedes: PrepagaEnSanatorio['sedes'] = []
    for (const z of cart.zonas) {
      if (s.ciudad ? !normalizarTexto(z.nombre).includes(s.ciudad) : !esAmba(z.slug)) continue
      for (const c of z.centros) {
        if (!coincide(s, c)) continue
        c.internacion.forEach((p) => internacion.add(p))
        c.guardia.forEach((p) => guardia.add(p))
        const direccion = c.sedes[0]?.direccion ?? null
        if (!sedes.some((x) => x.nombre === c.nombre && x.direccion === direccion)) sedes.push({ nombre: c.nombre, direccion, zona: z.nombre })
      }
    }
    if (!internacion.size && !guardia.size) continue
    const orden = (ids: Set<string>) => {
      const enEscalera = cart.escalera.filter((id) => ids.has(id))
      const resto = [...ids].filter((id) => !cart.escalera.includes(id))
      return [...enEscalera, ...resto].map((id) => cart.planes.find((p) => p.id === id)).filter((p): p is PlanCartilla => Boolean(p))
    }
    const planesInternacion = orden(internacion)
    out.push({
      prepagaSlug: cart.prepagaSlug,
      prepagaNombre: cart.prepagaNombre,
      desde: planesInternacion[0] ?? null,
      internacion: planesInternacion,
      guardia: orden(guardia),
      sedes: sedes.slice(0, 6),
      fuenteUrl: cart.fuenteUrl,
      fecha: textoFecha(cart),
    })
  }
  for (const alta of ALTAS_ASESOR[slug] ?? []) {
    const cart = Object.values(CARTILLAS).find((c) => c.prepagaSlug === alta.prepagaSlug)
    if (!cart || out.some((x) => x.prepagaSlug === alta.prepagaSlug)) continue
    const todos = alta.todos ? cart.escalera.map((id) => cart.planes.find((p) => p.id === id)).filter((p): p is PlanCartilla => Boolean(p)) : []
    out.push({
      prepagaSlug: cart.prepagaSlug,
      prepagaNombre: cart.prepagaNombre,
      desde: todos[0] ?? null,
      internacion: todos,
      guardia: [],
      sedes: [],
      fuenteUrl: cart.fuenteUrl,
      fecha: `dato de nuestro asesor oficial de ${cart.prepagaNombre}, ${ASESOR_FECHA}`,
      asesor: `nuestro asesor oficial de ${cart.prepagaNombre} (${ASESOR_FECHA})`,
    })
  }
  cache.set(slug, out)
  return out
}

/** Se publica si figura en al menos 2 cartillas oficiales, o si lo confirmó
 *  nuestro asesor oficial (28-nov-2026: Maternidad Oroño y GO Funes, de Swiss). */
export function sanatorioPublicable(slug: string): boolean {
  const l = prepagasEnSanatorio(slug)
  return l.length >= 2 || l.some((p) => p.asesor)
}

export function sanatoriosPublicables(): SanatorioSEO[] {
  return SANATORIOS_SEO.filter((s) => sanatorioPublicable(s.slug))
}
