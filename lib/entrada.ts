// Por dónde entró cada visita (acción 3 de la auditoría, 24-oct-2026). El 57%
// de los leads no decía por qué página entró la persona y ninguno el canal
// (Google, Bing, ChatGPT…). El middleware guarda en una cookie de sesión la
// primera página de la visita y el canal; /api/leads la lee y la guarda con
// el lead (base, CRM y Vercel Analytics). Sin datos personales: solo la ruta
// y el nombre del sitio de origen.

export const COOKIE_ENTRADA = 'pya_entrada'

const PROPIOS = /(^|\.)prepagaya\.com\.ar$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/

const CANALES: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$|googlequicksearchbox/, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/(^|\.)yahoo\.com$/, 'yahoo'],
  [/(^|\.)duckduckgo\.com$/, 'duckduckgo'],
  [/(^|\.)ecosia\.org$|(^|\.)brave\.com$|(^|\.)yandex\./, 'otro-buscador'],
  [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, 'chatgpt'],
  [/(^|\.)gemini\.google\.com$/, 'gemini'],
  [/(^|\.)copilot\.microsoft\.com$/, 'copilot'],
  [/(^|\.)perplexity\.ai$/, 'perplexity'],
  [/(^|\.)claude\.ai$/, 'claude'],
  [/(^|\.)(facebook|instagram|fb)\.com$|(^|\.)l\.facebook\.com$/, 'redes'],
  [/(^|\.)whatsapp\.com$|(^|\.)wa\.me$/, 'whatsapp'],
]

/** Canales que son asistentes de IA (para medir cuánto traen). */
export const CANALES_IA = ['chatgpt', 'gemini', 'copilot', 'perplexity', 'claude'] as const

/**
 * Canal de IA según el parámetro utm_source de la URL (2-dic-2026). ChatGPT
 * marca sus enlaces con ?utm_source=chatgpt.com y a veces no manda referer:
 * sin esto esas visitas quedaban como "directo". Devuelve null si el valor no
 * es un asistente de IA (no se registra cualquier utm_source).
 */
export function canalIaDeUtm(valor: string | null | undefined): string | null {
  const v = (valor ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').slice(0, 60)
  if (!v) return null
  const alias: Record<string, string> = { chatgpt: 'chatgpt', openai: 'chatgpt', perplexity: 'perplexity', gemini: 'gemini', copilot: 'copilot', claude: 'claude' }
  if (alias[v]) return alias[v]
  const canal = canalDeHost(v)
  return (CANALES_IA as readonly string[]).includes(canal) ? canal : null
}

/** true si el referer es del propio sitio (navegación interna). */
export function esPropio(host: string): boolean {
  return PROPIOS.test(host)
}

/** "google", "bing", "chatgpt"… "directo" sin referer, "otro" para el resto. */
export function canalDeHost(host: string): string {
  if (!host) return 'directo'
  // gemini.google.com antes que google.*
  if (/(^|\.)gemini\.google\.com$/.test(host)) return 'gemini'
  for (const [re, canal] of CANALES) if (re.test(host)) return canal
  return 'otro'
}

export interface Entrada {
  canal: string
  pagina: string
}

export function leerEntrada(valor: string | undefined): Entrada | null {
  if (!valor) return null
  try {
    const e = JSON.parse(valor) as { c?: unknown; p?: unknown }
    const canal = typeof e.c === 'string' && /^[a-z-]{2,20}$/.test(e.c) ? e.c : null
    const pagina = typeof e.p === 'string' && e.p.startsWith('/') ? e.p.slice(0, 100) : null
    return canal && pagina ? { canal, pagina } : null
  } catch {
    return null
  }
}

export function escribirEntrada(e: Entrada): string {
  return JSON.stringify({ c: e.canal, p: e.pagina.slice(0, 100) })
}
