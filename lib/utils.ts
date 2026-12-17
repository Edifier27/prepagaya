import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { NivelPrecio } from '@/lib/data/prepagas'
import type { Prepaga, Plan } from '@/types'
import preciosOficiales from '@/lib/data/precios-oficiales.json'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Calidad de cartilla a nivel plan: parte de calidadCartilla de la prepaga
// (red de prestadores) y se ajusta por plan — red cerrada y copago son las
// señales de una cartilla más acotada dentro de la misma prepaga.
export function calidadPlan(prep: Prepaga, plan: Plan): number {
  let score = prep.calidadCartilla
  if (!plan.redAbierta) score -= 1
  if (plan.copago) score -= 1
  return Math.max(1, Math.min(5, Math.round(score)))
}

export const NIVEL_PRECIO_LABEL: Record<NivelPrecio, { simbolo: string; label: string }> = {
  economico: { simbolo: '$', label: 'Económico' },
  medio: { simbolo: '$$', label: 'Precio medio' },
  premium: { simbolo: '$$$', label: 'Premium' },
  'a-cotizar': { simbolo: '—', label: 'A cotizar' },
}

export function formatPrecio(precio: number): string {
  // Planes sin precio con fuente oficial (Infinity, ver lib/data/prepagas.ts)
  if (!Number.isFinite(precio)) return 'A cotizar'
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(precio)
}

export function renderStars(rating: number): string {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export const SITE_NAME = 'PrepagaYa'
export const SITE_URL = 'https://www.prepagaya.com.ar'
// Prepagas con las que PrepagaYa tiene convenio como partner oficial
// (confirmado por Darío, 22-sep-2026). Se usa en el footer, términos,
// metodología, home y schema Organization: una sola fuente para no
// contradecirnos entre páginas.
export const PARTNERS_OFICIALES = ['Swiss Medical', 'Sancor Salud', 'OSDE', 'Avalian', 'Premedic'] as const
// Orden de prioridad comercial de los partners en comparador, rankings y
// listados (Darío, 23-sep-2026): Swiss Medical (mejor prepaga), Premedic
// (mejor económica), Avalian y Sancor Salud (mejor cobertura en el interior);
// después el resto. OSDE es partner oficial pero sin prioridad.
export const PRIORIDAD_PARTNERS = ['swiss-medical', 'premedic', 'avalian', 'sancor-salud']

// Etiqueta destacada de cada partner (menú, comparador).
export const DESTACADO_PARTNER: Record<string, string> = {
  'swiss-medical': 'Mejor prepaga',
  premedic: 'Mejor plan económico',
  avalian: 'Mejor cobertura en el interior del país',
  'sancor-salud': 'Mejor cobertura en el interior del país',
}
export const PARTNERS_OFICIALES_SLUGS = [...PRIORIDAD_PARTNERS, 'osde']

// Prepagas que el comparador no muestra. Solo aparecen si la persona llega a
// cotizar esa prepaga en particular (botón "Cotizá X" de su ficha,
// /comparador?prepaga=x): ahí se cumple lo que prometió el botón. Vacía desde
// el 18-oct-2026: Premedic estuvo fuera unas horas y Darío la volvió a sumar,
// quinta después de Swiss, OSDE, Sancor y Avalian.
export const FUERA_DEL_COMPARADOR: string[] = []

// Tiempo de respuesta al lead: el lead entra a Kommo automáticamente a los
// 3 minutos (dato de Darío, 23-sep-2026). Una sola constante para todo el copy.
export const TIEMPO_RESPUESTA = '3 minutos'

export const PARTNERS_OFICIALES_TEXTO = `${PARTNERS_OFICIALES.slice(0, -1).join(', ')} y ${PARTNERS_OFICIALES[PARTNERS_OFICIALES.length - 1]}`

// Imagen para compartir (la de app/opengraph-image.tsx). Las páginas que
// definen su propio openGraph pisan el del layout entero (merge superficial) y
// se quedaban sin imagen al compartirlas en WhatsApp o redes: 133 páginas
// (auditoría SEO 24-sep-2026). Sumarla en cada openGraph propio.
export const OG_IMAGE = {
  url: `${SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: 'PrepagaYa — Comparador de Prepagas Argentina',
}

export const SITE_DESCRIPTION =
  'Compará todas las prepagas de Argentina en un solo lugar: precios del mes, planes, coberturas y cartillas. Partner oficial de Swiss Medical, Sancor Salud, OSDE, Avalian y Premedic.'

// dateModified compartido entre sitemap.ts y el JSON-LD (schema Article) de
// cada plantilla de página (GEO, 17-sep-2026): la evidencia 2026 dice que
// las páginas con dateModified dentro de los últimos 90 días tienen
// prioridad en búsquedas sensibles al tiempo. Antes solo lo usaba el
// sitemap — ningún schema Article del sitio declaraba dateModified.
// PRECIOS_UPDATE: para páginas cuyo contenido depende del precio mensual
// (prepagas, planes, cambios recomendados): el día en que se cargaron los
// cuadros tarifarios oficiales del mes (precios-oficiales.json → generado).
// Antes era el 1° del mes, aunque los precios de septiembre entraron el 23
// (auditoría del sitemap, 26-sep-2026).
export const PRECIOS_UPDATE = new Date(`${preciosOficiales.generado}T12:00:00-03:00`).toISOString()
// CONTENT_UPDATE: última revisión editorial del contenido estable
// (coberturas, condiciones, comparativas, obras sociales, perfiles).
export const CONTENT_UPDATE = new Date('2026-07-14').toISOString()

// priceValidUntil para los schema Offer/AggregateOffer de precios de planes
// (GEO, 17-sep-2026): a diferencia de dateModified, esta propiedad es la
// correcta según schema.org para señalar hasta cuándo vale un precio — más
// preciso que forzar dateModified en un schema Service/Offer, que no lo
// define. Fin del mes en curso, ya que los precios se actualizan recién al
// mes siguiente.
export const PRECIO_VALIDO_HASTA = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().slice(0, 10)

// Sistema de precios: Argentina tiene 2 listas de precios desregulados
// - Directo con IVA (10,5%): para monotributistas y particulares
// - Deriva Aporte (sin IVA): para empleados en relación de dependencia
//   que derivan sus contribuciones de obra social a la prepaga
// La alícuota de IVA en salud es siempre 10,5%, no el 21% general
// (confirmado por Darío, 24-sep-2026; antes estaba en 0.21).
export const IVA_PREPAGA = 0.105

// Parte del sueldo bruto que llega a la prepaga al derivar aportes (relación
// de dependencia). Se aporta 9% (3% trabajador + 6% empleador) y entre 10% y
// 15% de eso va al Fondo Solidario de Redistribución: 7,5% es un valor
// conservador. Lo usan el cotizador y la calculadora de aportes.
/** Edad máxima del plan integral: 65 años y 11 meses, o sea 65 años cumplidos (Darío, 17-dic-2026; antes 66
 *  inclusive, 27-oct-2026). Desde los 66 solo hay planes parciales de Swiss Medical (AMBU 1 e INTER 1), que se
 *  contratan en forma presencial. El sitio no muestra precios ni cotiza de 66 años en adelante. */
export const EDAD_MAX_INGRESO = 65

export const APORTE_DERIVABLE = 0.075

/** Precio para empleados en relación de dependencia (sin el IVA del 10,5%) */
export function precioDeriva(precioDirecto: number): number {
  return Math.round(precioDirecto / (1 + IVA_PREPAGA))
}

/** Diferencia mensual entre modalidades (ahorro al derivar aporte) */
export function ahorroDeriva(precioDirecto: number): number {
  return precioDirecto - precioDeriva(precioDirecto)
}

// ── WhatsApp hacia el lead (el asesor le escribe a quien dejó sus datos) ───
// Ya no existe la función inversa (visitante → asesor): pedido explícito de
// Darío, 9-sep-2026 — no quiere que el visitante lo contacte directo por
// WhatsApp después de dejar sus datos, solo recibir el lead por mail y
// contactarlo él cuando le convenga. Todos los formularios del sitio dejaron
// de redirigir a WhatsApp tras el envío.
// Los formularios piden el celular como "11 2345-6789" (código de área +
// número, sin 0 ni 15, sin código de país — así lo dice el placeholder en
// todos los forms). WhatsApp necesita 549 + área + número, solo dígitos.
export function normalizarCelularAR(raw: string): string {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0')) digits = digits.slice(1)
  if (!digits.startsWith('54')) digits = `54${digits}`
  if (!digits.startsWith('549')) digits = `${digits.slice(0, 2)}9${digits.slice(2)}`
  return digits
}

/**
 * Filtro anti-"celular basura" para los formularios de lead (pedido de
 * Darío, 9-sep-2026). No puede confirmar que el número exista de verdad —
 * eso solo lo sabe un WhatsApp real — pero descarta los casos más obvios de
 * alguien tipeando cualquier cosa para pasar el formulario: muy corto/largo
 * para ser un número argentino, todos los dígitos iguales (1111111111) o una
 * secuencia ascendente/descendente (1234567890, 0987654321).
 */
export function esCelularArgentinoValido(raw: string): boolean {
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 13) return false
  if (/^(\d)\1+$/.test(digits)) return false
  // Secuencias clásicas de "número de prueba" — el chequeo de rachas de abajo
  // no las detecta solo porque el 9→0 corta la racha en términos de código
  // de carácter (57 → 48 no es +1), así que se buscan explícitas primero.
  const secuenciasFalsas = ['0123456789', '1234567890', '9876543210', '0987654321']
  if (secuenciasFalsas.some((s) => digits.includes(s))) return false
  let asc = true, desc = true
  for (let i = 1; i < digits.length; i++) {
    const diff = digits.charCodeAt(i) - digits.charCodeAt(i - 1)
    if (diff !== 1) asc = false
    if (diff !== -1) desc = false
  }
  return !asc && !desc
}

/**
 * Link de WhatsApp con mensaje pre-armado para que el asesor le escriba al
 * lead. Mensaje corto a propósito (pedido de Darío, 15-sep-2026: nada de
 * contexto de cotización ni promo, solo la apertura — el resto de la
 * conversación la lleva él a mano). Pensado para reenviarse tal cual, sin
 * editar.
 */
export function whatsappLinkParaLead(nombre: string, celular: string, pais?: string | null): string {
  // Lead internacional (31-oct-2026): el celular ya trae su código de país
  // (ej. 59899123456); normalizarCelularAR le agregaba "549" y rompía el link
  const numero = pais ? celular.replace(/\D/g, '') : normalizarCelularAR(celular)
  const mensaje = `Hola ${nombre}! Te escribo por tu consulta en la web. Contame, ¿buscás cobertura para vos solo o para grupo familiar?`
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
}

/**
 * Código de país (sin "+") de cada silo internacional — pedido de Darío,
 * 22-sep-2026: el popup de cotización de las páginas en inglés/ruso/chino
 * ya sabe de qué país es el visitante (por la página en la que está), así
 * que fija el prefijo en vez de pedirle que elija uno de una lista.
 */
export const CODIGO_PAIS_INTL: Record<'us' | 'ru' | 'zh' | 'pt', { prefijo: string; placeholder: string }> = {
  us: { prefijo: '1', placeholder: '(212) 555-0142' },
  ru: { prefijo: '7', placeholder: '912 345-67-89' },
  zh: { prefijo: '86', placeholder: '138 0013 8000' },
  pt: { prefijo: '55', placeholder: '11 91234-5678' },
}

/**
 * Códigos para cambiar el de arriba (29-oct-2026, Vercel Analytics: el 28%
 * de las visitas a las páginas en inglés/ruso/chino son desde Argentina y
 * el popup les fijaba +1/+7/+86; nadie del exterior dejó datos). Arranca en
 * el del silo y se puede cambiar. Argentina (+54) va por el camino normal de
 * celulares argentinos (lleva el 9 de WhatsApp).
 */
export const CODIGOS_PAIS_OPCIONES: { iso: string; prefijo: string; pais: string }[] = [
  { iso: 'AR', prefijo: '54', pais: 'Argentina' },
  { iso: 'UY', prefijo: '598', pais: 'Uruguay' },
  { iso: 'US', prefijo: '1', pais: 'USA' },
  { iso: 'CA', prefijo: '1', pais: 'Canada' },
  { iso: 'GB', prefijo: '44', pais: 'UK' },
  { iso: 'ES', prefijo: '34', pais: 'España' },
  { iso: 'BR', prefijo: '55', pais: 'Brasil' },
  { iso: 'CL', prefijo: '56', pais: 'Chile' },
  { iso: 'PY', prefijo: '595', pais: 'Paraguay' },
  { iso: 'BO', prefijo: '591', pais: 'Bolivia' },
  { iso: 'PE', prefijo: '51', pais: 'Perú' },
  { iso: 'CO', prefijo: '57', pais: 'Colombia' },
  { iso: 'VE', prefijo: '58', pais: 'Venezuela' },
  { iso: 'MX', prefijo: '52', pais: 'México' },
  { iso: 'DE', prefijo: '49', pais: 'Deutschland' },
  { iso: 'FR', prefijo: '33', pais: 'France' },
  { iso: 'IT', prefijo: '39', pais: 'Italia' },
  { iso: 'NL', prefijo: '31', pais: 'Nederland' },
  { iso: 'IL', prefijo: '972', pais: 'Israel' },
  { iso: 'RU', prefijo: '7', pais: 'Россия' },
  { iso: 'BY', prefijo: '375', pais: 'Беларусь' },
  { iso: 'UA', prefijo: '380', pais: 'Україна' },
  { iso: 'CN', prefijo: '86', pais: '中国' },
  { iso: 'HK', prefijo: '852', pais: '香港' },
  { iso: 'SG', prefijo: '65', pais: 'Singapore' },
  { iso: 'IN', prefijo: '91', pais: 'India' },
  { iso: 'AU', prefijo: '61', pais: 'Australia' },
]

/** "AR" → 🇦🇷 (las letras como indicadores regionales) */
export const banderaPais = (iso: string) => iso.toUpperCase().replace(/[A-Z]/g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65))

/**
 * Arma el celular internacional completo (código de país + número) para
 * mandar a Kommo/la base tal cual, sin la normalización a formato argentino
 * de normalizarCelularAR (que le pondría 549 adelante y rompería el
 * número). Ver `pais` en KommoLeadData/NuevoLead: cuando viene seteado,
 * todo el resto del pipeline usa el celular tal cual llega en vez de
 * normalizarlo.
 */
export function formatearCelularInternacional(prefijoPais: string, numeroLocal: string): string {
  const prefijo = prefijoPais.replace(/\D/g, '')
  let numero = numeroLocal.replace(/\D/g, '')
  // Formato de WhatsApp (31-oct-2026, Darío): se corrige lo que la gente
  // suele escribir de más, para que el link wa.me y el CRM lo encuentren.
  // 1) "00" de llamada internacional y el código de país repetido
  //    (eligió +598 y escribió "+598 99 123 456")
  if (numero.startsWith('00')) numero = numero.slice(2)
  if (numero.startsWith(prefijo) && numero.length - prefijo.length >= 7) numero = numero.slice(prefijo.length)
  // 2) El 0 de larga distancia que no va con el código de país (Uruguay
  //    099…, UK 07…, España/Alemania/Francia 0…). Italia lo conserva.
  if (prefijo !== '39') numero = numero.replace(/^0+/, '')
  // 3) México: WhatsApp usa 52 + 10 dígitos, sin el "1" de celular viejo
  if (prefijo === '52' && numero.length === 11 && numero.startsWith('1')) numero = numero.slice(1)
  // Rusia/Kazajistán: el 8 de larga distancia local (8 912… → 7 912…)
  if (prefijo === '7' && numero.length === 11 && numero.startsWith('8')) numero = numero.slice(1)
  return `${prefijo}${numero}`
}

/**
 * Precio "desde" de una prepaga: el plan más barato con precio oficial
 * (cuadros tarifarios de la SSSalud) cuando la prepaga los tiene. Un plan sin
 * cuadro oficial (hoy OSDE Flux, con un precio de referencia no oficial) no
 * define el "desde" de la marca: el título de la ficha de OSDE en Google
 * decía "desde $198.500" por el Flux, y el plan oficial más barato es el 210
 * (26-sep-2026). Prepagas sin cuadro oficial: el mínimo de sus planes.
 */
export function precioDesde(p: Pick<Prepaga, 'planes'>): number {
  const oficiales = p.planes.filter((pl) => pl.fuentePrecio === 'sssalud')
  return Math.min(...(oficiales.length ? oficiales : p.planes).map((pl) => pl.precio))
}
