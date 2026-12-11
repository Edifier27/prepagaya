// Base de datos propia del sitio (Postgres, vía la integración Neon de
// Vercel — pedido de Darío, 20-sep-2026): respaldo de cada lead y fuente de
// datos del panel interno (/panel-leads), sin depender de Google Sheets ni
// de abrir el mail para enterarse de nada.
//
// Server-only a propósito: no importar desde un componente 'use client'.
//
// Sin configurar (falta DATABASE_URL) esto no rompe nada — mismo patrón que
// el resto de las integraciones opcionales del sitio (Kommo, Telegram,
// Sheets): las funciones devuelven vacío/no hacen nada en vez de tirar.
import type { FilaSondeo } from '@/lib/data/sondeo'
import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

// Varias bases por si una se queda sin cupo gratis de Neon (30-nov-2026: la
// base 2 se agotó y el sitio dejó de guardar leads durante horas). Cada base
// tiene su "casilla" fija — de ahí salen los ids que ve el panel:
//   0 = DATABASE_URL (la original) · 1 = BASE2_DATABASE_URL · 2 = BASE3_DATABASE_URL
// Se escribe en la primera que responda, en este orden: BASE2, BASE3, la original.
// El panel junta los leads de todas las que respondan. Sin BASE2 ni BASE3 funciona
// con una sola base, como siempre.
type Db = NeonQueryFunction<false, false>
const URL_POR_CASILLA: string[] = [
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? '',
  process.env.BASE2_DATABASE_URL ?? '',
  process.env.BASE3_DATABASE_URL ?? '',
]
const CASILLAS: (Db | null)[] = URL_POR_CASILLA.map((u) => (u ? neon(u) : null))
const ORDEN_ESCRITURA = [1, 2, 0].filter((c) => CASILLAS[c])
const DB_CONFIGURADA = ORDEN_ESCRITURA.length > 0

// La base original, solo para la pestaña "Base anterior" del panel (31-oct-2026).
const hayOtraBase = CASILLAS[1] !== null || CASILLAS[2] !== null
const sqlAnterior = hayOtraBase ? CASILLAS[0] : null

// Ids que ve el panel. Con una sola base se ven los ids de siempre. Con varias, el
// id de cada lead lleva su casilla y su momento de creación (segundos × 2^22 +
// casilla × 2^20 + id real): así los ids siguen creciendo con el tiempo entre bases
// y el panel puede seguir pidiendo "lo más nuevo que el último que vi".
const BITS_REAL = 1048576 // 2^20
const POR_SEGUNDO = 4194304 // 2^22
function conMultiples(): boolean {
  return ORDEN_ESCRITURA.length > 1
}
function idPublicoLead(casilla: number, real: number, creado: string | Date): number {
  if (!conMultiples()) return real
  const seg = Math.floor(new Date(creado).getTime() / 1000)
  return seg * POR_SEGUNDO + casilla * BITS_REAL + (real % BITS_REAL)
}
function decodificarLead(id: number): { casilla: number; real: number } {
  if (!conMultiples()) return { casilla: ORDEN_ESCRITURA[0], real: id }
  return { casilla: Math.floor((id % POR_SEGUNDO) / BITS_REAL), real: id % BITS_REAL }
}
function publicarLeads(rows: unknown[], casilla: number): LeadRow[] {
  return (rows as LeadRow[]).map((r) => ({ ...r, id: idPublicoLead(casilla, r.id, r.creado_en) }))
}
// Reseñas: el id lleva solo la casilla (no hace falta que crezca con el tiempo)
const idPublicoResena = (casilla: number, real: number) => (conMultiples() ? casilla * BITS_REAL + real : real)
function decodificarResena(id: number): { casilla: number; real: number } {
  if (!conMultiples()) return { casilla: ORDEN_ESCRITURA[0], real: id }
  return { casilla: Math.floor(id / BITS_REAL), real: id % BITS_REAL }
}

/** Prueba cada base en orden hasta que una responde. Para guardar o leer algo de una sola base. */
async function enPrimeraQueResponda<T>(fn: (db: Db, casilla: number) => Promise<T>): Promise<T> {
  let ultimoError: unknown = new Error('Sin base configurada')
  for (const c of ORDEN_ESCRITURA) {
    try {
      await asegurarTablas(c)
      return await fn(CASILLAS[c]!, c)
    } catch (err) {
      ultimoError = err
      if (ORDEN_ESCRITURA.length > 1) console.error(`[DB] la base ${c} no respondió, se prueba la siguiente:`, String(err).slice(0, 200))
    }
  }
  throw ultimoError
}

/** Corre algo en todas las bases y devuelve lo de las que responden. Tira solo si ninguna responde. */
async function enTodas<T>(fn: (db: Db, casilla: number) => Promise<T>): Promise<{ casilla: number; valor: T }[]> {
  const res = await Promise.allSettled(
    ORDEN_ESCRITURA.map(async (c): Promise<{ casilla: number; valor: T }> => {
      await asegurarTablas(c)
      return { casilla: c, valor: await fn(CASILLAS[c]!, c) }
    })
  )
  const ok: { casilla: number; valor: T }[] = []
  for (const r of res) if (r.status === 'fulfilled') ok.push(r.value)
  if (ok.length === 0) {
    const e = res.find((r): r is PromiseRejectedResult => r.status === 'rejected')
    throw e?.reason ?? new Error('Ninguna base respondió')
  }
  res.forEach((r, i) => { if (r.status === 'rejected') console.error(`[DB] la base ${ORDEN_ESCRITURA[i]} no respondió:`, String(r.reason).slice(0, 200)) })
  return ok
}

const tablasListas = new Map<number, Promise<unknown>>()

function asegurarTablas(casilla: number): Promise<unknown> {
  const db = CASILLAS[casilla]
  if (!db) return Promise.resolve()
  if (!tablasListas.has(casilla)) {
    // En dos tandas (19-oct-2026): primero las tablas y después las columnas
    // agregadas con el tiempo. Antes iba todo junto en un solo Promise.all y,
    // en una base nueva, un ALTER podía llegar antes que el CREATE de su
    // tabla. Si algo falla se reintenta en la próxima llamada, en vez de
    // quedar guardado el error hasta que se reinicie el servidor.
    tablasListas.set(casilla, (async () => {
      await Promise.all([
      db`
        CREATE TABLE IF NOT EXISTS leads (
          id SERIAL PRIMARY KEY,
          creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
          nombre TEXT NOT NULL,
          celular TEXT,
          email TEXT,
          prepaga TEXT,
          provincia TEXT,
          edades TEXT,
          fuente TEXT,
          kommo_estado TEXT,
          kommo_link TEXT,
          leido BOOLEAN NOT NULL DEFAULT false,
          veces INTEGER NOT NULL DEFAULT 1,
          actualizado_en TIMESTAMPTZ,
          pais TEXT
        )
      `,
      // Reseñas de usuarios sobre las prepagas (23-sep-2026): se cargan desde la
      // ficha de cada prepaga y se publican recién cuando Darío las aprueba en
      // el panel. Alimentan el rich snippet de estrellas (reseñas propias del
      // sitio, como exige Google).
      db`
        CREATE TABLE IF NOT EXISTS resenas (
          id SERIAL PRIMARY KEY,
          creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
          prepaga_slug TEXT NOT NULL,
          plan_nombre TEXT,
          nombre TEXT NOT NULL,
          ciudad TEXT,
          rating INTEGER NOT NULL,
          texto TEXT NOT NULL,
          estado TEXT NOT NULL DEFAULT 'pendiente',
          moderado_en TIMESTAMPTZ,
          ip_hash TEXT
        )
      `,
      db`
        CREATE TABLE IF NOT EXISTS push_subscriptions (
          id SERIAL PRIMARY KEY,
          endpoint TEXT UNIQUE NOT NULL,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `,
      // Config chica de una fila por clave (29-sep-2026): para ajustes que
      // Darío quiere poder cambiar él mismo desde el panel sin pedirme un
      // deploy — hoy solo la cuenta de Kommo que recibe los leads nuevos
      // (ver getConfig/setConfig y app/api/panel/config/route.ts).
      db`
        CREATE TABLE IF NOT EXISTS config (
          clave TEXT PRIMARY KEY,
          valor TEXT NOT NULL,
          actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `,
      ])
      await Promise.all([
      // ADD COLUMN IF NOT EXISTS para las tablas que ya existían en producción
      // antes de sumar el apilado de leads repetidos (21-sep-2026) y los
      // leads internacionales (22-sep-2026).
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS veces INTEGER NOT NULL DEFAULT 1`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS actualizado_en TIMESTAMPTZ`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS pais TEXT`,
      // Borrado desde el panel (23-sep-2026): soft delete — la fila queda en la
      // base con fecha de borrado, así un error se puede recuperar a mano.
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS eliminado_en TIMESTAMPTZ`,
      // Mini CRM del panel (23-sep-2026): estado comercial, notas y fecha de
      // seguimiento con aviso push (lo manda el cron de Kommo, cada minuto).
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS estado TEXT NOT NULL DEFAULT 'nuevo'`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS notas TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS seguimiento_en TIMESTAMPTZ`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS seguimiento_avisado BOOLEAN NOT NULL DEFAULT false`,
      // Zona detectada por IP al momento del lead, ej. "Banfield (GBA Sur)" —
      // aproximada (23-sep-2026), para filtrar el panel por localidad/subzona.
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS zona_detectada TEXT`,
      // Respuestas que la persona ya da en el cotizador y el quiz (24-sep-2026):
      // situación laboral, presupuesto del quiz, prepaga actual (pregunta
      // opcional después de enviar el lead) y preferencias (JSON: copago,
      // coberturas, etc.). No se agrega ninguna pregunta antes del formulario.
      // Alimentan el panel y el sondeo anónimo de /prensa/sondeo.
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS situacion_laboral TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS presupuesto TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS prepaga_actual TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS preferencias TEXT`,
      // Envío a Kommo sin el cron de cada minuto (19-oct-2026): cuándo se
      // reservó el lead para mandarlo, así dos envíos simultáneos no lo
      // duplican y uno que se cortó a la mitad se retoma.
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS kommo_reclamado_en TIMESTAMPTZ`,
      // Origen de cada lead (acción 3, 24-oct-2026): página donde estaba al
      // dejar los datos (o la anterior al cotizador), canal de entrada
      // (google, bing, chatgpt, directo…) y primera página de la visita.
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS pagina_origen TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS canal TEXT`,
      db`ALTER TABLE leads ADD COLUMN IF NOT EXISTS pagina_entrada TEXT`,
      ])
    })().catch((err) => {
      tablasListas.delete(casilla)
      throw err
    }))
  }
  return tablasListas.get(casilla)!
}

export async function getConfig(clave: string): Promise<string | null> {
  if (!DB_CONFIGURADA) return null
  return enPrimeraQueResponda(async (db) => {
    const filas = await db`SELECT valor FROM config WHERE clave = ${clave}`
    return (filas[0]?.valor as string | undefined) ?? null
  })
}

// La configuración (destino de los leads, etc.) se guarda en todas las bases que
// respondan, así cualquiera que quede en pie tiene la misma.
export async function setConfig(clave: string, valor: string): Promise<void> {
  if (!DB_CONFIGURADA) return
  await enTodas(async (db) => {
    await db`
      INSERT INTO config (clave, valor, actualizado_en) VALUES (${clave}, ${valor}, now())
      ON CONFLICT (clave) DO UPDATE SET valor = ${valor}, actualizado_en = now()
    `
  })
}

export interface LeadRow {
  id: number
  creado_en: string
  nombre: string
  celular: string | null
  email: string | null
  prepaga: string | null
  provincia: string | null
  edades: string | null
  fuente: string | null
  kommo_estado: string | null
  kommo_link: string | null
  leido: boolean
  veces: number
  actualizado_en: string | null
  pais: string | null
  estado: EstadoLead
  notas: string | null
  seguimiento_en: string | null
  seguimiento_avisado: boolean
  zona_detectada: string | null
  situacion_laboral: string | null
  presupuesto: string | null
  prepaga_actual: string | null
  /** JSON con las preferencias que marcó (copago, coberturas, respuestas del quiz) */
  preferencias: string | null
  /** Página donde dejó los datos; en el cotizador, la anterior (acción 3) */
  pagina_origen: string | null
  /** Por dónde entró a la visita: google, bing, chatgpt, directo, otro… */
  canal: string | null
  /** Primera página de la visita */
  pagina_entrada: string | null
}

export const ESTADOS_LEAD = ['nuevo', 'contactado', 'cotizado', 'vendido', 'perdido'] as const
export type EstadoLead = (typeof ESTADOS_LEAD)[number]

export interface NuevoLead {
  nombre: string
  celular: string
  email: string
  prepaga: string
  provincia: string
  edades: string
  fuente: string
  /** 'us'/'ru'/'zh' para leads de los silos internacionales — ver lib/kommo.ts. */
  pais?: string
  /** Label de detectarZona() por IP, ej. "Banfield (GBA Sur)" — aproximado. */
  zonaDetectada?: string
  situacionLaboral?: string
  presupuesto?: string
  prepagaActual?: string
  preferencias?: string
  paginaOrigen?: string
  canal?: string
  paginaEntrada?: string
}

/** Sentinela de kommo_estado para leads que todavía no se mandaron a Kommo — ver KOMMO_DELAY_MIN en app/api/leads/route.ts. */
export const KOMMO_PENDIENTE = 'Pendiente'

export function dbConfigurada(): boolean {
  return DB_CONFIGURADA
}

/**
 * Guarda el lead. Si la misma persona (mismo celular, o mismo mail cuando no
 * dejó celular) ya generó un lead en las últimas 24hs, apila todo en esa
 * fila en vez de crear una nueva — pasa seguido cuando alguien prueba
 * "elegir plan" en más de una prepaga desde el comparador y cada click
 * dispara su propio POST a /api/leads (pedido de Darío, 21-sep-2026: antes
 * cada click generaba una fila distinta en el panel). Nunca tira: devuelve
 * false si ninguna base pudo guardarlo (el llamador manda el respaldo por mail).
 *
 * El envío a Kommo NO pasa por acá: todo lead nuevo entra con
 * kommo_estado = 'Pendiente' y sale recién un rato después de la última
 * actividad de esa persona (pedido de Darío, 22-sep-2026; 1 minuto y medio
 * desde el 19-oct-2026, ver lib/procesar-leads-kommo.ts) — así si alguien toca "elegir plan" en varias prepagas seguidas,
 * Kommo recibe un solo contacto con todos los intereses juntos, en vez de
 * uno por cada click. El "apilado" de acá abajo, al actualizar
 * actualizado_en en cada touch, extiende esa ventana de espera
 * automáticamente — no hace falta tocar kommo_estado en el UPDATE.
 */
export async function guardarLead(d: NuevoLead): Promise<boolean> {
  if (!DB_CONFIGURADA) return true // sin base configurada no hay nada que guardar (desarrollo)
  try {
    await enPrimeraQueResponda(async (sql) => {

    // interval hardcodeado (no interpolado) a propósito: el tag `sql` de Neon
    // parametriza cada ${...} como bind variable, así que un valor dentro de
    // comillas SQL (interval '$1') no es válido — solo puede ir literal.
    const existente = d.celular
      ? await sql`
          SELECT id, prepaga FROM leads
          WHERE celular <> '' AND celular = ${d.celular} AND eliminado_en IS NULL
            AND creado_en > now() - interval '24 hours'
          ORDER BY creado_en DESC LIMIT 1
        `
      : d.email
        ? await sql`
            SELECT id, prepaga FROM leads
            WHERE email <> '' AND email = ${d.email} AND eliminado_en IS NULL
              AND creado_en > now() - interval '24 hours'
            ORDER BY creado_en DESC LIMIT 1
          `
        : []

    if (existente.length > 0) {
      const fila = existente[0] as { id: number; prepaga: string | null }
      const intereses = (fila.prepaga ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (d.prepaga && !intereses.includes(d.prepaga)) intereses.push(d.prepaga)

      await sql`
        UPDATE leads SET
          nombre = ${d.nombre},
          prepaga = ${intereses.join(', ')},
          provincia = COALESCE(NULLIF(${d.provincia}, ''), provincia),
          edades = COALESCE(NULLIF(${d.edades}, ''), edades),
          zona_detectada = COALESCE(zona_detectada, ${d.zonaDetectada ?? null}),
          situacion_laboral = COALESCE(NULLIF(${d.situacionLaboral ?? ''}, ''), situacion_laboral),
          presupuesto = COALESCE(NULLIF(${d.presupuesto ?? ''}, ''), presupuesto),
          prepaga_actual = COALESCE(NULLIF(${d.prepagaActual ?? ''}, ''), prepaga_actual),
          preferencias = COALESCE(NULLIF(${d.preferencias ?? ''}, ''), preferencias),
          pagina_origen = COALESCE(pagina_origen, ${d.paginaOrigen ?? null}),
          canal = COALESCE(canal, ${d.canal ?? null}),
          pagina_entrada = COALESCE(pagina_entrada, ${d.paginaEntrada ?? null}),
          fuente = ${d.fuente},
          veces = veces + 1,
          actualizado_en = now(),
          leido = false
        WHERE id = ${fila.id}
      `
      return
    }

    await sql`
      INSERT INTO leads (nombre, celular, email, prepaga, provincia, edades, fuente, kommo_estado, kommo_link, pais, zona_detectada, situacion_laboral, presupuesto, prepaga_actual, preferencias, pagina_origen, canal, pagina_entrada)
      VALUES (${d.nombre}, ${d.celular}, ${d.email}, ${d.prepaga}, ${d.provincia}, ${d.edades}, ${d.fuente}, ${KOMMO_PENDIENTE}, '', ${d.pais ?? null}, ${d.zonaDetectada ?? null}, ${d.situacionLaboral || null}, ${d.presupuesto || null}, ${d.prepagaActual || null}, ${d.preferencias || null}, ${d.paginaOrigen ?? null}, ${d.canal ?? null}, ${d.paginaEntrada ?? null})
    `
    })
    return true
  } catch (err) {
    console.error('[DB] error guardando lead:', err)
    return false
  }
}

/**
 * Datos que la persona completa DESPUÉS de enviar el lead (situación laboral
 * en los filtros de resultados, "¿qué prepaga tenés hoy?", coberturas que
 * filtra). Actualiza su lead más reciente de las últimas 24 hs: pide email Y
 * celular juntos, así nadie puede tocar el lead de otro con solo un dato.
 */
export async function complementarLead(c: { email: string; celular: string; situacionLaboral?: string; prepagaActual?: string; preferencias?: string; planElegido?: string }): Promise<boolean> {
  if (!DB_CONFIGURADA || !c.email || !c.celular) return false
  // Plan que tocó en "Consultar precios" (acción 3, 24-oct-2026): pasa
  // primero en el interés, que es lo que ve el asesor. Si el lead todavía
  // no salió al CRM, se corre la espera (actualizado_en) para que salga con
  // todo lo que completó; antes situación y cobertura llegaban tarde.
  const plan = c.planElegido ?? ''
  // El lead puede estar en cualquiera de las bases (si una se cayó, se guardó en otra):
  // se prueba en cada una hasta que alguna lo encuentra.
  for (const casilla of ORDEN_ESCRITURA) {
    try {
      await asegurarTablas(casilla)
      const sql = CASILLAS[casilla]!
      const rows = await sql`
        UPDATE leads SET
          situacion_laboral = COALESCE(NULLIF(${c.situacionLaboral ?? ''}, ''), situacion_laboral),
          prepaga_actual = COALESCE(NULLIF(${c.prepagaActual ?? ''}, ''), prepaga_actual),
          preferencias = COALESCE(NULLIF(${c.preferencias ?? ''}, ''), preferencias),
          prepaga = CASE
            WHEN ${plan}::text = '' OR position(${plan}::text in coalesce(prepaga, '')) > 0 THEN prepaga
            WHEN coalesce(prepaga, '') = '' THEN ${plan}::text
            ELSE ${plan}::text || ', ' || prepaga
          END,
          actualizado_en = CASE WHEN kommo_estado = ${KOMMO_PENDIENTE} THEN now() ELSE actualizado_en END
        WHERE id = (
          SELECT id FROM leads
          WHERE email = ${c.email} AND celular = ${c.celular} AND eliminado_en IS NULL
            AND creado_en > now() - interval '24 hours'
          ORDER BY creado_en DESC LIMIT 1
        )
        RETURNING id
      `
      if (rows.length > 0) return true
    } catch (err) {
      console.error('[DB] error complementando lead (base ' + casilla + '):', String(err).slice(0, 200))
    }
  }
  return false
}

/**
 * Filas para el sondeo anónimo de /prensa/sondeo: SOLO columnas sin datos
 * personales (nada de nombre, celular ni email). Excluye borrados y leads de
 * los silos internacionales. El agregado se hace en lib/data/sondeo.ts.
 */
export async function filasSondeo(desde: string): Promise<FilaSondeo[]> {
  if (!DB_CONFIGURADA) return []
  try {
    const porBase = await enTodas(async (sql) => sql`
      SELECT creado_en, provincia, edades, prepaga, situacion_laboral, presupuesto, prepaga_actual, preferencias
      FROM leads
      WHERE eliminado_en IS NULL AND (pais IS NULL OR pais = '') AND creado_en >= ${desde}::timestamptz
    `)
    const rows = porBase.flatMap((b) => b.valor as Record<string, unknown>[])
    return rows.map((r) => ({ ...(r as unknown as FilaSondeo), creado_en: new Date(r.creado_en as string | Date).toISOString() }))
  } catch (err) {
    console.error('[DB] error leyendo filas del sondeo:', err)
    return []
  }
}

export const KOMMO_PROCESANDO = 'Procesando'

/**
 * Leads pendientes de mandar a Kommo sin actividad de esa persona hace
 * `minutosEspera` (1,5 desde el 19-oct-2026), reservando cada uno en el
 * mismo UPDATE. El envío lo disparan dos lados: cada lead programa el suyo
 * (app/api/leads) y un cron de respaldo cada 30 minutos. Si dos corren a la vez, el UPDATE de Postgres deja que uno solo
 * se quede con cada fila (el segundo vuelve a evaluar el WHERE y ya no
 * cumple), así Kommo no recibe el lead duplicado. Un lead reservado hace
 * más de 10 minutos (el envío se cortó a la mitad) vuelve a la cola.
 */
export async function reclamarLeadsPendientesDeKommo(minutosEspera = 3): Promise<LeadRow[]> {
  if (!DB_CONFIGURADA) return []
  const porBase = await enTodas(async (sql, casilla) => {
    const rows = await sql`
      UPDATE leads SET kommo_estado = ${KOMMO_PROCESANDO}, kommo_reclamado_en = now()
      WHERE id IN (
        SELECT id FROM leads
        WHERE eliminado_en IS NULL
          AND COALESCE(actualizado_en, creado_en) <= now() - (${minutosEspera}::text || ' minutes')::interval
          AND (kommo_estado = ${KOMMO_PENDIENTE}
            OR (kommo_estado = ${KOMMO_PROCESANDO} AND kommo_reclamado_en < now() - interval '10 minutes'))
        ORDER BY creado_en ASC
        LIMIT 50
      )
        AND (kommo_estado = ${KOMMO_PENDIENTE}
          OR (kommo_estado = ${KOMMO_PROCESANDO} AND kommo_reclamado_en < now() - interval '10 minutes'))
      RETURNING *
    `
    return publicarLeads(rows, casilla)
  })
  return porBase.flatMap((b) => b.valor).sort((a, b) => new Date(a.creado_en).getTime() - new Date(b.creado_en).getTime())
}

/** Nunca tira: si falla, el cron de procesar-leads-kommo igual tiene que seguir con el resto de la cola. */
export async function marcarResultadoKommo(id: number, estado: string, link: string): Promise<void> {
  if (!DB_CONFIGURADA) return
  try {
    const { casilla, real } = decodificarLead(id)
    const sql = CASILLAS[casilla]
    if (!sql) return
    await asegurarTablas(casilla)
    await sql`UPDATE leads SET kommo_estado = ${estado}, kommo_link = ${link} WHERE id = ${real}`
  } catch (err) {
    console.error('[DB] error marcando resultado de Kommo, lead', id, ':', err)
  }
}

// Sin tope práctico (11-oct-2026): con LIMIT 300 el panel contaba solo los
// últimos 300 y el total y los meses se quedaban clavados.
export async function listarLeads(limite = 10000): Promise<LeadRow[]> {
  if (!DB_CONFIGURADA) return []
  const porBase = await enTodas(async (sql, casilla) =>
    publicarLeads(await sql`SELECT * FROM leads WHERE eliminado_en IS NULL ORDER BY creado_en DESC LIMIT ${limite}`, casilla))
  return porBase.flatMap((b) => b.valor).sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime()).slice(0, limite)
}

/** Leads de la base anterior (solo lectura). null si no hay base anterior configurada; tira si la base no responde. */
export async function listarLeadsBaseAnterior(): Promise<LeadRow[] | null> {
  if (!sqlAnterior) return null
  const rows = await sqlAnterior`SELECT * FROM leads WHERE eliminado_en IS NULL ORDER BY creado_en DESC`
  return rows as unknown as LeadRow[]
}

/** Leads más nuevos que el id dado — usado por el panel para detectar "hay leads nuevos" al hacer polling. */
export async function leadsDesde(ultimoId: number): Promise<LeadRow[]> {
  if (!DB_CONFIGURADA) return []
  if (!conMultiples()) {
    const porBase = await enTodas(async (sql, casilla) =>
      publicarLeads(await sql`SELECT * FROM leads WHERE id > ${ultimoId} AND eliminado_en IS NULL ORDER BY creado_en DESC`, casilla))
    return porBase.flatMap((b) => b.valor)
  }
  // Con varias bases el id lleva el momento de creación: se piden los leads creados desde un
  // segundo antes y se filtra por id público.
  const desdeSeg = Math.max(0, Math.floor(ultimoId / POR_SEGUNDO) - 1)
  const porBase = await enTodas(async (sql, casilla) =>
    publicarLeads(await sql`SELECT * FROM leads WHERE creado_en >= to_timestamp(${desdeSeg}) AND eliminado_en IS NULL ORDER BY creado_en DESC`, casilla))
  return porBase.flatMap((b) => b.valor).filter((l) => l.id > ultimoId).sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime())
}

/**
 * Cambios desde el panel: estado, notas y/o fecha de seguimiento. Cada campo
 * es opcional; `seguimiento_en: null` borra el recordatorio. Cambiar la fecha
 * vuelve a armar el aviso (seguimiento_avisado = false).
 */
export async function actualizarLead(
  id: number,
  cambios: { estado?: EstadoLead; notas?: string; seguimiento_en?: string | null }
): Promise<void> {
  const d = deLead(id)
  if (!d) return
  const { sql, real } = d
  await asegurarTablas(d.casilla)
  if (cambios.estado !== undefined) {
    await sql`UPDATE leads SET estado = ${cambios.estado} WHERE id = ${real}`
  }
  if (cambios.notas !== undefined) {
    await sql`UPDATE leads SET notas = ${cambios.notas} WHERE id = ${real}`
  }
  if (cambios.seguimiento_en !== undefined) {
    await sql`UPDATE leads SET seguimiento_en = ${cambios.seguimiento_en}, seguimiento_avisado = false WHERE id = ${real}`
  }
}

/** Seguimientos cuya fecha ya llegó y todavía no se avisaron — los procesa el cron cada minuto. */
export async function seguimientosVencidos(): Promise<LeadRow[]> {
  if (!DB_CONFIGURADA) return []
  const porBase = await enTodas(async (sql, casilla) => publicarLeads(await sql`
    SELECT * FROM leads
    WHERE seguimiento_en IS NOT NULL
      AND seguimiento_en <= now()
      AND seguimiento_avisado = false
      AND eliminado_en IS NULL
    LIMIT 50
  `, casilla))
  return porBase.flatMap((b) => b.valor)
}

/** Base y id real de un lead según el id que ve el panel. null si esa base no está configurada. */
function deLead(id: number): { casilla: number; sql: Db; real: number } | null {
  if (!DB_CONFIGURADA) return null
  const { casilla, real } = decodificarLead(id)
  const sql = CASILLAS[casilla]
  return sql ? { casilla, sql, real } : null
}

export async function marcarSeguimientoAvisado(id: number): Promise<void> {
  const d = deLead(id)
  if (!d) return
  await asegurarTablas(d.casilla)
  await d.sql`UPDATE leads SET seguimiento_avisado = true WHERE id = ${d.real}`
}

/** Borrado desde el panel: soft delete (ver eliminado_en en asegurarTablas). */
export async function eliminarLead(id: number): Promise<void> {
  const d = deLead(id)
  if (!d) return
  await asegurarTablas(d.casilla)
  await d.sql`UPDATE leads SET eliminado_en = now() WHERE id = ${d.real}`
}

export async function marcarLeido(id: number, leido: boolean): Promise<void> {
  const d = deLead(id)
  if (!d) return
  await asegurarTablas(d.casilla)
  await d.sql`UPDATE leads SET leido = ${leido} WHERE id = ${d.real}`
}

// ─── Suscripciones push ─────────────────────────────────────────────────────

export interface SubscripcionPush {
  endpoint: string
  keys: { p256dh: string; auth: string }
}

export async function guardarSubscripcionPush(s: SubscripcionPush): Promise<void> {
  if (!DB_CONFIGURADA) return
  await enTodas(async (sql) => {
    await sql`
      INSERT INTO push_subscriptions (endpoint, p256dh, auth)
      VALUES (${s.endpoint}, ${s.keys.p256dh}, ${s.keys.auth})
      ON CONFLICT (endpoint) DO NOTHING
    `
  })
}

export async function borrarSubscripcionPush(endpoint: string): Promise<void> {
  if (!DB_CONFIGURADA) return
  await enTodas(async (sql) => {
    await sql`DELETE FROM push_subscriptions WHERE endpoint = ${endpoint}`
  })
}

export async function listarSubscripcionesPush(): Promise<SubscripcionPush[]> {
  if (!DB_CONFIGURADA) return []
  const porBase = await enTodas(async (sql) => sql`SELECT endpoint, p256dh, auth FROM push_subscriptions`)
  const unicas = new Map<string, SubscripcionPush>()
  for (const b of porBase) {
    for (const r of b.valor as { endpoint: string; p256dh: string; auth: string }[]) {
      unicas.set(r.endpoint, { endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } })
    }
  }
  return [...unicas.values()]
}


// ─── Reseñas ────────────────────────────────────────────────────────────────

export type EstadoResena = 'pendiente' | 'aprobada' | 'rechazada'

export interface ResenaRow {
  id: number
  creado_en: string
  prepaga_slug: string
  plan_nombre: string | null
  nombre: string
  ciudad: string | null
  rating: number
  texto: string
  estado: EstadoResena
  moderado_en: string | null
}

// El driver de Neon devuelve TIMESTAMPTZ como Date: se normaliza a ISO string
// para que la ficha (server) y el panel (JSON) usen siempre el mismo tipo.
function normalizarResena(r: Record<string, unknown>): ResenaRow {
  const iso = (v: unknown) => (v == null ? null : new Date(v as string | Date).toISOString())
  return { ...(r as unknown as ResenaRow), creado_en: iso(r.creado_en)!, moderado_en: iso(r.moderado_en) }
}

export async function guardarResena(r: { prepagaSlug: string; planNombre: string; nombre: string; ciudad: string; rating: number; texto: string; ipHash: string }): Promise<void> {
  if (!DB_CONFIGURADA) return
  await enPrimeraQueResponda(async (sql) => {
    await sql`
      INSERT INTO resenas (prepaga_slug, plan_nombre, nombre, ciudad, rating, texto, ip_hash)
      VALUES (${r.prepagaSlug}, ${r.planNombre || null}, ${r.nombre}, ${r.ciudad || null}, ${r.rating}, ${r.texto}, ${r.ipHash})
    `
  })
}

/** Reseñas enviadas desde esa IP en las últimas 24 hs (freno anti-spam). */
export async function resenasRecientesDeIp(ipHash: string): Promise<number> {
  if (!DB_CONFIGURADA) return 0
  const porBase = await enTodas(async (sql) => sql`SELECT count(*)::int AS n FROM resenas WHERE ip_hash = ${ipHash} AND creado_en > now() - interval '24 hours'`)
  return porBase.reduce((t, b) => t + ((b.valor[0] as { n: number } | undefined)?.n ?? 0), 0)
}

export async function listarResenas(estado?: EstadoResena): Promise<ResenaRow[]> {
  if (!DB_CONFIGURADA) return []
  const porBase = await enTodas(async (sql, casilla) => {
    const rows = estado
      ? await sql`SELECT id, creado_en, prepaga_slug, plan_nombre, nombre, ciudad, rating, texto, estado, moderado_en FROM resenas WHERE estado = ${estado} ORDER BY creado_en DESC LIMIT 300`
      : await sql`SELECT id, creado_en, prepaga_slug, plan_nombre, nombre, ciudad, rating, texto, estado, moderado_en FROM resenas ORDER BY creado_en DESC LIMIT 300`
    return (rows as Record<string, unknown>[]).map((r) => {
      const n = normalizarResena(r)
      return { ...n, id: idPublicoResena(casilla, n.id) }
    })
  })
  return porBase.flatMap((b) => b.valor).sort((a, b) => b.creado_en.localeCompare(a.creado_en)).slice(0, 300)
}

/** Aprobadas de una prepaga + resumen (promedio y cantidad) para la ficha y el rich snippet. */
export async function resenasAprobadas(prepagaSlug: string): Promise<{ resenas: ResenaRow[]; promedio: number; cantidad: number }> {
  if (!DB_CONFIGURADA) return { resenas: [], promedio: 0, cantidad: 0 }
  try {
    const porBase = await enTodas(async (sql, casilla) => {
      const [rows, resumen] = await Promise.all([
        sql`SELECT id, creado_en, prepaga_slug, plan_nombre, nombre, ciudad, rating, texto, estado, moderado_en FROM resenas WHERE prepaga_slug = ${prepagaSlug} AND estado = 'aprobada' ORDER BY creado_en DESC LIMIT 20`,
        sql`SELECT count(*)::int AS cantidad, coalesce(avg(rating), 0)::float AS promedio FROM resenas WHERE prepaga_slug = ${prepagaSlug} AND estado = 'aprobada'`,
      ])
      const r = resumen[0] as { cantidad: number; promedio: number }
      return {
        resenas: (rows as Record<string, unknown>[]).map((x) => {
          const n = normalizarResena(x)
          return { ...n, id: idPublicoResena(casilla, n.id) }
        }),
        cantidad: r.cantidad,
        suma: r.promedio * r.cantidad,
      }
    })
    const cantidad = porBase.reduce((t, b) => t + b.valor.cantidad, 0)
    const suma = porBase.reduce((t, b) => t + b.valor.suma, 0)
    const resenas = porBase.flatMap((b) => b.valor.resenas).sort((a, b) => b.creado_en.localeCompare(a.creado_en)).slice(0, 20)
    return { resenas, promedio: cantidad ? Math.round((suma / cantidad) * 10) / 10 : 0, cantidad }
  } catch (err) {
    console.error('[DB] error leyendo reseñas:', err)
    return { resenas: [], promedio: 0, cantidad: 0 }
  }
}

export async function moderarResena(id: number, estado: EstadoResena): Promise<string | null> {
  if (!DB_CONFIGURADA) return null
  const { casilla, real } = decodificarResena(id)
  const sql = CASILLAS[casilla]
  if (!sql) return null
  await asegurarTablas(casilla)
  const rows = await sql`UPDATE resenas SET estado = ${estado}, moderado_en = now() WHERE id = ${real} RETURNING prepaga_slug`
  return (rows[0] as { prepaga_slug: string } | undefined)?.prepaga_slug ?? null
}

/** Cupo diario por mail (14-oct-2026): cuántos leads reales (no de prueba) salieron hoy por el cupo. */
export async function contarCupoMailDesde(desdeISO: string): Promise<number> {
  if (!DB_CONFIGURADA) return 0
  try {
    const porBase = await enTodas(async (sql) => sql`
      SELECT count(*)::int AS n FROM leads
      WHERE (kommo_estado LIKE 'Cupo mail:%' OR kommo_estado = 'Dario B2')
        AND coalesce(fuente, '') NOT LIKE 'prueba%'
        AND creado_en >= ${desdeISO}`)
    return porBase.reduce((t, b) => t + (Number((b.valor[0] as { n: number } | undefined)?.n) || 0), 0)
  } catch (err) {
    console.error('[DB] error contando el cupo por mail:', err)
    return 0
  }
}
