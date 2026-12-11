// Centros odontológicos de Swiss Medical (11-dic-2026). Datos copiados por Darío
// con Claude in Chrome de las páginas oficiales de swissmedical.com.ar/clinewsite/cma/
// (desde acá la web devolvía "Mantenimiento"). Lista = menú "Centros odontológicos"
// de esa sección (8 centros). Lo que la página no dice queda en null: no se completa.
// Ojo: la sección parece desactualizada (la nota de guardia habla del Covid), por eso
// la página pide confirmar en la central de turnos antes de ir.
// Ninguna página dice que la atención sea solo para socios: no se afirma.

export const ODONTO_CONSULTADO = '11 de diciembre de 2026'
export const ODONTO_TEL = '0810-333-8876'
const BASE = 'https://www.swissmedical.com.ar/clinewsite/cma'
export const ODONTO_FUENTE_GENERAL = { texto: 'Odontología, Swiss Medical', url: `${BASE}/odontologia.php` }
export const ODONTO_FUENTE_GUARDIA = { texto: 'Atención odontológica por guardia, Swiss Medical', url: `${BASE}/nota_odontologia.php` }

export interface CentroOdontologico {
  id: string
  nombre: string
  direccion: string | null
  lugar: string
  atencion: string
  /** Texto de la guardia tal cual lo da la página; null = no figura */
  guardia: string | null
  servicios: string[]
  turnosOnline: boolean
  /** Página de sede del Swiss Medical Center con la misma dirección o en el mismo barrio */
  sedeSMC?: string
  /** Aclaración propia de la página, si la hay */
  nota?: string
  fuente: string
}

export const CENTROS_ODONTOLOGICOS: CentroOdontologico[] = [
  {
    id: 'charcas', nombre: 'Centro Odontológico Charcas', direccion: 'Charcas 3391', lugar: 'Capital Federal',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: 'Lunes a domingo de 8 a 19:30 hs',
    servicios: ['Guardia odontológica', 'Odontología general', 'Endodoncia', 'Periodoncia', 'Odontopediatría', 'Ortodoncia para menores y adultos', 'Implantes dentales', 'Cirugía dentomaxilar', 'Blanqueamiento dental', 'Prótesis odontológicas', 'Prótesis sobre implantes', 'Prótesis dentales', 'Cirugía maxilofacial'],
    turnosOnline: true, fuente: `${BASE}/odonto_charcas.php`,
  },
  {
    id: 'caballito', nombre: 'Centro Odontológico Caballito', direccion: 'Av. Pedro Goyena 1202', lugar: 'Capital Federal',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: 'Lunes a viernes de 8 a 19 hs y sábados de 8 a 13 hs',
    servicios: ['Guardia odontológica', 'Odontología general', 'Odontopediatría', 'Endodoncia', 'Periodoncia', 'Ortodoncia para menores y adultos', 'Implantes dentales', 'Prótesis sobre implantes', 'Blanqueamiento dental', 'Prótesis dentales'],
    turnosOnline: true, fuente: `${BASE}/odonto_caballito.php`,
  },
  {
    id: 'recoleta', nombre: 'Swiss Medical Center Recoleta (odontología)', direccion: 'Junín 1191', lugar: 'Capital Federal',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: null,
    servicios: ['Odontopediatría', 'Ortodoncia para menores hasta 13 años', 'Imágenes odontológicas: radiografía seriada y media seriada, panorámica, periapical, bite wing y oclusal, telerradiografía, estudios cefalométricos y tomografía cone beam'],
    turnosOnline: true, sedeSMC: 'recoleta', fuente: `${BASE}/odonto_recoleta.php`,
  },
  {
    id: 'microcentro', nombre: 'Swiss Medical Center Microcentro, sede 25 de Mayo (odontología)', direccion: '25 de Mayo 264', lugar: 'Capital Federal',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    guardia: null,
    servicios: ['Endodoncia', 'Periodoncia', 'Prótesis dentales'],
    turnosOnline: true, sedeSMC: 'microcentro', nota: 'La página de odontología no da el número: 25 de Mayo 264 es la dirección de la sede en la cartilla oficial.', fuente: `${BASE}/odonto_microcentro.php`,
  },
  {
    id: 'lomas-de-zamora', nombre: 'Swiss Medical Center Lomas de Zamora (odontología)', direccion: 'Vicente Oliden 141/151', lugar: 'Lomas de Zamora',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    guardia: null,
    servicios: ['Cirugía odontológica', 'Endodoncia', 'Odontopediatría', 'Odontología general', 'Ortodoncia', 'Periodoncia', 'Prótesis e implantes'],
    turnosOnline: false, sedeSMC: 'lomas-de-zamora', fuente: `${BASE}/odonto_lomas.php`,
  },
  {
    id: 'campana', nombre: 'Swiss Medical Center Campana (odontología)', direccion: 'Colón 257', lugar: 'Campana',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: null,
    servicios: ['Odontología general', 'Odontopediatría', 'Endodoncia', 'Periodoncia', 'Cirugía dentomaxilar', 'Prótesis dentales', 'Implantes dentales', 'Ortodoncia para mayores', 'Ortodoncia para menores', 'Imágenes odontológicas'],
    turnosOnline: false, sedeSMC: 'campana', nota: 'Entre las calles De Dominicis y Colón. Tiene además consultorios de ART y una sucursal de Swiss Medical.',
    fuente: `${BASE}/odonto_campana.php`,
  },
  {
    id: 'salta', nombre: 'Centro Odontológico Salta', direccion: 'España 943, 4° piso', lugar: 'Salta',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: 'Guardia odontológica de 12 horas (la página no dice días ni horario)',
    servicios: ['Guardia odontológica 12 horas', 'Odontología general', 'Odontopediatría', 'Endodoncia', 'Periodoncia', 'Ortodoncia para menores y adultos', 'Implantes dentales', 'Prótesis sobre implantes', 'Blanqueamiento dental', 'Prótesis odontológicas'],
    turnosOnline: true, sedeSMC: 'salta', fuente: `${BASE}/odonto_salta.php`,
  },
  {
    id: 'neuquen', nombre: 'Centro Odontológico Neuquén', direccion: 'Fotheringham 155', lugar: 'Neuquén',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    guardia: 'Guardia odontológica de 12 horas (la página no dice días ni horario)',
    servicios: ['Guardia odontológica 12 horas', 'Odontología general', 'Odontopediatría', 'Endodoncia', 'Periodoncia', 'Ortodoncia', 'Cirugía dentomaxilar', 'Implantes dentales', 'Blanqueamiento dental', 'Prótesis dentales'],
    turnosOnline: true, sedeSMC: 'neuquen', fuente: `${BASE}/odonto_neuquen.php`,
  },
]

export function odontologiaDeSede(sedeSlug: string): CentroOdontologico | undefined {
  return CENTROS_ODONTOLOGICOS.find((c) => c.sedeSMC === sedeSlug)
}
