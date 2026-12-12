import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prepagas, periodoTextoDe } from '@/lib/data/prepagas'
import { getProvinciaSEO, provinciasSEO } from '@/lib/data/zonas'
import { getPlanMenosCopago, getGrupoCartilla, ordenarPorCartilla } from '@/lib/data/cartilla-grupos'
import { SITE_NAME, SITE_URL, formatPrecio, PRECIO_VALIDO_HASTA, PARTNERS_OFICIALES_SLUGS } from '@/lib/utils'
import { anioPrecios, elegir, mesCorto, pesosTitulo, PLANES_PRECIO_ARRIBA, PLANES_TITULO_CON_PLAN, PLANES_TITULO_PRECIO, PLANES_TITULO_PRECIO_A30, FICHAS_PRECIOS_PRIMERO } from '@/lib/seo/titulos'
import { PrepagaLogo } from '@/components/ui/PrepagaLogo'
import { ContratarPlanButton } from '@/components/prepagas/ContratarPlanButton'
import { CartillaPlanTuZona } from '@/components/cartillas/CartillaPlanTuZona'
import { BotonPdfPlan } from '@/components/prepagas/BotonPdfPlan'
import { BarraCotizar } from '@/components/prepagas/BarraCotizar'
import { CajaPrecioPlan } from '@/components/prepagas/CajaPrecioPlan'
import { escalaPorEdad, preciosPorRegion, precioGrupo } from '@/lib/precios/motor'
import { coberturasMarca } from '@/lib/data/coberturas-marca'
import { sanatorios } from '@/lib/data/sanatorios'
import { linkCartillaPlan, CARTILLAS } from '@/lib/data/cartilla-zonas'
import { clavesRenombre, resumirZonaPlan } from '@/lib/cartilla-plan-resumen'
import { cartillaDePlan, cartillaConNombre } from '@/lib/cartilla-plan-nombre'
import { RankingZonaPage, rankingZonaMetadata } from '@/components/seo-local/RankingZonaPage'
import { PrepagaZonaPage, prepagaZonaMetadata } from '@/components/seo-local/PrepagaZonaPage'
import { LocalidadPage, localidadMetadata } from '@/components/seo-local/LocalidadPage'
import { comparativasPlanes, getComparativaPlanes, getComparativaParaPlan, type ComparativaPlanes } from '@/lib/data/comparativas-planes'
import { ComparativaPlanesPage, comparativaPlanesMetadata } from '@/components/prepagas/ComparativaPlanesPage'
import { paresComparativaAuto } from '@/lib/comparativas-auto'
import { CarruselPlanes, type TarjetaPlan } from '@/components/prepagas/CarruselPlanes'
import type { Prepaga } from '@/types'
import { ldJson } from '@/lib/jsonld'
import { TablaDiferenciasPlanes } from '@/components/prepagas/TablaDiferenciasPlanes'
import { ResumenPlan, faqResumenPlan } from '@/components/prepagas/ResumenPlan'
import { OG_SIZE, urlOgPlan, altOgPlan } from '@/lib/og/datos'
import { terminoPorSlug } from '@/lib/data/glosario'
import { coberturas as coberturasGenerales } from '@/lib/data/coberturas'

// Ítem de "¿Qué incluye el plan?" → tema de cobertura con página propia
// (Clarity 12–18 oct: en SMG20 tocaban "Óptica", "Dental" y "Especialistas"
// esperando el detalle y no pasaba nada). El orden importa: ortodoncia e
// implantes antes que odontología.
const TEMAS_COBERTURA: [RegExp, string][] = [
  [/ortodoncia/, 'ortodoncia'],
  [/implante/, 'implantes-dentales'],
  [/odont|dental/, 'odontologia'],
  [/óptic|optic|anteojo|lentes/, 'optica'],
  [/psic|salud mental/, 'psicologia'],
  [/matern|parto|embaraz/, 'maternidad'],
  [/kinesio|rehabilit|fisiot/, 'rehabilitacion'],
  [/farmac|medicament/, 'medicamentos'],
  [/urgenc|emergenc|guardia/, 'urgencias'],
  [/exterior|viajer|internacional/, 'exterior'],
  [/estétic|estetic|plástic|plastic/, 'cirugia-estetica'],
  [/oncol/, 'oncologia'],
  [/fertil/, 'fertilidad'],
  [/bariátr|bariatr/, 'cirugia-bariatrica'],
  [/reintegro/, 'reintegros'],
]
const SLUGS_COBERTURA_GENERAL = new Set(coberturasGenerales.map((c) => c.slug))

interface Props {
  params: Promise<{ slug: string; plan: string }>
  searchParams: Promise<{ cartilla?: string; provincia?: string }>
}

type Plan = Prepaga['planes'][number]

function getPerfilDelPlan(plan: Plan): { titulo: string; desc: string }[] {
  const items: { titulo: string; desc: string }[] = []
  if (!plan.copago) items.push({
    titulo: 'Usuarios frecuentes del sistema de salud',
    desc: 'Sin copago: cuanto más consultás, más te conviene. Especialistas, kinesio, estudios — todo sin ticket adicional.',
  })
  if (plan.copago) items.push({
    titulo: 'Personas jóvenes y en general sanas',
    desc: 'Con copago el costo mensual baja. Ideal si usás el sistema solo para urgencias y controles anuales.',
  })
  if (plan.redAbierta) items.push({
    titulo: 'Quienes eligen libremente su médico',
    desc: 'Red abierta: cualquier profesional de la cartilla, sin derivaciones ni restricción por zona o centro.',
  })
  if (!plan.redAbierta) items.push({
    titulo: 'Quienes se atienden siempre en el mismo centro',
    desc: 'Red cerrada con prestadores de calidad garantizada. Sin pagar de más por amplitud que no vas a usar.',
  })
  const tieneMaternidad = plan.cobertura.some(c => c.toLowerCase().includes('maternidad'))
  if (tieneMaternidad) items.push({
    titulo: 'Parejas con planes de tener hijos',
    desc: 'Maternidad y parto cubiertos. Incluye controles de embarazo, pediatría y primer año del bebé.',
  })
  const tieneSaludMental = plan.cobertura.some(c => c.toLowerCase().includes('psicolog') || c.toLowerCase().includes('salud mental'))
  if (tieneSaludMental) items.push({
    titulo: 'Quienes usan o planean usar salud mental',
    desc: 'Psicología incluida. Sin derivación médica previa para empezar a atenderte.',
  })
  return items.slice(0, 3)
}

// Contenido SEO de plan (Darío, 23-sep-2026; primero Swiss, después
// OSDE, Premedic, Avalian y Sancor): todo sale de datos con fuente — escala de
// precio por edad del cuadro tarifario SSSalud y la cobertura plan por plan de
// las fichas oficiales (coberturas-marca.ts), cuando la hay.
// Medifé se sumó el 28-sep-2026 (Darío: mejorar las páginas de planes de
// todas las prepagas). Prevención espera: su cuadro oficial tiene solo tres
// franjas de edad con valores que hay que confirmar.
const PREPAGAS_PLAN_SEO = ['swiss-medical', 'osde', 'premedic', 'avalian', 'sancor-salud', 'medife']

/** Nombre corto del plan como se busca: "Swiss Medical SMG20", "OSDE 210".
 *  Si el nombre no tiene número queda "Plan": "Medifé Plan Oro" (se busca
 *  "medife plan oro", no "medife oro"). */
function codigoPlan(plan: Plan) {
  const corto = plan.nombre.replace(/^Plan\s+/, '')
  return /\d/.test(corto) ? corto : plan.nombre
}


function regionTexto(r: string) {
  if (/^(general|avalian)$/i.test(r)) return 'lista general'
  if (r === r.toUpperCase() && r.length > 4) return r.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()).replace(/ (De|Del|Y) /g, (x) => x.toLowerCase())
  return r
}

function contenidoPlan(prep: Prepaga, plan: Plan) {
  if (!PREPAGAS_PLAN_SEO.includes(prep.slug)) return null
  const codigo = codigoPlan(plan)
  const nombreLargo = `${prep.nombre} ${codigo}`
  const escala = escalaPorEdad(prep.slug, plan.slug, 'caba')
  const region = escala ? regionTexto(escala.region) : ''
  const coberturas = coberturasMarca
    .filter((c) => c.prepagaSlug === prep.slug)
    .flatMap((c) => c.planes.filter((f) => f.planSlugs.includes(plan.slug)).map((f) => ({ tema: c.tema, nombre: c.temaNombre, fila: f })))
  const reintegros = coberturas.find((c) => c.tema === 'reintegros')?.fila
  const precioEdad = (edad: number) => escala?.rangos.find((x) => x.desde <= edad && edad <= x.hasta)?.precio
  // Plan siguiente en la escalera (orden por precio a los 30), sin variantes
  // (Sport de Swiss, GEN, Digital Flex y con coseguro de Sancor, planes con edad acotada)
  const orden = [...prep.planes]
    .filter((x) => !x.slug.startsWith('sport') && !x.slug.endsWith('-cc') && !x.slug.includes('digital-flex') && !x.edadMaxima)
    .sort((a, b) => a.precio - b.precio)
  const idx = orden.findIndex((x) => x.slug === plan.slug)
  const siguiente = idx >= 0 ? orden[idx + 1] : undefined
  const anterior = idx > 0 ? orden[idx - 1] : undefined
  const regiones = preciosPorRegion(prep.slug, plan.slug)
  const diferencias = tablaDiferencias(prep, plan, siguiente ?? anterior, coberturas)
  const faqs: { q: string; a: string }[] = []
  if (escala) {
    const edades = [40, 50, 60].filter((e) => precioEdad(e))
    faqs.push({
      q: `¿Cuánto cuesta el ${nombreLargo} según la edad?`,
      a: `Según el cuadro tarifario que ${prep.nombre} declara ante la Superintendencia de Servicios de Salud (${periodoTextoDe(prep.slug)}, ${region}, contratación directa, IVA incluido): ${edades.map((e) => `${formatPrecio(precioEdad(e)!)} a los ${e} años`).join(', ')}. ${prep.nombre} ajusta el precio por rangos de edad; hasta los ${escala.rangos[0].hasta} años se paga ${formatPrecio(escala.rangos[0].precio)}.`,
    })
  }
  if (reintegros && !reintegros.sinDato) {
    faqs.push({
      q: `¿El ${nombreLargo} tiene reintegros?`,
      a: reintegros.incluido
        ? `Sí. Según la ficha oficial, el ${codigo} incluye reintegros${reintegros.detalle ? ` (${reintegros.detalle.toLowerCase()})` : ''}: podés atenderte fuera de cartilla y pedir el reintegro, con topes por práctica.`
        : `No. Según la ficha oficial, el ${codigo} no tiene reintegros: te atendés con los prestadores de la cartilla.`,
    })
  }
  if (siguiente && diferencias && diferencias.otro.slug === siguiente.slug) {
    // Con datos concretos (28-sep-2026): se busca "smg20 vs smg30"
    const cod2 = codigoPlan(siguiente)
    const p30 = diferencias.filas.find((f) => f.edad === 30)
    const plano = (t: string) => (/^[✓✕] /.test(t) ? t.slice(2).replace(/^\S/, (c) => c.toLowerCase()) : t.replace(/^(Con|Sin) /, (m) => m.toLowerCase()))
    const cambios = diferencias.filas.filter((f) => !f.edad && f.a !== f.b).slice(0, 3).map((f) => `${f.label.toLowerCase()}: ${plano(f.a)} en el ${codigo} y ${plano(f.b)} en el ${cod2}`)
    faqs.push({
      q: `¿Qué diferencia hay entre el ${codigo} y el ${cod2} de ${prep.nombre}?`,
      a: `${p30 ? `A los 30 años, en la lista oficial de ${periodoTextoDe(prep.slug).toLowerCase()} (${region}), el ${codigo} sale ${p30.a} y el ${cod2} ${p30.b} por mes. ` : ''}${cambios.length ? `Cambia ${cambios.join('; ')}. ` : ''}${siguiente.descripcion}`,
    })
  }
  // Precio por grupo familiar (14-oct-2026, keyword research: "cuánto sale
  // osde 210 para 3/4 personas", "para grupo familiar", "para jubilados").
  // Motor oficial (cuadro SSSalud, CABA/AMBA, directo, IVA incluido).
  const GRUPOS: { label: string; edades: number[] }[] = [
    { label: 'Pareja de 35 años', edades: [35, 35] },
    { label: '1 adulto (35) y 1 hijo (5)', edades: [35, 5] },
    { label: '2 adultos (35) y 1 hijo (5)', edades: [35, 35, 5] },
    { label: '2 adultos (35) y 2 hijos (5 y 8)', edades: [35, 35, 5, 8] },
    { label: 'Pareja de 50 años', edades: [50, 50] },
    { label: 'Pareja de 65 años', edades: [65, 65] },
  ]
  // Swiss: los hijos menores de 21 pagan tarifa de hijo, que el cuadro de la
  // SSSalud no trae; la aplica el motor (lib/precios/tarifa-hijo.ts).
  const conTarifaHijo = prep.slug === 'swiss-medical'
  const familias = escala
    ? GRUPOS.flatMap((g) => { const r = precioGrupo(prep.slug, plan.slug, g.edades, 'caba'); return r ? [{ ...g, total: r.total }] : [] })
    : []
  const fam4 = familias.find((x) => x.edades.length === 4)
  if (fam4) {
    faqs.push({
      q: `¿Cuánto sale el ${nombreLargo} para una familia de 4?`,
      a: `Para 2 adultos de 35 años y 2 hijos de 5 y 8, el ${nombreLargo} sale ${formatPrecio(fam4.total)} por mes de lista (${periodoTextoDe(prep.slug)}, ${region}, contratación directa, IVA incluido), ${conTarifaHijo ? 'con los adultos según el cuadro tarifario oficial y los hijos con la tarifa de hijo de Swiss Medical' : 'según el cuadro tarifario oficial'}. Si derivás aportes, el valor baja.`,
    })
  }
  const may = familias.find((x) => x.edades[0] === 65)
  if (may) {
    faqs.push({
      q: `¿Cuánto cuesta el ${nombreLargo} para jubilados o mayores de 65?`,
      a: `Para una persona de 65 años, el ${nombreLargo} sale ${formatPrecio(may.total / 2)} por mes de lista; una pareja de 65, ${formatPrecio(may.total)} (${periodoTextoDe(prep.slug)}, ${region}, cuadro tarifario oficial). Para afiliarte por primera vez tenés que tener 66 años o menos: las prepagas aceptan ingresos nuevos hasta los 66. Si ya sos afiliado, conservás tu plan.`,
    })
  }
  // "¿El OSDE 210 cubre anteojos?" y similares, desde las fichas oficiales
  const PREG: Record<string, string> = {
    optica: 'cubre anteojos', ortodoncia: 'cubre ortodoncia', 'implantes-dentales': 'cubre implantes dentales',
    'cirugia-estetica': 'cubre cirugías estéticas', exterior: 'tiene cobertura en el exterior', psicologia: 'cubre psicología',
    odontologia: 'cubre odontología', anticonceptivos: 'cubre anticonceptivos',
  }
  for (const c of coberturas) {
    const verbo = PREG[c.tema]
    if (!verbo || c.fila.sinDato) continue
    faqs.push({
      q: `¿El ${nombreLargo} ${verbo}?`,
      a: c.fila.incluido
        ? `Sí. Según la ficha oficial de ${prep.nombre}: ${c.fila.detalle ? c.fila.detalle.replace(/^\S/, (ch) => ch.toLowerCase()) : 'incluido'}.`
        : `No. Según la ficha oficial de ${prep.nombre}, el ${codigo} no incluye ${c.nombre.toLowerCase()}${c.fila.detalle ? ` (${c.fila.detalle.toLowerCase()})` : ''}.`,
    })
  }
  // Preguntas que más hacen los clientes en los chats del CRM (3-nov-2026). Copago ($14.000 fijo en consultas; en
  // estudios, tres niveles sin monto publicado, Darío 5-nov-2026) y embarazo
  // (2 meses de carencia, no se ingresa embarazada): Darío como asesor oficial de Swiss Medical (base de
  // conocimiento del CRM). PMO sin carencia: Ley 26.682, igual que la guía de carencias de Swiss Medical.
  if (prep.slug === 'swiss-medical') {
    if (plan.copago) {
      const sinCopago = plan.slug === 's2' ? 'SMG20' : 'SMG02'
      faqs.push({
        q: `¿Cuánto es el copago del ${codigo} y en qué se paga?`,
        a: `En las consultas es un copago fijo de $14.000. En los estudios el copago no es fijo: depende del tipo de estudio (hay tres niveles). La internación y el resto de la cobertura no tienen copago. Si preferís no pagar copago, el mismo nivel de plan sin copago es el ${sinCopago}.`,
      })
    }
    faqs.push({
      q: `¿Desde cuándo tengo cobertura con el ${codigo}?`,
      a: 'Desde el día del alta. Por la Ley 26.682, lo que está en el PMO no tiene carencia; si hay plazos para otras prestaciones, figuran en el anexo del plan. Para embarazo hay una carencia de 2 meses desde el alta, y no se puede ingresar con un embarazo en curso.',
    })
  }
  return { codigo, nombreLargo, escala, region, coberturas, faqs, regiones, diferencias, familias }
}

type FilaCobertura = { tema: string; nombre: string; fila: { incluido: boolean; detalle?: string; sinDato?: boolean } }

function textoCobertura(f?: FilaCobertura['fila']): string {
  if (!f || f.sinDato) return 'Sin dato'
  return f.incluido ? `✓ ${f.detalle ?? 'Incluido'}` : `✕ ${f.detalle ?? 'No incluido'}`
}

/** Tabla del plan contra el escalón vecino, solo con datos oficiales: precio
 *  de lista por edad (SSSalud), copago, cartilla y lo que dicen las fichas. */
function tablaDiferencias(prep: Prepaga, plan: Plan, otro: Plan | undefined, coberturas: FilaCobertura[]) {
  if (!otro) return null
  const e1 = escalaPorEdad(prep.slug, plan.slug, 'caba')
  const e2 = escalaPorEdad(prep.slug, otro.slug, 'caba')
  if (!e1 || !e2) return null
  const precio = (e: typeof e1, edad: number) => e.rangos.find((x) => x.desde <= edad && edad <= x.hasta)?.precio
  // mejora: en qué columna está lo que se suma (14-oct-2026, Darío: "que en
  // el 410 se marque con color lo que se agrega", fácil y pragmático)
  const filas: { label: string; a: string; b: string; edad?: number; mejora?: 'a' | 'b' }[] = []
  const superior: 'a' | 'b' = otro.precio > plan.precio ? 'b' : 'a'
  for (const edad of [30, 45, 60]) {
    const a = precio(e1, edad)
    const b = precio(e2, edad)
    if (a && b) filas.push({ label: `Precio de lista a los ${edad} años`, a: formatPrecio(a), b: formatPrecio(b), edad })
  }
  filas.push({ label: 'Copago en consultas', a: plan.copago ? 'Con copago' : 'Sin copago', b: otro.copago ? 'Con copago' : 'Sin copago',
    mejora: plan.copago === otro.copago ? undefined : plan.copago ? 'b' : 'a' })
  const c1 = cartillaDePlan(CARTILLAS[prep.slug], plan.slug)
  const c2 = cartillaDePlan(CARTILLAS[prep.slug], otro.slug)
  if (c1 && c2) filas.push({ label: 'Cartilla', a: c1, b: c2, mejora: c1 === c2 ? undefined : superior })
  const delOtro = coberturasMarca
    .filter((c) => c.prepagaSlug === prep.slug)
    .flatMap((c) => c.planes.filter((f) => f.planSlugs.includes(otro.slug)).map((f) => ({ tema: c.tema, nombre: c.temaNombre, fila: f })))
  for (const t of [...new Set([...coberturas.map((c) => c.tema), ...delOtro.map((c) => c.tema)])]) {
    const x = coberturas.find((c) => c.tema === t)
    const y = delOtro.find((c) => c.tema === t)
    const a = textoCobertura(x?.fila)
    const b = textoCobertura(y?.fila)
    const ia = !!x?.fila.incluido && !x.fila.sinDato
    const ib = !!y?.fila.incluido && !y.fila.sinDato
    const mejora = a === b || x?.fila.sinDato || y?.fila.sinDato ? undefined : ia && !ib ? 'a' : ib && !ia ? 'b' : ia && ib ? superior : undefined
    filas.push({ label: (x ?? y)!.nombre, a, b, mejora })
  }
  return { otro, esSuperior: otro.precio > plan.precio, filas, conFichas: coberturas.length + delOtro.length > 0 }
}

// Comparativas automáticas plan vs plan vecino (4-oct-2026): los pares salen
// de lib/comparativas-auto.ts; el contenido, de la misma tabla de diferencias
// de la página de plan (cuadro SSSalud, fichas oficiales, cartillas).
function comparativaAuto(slug: string, planSlug: string) {
  const c = paresComparativaAuto().find((x) => x.prep.slug === slug && x.slug === planSlug)
  if (!c) return null
  const { prep, plan1, plan2 } = c
  const cob1 = coberturasMarca
    .filter((x) => x.prepagaSlug === prep.slug)
    .flatMap((x) => x.planes.filter((f) => f.planSlugs.includes(plan1.slug)).map((f) => ({ tema: x.tema, nombre: x.temaNombre, fila: f })))
  const dif = tablaDiferencias(prep, plan1, plan2, cob1)
  if (!dif) return null
  const [cod1, cod2] = [codigoPlan(plan1), codigoPlan(plan2)]
  const e1 = escalaPorEdad(prep.slug, plan1.slug, 'caba')!
  const e2 = escalaPorEdad(prep.slug, plan2.slug, 'caba')!
  const precio = (e: typeof e1, edad: number) => e.rangos.find((x) => x.desde <= edad && edad <= x.hasta)?.precio ?? 0
  const region = regionTexto(e1.region)
  const d30 = precio(e2, 30) - precio(e1, 30)
  const plano = (t: string) => (/^[✓✕] /.test(t) ? t.slice(2).replace(/^\S/, (ch) => ch.toLowerCase()) : t.replace(/^(Con|Sin) /, (m) => m.toLowerCase()))
  const cambios = dif.filas.filter((f) => !f.edad && f.a !== f.b)
  const textoCambios = cambios.slice(0, 4).map((f) => `${f.label.toLowerCase()}: ${plano(f.a)} en el ${cod1} y ${plano(f.b)} en el ${cod2}`)
  const comp: ComparativaPlanes = {
    slug: planSlug,
    prepagaSlug: prep.slug,
    plan1Slug: plan1.slug,
    plan2Slug: plan2.slug,
    // H1 alineado con el título de Google (17-oct-2026)
    titulo: `${prep.nombre} ${cod1} vs ${cod2}: precio y qué suma el ${plan2.precio >= plan1.precio ? cod2 : cod1}`,
    descripcion: `Diferencias entre el ${cod1} y el ${cod2} de ${prep.nombre}: precio por edad según la lista oficial, copago, cartilla y coberturas.`,
    respuestaCorta: `A los 30 años, el ${cod2} cuesta ${formatPrecio(Math.abs(d30))} ${d30 >= 0 ? 'más' : 'menos'} por mes que el ${cod1} (lista oficial de ${periodoTextoDe(prep.slug).toLowerCase()}, ${region}).${textoCambios.length ? ` Lo que cambia: ${textoCambios.join('; ')}.` : ' Según los datos oficiales que relevamos, el resto de la cobertura es igual.'}`,
    veredicto: `Conviene el ${cod1} si buscás la cuota más baja de los dos${plan1.copago && !plan2.copago ? ' y vas poco al médico, porque tiene copago en consultas' : ''}. Conviene el ${cod2} si ${cambios.length ? `te importa lo que suma (${cambios.slice(0, 3).map((f) => f.label.toLowerCase()).join(', ')})` : 'preferís el plan superior'} y la diferencia de ${formatPrecio(Math.abs(d30))} por mes te cierra. Si trabajás en relación de dependencia, tus aportes pueden cubrir parte de la cuota o toda: cotizalo para ver tu número exacto.`,
    faqExtra: [
      {
        q: `¿Cuánto más sale el ${cod2} que el ${cod1}?`,
        a: `Según el cuadro tarifario que ${prep.nombre} declara ante la Superintendencia de Servicios de Salud (${periodoTextoDe(prep.slug)}, ${region}, IVA incluido): ${[30, 45, 60].filter((e) => precio(e1, e) && precio(e2, e)).map((e) => `a los ${e} años, ${formatPrecio(precio(e1, e))} el ${cod1} y ${formatPrecio(precio(e2, e))} el ${cod2}`).join('; ')}.`,
      },
      ...(textoCambios.length
        ? [{ q: `¿Qué cambia entre el ${cod1} y el ${cod2}?`, a: `${textoCambios.join('. ').replace(/^\S/, (ch) => ch.toUpperCase())}. Datos de las fichas oficiales y la cartilla de ${prep.nombre}.` }]
        : []),
      { q: `¿Puedo pasar del ${cod1} al ${cod2}?`, a: `Sí, se puede cambiar de plan dentro de ${prep.nombre}. Al subir de plan pueden aplicar carencias para las prestaciones nuevas: consultalo con un asesor antes de hacer el cambio.` },
    ],
  }
  return { comp, prep, plan1, plan2, filas: dif.filas }
}

/** Línea de un plan: las variantes (GEN, con coseguro, Digital Flex, Sport) son escaleras aparte */
function lineaDePlan(slug: string): string {
  if (slug.endsWith('-gen')) return 'gen'
  if (slug.endsWith('-cc')) return 'cc'
  if (slug.includes('digital-flex')) return 'digital-flex'
  if (slug.startsWith('sport')) return 'sport'
  return 'principal'
}

function buildPlanFAQs(plan: Plan, prep: Prepaga) {
  return [
    {
      q: `¿Cuánto cuesta el ${plan.nombre} de ${prep.nombre}?`,
      a: !Number.isFinite(plan.precio)
        ? `${prep.nombre} no publica un precio de lista oficial del ${plan.nombre}: se cotiza según tu edad, tu zona y tu grupo familiar. Cotizá gratis en PrepagaYa y un asesor te pasa el valor exacto.`
        : `El ${plan.nombre} de ${prep.nombre} cuesta ${formatPrecio(plan.precio)} por mes (precio de lista para una persona de 30 años, ${periodoTextoDe(prep.slug).toLowerCase()}). El valor final varía según tu edad y tu provincia: a mayor edad, mayor es el costo mensual. Cotizá gratis en PrepagaYa para ver el precio exacto de tu perfil.`,
    },
    {
      q: `¿El ${plan.nombre} tiene copago en consultas?`,
      a: plan.copago
        ? `Sí, el ${plan.nombre} tiene copago en consultas médicas. Pagás un adicional por cada consulta, lo que baja la cuota mensual. Ideal si no usás el sistema con frecuencia.`
        : `No, el ${plan.nombre} no tiene copago en consultas. Podés ir al médico sin pagar nada extra por cada visita. Conviene si usás el sistema con frecuencia.`,
    },
    {
      q: `¿Qué cubre el ${plan.nombre} de ${prep.nombre}?`,
      a: `El ${plan.nombre} incluye: ${plan.cobertura.join(', ')}. La red es ${plan.redAbierta ? 'abierta (libre elección de prestador)' : 'cerrada (centros propios y convenios específicos)'}.`,
    },
    {
      q: `¿Cómo contratar el ${plan.nombre}?`,
      a: `Cotizá el precio exacto para tu edad usando el comparador gratuito de PrepagaYa. Un asesor te va a contactar para completar el trámite sin costo adicional.`,
    },
  ]
}

// Este segmento despacha dos silos: /prepagas/[prepaga]/[plan] (planes) y
// /prepagas/[provincia]/{mejores-prepagas|prepaga|localidad} (SEO local).
export async function generateStaticParams() {
  return [
    ...prepagas.flatMap((p) =>
      p.planes.map((pl) => ({ slug: p.slug, plan: pl.slug }))
    ),
    ...comparativasPlanes.map((c) => ({ slug: c.prepagaSlug, plan: c.slug })),
    ...paresComparativaAuto().map((c) => ({ slug: c.prep.slug, plan: c.slug })),
    ...provinciasSEO.flatMap((prov) => [
      { slug: prov.slug, plan: 'mejores-prepagas' },
      ...prov.prepagas.filter((pz) => pz.enSitio).map((pz) => ({ slug: prov.slug, plan: pz.slug })),
      ...prov.localidades.map((loc) => ({ slug: prov.slug, plan: loc.slug })),
    ]),
  ]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, plan: planSlug } = await params
  const prov = getProvinciaSEO(slug)
  if (prov) {
    if (planSlug === 'mejores-prepagas') return rankingZonaMetadata(prov)
    const pz = prov.prepagas.find((x) => x.slug === planSlug && x.enSitio)
    if (pz) return prepagaZonaMetadata(prov, pz)
    const loc = prov.localidades.find((l) => l.slug === planSlug)
    if (loc) return localidadMetadata(prov, loc)
    return {}
  }
  const comp = getComparativaPlanes(slug, planSlug)
  if (comp) {
    const prepComp = prepagas.find((p) => p.slug === comp.prepagaSlug)
    const plan1Comp = prepComp?.planes.find((pl) => pl.slug === comp.plan1Slug)
    const plan2Comp = prepComp?.planes.find((pl) => pl.slug === comp.plan2Slug)
    if (prepComp && plan1Comp && plan2Comp) return comparativaPlanesMetadata(comp, prepComp, plan1Comp, plan2Comp)
    return {}
  }
  const auto = comparativaAuto(slug, planSlug)
  if (auto) return comparativaPlanesMetadata(auto.comp, auto.prep, auto.plan1, auto.plan2)
  const prep = prepagas.find((p) => p.slug === slug)
  const plan = prep?.planes.find((pl) => pl.slug === planSlug)
  if (!prep || !plan) return {}
  const escalaMeta = PREPAGAS_PLAN_SEO.includes(prep.slug) ? escalaPorEdad(prep.slug, plan.slug, 'caba') : null
  // "Qué cubre" en vez de "Cartilla" (22-sep-2026): la cartilla del plan vive
  // en /cartillas/[prepaga]/plan-x; acá se enlaza (ver cartillaPlanLink).
  // Swiss: "Swiss Medical SMG20" (sin "Plan", es como se busca) + precio por edad
  // "Cuánto sale" (23-sep-2026): misma intención que las fichas de prepaga.
  // absolute: sin "| PrepagaYa", para que Google lo muestre completo.
  const clavePlan = `${prep.slug}/${plan.slug}`
  const precioA30Meta = escalaMeta?.rangos.find((r) => r.desde <= 30 && 30 <= r.hasta)?.precio
  const titulo = escalaMeta && PLANES_TITULO_CON_PLAN.includes(clavePlan)
    // Prueba del 23-nov-2026: "Plan" delante, como se busca; sigue el "desde" porque el monto es el de la franja más joven
    ? elegir([
        `Plan ${codigoPlan(plan)} ${prep.nombre} precio ${mesCorto()}: desde ${pesosTitulo(escalaMeta.rangos[0].precio)}/mes`,
        `Plan ${codigoPlan(plan)} ${prep.nombre} precio: desde ${pesosTitulo(escalaMeta.rangos[0].precio)}/mes`,
      ])
    : escalaMeta && precioA30Meta && PLANES_TITULO_PRECIO_A30.includes(clavePlan)
    // Prueba del 23-nov-2026: el precio a los 30 años (el de /precios y el que se compara), no el de los 27
    ? elegir([
        `${prep.nombre} ${codigoPlan(plan)} precio ${periodoTextoDe(prep.slug).toLowerCase()}: ${pesosTitulo(precioA30Meta)}/mes a los 30 años`,
        `${prep.nombre} ${codigoPlan(plan)} precio: ${pesosTitulo(precioA30Meta)}/mes a los 30 años`,
      ])
    : escalaMeta && PLANES_TITULO_PRECIO.includes(clavePlan)
    // Ola 2 de CTR (29-oct-2026): "precio" pegado al plan, como se busca, y
    // "desde" porque el monto es el de la franja más joven
    ? elegir([
        `${prep.nombre} ${codigoPlan(plan)} precio ${periodoTextoDe(prep.slug).toLowerCase()}: desde ${pesosTitulo(escalaMeta.rangos[0].precio)}/mes y qué cubre`,
        `${prep.nombre} ${codigoPlan(plan)} precio ${periodoTextoDe(prep.slug).toLowerCase()}: desde ${pesosTitulo(escalaMeta.rangos[0].precio)}/mes`,
      ])
    : escalaMeta
    // Precio en el título (11-oct-2026): las búsquedas "smg20 precio 2026",
    // "osde 210 precio" tenían impresiones y 0 clics con el título sin monto
    ? `${prep.nombre} ${codigoPlan(plan)}: ${formatPrecio(escalaMeta.rangos[0].precio)}/mes y qué cubre (${periodoTextoDe(prep.slug).toLowerCase()})`
    : `${prep.nombre} ${plan.nombre}: cuánto sale en ${periodoTextoDe(prep.slug).toLowerCase()} y qué cubre`
  const descripcion = escalaMeta && precioA30Meta && PLANES_TITULO_PRECIO_A30.includes(clavePlan)
    ? `Precio oficial del ${codigoPlan(plan)} de ${prep.nombre}: ${pesosTitulo(precioA30Meta)}/mes a los 30 años (desde ${pesosTitulo(escalaMeta.rangos[0].precio)} hasta los ${escalaMeta.rangos[0].hasta}). ${plan.copago ? 'Con copago' : 'Sin copago'}. Precio por edad, qué cubre y sanatorios.`
    : escalaMeta
    ? `Precio oficial del ${codigoPlan(plan)} de ${prep.nombre}: ${formatPrecio(escalaMeta.rangos[0].precio)}/mes hasta los ${escalaMeta.rangos[0].hasta} años. ${plan.copago ? 'Con copago' : 'Sin copago'}. Precio por edad, qué cubre y sanatorios.${prep.slug === 'swiss-medical' ? ' Cotizá con 15% OFF.' : ''}`
    : !Number.isFinite(plan.precio)
      ? `${prep.nombre} ${plan.nombre}: qué cubre, ${plan.copago ? 'con copago' : 'sin copago'}, red ${plan.redAbierta ? 'abierta' : 'cerrada'}. Sin lista de precios oficial: cotizalo gratis para tu edad y zona.`
      : `${prep.nombre} ${plan.nombre} cuesta ${formatPrecio(plan.precio)}/mes (persona de 30 años, ${periodoTextoDe(prep.slug).toLowerCase()}${plan.fuentePrecio === 'sssalud' ? ', lista oficial SSSalud' : ''}). ${plan.copago ? 'Con copago.' : 'Sin copago.'} Red ${plan.redAbierta ? 'abierta' : 'cerrada'}. Cotizá el precio exacto para tu edad gratis.`
  // Título y descripción propios de un plan (27-nov-2026): "osde flux" (2.761
  // impresiones, pos. 8,7) y "osde flux precio" (1.414) en Search Console los
  // ganaba la comparación Flux vs 210; esta es la página dueña de "osde flux" y
  // "osde plan joven". El precio del Flux no es público: no se promete un monto.
  const propia = META_PLAN_PROPIA[clavePlan]
  const tituloFinal = propia?.titulo ?? titulo
  const descripcionFinal = propia?.descripcion ?? descripcion
  const url = `${SITE_URL}/prepagas/${slug}/${planSlug}`
  // Imagen del plan (20-oct-2026, lib/og/tarjeta.tsx). Con openGraph propio, el
  // título al compartir deja de ser el genérico del layout.
  const imagen = { url: urlOgPlan(prep.slug, plan.slug), ...OG_SIZE, alt: altOgPlan(prep, plan) }
  return {
    title: { absolute: tituloFinal },
    description: descripcionFinal,
    openGraph: { type: 'website', locale: 'es_AR', siteName: SITE_NAME, url, title: tituloFinal, description: descripcionFinal, images: [imagen] },
    twitter: { card: 'summary_large_image', title: tituloFinal, description: descripcionFinal, images: [imagen.url] },
    alternates: { canonical: url },
    keywords: [
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()}`,
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()} precio`,
      `precio ${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()}`,
      `cuanto sale ${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()}`,
      `cuanto cuesta ${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()}`,
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()} cobertura`,
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()} que cubre`,
      // "cartilla" (29-sep-2026): autocomplete y "la gente también pregunta" de
      // Google muestran esta intención con mucho volumen y la página no la
      // tenía en keywords, aunque sí tiene el contenido (cartillaPlanLink,
      // sección "Qué incluye el plan").
      `cartilla ${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()}`,
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()} cartilla`,
      `${prep.nombre.toLowerCase()} ${plan.nombre.toLowerCase()} opiniones`,
    ],
  }
}

const META_PLAN_PROPIA: Record<string, { titulo: string; descripcion: string }> = {
  'osde/flux': {
    titulo: `OSDE Flux ${anioPrecios()}: qué cubre, edad y precio del plan joven`,
    descripcion: 'El plan joven de OSDE, pensado para 18 a 35 años: consultas sin copago, psicología sin tope, ortodoncia y lentes. Su precio no es público: cotizalo gratis.',
  },
}

// Planes donde se busca más el precio que la cartilla (Search Console, ago-oct 2026): ahí la tabla de
// precio por edad va primero. En el resto va primero la cartilla de tu zona.
// Preguntas propias de un plan (12-dic-2026): lo único del post /blog/osde-plan-flux-que-es, que se consolidó acá con
// un 308. "osde flux" (2.761 impresiones, posición 8,7) se repartía entre el post y esta página; desde el 27-nov Google
// seguía mandando más visitas al post (Vercel). Fuentes: osde.com.ar/planes/flux y Cadena 3 (6-oct-2025).
const FAQS_PLAN_PROPIAS: Record<string, { q: string; a: string }[]> = {
  'osde/flux': [
    {
      q: '¿El Plan Flux de OSDE es solo para menores de 35 años?',
      a: 'OSDE lo diseñó para personas de 18 a 35 años, pero su página oficial no fija una edad máxima para contratarlo. Según la prensa (Cadena 3, octubre de 2025) puede contratarlo cualquier persona, y algunos beneficios son solo para quienes tienen entre 18 y 35: ortodoncia, placa miorrelajante, óptica superadora y un beneficio a elección. Confirmá la edad y los beneficios al cotizar.',
    },
    {
      q: '¿Qué tiene el Plan Flux que no tiene el 210?',
      a: 'Los anticonceptivos al 100% no son una diferencia: OSDE los cubre así en todos sus planes. Lo que el Flux destaca en su página oficial y no figura en las fichas del 210 es la psicología sin tope de sesiones, la ortodoncia y la placa de descanso, los lentes recetados, la kinesiología, el chequeo anual, la asistencia al viajero en países limítrofes y la membresía de un año. Que no figure en la ficha del 210 no prueba que el 210 no lo cubra: la comparación punto por punto está en "OSDE Flux vs 210".',
    },
    {
      q: '¿Conviene el Plan Flux o el 310 de OSDE?',
      a: 'El 310 tiene una cobertura más amplia en general (por ejemplo, el Hospital Alemán en cartilla). El Flux tiene ventajas puntuales para jóvenes: la más fuerte es la psicología sin tope de sesiones. La prensa informó que la psicología del Flux lleva copago: pedí el monto al cotizar. Como OSDE no publica el precio del Flux, lo que se puede comparar de verdad es la cuota que te coticen: pedila junto a la del 210 y la del 310.',
    },
  ],
}

const PRIMERO_PRECIO: Record<string, string[]> = { osde: ['210', '310', '410', '510', 'flux'], 'sancor-salud': ['plan-3000', 'plan-3000-gen'] }

export default async function PlanPage({ params, searchParams }: Props) {
  const { slug, plan: planSlug } = await params
  const prov = getProvinciaSEO(slug)
  if (prov) {
    if (planSlug === 'mejores-prepagas') return <RankingZonaPage prov={prov} />
    const pz = prov.prepagas.find((x) => x.slug === planSlug && x.enSitio)
    if (pz) return <PrepagaZonaPage prov={prov} pz={pz} />
    const loc = prov.localidades.find((l) => l.slug === planSlug)
    if (loc) return <LocalidadPage prov={prov} loc={loc} />
    notFound()
  }
  const comp = getComparativaPlanes(slug, planSlug)
  if (comp) {
    const prepComp = prepagas.find((p) => p.slug === comp.prepagaSlug)
    const plan1Comp = prepComp?.planes.find((pl) => pl.slug === comp.plan1Slug)
    const plan2Comp = prepComp?.planes.find((pl) => pl.slug === comp.plan2Slug)
    if (!prepComp || !plan1Comp || !plan2Comp) notFound()
    return <ComparativaPlanesPage comp={comp} prep={prepComp} plan1={plan1Comp} plan2={plan2Comp} />
  }
  const auto = comparativaAuto(slug, planSlug)
  if (auto) return <ComparativaPlanesPage comp={auto.comp} prep={auto.prep} plan1={auto.plan1} plan2={auto.plan2} filas={auto.filas} />
  const prep = prepagas.find((p) => p.slug === slug)
  const plan = prep?.planes.find((pl) => pl.slug === planSlug)
  if (!prep || !plan) notFound()

  // Caja de cotizar (25-oct-2026): promo solo en Swiss Medical
  const promo = prep.slug === 'swiss-medical' ? { corta: '15% OFF', detalle: 'cotizando online · 25% monotributistas' } : null
  const { provincia } = await searchParams
  const cartillaPlanLink = linkCartillaPlan(prep.slug, plan.slug)
  // Si se llega desde una página de zona (ej. "Sancor Salud en Córdoba") ya
  // sabemos la provincia: la barra "Cotizá" la pasa al comparador.
  const provDelLink = provincia ? getProvinciaSEO(provincia) : undefined

  // Plan de la cartilla oficial que corresponde a este plan (ej. SMG20 → "SMG20", S1 → "SMG02")
  const cartillaDef = CARTILLAS[prep.slug]
  const planCartilla = cartillaDef?.planes.find((x) => x.comparadorSlug === plan.slug || x.otrosComparadorSlugs?.includes(plan.slug))

  const isPartner = PARTNERS_OFICIALES_SLUGS.includes(slug)
  // Sanatorios del plan en CABA, armados en el servidor (28-sep-2026): Google
  // ve la cartilla del plan ("smg20 cartilla", "qué cubre el smg20")
  const renombre = sanatorios.map((x) => ({ nombre: x.nombre, aliases: x.aliases }))
  const zonaCaba = cartillaDef?.zonas.find((z) => z.slug === 'caba')
  const resumenCaba = planCartilla && zonaCaba
    ? resumirZonaPlan(zonaCaba, zonaCaba.slug, zonaCaba.nombre, planCartilla.id, clavesRenombre(renombre))
    : undefined

  const planesOrdenados = [...prep.planes].sort((a, b) => a.precio - b.precio)
  const otrosPlanes = ordenarPorCartilla(slug, planesOrdenados).filter(pl => pl.slug !== planSlug)
  // Carrusel "Otros planes" (4-oct-2026): primero los de arriba del actual,
  // del más cercano al más caro; después los más económicos, del más cercano
  // al más barato.
  const tarjeta = (pl: Plan, relacion: TarjetaPlan['relacion']): TarjetaPlan => ({
    slug: pl.slug,
    nombre: pl.nombre,
    href: `/prepagas/${slug}/${pl.slug}`,
    relacion,
    precio: formatPrecio(pl.precio),
    copago: pl.copago,
    redAbierta: pl.redAbierta,
    destacado: pl.destacado,
    cartilla: getGrupoCartilla(slug, pl.slug)?.nombre,
  })
  // Los de la misma línea primero (SMG20 → SMG30, SMG40…); las variantes
  // (Sport, GEN, con coseguro…) al final.
  const mismaLinea = otrosPlanes.filter((pl) => lineaDePlan(pl.slug) === lineaDePlan(plan.slug))
  const otraLinea = otrosPlanes.filter((pl) => lineaDePlan(pl.slug) !== lineaDePlan(plan.slug))
  const enOrden = (lista: Plan[]) => [
    ...lista.filter((pl) => pl.precio > plan.precio).sort((x, y) => x.precio - y.precio).map((pl) => tarjeta(pl, 'superior')),
    ...lista.filter((pl) => pl.precio <= plan.precio).sort((x, y) => y.precio - x.precio).map((pl) => tarjeta(pl, 'economico')),
  ]
  const tarjetasPlanes: TarjetaPlan[] = [...enOrden(mismaLinea), ...enOrden(otraLinea)]
  const paresComparar = [...mismaLinea, ...otraLinea].map((otro) => {
    const par = paresComparativaAuto().find((c) => c.prep.slug === slug && [c.plan1.slug, c.plan2.slug].includes(plan.slug) && [c.plan1.slug, c.plan2.slug].includes(otro.slug))
    const manual = comparativasPlanes.find((c) => c.prepagaSlug === slug && [c.plan1Slug, c.plan2Slug].includes(plan.slug) && [c.plan1Slug, c.plan2Slug].includes(otro.slug))
    const href = par ? `/prepagas/${slug}/${par.slug}` : manual ? `/prepagas/${slug}/${manual.slug}` : `/comparar?plan=${slug}/${planSlug}&contra=${slug}/${otro.slug}#planes`
    return { otro, href }
  })
  const planMenosCopagoSlug = getPlanMenosCopago(slug, planSlug, prep.planes)
  const planMenosCopago = planMenosCopagoSlug ? prep.planes.find((p) => p.slug === planMenosCopagoSlug) : undefined

  const perfilDelPlan = getPerfilDelPlan(plan)
  const seo = contenidoPlan(prep, plan)
  // "¿Qué es el plan?" con forma citable por las IA (19-oct-2026, ver ResumenPlan)
  const resumen = {
    prep,
    plan,
    cartilla: cartillaConNombre(prep.slug, plan),
    coberturas: seo?.coberturas ?? coberturasMarca
      .filter((c) => c.prepagaSlug === prep.slug)
      .flatMap((c) => c.planes.filter((f) => f.planSlugs.includes(plan.slug)).map((f) => ({ tema: c.tema, nombre: c.temaNombre, fila: f }))),
    sanatoriosCaba: resumenCaba,
    cartillaHref: cartillaPlanLink?.href,
  }
  // Una sola pregunta de precio (25-sep-2026): si hay cuadro oficial por edad,
  // la de "precio a los 30 años" sobra.
  const faqs = [faqResumenPlan(resumen), ...(FAQS_PLAN_PROPIAS[`${prep.slug}/${plan.slug}`] ?? []), ...(seo?.faqs ?? []), ...buildPlanFAQs(plan, prep).filter((f) => !(seo?.escala && f.q.startsWith('¿Cuánto cuesta el')))]
  // "¿Qué incluye la cartilla de [prepaga] [plan]?" (29-sep-2026): es la
  // pregunta que Google muestra en "la gente también pregunta" para este tipo
  // de búsqueda — solo se agrega cuando hay cartilla oficial real para
  // apuntar (cartillaPlanLink), la sección ya está más abajo en la página.
  if (cartillaPlanLink) {
    faqs.push({
      q: `¿Qué incluye la cartilla de ${prep.nombre} ${plan.nombre}?`,
      a: `Más abajo en esta página tenés la cartilla oficial de ${cartillaPlanLink.label === plan.nombre ? 'este plan' : `la cartilla ${cartillaPlanLink.label}`}: los sanatorios para internación y guardias por zona (CABA, GBA e interior), con dirección y teléfono de cada centro, según datos oficiales.`,
    })
  }
  const comparativaPlan = getComparativaParaPlan(slug, planSlug)
  const otroPlanComparativa = comparativaPlan
    ? prep.planes.find((p) => p.slug === (comparativaPlan.plan1Slug === planSlug ? comparativaPlan.plan2Slug : comparativaPlan.plan1Slug))
    : undefined


  const jsonLd = [
    {
      '@context': 'https://schema.org',
      // Service, no Product: ver nota en app/prepagas/[slug]/page.tsx —
      // evita que Search Console lo valide como Merchant Listing (pide
      // imagen de producto, devolución, envío, que no aplican a un plan de salud).
      '@type': 'Service',
      name: `${prep.nombre} ${plan.nombre}`,
      description: plan.descripcion,
      url: `${SITE_URL}/prepagas/${slug}/${planSlug}`,
      image: urlOgPlan(prep.slug, plan.slug),
      provider: { '@type': 'Organization', name: prep.nombre },
      // Sin precio oficial no se declara oferta con monto
      ...(Number.isFinite(plan.precio) ? { offers: {
        '@type': 'Offer',
        price: plan.precio,
        priceCurrency: 'ARS',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/prepagas/${slug}/${planSlug}`,
        priceValidUntil: PRECIO_VALIDO_HASTA,
      } } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Prepagas', item: `${SITE_URL}/prepagas` },
        { '@type': 'ListItem', position: 3, name: prep.nombre, item: `${SITE_URL}/prepagas/${slug}` },
        { '@type': 'ListItem', position: 4, name: plan.nombre },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ]

  const primeroPrecio = (PRIMERO_PRECIO[prep.slug] ?? []).includes(plan.slug)
  // Respuesta directa arriba (9-nov-2026, ver PLANES_PRECIO_ARRIBA): precio desde, a los 30 y fuente con fecha
  const escalaArriba = PLANES_PRECIO_ARRIBA.includes(`${prep.slug}/${plan.slug}`) ? escalaPorEdad(prep.slug, plan.slug, 'caba') : null
  const precioA30 = escalaArriba?.rangos.find((r) => r.desde <= 30 && 30 <= r.hasta)?.precio
  const bloquePrecio = (
    <>
      {/* Precio por edad (cuadro tarifario SSSalud) y cobertura punto por punto (fichas oficiales) */}
      {seo && (seo.escala || seo.coberturas.length > 0) && (
        <section className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
            {seo.escala && (
              <div>
                <h2 id="precio-por-edad" className="text-xl font-bold text-gray-900 mb-1 scroll-mt-20">Precio del {seo.nombreLargo} por edad</h2>
                <p className="text-xs text-gray-500 mb-3">
                  Lista oficial de {periodoTextoDe(prep.slug)} declarada ante la Superintendencia de Servicios de Salud: {seo.region}, contratación directa, IVA incluido, por persona.{promo ? ' Cotizando online tenés 15% OFF sobre estos valores.' : ''}
                </p>
                {/* Plegado (25-sep-2026) y vuelto a abrir (13-oct-2026, Clarity):
                    "Ver precio de lista por edad" era lo más tocado de la página
                    (18% en OSDE 210). La tabla por zona sigue plegada. */}
                <details open className="group rounded-xl border border-gray-200">
                  <summary className="flex items-center justify-between px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden text-sm font-semibold text-gray-800">
                    Ver precio de lista por edad
                    <svg className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </summary>
                <table className="w-full text-sm border-t border-gray-100">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr><th className="text-left px-4 py-2">Edad</th><th className="text-right px-4 py-2">Precio mensual</th></tr>
                  </thead>
                  <tbody>
                    {seo.escala.rangos.map((x) => (
                      <tr key={x.desde} className="border-t border-gray-100">
                        <td className="px-4 py-2 text-gray-700">{x.hasta >= 99 ? `${x.desde} años o más` : `${x.desde} a ${x.hasta} años`}</td>
                        <td className="px-4 py-2 text-right font-semibold text-gray-900 tabular-nums">{formatPrecio(x.precio)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </details>
                {seo.regiones.length > 0 && (
                  <details className="group mt-3 rounded-xl border border-gray-200">
                    <summary className="flex items-center justify-between px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden text-sm font-semibold text-gray-800">
                      Ver precio por zona (a los 30 años)
                      <svg className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </summary>
                    <table className="w-full text-sm border-t border-gray-100">
                      <caption className="sr-only">Precio de lista del {seo.nombreLargo} a los 30 años según la zona</caption>
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr><th className="text-left px-4 py-2">Zona</th><th className="text-right px-4 py-2">Precio mensual</th></tr>
                      </thead>
                      <tbody>
                        {seo.regiones.map((r) => (
                          <tr key={r.region} className="border-t border-gray-100">
                            <td className="px-4 py-2 text-gray-700">{r.zonas.join(', ')}</td>
                            <td className="px-4 py-2 text-right font-semibold text-gray-900 tabular-nums">{formatPrecio(r.precio)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
                {seo.familias.length > 0 && (
                  <details className="group mt-3 rounded-xl border border-gray-200">
                    <summary className="flex items-center justify-between px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden text-sm font-semibold text-gray-800">
                      Ver precio para tu grupo familiar
                      <svg className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </summary>
                    <table className="w-full text-sm border-t border-gray-100">
                      <caption className="sr-only">Precio de lista del {seo.nombreLargo} según el grupo familiar</caption>
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <tr><th className="text-left px-4 py-2">Grupo</th><th className="text-right px-4 py-2">Total por mes</th></tr>
                      </thead>
                      <tbody>
                        {seo.familias.map((g) => (
                          <tr key={g.label} className="border-t border-gray-100">
                            <td className="px-4 py-2 text-gray-700">{g.label}</td>
                            <td className="px-4 py-2 text-right font-semibold text-gray-900 tabular-nums">{formatPrecio(g.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {prep.slug === 'swiss-medical' && (
                      <p className="px-4 pb-3 pt-1 text-xs text-gray-500">
                        Los hijos menores de 21 pagan tarifa de hijo.{' '}
                        <Link href="/guias/como-agregar-un-familiar-a-swiss-medical" className="font-semibold text-[#E8002D] hover:underline">
                          Cómo sumar a un familiar a Swiss Medical
                        </Link>
                      </p>
                    )}
                  </details>
                )}
                <p className="text-xs text-gray-400 mt-2">El precio final depende de tu zona, tu grupo familiar y las promociones vigentes: te lo cotizamos sin cargo.</p>
              </div>
            )}
            {seo.coberturas.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Qué cubre el {seo.nombreLargo}, punto por punto</h2>
                <p className="text-xs text-gray-500 mb-4">Según las fichas oficiales de {prep.nombre}.</p>
                <ul className="divide-y divide-gray-100 border border-gray-100 rounded-xl">
                  {seo.coberturas.map((c) => (
                    <li key={c.tema} className="flex items-start justify-between gap-3 px-4 py-2.5 text-sm">
                      <Link href={`/coberturas/${c.tema}/${prep.slug}`} className="text-gray-700 hover:text-[#E8002D] hover:underline">{c.nombre}</Link>
                      <span className={`text-right ${c.fila.sinDato ? 'text-gray-400' : c.fila.incluido ? 'text-emerald-700 font-semibold' : 'text-gray-500'}`}>
                        {c.fila.sinDato ? 'Sin dato en la ficha' : c.fila.incluido ? `✓ ${c.fila.detalle ?? 'Incluido'}` : `✕ ${c.fila.detalle ?? 'No incluido'}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  )
  const bloqueCartilla = (
    <>
      {/* Qué tenés con este plan en tu zona (cartilla oficial por zona, Darío 23-sep-2026) */}
      {planCartilla && cartillaDef && (
        <section className="py-8 bg-white">
          <div className="container max-w-5xl mx-auto">
            <CartillaPlanTuZona
              prepagaSlug={prep.slug}
              prepagaNombre={prep.nombre}
              planNombre={plan.nombre}
              planCartillaId={planCartilla.id}
              labelGuardia={cartillaDef.labelGuardia}
              renombre={renombre}
              inicial={resumenCaba}
            />
          </div>
        </section>
      )}
    </>
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      <BarraCotizar
        titulo={`${prep.nombre} ${codigoPlan(plan)}`}
        origen={`plan:${slug}/${planSlug}`}
        promo={promo?.corta}
        href={`/comparador?${new URLSearchParams({
          prepaga: slug,
          plan: planSlug,
          desde: 'barra',
          ...(provDelLink ? { zona: provDelLink.zonaKey, provincia: provDelLink.nombre } : {}),
        })}`}
      />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-3">
        <div className="container">
          <nav className="text-sm text-gray-500 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-[#E8002D] transition-colors">{SITE_NAME}</Link>
            <span className="text-gray-300">›</span>
            <Link href="/prepagas" className="hover:text-[#E8002D] transition-colors">Prepagas</Link>
            <span className="text-gray-300">›</span>
            <Link href={`/prepagas/${slug}`} className="hover:text-[#E8002D] transition-colors">{prep.nombre}</Link>
            <span className="text-gray-300">›</span>
            <span className="text-gray-700">{plan.nombre}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 py-10">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-start gap-4 mb-6">
            <PrepagaLogo
              slug={prep.slug}
              nombre={prep.nombre}
              colorPrimario={prep.colorPrimario}
              size="md"
              className="shadow-sm mt-1"
            />
            <div>
              <Link href={`/prepagas/${slug}`} className="text-sm text-gray-500 hover:text-[#E8002D] transition-colors font-medium">
                {/* El enlace a la ficha con el texto que se busca ("swiss medical precios", "osde planes precios") */}
                {FICHAS_PRECIOS_PRIMERO.includes(prep.slug) ? `Planes y precios de ${prep.nombre}` : `Planes de ${prep.nombre}`}
              </Link>
              {/* H1 con marca + plan: "osde 210" se busca más que "planes osde" (Trends, 23-sep-2026) */}
              <h1 className="text-3xl font-bold text-gray-900 mt-0.5">{escalaArriba ? `${prep.nombre} ${codigoPlan(plan)}: precio y qué cubre` : `${prep.nombre} ${plan.nombre}`}</h1>
              {plan.destacado && (
                <span className="inline-block mt-2 bg-[#E8002D] text-white text-xs font-black px-3 py-1 rounded-full">
                  MÁS ELEGIDO
                </span>
              )}
            </div>
          </div>

          {escalaArriba && (
            <div className="mb-5">
              <p className="text-gray-800 leading-relaxed">
                El {prep.nombre} {codigoPlan(plan)} cuesta <strong>desde {formatPrecio(escalaArriba.rangos[0].precio)} por mes</strong> (hasta los {escalaArriba.rangos[0].hasta} años)
                {precioA30 && precioA30 !== escalaArriba.rangos[0].precio ? <> y <strong>{formatPrecio(precioA30)}</strong> a los 30</>: null}, {plan.copago ? 'con copago' : 'sin copago'}.
                {' '}Es la lista oficial de {periodoTextoDe(prep.slug).toLowerCase()} que {prep.nombre} declara ante la Superintendencia de Servicios de Salud ({regionTexto(escalaArriba.region)}, contratación directa, IVA incluido, por persona).
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
                <a href="#precio-por-edad" className="text-[#E8002D] hover:underline">Precio del {codigoPlan(plan)} por edad ↓</a>
                {cartillaPlanLink && <Link href={cartillaPlanLink.href} className="text-[#E8002D] hover:underline">Ver la cartilla del {codigoPlan(plan)} →</Link>}
              </div>
            </div>
          )}

          {/* Precio arriba (17-nov-2026, auditoría de navegación): el título de
              Google promete "desde $X/mes" y en el celular la tabla por edad
              quedaba a 5 pantallas (SMG20). Una línea con el precio de lista y
              el link a la tabla; OSDE 210 y 310 ya lo tienen (escalaArriba). */}
          {!escalaArriba && seo?.escala && (
            <p className="mb-4 text-sm text-gray-700">
              Precio de lista: <strong className="text-gray-900">desde {formatPrecio(seo.escala.rangos[0].precio)} por mes</strong>{' '}
              (hasta los {seo.escala.rangos[0].hasta} años, {periodoTextoDe(prep.slug).toLowerCase()}) ·{' '}
              <a href="#precio-por-edad" className="font-semibold text-[#E8002D] hover:underline whitespace-nowrap">Ver precio por edad ↓</a>
            </p>
          )}

          {/* Caja de cotizar (25-oct-2026; sin calculadora por edad desde el
              29-oct-2026): botón de cotizar y comparar */}
          <CajaPrecioPlan
            titulo={`${prep.nombre} ${plan.nombre}`}
            promo={promo}
            hrefComparar={`/comparar?plan=${prep.slug}/${plan.slug}#planes`}
            cta={
              <ContratarPlanButton
                prepagaNombre={prep.nombre}
                planNombre={plan.nombre}
                fuente="ficha-plan"
                titulo={`Cotizá y contratá el ${prep.nombre} ${plan.nombre.replace(/^Plan\s+/, '')}`}
                label={promo ? `Cotizá con ${promo.corta}` : 'Cotizá a tu medida'}
                conPromo={!!promo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#E8002D] px-6 py-4 text-base font-bold text-white shadow-lg shadow-red-200 transition hover:-translate-y-0.5 hover:bg-[#B8001F]"
              />
            }
          />


          {/* Tags: tocables (Clarity 12–18 oct: clics muertos en SMG20, SMG30,
              OSDE 310 y Hospital Italiano — la pastilla parecía un botón y no
              hacía nada). Ahora despliegan qué significa, con el texto del
              glosario del sitio. */}
          <div className="flex flex-wrap items-start gap-2 mb-4">
            {[
              { slug: 'copago', texto: plan.copago ? '— Con copago en consultas' : '✓ Sin copago en consultas',
                color: plan.copago ? 'bg-gray-50 text-gray-600 border-gray-200' : 'bg-green-50 text-green-700 border-green-200' },
              { slug: plan.redAbierta ? 'red-abierta' : 'red-cerrada', texto: plan.redAbierta ? '✓ Red abierta' : '— Red cerrada',
                color: plan.redAbierta ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-50 text-gray-600 border-gray-200' },
            ].map((t) => {
              const def = terminoPorSlug(t.slug)
              return (
                <details key={t.slug} className="group basis-full sm:basis-auto">
                  <summary className={`inline-flex items-center gap-1.5 list-none cursor-pointer px-3 py-1.5 rounded-full text-sm font-semibold border ${t.color} [&::-webkit-details-marker]:hidden`}>
                    {t.texto}
                    <span className="text-xs opacity-60 group-open:rotate-180 transition-transform" aria-hidden>▾</span>
                  </summary>
                  {def && (
                    <p className="mt-2 max-w-md text-xs text-gray-600 leading-relaxed bg-white border border-gray-200 rounded-xl p-3">
                      {def.definicion}{' '}
                      <Link href={`/glosario#${def.slug}`} className="font-semibold text-[#E8002D] hover:underline">Ver en el glosario</Link>
                    </p>
                  )}
                </details>
              )
            })}
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mb-5">{plan.descripcion}</p>

        </div>
      </section>

      {/* Lo que más busca la gente de este plan, primero (keyword research 3-nov-2026,
          docs/seo/keyword-research-planes-2026-11.md): en OSDE 210/410/510/Flux y Sancor 3000 se busca
          el precio; en el resto, la cartilla. El otro bloque va después del resumen. */}
      {primeroPrecio ? bloquePrecio : bloqueCartilla}

      <ResumenPlan {...resumen} />

      {primeroPrecio ? bloqueCartilla : bloquePrecio}

      {/* Para quién es este plan */}
      <section className="py-10 bg-white">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-1">¿Para quién es el {plan.nombre}?</h2>
          <p className="text-sm text-gray-500 mb-5">Los perfiles que más sacan partido a este plan.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {perfilDelPlan.map((p, i) => (
              <div key={i} className="flex gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="w-6 h-6 rounded-full bg-[#E8002D] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-white">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 mb-0.5">{p.titulo}</div>
                  <div className="text-xs text-gray-500 leading-relaxed">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coberturas */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
            <h2 className="text-xl font-bold text-gray-900">¿Qué incluye el {plan.nombre}?</h2>
            <BotonPdfPlan plan={`${prep.slug}/${plan.slug}`} titulo={`${prep.nombre} ${plan.nombre} - qué cubre`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plan.cobertura.map((c) => {
              // A la página de ese tema en esta prepaga si existe; si no, la general
              // del tema; "Especialistas" / "Internación" → la cartilla del plan.
              const t = c.toLowerCase()
              const tema = TEMAS_COBERTURA.find(([re]) => re.test(t))?.[1]
              const href = tema && coberturasMarca.some((x) => x.tema === tema && x.prepagaSlug === prep.slug)
                ? `/coberturas/${tema}/${prep.slug}`
                : tema && SLUGS_COBERTURA_GENERAL.has(tema)
                  ? `/coberturas/${tema}`
                  : /especialista|internaci|sanatorio|cartilla/.test(t) && cartillaPlanLink
                    ? cartillaPlanLink.href
                    : null
              const check = (
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-green-500 flex-shrink-0">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )
              return href ? (
                <Link key={c} href={href} className="group flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-red-200 transition-colors">
                  {check}
                  <span className="text-sm text-gray-700 group-hover:text-[#E8002D]">{c}</span>
                  <span className="ml-auto text-gray-300 group-hover:text-[#E8002D]" aria-hidden>›</span>
                </Link>
              ) : (
                // Sin página a dónde ir: renglón simple, sin aspecto de tarjeta tocable
                <div key={c} className="flex items-center gap-3 px-3 py-2">
                  {check}
                  <span className="text-sm text-gray-700">{c}</span>
                </div>
              )
            })}
          </div>
          {/* Fertilización asistida: obligatoria en todos los planes por la Ley 26.862 (29-oct-2026) */}
          <Link href="/fertilizacion-asistida" className="mt-3 inline-block text-sm font-semibold text-gray-600 hover:text-[#E8002D]">
            Fertilización asistida: el {plan.nombre} la cubre por ley (Ley 26.862) →
          </Link>
        </div>
      </section>

      {/* Diferencias con el escalón vecino, con datos oficiales (28-sep-2026: se busca "smg20 vs smg30") */}
      {seo?.diferencias && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Diferencias entre el {seo.codigo} y el {codigoPlan(seo.diferencias.otro)}</h2>
            <p className="text-xs text-gray-500 mb-4">
              {seo.diferencias.esSuperior ? 'El plan siguiente' : 'El plan anterior'} de {prep.nombre}: qué cambia en cobertura{seo.diferencias.conFichas ? `, según las fichas oficiales de ${prep.nombre}` : ''}. Los precios por edad están más arriba.
              {(() => {
                const par = paresComparativaAuto().find((c) => c.prep.slug === prep.slug && [c.plan1.slug, c.plan2.slug].includes(plan.slug) && [c.plan1.slug, c.plan2.slug].includes(seo.diferencias!.otro.slug))
                return par ? (
                  <>
                    {' '}
                    <Link href={`/prepagas/${prep.slug}/${par.slug}`} className="font-semibold text-[#E8002D] hover:underline">
                      Ver la comparación completa →
                    </Link>
                  </>
                ) : null
              })()}
            </p>
            {/* Sin filas de precio (Darío, 4-oct-2026): los precios ya están más arriba */}
            <TablaDiferenciasPlanes
              filas={seo.diferencias.filas}
              nombreA={seo.codigo}
              nombreB={codigoPlan(seo.diferencias.otro)}
              hrefB={`/prepagas/${slug}/${seo.diferencias.otro.slug}`}
              superior={seo.diferencias.esSuperior ? 'b' : 'a'}
            />
          </div>
        </section>
      )}

      {/* Comparativa directa contra otro plan puntual (ej. Flux vs 210) */}
      {comparativaPlan && otroPlanComparativa && (
        <section className="py-8 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <Link
              href={`/prepagas/${slug}/${comparativaPlan.slug}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gray-50 border-2 border-gray-200 hover:border-[#E8002D] rounded-2xl p-5 transition-all"
            >
              <div>
                <div className="text-xs font-bold text-gray-400 mb-1">¿{plan.nombre} o {otroPlanComparativa.nombre}?</div>
                <div className="text-sm text-gray-700">
                  Comparamos los dos punto por punto: precio, copago y cobertura.
                </div>
              </div>
              <span className="flex-shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 bg-white group-hover:bg-[#E8002D] border-2 border-gray-200 group-hover:border-[#E8002D] text-gray-700 group-hover:text-white font-bold rounded-xl text-sm transition-colors whitespace-nowrap">
                Ver comparativa →
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* Sugerencia: mismo grupo de cartilla, sin copago */}
      {planMenosCopago && (
        <section className="py-8 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <Link
              href={`/prepagas/${slug}/${planMenosCopago.slug}`}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border-2 border-[#E8002D] rounded-2xl p-5 hover:shadow-sm transition-all"
            >
              <div>
                <div className="text-xs font-bold text-[#E8002D] mb-1">¿Buscás menos copago?</div>
                <div className="text-sm text-gray-700">
                  El <span className="font-semibold text-gray-900">{planMenosCopago.nombre}</span> tiene la misma cartilla que el {plan.nombre}, sin copago.
                </div>
              </div>
              <span className="flex-shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E8002D] group-hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors whitespace-nowrap">
                Ver {planMenosCopago.nombre} →
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* Compará los planes de X juntos (Darío, 4-oct-2026; reemplaza "Comparar
          con otros planes"): este plan contra cada uno de la misma prepaga.
          Si el par tiene comparación propia va ahí; si no, al comparador
          lado a lado con los dos planes cargados. */}
      {paresComparar.length > 0 && (
        <section className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-4xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Compará los planes de {prep.nombre} juntos</h2>
            <p className="text-sm text-gray-500 mb-5">El {codigoPlan(plan)} contra cada plan de {prep.nombre}: precio, copago, cartilla y coberturas, lado a lado.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {paresComparar.map((x) => (
                <Link
                  key={x.otro.slug}
                  href={x.href}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-gray-200 hover:border-[#E8002D]/40 hover:bg-red-50/40 px-3.5 py-3 transition-colors"
                >
                  <span className="text-sm font-semibold text-gray-900 group-hover:text-[#E8002D]">
                    {codigoPlan(plan)} <span className="text-gray-400 font-normal">vs</span> {codigoPlan(x.otro)}
                  </span>
                  <span className="text-gray-300 group-hover:text-[#E8002D]">→</span>
                </Link>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              <Link href={`/prepagas/${slug}#diferencias-planes`} className="text-sm font-semibold text-[#E8002D] hover:underline">
                Ver todos los planes de {prep.nombre} juntos →
              </Link>
              <Link href={`/comparar?plan=${slug}/${planSlug}#planes`} className="text-sm font-semibold text-gray-600 hover:text-[#E8002D] hover:underline">
                Comparar con un plan de otra prepaga →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Otros planes */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Otros planes de {prep.nombre}</h2>
          <CarruselPlanes planes={tarjetasPlanes} origen={`${slug}/${planSlug}`} />
          <div className="mt-4">
            <Link href={`/prepagas/${slug}`} className="text-sm text-[#E8002D] font-semibold hover:underline">
              ← Todos los planes de {prep.nombre} y sus diferencias
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Preguntas frecuentes sobre el {plan.nombre}</h2>
          <div className="space-y-2">
            {faqs.map(({ q, a }) => (
              <details key={q} className="group bg-white rounded-xl border border-gray-200 overflow-hidden">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-semibold text-sm text-gray-900 select-none list-none">
                  <h3 className="font-semibold text-sm text-gray-900 m-0">{q}</h3>
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0 ml-3 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                  {a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Hoja para "Descargar qué cubre (PDF)" (chats del CRM, 3-nov-2026): solo se ve al imprimir con el botón */}
      {/* Sin marca ni textos de PrepagaYa (Darío, 25-nov-2026): la hoja es del plan; solo lo de la prepaga, las fichas oficiales y el
          cuadro de la SSSalud. Tampoco va la descripción comercial (plan.descripcion). */}
      <div data-imprimir className="hidden">
        <p style={{ fontSize: 22, fontWeight: 800, margin: '0 0 2px' }}>{prep.nombre} {plan.nombre}: qué cubre</p>
        <p style={{ fontSize: 12, margin: '0 0 10px' }}>
          {plan.copago ? 'Con copago en consultas' : 'Sin copago en consultas'} · {plan.redAbierta ? 'Red abierta (con reintegros)' : 'Red cerrada (cartilla)'}
        </p>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '12px 0 4px' }}>Incluye</h2>
        <ul style={{ fontSize: 12, margin: 0, paddingLeft: 18, listStyle: 'disc' }}>{plan.cobertura.map((c) => <li key={c}>{c}</li>)}</ul>
        {seo && seo.coberturas.length > 0 && (
          <>
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: '12px 0 4px' }}>Cobertura punto por punto (fichas oficiales de {prep.nombre})</h2>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
              <tbody>
                {seo.coberturas.map((c) => (
                  <tr key={c.tema} style={{ borderTop: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '3px 0' }}>{c.nombre}</td>
                    <td style={{ padding: '3px 0', textAlign: 'right' }}>{c.fila.sinDato ? 'Sin dato en la ficha' : c.fila.incluido ? c.fila.detalle ?? 'Incluido' : `No incluido${c.fila.detalle ? ` (${c.fila.detalle})` : ''}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        {seo?.escala && (
          <>
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: '12px 0 4px' }}>Precio de lista por edad ({periodoTextoDe(prep.slug)})</h2>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
              <tbody>
                {seo.escala.rangos.map((x) => (
                  <tr key={x.desde} style={{ borderTop: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '3px 0' }}>{x.hasta >= 99 ? `${x.desde} años o más` : `${x.desde} a ${x.hasta} años`}</td>
                    <td style={{ padding: '3px 0', textAlign: 'right' }}>{formatPrecio(x.precio)} por mes</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>Cuadro tarifario declarado ante la Superintendencia de Servicios de Salud: {seo.region}, contratación directa, IVA incluido, por persona. Con aportes de sueldo el precio final cambia.</p>
          </>
        )}
        <p style={{ fontSize: 10, color: '#6b7280', marginTop: 12 }}>Fuentes: fichas oficiales de {prep.nombre} y cuadro tarifario de la Superintendencia de Servicios de Salud ({periodoTextoDe(prep.slug)}). Información orientativa: confirmá la cobertura con {prep.nombre} antes de usarla.</p>
      </div>

      {/* CTA final */}
      <section className="py-12 bg-[#E8002D] text-white">
        <div className="container max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-2">¿Querés cotizar el {plan.nombre}?</h2>
          <p className="text-white text-sm mb-6">
            El precio real depende de tu edad y zona. {promo ? 'Cotizá online con 15% OFF (25% si sos monotributista) y recibí asesoramiento sin cargo.' : 'Cotizá online y recibí asesoramiento sin cargo.'}
          </p>
          <div className="flex flex-col items-center gap-3">
              <ContratarPlanButton
                prepagaNombre={prep.nombre}
                planNombre={plan.nombre}
                fuente="ficha-plan-final"
                titulo={`Cotizá y contratá el ${prep.nombre} ${plan.nombre.replace(/^Plan\s+/, '')}`}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#E8002D] font-bold rounded-2xl hover:bg-red-50 transition-all shadow-lg text-sm"
                conPromo={!!promo}
              />
              <Link href={`/comparar?plan=${prep.slug}/${plan.slug}#planes`} className="text-sm text-red-100 hover:text-white font-semibold underline underline-offset-2">
                O compará el {plan.nombre} con otro plan
              </Link>
            </div>
        </div>
      </section>
    </>
  )
}
