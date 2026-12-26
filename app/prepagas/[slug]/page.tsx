import type { Metadata } from 'next'
import Link from 'next/link'
import { prepagasEnSanatorio } from '@/lib/data/sanatorios-seo'
import { BotonCotizarArriba } from '@/components/ui/BotonCotizarArriba'
import { notFound } from 'next/navigation'
import { prepagas, periodoTextoDe, PRECIOS_FUENTE_URL, nivelPrecio } from '@/lib/data/prepagas'
import { ciudadesDestacadas, getProvinciaSEO, provinciasSEO } from '@/lib/data/zonas'
import { getCambiosPorOrigen, getCambiosPorDestino } from '@/lib/data/cambios'
import { getComparativasByPrepaga } from '@/lib/data/comparativas'
import { obrasSociales } from '@/lib/data/obras-sociales'
import { getCartillaInfo } from '@/lib/data/cartillas'
import { coberturasMarca } from '@/lib/data/coberturas-marca'
import { compararPlanes, type ComparacionPlanes as DatosComparacion } from '@/lib/planes-comparacion'
import { ComparacionPlanes } from '@/components/prepagas/ComparacionPlanes'
import { CartillasSwiss, faqCartillasSwiss } from '@/components/prepagas/CartillasSwiss'
import { LineasPlanes, faqLineasPlanes } from '@/components/prepagas/LineasPlanes'
import { OG_SIZE, urlOgPrepaga, altOgPrepaga } from '@/lib/og/datos'
import { NIVEL_PRECIO_LABEL, SITE_NAME, SITE_URL, formatPrecio, PRECIO_VALIDO_HASTA, PARTNERS_OFICIALES_SLUGS, TIEMPO_RESPUESTA, precioDesde } from '@/lib/utils'
import { guias } from '@/lib/data/guias'
import { tarifaHijosSwiss, EDAD_MAX_FAMILIAR_A_CARGO, EDAD_MAX_HIJO_SWISS, EDAD_TARIFA_HIJO } from '@/lib/data/swiss-grupo-familiar'
import { PrepagaLogo } from '@/components/ui/PrepagaLogo'
import { NivelPrecioBadge } from '@/components/ui/NivelPrecioBadge'
import { ContratarPlanButton } from '@/components/prepagas/ContratarPlanButton'
import { ProvinciaHubPage, provinciaHubMetadata } from '@/components/seo-local/ProvinciaHubPage'
import type { Prepaga } from '@/types'
import { getAppPrepaga, APPS_FECHA, APPS_FUENTE } from '@/lib/data/apps-prepagas'
import { resenasAprobadas } from '@/lib/db'
import { ResenaForm } from '@/components/prepagas/ResenaForm'
import { contactos, CONTACTOS_VERIFICADOS } from '@/lib/data/contactos'
import { getConvenios, PREPAGAS_DERIVAR } from '@/lib/data/convenios'
import { planesConTarifa, escalaPorEdad } from '@/lib/precios/motor'
import { sucursalesEnProvincia, totalSucursales, FUENTES_SUCURSALES } from '@/lib/data/sucursales'
import { provinciasSEO as PROVINCIAS_SEO_SUC } from '@/lib/data/zonas'
import { AUMENTOS_OFICIALES } from '@/lib/data/aumentos'
import { BarraCotizar } from '@/components/prepagas/BarraCotizar'
import { AvisoAumento } from '@/components/aumentos/AvisoAumento'
import { ldJson } from '@/lib/jsonld'
import { ComparaPlanesHero } from '@/components/prepagas/ComparaPlanesHero'
import { ListaPlanesPrecios } from '@/components/prepagas/ListaPlanesPrecios'
import { PLANES_PRECIO_ARRIBA, FICHAS_PRECIOS_PRIMERO } from '@/lib/seo/titulos'
import { elegir, anioPrecios, nombreCortoPrepaga, codigoCorto, MAX_DESCRIPCION, pesosTitulo, FICHAS_TITULO_PRECIO, FICHAS_SOLO_TITULO_PRECIO } from '@/lib/seo/titulos'

interface Props {
  params: Promise<{ slug: string }>
}

type Plan = Prepaga['planes'][number]

// Mapea el slug de prepaga al slug de obra social cuando la misma marca
// opera de las dos formas (la mayoría comparte slug; estas son las excepciones).
// Prepagas con cuadro oficial: su ficha linkea al chequeo de cuota.
const TIENE_CHEQUEO = new Set(Object.keys(planesConTarifa()))

const PREPAGA_A_OS_SLUG: Record<string, string> = {
  'sancor-salud': 'sancor-os',
}
function obraSocialHermana(prepagaSlug: string) {
  const osSlug = PREPAGA_A_OS_SLUG[prepagaSlug] ?? prepagaSlug
  return obrasSociales.find((o) => o.slug === osSlug)
}

// "¿[Prepaga] es obra social o prepaga?" (29-sep-2026, mucho volumen de
// búsqueda en las 5 marcas partner). No se puede generalizar la respuesta:
// OSDE es técnicamente una obra social aunque se la conoce como prepaga (ver
// lib/data/obras-sociales.ts, ya investigado); las demás son medicina
// prepaga. Investigado marca por marca con fuente oficial (29-sep-2026) — por
// eso queda como mapa fijo en vez de una regla genérica, y solo se muestra
// la FAQ en las marcas verificadas.
const ES_OBRA_SOCIAL_O_PREPAGA: Record<string, string> = {
  'swiss-medical': 'Es una empresa de medicina prepaga (RNEMP Nº 1-1332-8), no una obra social: a diferencia de una obra social, no tiene un Programa Médico Obligatorio propio, solo ofrece planes de medicina prepaga. Desde octubre de 2024 también está inscripta como Agente del Seguro de Salud (RNAS), lo que te permite derivar tus aportes de obra social directo a Swiss Medical sin pasar por una obra social intermediaria.',
  osde: 'Técnicamente es una obra social, aunque mucha gente la conoce como prepaga porque compite en el segmento premium del mercado con planes de alta cobertura.',
  'sancor-salud': 'Es una prepaga: la Asociación Mutual Sancor Salud está inscripta en el Registro Nacional de Entidades de Medicina Prepaga (RNEMP). Es una entidad totalmente distinta de Sancor OS (la obra social) y también de Prevención Salud (la prepaga del Grupo Sancor Seguros): comparten parte del nombre, pero son tres empresas sin relación societaria entre sí.',
  premedic: 'Es una empresa de medicina prepaga, no una obra social.',
  avalian: 'Es una empresa de medicina prepaga, no una obra social ni una mutual. Está registrada ante la Superintendencia de Servicios de Salud como entidad de medicina prepaga (RNEMP), aunque forma parte de un grupo asociativo integrado por la Asociación de Cooperativas Argentinas (ACA), el Grupo Asegurador La Segunda, Coovaeco y la Fundación Nodos.',
  'prevencion-salud': 'Es una empresa de medicina prepaga, no una obra social. Es la prepaga del Grupo Sancor Seguros (una aseguradora) — una entidad totalmente distinta de Sancor Salud, que es una mutual de medicina prepaga independiente sin relación societaria con el grupo.',
  // Medicus/Hominis (29-sep-2026, keyword research de Darío): ambas son
  // prepagas puras (RNEMP), no obras sociales — se confunden porque, como la
  // mayoría de las prepagas grandes, reciben el aporte de obra social por
  // derivación directa (medicus.com.ar tiene su propia guía de derivación de
  // aportes, lo que confirma que es la entidad RECEPTORA, no la obra social).
  medicus: 'Es una empresa de medicina prepaga, no una obra social. La confusión viene de que, como la mayoría de las prepagas grandes, Medicus puede recibir el aporte que te descuentan de tu obra social mediante el sistema de derivación de aportes — pero eso no la convierte en una obra social.',
  hominis: 'Es una empresa de medicina prepaga, no una obra social. Medicina Prepaga Hominis S.A. está inscripta en el Registro Nacional de Entidades de Medicina Prepaga (RNEMP Nº 111438) desde 2015, con alcance en CABA y el Gran Buenos Aires.',
}

// "¿Prevención Salud es lo mismo que Sancor Salud?" (29-sep-2026, keyword
// research de Darío): confusión real y con volumen propio, van en las dos
// direcciones. Solo tiene sentido para estas dos marcas puntuales, por eso
// es un mapa aparte y no una regla genérica como ES_OBRA_SOCIAL_O_PREPAGA.
// Baja con el procedimiento propio de cada marca (guías /guias/como-dar-de-baja-*).
const BAJA_ESPECIFICA: Record<string, string> = {
  'swiss-medical': 'La baja la pide el titular, en forma fehaciente, devolviendo las credenciales de todo el grupo y cancelando la deuda pendiente (Reglamento General de Contratación de Swiss Medical). Si la pedís hasta el día 5 del mes, rige desde el último día del mes anterior; después del día 5, desde el último día del mes en curso. Si alguien de la familia quiere seguir, tiene 30 días para formar un nuevo grupo y conservar la antigüedad. Paso a paso en la guía "Cómo dar de baja Swiss Medical".',
  osde: 'La baja la pide el titular desde la web de OSDE con su cuenta (Gestiones online > Mi afiliación > Solicitud de baja) y rige desde el día del trámite o una fecha futura: no se aceptan bajas retroactivas. La baja del titular incluye a todo el grupo familiar. Si volvés pasados 60 días, OSDE te pide los mismos requisitos que a un socio nuevo. Paso a paso en la guía "Cómo dar de baja OSDE".',
  galeno: 'Galeno tiene "Solicitud de Baja" en su web: se ingresa con tu usuario, tenés que ser el titular y socio privado (no corporativo), y la baja alcanza a todo el grupo familiar. Otra forma es ir a la sucursal más cercana. Paso a paso en la guía "Cómo dar de baja Galeno".',
  medife: 'Medifé tiene un "Formulario de baja" en su portal de asociados (Mi Cuenta), con inicio de sesión. Para planes nuevos aún no activos o de hasta 10 días de vigencia hay un formulario de arrepentimiento. Paso a paso en la guía "Cómo dar de baja Medifé".',
  omint: 'Omint tiene un "Botón de baja de servicios" en su web que lleva a Autogestión (documento, usuario y contraseña). Aparte hay un botón de arrepentimiento para quien recién se asoció. Paso a paso en la guía "Cómo dar de baja Omint".',
  medicus: 'Según las preguntas frecuentes de Medicus, la baja se pide por mail a contactenos@medicus.com.ar (asunto "Intención de baja"), por el 0800-333-7624 o en una agencia administrativa. Para planes recién contratados hay un botón de arrepentimiento de 10 días corridos. Paso a paso en la guía "Cómo dar de baja Medicus".',
  'prevencion-salud': 'Prevención Salud tiene "Solicitud de baja" en el pie de su web, que lleva a la Autogestión de afiliados (se inicia sesión). Para altas de hasta 10 días hay un formulario de arrepentimiento que solo puede pedir el titular. Paso a paso en la guía "Cómo dar de baja Prevención Salud".',
  hominis: 'Hominis tiene "Solicitud de baja" en Información útil (con inicio de sesión en Mi Hominis): hay que ser titular del grupo y la baja implica a todos los integrantes, salvo una baja parcial indicando el DNI. Paso a paso en la guía "Cómo dar de baja Hominis".',
  'hospital-italiano': 'El Plan de Salud del Hospital Italiano tiene en su web la página "¿Cómo cancelar mi afiliación?": el formulario permite solicitar la baja en cualquier momento. Paso a paso en la guía "Cómo dar de baja el Plan de Salud del Hospital Italiano".',
  avalian: 'La baja la pide el titular, por escrito o con el "Botón de baja" de la web de Avalian (Autogestión de afiliados). Según su reglamento, rige al último día del mes si la tramitás hasta el día 10 (o el hábil posterior); hasta entonces se siguen pagando las cuotas. Si te vas del país más de 90 días, existe la baja transitoria al 25% de la cuota. Paso a paso en la guía "Cómo dar de baja Avalian".',
  cemic: 'La página de afiliados de CEMIC publica el trámite por fallecimiento del titular (certificado de defunción a consultasafiliados@cemic.edu.ar) y los traspasos de obra social, pero no un formulario de baja voluntaria ni un plazo de preaviso. Para una baja común, pedila por escrito por sus canales de afiliados y guardá la constancia. Paso a paso en la guía "Cómo dar de baja CEMIC".',
  premedic: 'Premedic tiene un formulario de "Solicitud de baja" para asociados activos: solo lo puede hacer el titular, permite baja total o parcial y después Premedic se pone en contacto. Atención: 0810-222-5522 (lunes a viernes de 10 a 18). Paso a paso en la guía "Cómo dar de baja Premedic".',
  'sancor-salud': 'Sancor Salud tiene un formulario de baja en su web oficial: pide el tipo y número de documento del titular y su número de asociado, y desde ahí se inicia la solicitud, sin iniciar sesión. Sus condiciones de ingreso también prevén la renuncia por escrito al domicilio legal de la Asociación Mutual SanCor Salud (Sunchales, Santa Fe). Guardá el comprobante y controlá la factura del mes siguiente. Paso a paso en la guía "Cómo dar de baja Sancor Salud".',
}

const FAQ_EXTRA: Record<string, { q: string; a: string }[]> = {
  // 17-oct-2026, keyword research de Darío ("apto físico swiss medical", "apto
  // físico en el día") y OK de Darío para publicarlo (antes, 2-oct, no se
  // publicaba). Dato de Darío (asesor): el chequeo médico deportivo se hace en
  // el Centro Deragopyan, dentro de la cobertura desde el SMG02.
  'swiss-medical': [{
    q: '¿Swiss Medical cubre el apto físico?',
    a: 'Sí. Los afiliados pueden hacerse el chequeo médico deportivo (apto físico) en el Centro Deragopyan, dentro de la cobertura de los planes desde el SMG02, el SMG20 incluido. No hace falta contratar un plan especial. Pedí el turno al 0810-333-8876 o con tu asesor.',
  }, {
    // 6-nov-2026: sumar un familiar (guía /guias/como-agregar-un-familiar-a-swiss-medical)
    q: '¿Cómo sumo a un familiar a Swiss Medical?',
    a: `El titular pide el alta online, con un asesor oficial. Podés sumar a tu pareja (casados o convivientes), a tus hijos solteros hasta los ${EDAD_MAX_HIJO_SWISS} y a tus padres o suegros a cargo hasta los ${EDAD_MAX_FAMILIAR_A_CARGO}. Los hijos menores de ${EDAD_TARIFA_HIJO} pagan tarifa de hijo: en el SMG20, ${formatPrecio(tarifaHijosSwiss('smg20')?.primero ?? NaN)} el primero y ${formatPrecio(tarifaHijosSwiss('smg20')?.siguientes ?? NaN)} desde el segundo (${periodoTextoDe('swiss-medical').toLowerCase()}, CABA y GBA). Paso a paso en la guía "Cómo agregar un familiar a Swiss Medical".`,
  }],
  'prevencion-salud': [{
    q: '¿Prevención Salud es lo mismo que Sancor Salud?',
    a: 'No, son dos empresas distintas y sin relación societaria, aunque comparten parte del nombre y se confunden seguido. Prevención Salud es la empresa de medicina prepaga del Grupo Sancor Seguros (una aseguradora). Sancor Salud es una mutual de medicina prepaga independiente, con conducción propia y sin vínculo con el Grupo Sancor Seguros.',
  }],
  // 17-oct-2026, keyword research de Darío ("sancor salud es lo mismo que sancor
  // seguros / prevencion salud"). Fuente: InfoNegocios, 4-ago-2026 ("¿Quién es
  // quién? Sancor Seguros y Sancor Salud"): Sancor Salud es la Asociación Mutual
  // Sancor Salud, no integra el Grupo Sancor Seguros y funciona de manera
  // autónoma; la prepaga del grupo es Prevención Salud; ambas nacieron en
  // Sunchales. No se afirma nada sobre la cooperativa láctea (la nota no la trata).
  'sancor-salud': [{
    // 26-nov-2026: "sancor salud plan joven", "sancor gen". Edad: la lista
    // oficial de precios trae los GEN hasta los 45 años.
    q: '¿Sancor Salud tiene un plan para jóvenes?',
    a: 'Sí: los planes GEN (1000 GEN, 1500 GEN, 3000 GEN, 3500 GEN, 4000 GEN y 4500 GEN). En la lista oficial de precios que Sancor Salud presenta ante la Superintendencia de Servicios de Salud, los GEN tienen precio para personas de hasta 45 años. Cotizá con tu edad y te pasamos el GEN junto al plan equivalente para que compares.',
  }, {
    q: '¿Sancor Salud es lo mismo que Sancor Seguros o Prevención Salud?',
    a: 'No. Sancor Salud es la Asociación Mutual Sancor Salud, una mutual de medicina prepaga independiente: no integra el Grupo Sancor Seguros y funciona de manera autónoma. La prepaga de ese grupo asegurador es Prevención Salud. Sancor Seguros y Sancor Salud nacieron en Sunchales (Santa Fe) y comparten parte del nombre, pero son organizaciones distintas.',
  }],
  // 17-oct-2026, keyword research de Darío ("avalian y aca salud es lo mismo").
  // El registro de la SSSalud la lista como "Avalian Cobertura Médica Integral
  // (ex ACA Salud)", razón social Avalian Salud y Bienestar Cooperativa Limitada.
  avalian: [{
    q: '¿Avalian es lo mismo que ACA Salud?',
    a: 'Sí. ACA Salud pasó a llamarse Avalian en 2020: es la misma empresa de medicina prepaga con otro nombre. En el registro de la Superintendencia de Servicios de Salud figura como «Avalian Cobertura Médica Integral (ex ACA Salud)», con razón social Avalian Salud y Bienestar Cooperativa Limitada (código 9-0310-1), y forma parte de un grupo asociativo integrado por la Asociación de Cooperativas Argentinas (ACA), el Grupo Asegurador La Segunda y Coovaeco.',
  }],
  // 18-oct-2026, Flux (+1.614 % en búsquedas). Fuentes: osde.com.ar/planes/flux y
  // sus términos (membresía: "mayores de edad y hasta los 35 años"); Cadena 3,
  // 6-oct-2025 (disponible para todas las edades, beneficios exclusivos 18-35).
  osde: [{
    q: '¿El Plan Flux de OSDE es solo para menores de 35 años?',
    a: 'OSDE lo presenta como su plan joven y lo diseñó para personas de 18 a 35 años, pero su página oficial no fija una edad máxima para contratarlo. Según la prensa (Cadena 3, octubre de 2025) está disponible para todas las edades, y algunos beneficios son solo para quienes tienen entre 18 y 35 años: ortodoncia, placa miorrelajante, óptica superadora y un beneficio a elección. En las condiciones oficiales, la membresía sin cargo por un año (SportClub Online, Vetify o Puramente) aplica a mayores de edad hasta 35 años. Confirmá la edad y los beneficios al cotizar.',
  }, {
    q: '¿Qué incluye el Plan Flux de OSDE?',
    a: 'Según la página oficial de OSDE: consultas médicas sin copago, virtuales o presenciales; psicología sin tope de sesiones; ortodoncia, placa de descanso, lentes recetados y kinesiología; anticonceptivos al 100% (con empadronamiento, en farmacias adheridas); asistencia al viajero sin cargo en países limítrofes; chequeo anual de salud; reintegros sin tope por factura; y una membresía de un año a elección. Los beneficios están sujetos a vigencia, disponibilidad, cupos y condiciones. El precio no figura: se cotiza.',
   },
  // 26-nov-2026, Darío (asesor oficial): Neo es para menores de 27 años y el
  // 450 sigue a la venta aunque se vende poco por el precio. Ninguno de los dos
  // está en el cuadro oficial de la SSSalud; el 450 sí figura en la cartilla oficial.
  {
    q: '¿OSDE tiene un plan para jóvenes además del Flux?',
    a: 'Sí: OSDE Neo, para jóvenes menores de 27 años. El Flux, en cambio, OSDE lo pensó para personas de 18 a 35. Ninguno de los dos figura en el cuadro de precios que OSDE presenta ante la Superintendencia de Servicios de Salud, así que se cotizan según tu edad: te pasamos los dos para que compares.',
  }, {
    q: '¿OSDE sigue vendiendo el plan 450?',
    a: 'Sí, el 450 sigue a la venta y figura en la cartilla oficial de OSDE, entre el 410 y el 510. Se contrata poco porque su cuota es alta, y no está en el cuadro de precios que OSDE presenta ante la Superintendencia de Servicios de Salud (que incluye el 210, 310, 410 y 510): se cotiza según tu edad.',
  }],
  // 18-oct-2026, "prepaga para mascotas" 170/mes (+50 %) en el Planificador de Google Ads.
  // Fuente oficial: web.grupopremedic.com.ar (novedades del 31-jul, 18-ago y 10-sep-2026).
  premedic: [{
    q: '¿Premedic cubre a mi mascota?',
    a: 'Premedic incluye el servicio Amar Mascotas en todos sus planes, sin costo adicional, según su web oficial: consultas, vacunación y estudios a domicilio, videollamada con veterinario, seguimiento de la mascota e historia clínica digital, con descuentos en servicios adicionales. La atención a domicilio es para el AMBA y zonas de Mendoza; en el resto del país hay consultas virtuales. Se pide desde la app Premedic Móvil, en "Servicios". El alcance de las consultas depende de tu plan: confirmalo con Premedic.',
  }],
}

// Título y H1 arrancan con "[prepaga] planes" (19-oct-2026, Darío): es la
// búsqueda transaccional de cada marca ("osde planes" y "swiss medical planes"
// 6.600/mes, "sancor salud planes" 2.900) y la ficha la perdía en la cabeza
// (pos. 26,5 / 19,5 / sin aparecer, Search Console 8-22 sep) aunque ganaba las
// largas ("osde planes precios 2026", pos. ~10). "teléfono" busca más, pero la
// hace quien ya está afiliado. Se mantiene el gancho de la ola 1 ("en 1 min").
function tituloFicha(prep: Prepaga) {
  const n = nombreCortoPrepaga(prep.nombre)
  const N = prep.planes.length
  const y = anioPrecios()
  // Plan de Salud del Hospital Italiano (28-nov-2026): "hospital italiano plan de
  // salud" (3.120 impresiones, pos. 10,5, CTR 0,1%) se repartía entre la ficha y
  // las páginas "en CABA" y "en Buenos Aires". La ficha es la dueña y lo dice.
  if (prep.slug === 'hospital-italiano') return `Plan de Salud Hospital Italiano: planes y precios ${y}`
  if ((FICHAS_TITULO_PRECIO.includes(prep.slug) || FICHAS_SOLO_TITULO_PRECIO.includes(prep.slug)) && Number.isFinite(precioDesde(prep))) {
    const mes = periodoTextoDe(prep.slug).toLowerCase()
    const desde = pesosTitulo(precioDesde(prep))
    const plan = codigoCorto([...prep.planes].sort((a, b) => a.precio - b.precio)[0].nombre)
    return elegir([`${n} planes y precios ${mes}: el ${plan} desde ${desde}`, `${n} planes y precios ${mes}: desde ${desde}`, `${n} planes y precios ${y}: desde ${desde}`])
  }
  return Number.isFinite(precioDesde(prep))
    ? elegir([`${n} planes y precios ${y}: compará los ${N} en 1 min`, `${n} planes y precios ${y}: compará los ${N}`, `${n} planes y precios ${y}`])
    : elegir([`${n} planes ${y}: los ${N} comparados, cotizá en 1 minuto`, `${n} planes ${y}: los ${N} comparados, cotizá en 1 min`, `${n} planes ${y}: cotizá en 1 minuto`, `${n} planes ${y}`])
}

function descripcionFicha(prep: Prepaga, desde: number) {
  const N = prep.planes.length
  const mes = periodoTextoDe(prep.slug).toLowerCase()
  // El 15% OFF solo en Swiss Medical (29-oct-2026: lo decía en todas)
  const cierre = prep.slug === 'swiss-medical' ? 'Tu precio con 15% OFF, sin DNI.' : 'Cotizá gratis para tu edad, sin DNI.'
  // Sancor (28-nov-2026): "sancor salud" 7.003 impresiones con CTR 0,13%; se
  // busca "plan 1000 precio" y "plan 3000 precio". Precios del cuadro oficial a los 30.
  if (prep.slug === 'sancor-salud') {
    const p = (s: string) => prep.planes.find((x) => x.slug === s)?.precio
    const [f700, p1000, p3000] = [p('f700'), p('plan-1000'), p('plan-3000')]
    if (f700 && p1000 && p3000) {
      return `Precios oficiales de Sancor Salud (${mes}) a los 30 años: F700 ${pesosTitulo(f700)}, Plan 1000 ${pesosTitulo(p1000)} y Plan 3000 ${pesosTitulo(p3000)}. Sus ${N} planes comparados.`
    }
  }
  if (FICHAS_TITULO_PRECIO.includes(prep.slug) && Number.isFinite(desde)) {
    const plan = codigoCorto([...prep.planes].sort((a, b) => a.precio - b.precio)[0].nombre)
    const sinCopago = prep.planes.every((pl) => !pl.copago) ? ', sin copago en todos' : ''
    return elegir([
      `Los ${N} planes de ${prep.nombre} con precio oficial SSSalud de ${mes}: el ${plan} desde ${pesosTitulo(desde)}/mes${sinCopago}. ${cierre}`,
      `Los ${N} planes de ${prep.nombre} con precio oficial SSSalud de ${mes}: desde ${pesosTitulo(desde)}/mes. ${cierre}`,
    ], MAX_DESCRIPCION)
  }
  return Number.isFinite(desde)
    ? elegir([
        `Los ${N} planes de ${prep.nombre} lado a lado: desde ${formatPrecio(desde)}/mes (precio oficial SSSalud, ${mes}), copago y cartilla. ${cierre}`,
        `Los ${N} planes de ${prep.nombre} lado a lado: desde ${formatPrecio(desde)}/mes (oficial SSSalud, ${mes}). ${cierre}`,
      ], MAX_DESCRIPCION)
    : elegir([
        `Los ${N} planes de ${prep.nombre} lado a lado: coberturas, copago y cartilla. No publica lista oficial de precios: cotizá gratis para tu edad y zona, sin DNI.`,
        `Los ${N} planes de ${prep.nombre} lado a lado. Sin lista oficial de precios: cotizá gratis para tu edad y zona, sin DNI.`,
      ], MAX_DESCRIPCION)
}

// "Plan SMG02, SMG20 y SMG30" en vez de "Plan SMG02 y Plan SMG20 y Plan SMG30"
const listaPlanes = (nombres: string[]) => {
  const xs = nombres.map((n, i) => (i === 0 ? n : codigoCorto(n)))
  return xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join('')
}

function buildFAQs(prep: Prepaga, precioMin: number, precioMax: number, planEstrella: Plan, comp: DatosComparacion) {
  const sinCopago = prep.planes.filter(p => !p.copago).map(p => p.nombre)
  const conCopago = prep.planes.filter(p => p.copago).map(p => p.nombre)
  const nivelMin = NIVEL_PRECIO_LABEL[nivelPrecio(precioMin)].label.toLowerCase()
  const nivelMax = NIVEL_PRECIO_LABEL[nivelPrecio(precioMax)].label.toLowerCase()
  // Mismos planes ya ordenados por precio arriba — solo se nombra el más
  // barato y el más caro explícitamente (pedido de Darío, 20-sep-2026: que
  // "planes económicos"/"planes premium" aparezcan en texto visible, igual
  // que ya pasa con "{prepaga} planes").
  const planMasBarato = prep.planes.find(pl => pl.precio === precioMin) ?? prep.planes[0]
  const planMasCaro = prep.planes.find(pl => pl.precio === precioMax) ?? prep.planes[0]
  // Sin ningún precio con fuente oficial (13-oct-2026): las respuestas no
  // dan montos, explican que se cotiza.
  if (!Number.isFinite(precioMin)) {
    return [
      {
        q: `¿Cuántos planes tiene ${prep.nombre} y cuáles son?`,
        a: `${prep.nombre} tiene ${prep.planes.length} planes: ${prep.planes.map((pl) => pl.nombre).join(', ')}. ${prep.nombre} no publica una lista de precios oficial, así que el valor se cotiza según tu edad, tu zona y tu grupo familiar.`,
      },
      {
        q: `¿Cuánto cuesta ${prep.nombre} en ${periodoTextoDe(prep.slug)}?`,
        a: `${prep.nombre} no tiene un precio de lista público que podamos citar con fuente oficial. Te lo cotizamos gratis y sin DNI para tu edad y zona; un asesor te responde en ${TIEMPO_RESPUESTA}.`,
      },
      {
        q: `¿Cómo cotizar ${prep.nombre} online?`,
        a: `Dejás tu zona y la edad de cada integrante y un asesor te pasa el precio de cada plan de ${prep.nombre} en ${TIEMPO_RESPUESTA}. Es gratis y sin DNI.`,
      },
      ...(sinCopago.length > 0 && conCopago.length > 0 ? [{
        q: `¿${prep.nombre} tiene copago en consultas?`,
        a: `Depende del plan. Sin copago: ${sinCopago.join(', ')}. Con copago: ${conCopago.join(', ')}.`,
      }] : []),
      ...(FAQ_EXTRA[prep.slug] ?? []),
    ]
  }
  return [
    {
      // FAQ pensada para "{prepaga} planes" (pedido de Darío, 15-sep-2026):
      // nombra los planes explícitamente en texto visible, no solo en el
      // título — es la señal más directa que puede leer Google.
      q: `¿Cuántos planes tiene ${prep.nombre} y cuáles son?`,
      // Con el precio de cada plan (26-sep-2026): la lista sola no respondía
      // "planes de X y precios".
      a: `${prep.nombre} tiene ${prep.planes.length} planes: ${comp.filas.map((f) => `${f.plan.nombre} (${formatPrecio(f.plan.precio)})`).join(', ')}. Son precios de lista por mes para una persona de 30 años (${periodoTextoDe(prep.slug).toLowerCase()}); el valor exacto depende de tu edad y zona.`,
    },
    ...(comp.filas.length > 1 ? [{
      q: `¿Qué diferencia hay entre los planes de ${prep.nombre}?`,
      a: [
        `Cambian el precio (de ${formatPrecio(comp.entrada.plan.precio)} en el ${comp.entrada.plan.nombre} a ${formatPrecio(comp.completo.plan.precio)} en el ${comp.completo.plan.nombre})`,
        prep.planes.some((pl) => pl.copago) && prep.planes.some((pl) => !pl.copago) ? 'si tienen copago en consultas' : null,
        comp.entrada.sanatorios && comp.completo.sanatorios && comp.entrada.sanatorios !== comp.completo.sanatorios
          ? `los sanatorios de la cartilla (${comp.entrada.sanatorios} para internación con el ${comp.entrada.plan.nombre} y ${comp.completo.sanatorios} con el ${comp.completo.plan.nombre})` : null,
        comp.temas.length ? `y coberturas como ${comp.temas.slice(0, 3).map((t) => t.nombre.toLowerCase()).join(', ')}` : null,
      ].filter(Boolean).join(', ') + '. En la tabla de esta página está cada plan con sus datos oficiales.',
    }] : []),
    {
      q: `¿Cuánto cuesta ${prep.nombre} en ${periodoTextoDe(prep.slug)}?`,
      // Con números (26-sep-2026): "osde planes precios 2026" y "valores
      // planes 2026" rankean ~10; la respuesta tiene que dar el rango.
      a: planMasBarato.slug === planMasCaro.slug
        ? `El precio de lista de ${planMasBarato.nombre} es ${formatPrecio(precioMin)} por mes para una persona de 30 años (${periodoTextoDe(prep.slug).toLowerCase()}). El valor exacto depende de tu edad y zona${prep.slug === 'swiss-medical' ? '; cotizando online tenés 15% OFF' : ': cotizalo gratis online'}.`
        : `Precio de lista para una persona de 30 años en ${periodoTextoDe(prep.slug).toLowerCase()}: desde ${formatPrecio(precioMin)} por mes (${planMasBarato.nombre}) hasta ${formatPrecio(precioMax)} (${planMasCaro.nombre})${nivelMin !== nivelMax ? `, de nivel de precio ${nivelMin} a ${nivelMax}` : ''}. El valor exacto depende de tu edad y zona${prep.slug === 'swiss-medical' ? '; cotizando online tenés 15% OFF' : ': cotizalo gratis online'}.`,
    },
    {
      // "cotizar osde", "osde cotizador", "cotizacion osde": ~10 consultas
      // por prepaga entre posición 7 y 11 con CTR 0 (Search Console,
      // 8-oct-2026). Misma ficha, sin URL nueva, para no canibalizar.
      q: `¿Cómo cotizar ${prep.nombre} online?`,
      a: `En el cotizador online de PrepagaYa elegís tu zona y la edad de cada integrante y ves el precio oficial de cada plan de ${prep.nombre}${prep.slug === 'swiss-medical' ? ', con 15% OFF por contratar online' : ''}. Es gratis y sin DNI; un asesor te confirma la cotización exacta en ${TIEMPO_RESPUESTA}.`,
    },
    {
      q: `¿Qué plan de ${prep.nombre} conviene más?`,
      // Con datos en vez de "el más elegido" (26-sep-2026)
      a: [
        `Depende de qué priorices. Para entrar al menor precio, el ${comp.entrada.plan.nombre} (${formatPrecio(comp.entrada.plan.precio)}).`,
        comp.sinCopago ? `Sin copago en consultas, el más barato es el ${comp.sinCopago.plan.nombre} (${formatPrecio(comp.sinCopago.plan.precio)}).` : null,
        comp.masSanatorios ? `La cartilla más amplia arranca en el ${comp.masSanatorios.plan.nombre}, con ${comp.masSanatorios.sanatorios} sanatorios para internación.` : null,
        comp.completo.plan.slug !== comp.entrada.plan.slug ? `El más completo es el ${comp.completo.plan.nombre} (${formatPrecio(comp.completo.plan.precio)}).` : null,
      ].filter(Boolean).join(' '),
    },
    {
      q: `¿Cuál es el plan más económico y cuál el premium de ${prep.nombre}?`,
      a: planMasBarato.slug === planMasCaro.slug
        ? `${prep.nombre} tiene un solo nivel de plan: ${planMasBarato.nombre}, a ${formatPrecio(precioMin)}/mes.`
        : `El plan más económico es ${planMasBarato.nombre}, desde ${formatPrecio(precioMin)}/mes. El plan premium con mejor cobertura es ${planMasCaro.nombre}, desde ${formatPrecio(precioMax)}/mes.`,
    },
    {
      q: `¿${prep.nombre} tiene copago en consultas?`,
      a: sinCopago.length > 0 && conCopago.length > 0
        ? `Depende del plan. No tienen copago: ${listaPlanes(sinCopago)}. Sí lo tienen: ${listaPlanes(conCopago)}.`
        : sinCopago.length === prep.planes.length
          ? `Ninguno de los planes de ${prep.nombre} tiene copago en consultas médicas.`
          : `Todos los planes de ${prep.nombre} tienen copago en consultas.`,
    },
    {
      q: `¿${prep.nombre} tiene cobertura en todo el país?`,
      a: prep.caracteristicas.coberturaNacional
        ? `Sí, ${prep.nombre} tiene cobertura nacional en todo el territorio argentino.`
        : `${prep.nombre} cubre principalmente AMBA y algunas ciudades (${prep.ciudades.slice(0, 3).join(', ')}). La red en el resto del interior es limitada.`,
    },
    {
      q: `¿Cómo contratar ${prep.nombre}?`,
      a: `Podés cotizar el precio exacto para tu edad y zona usando el comparador gratuito de PrepagaYa. Un asesor te contactará para completar el trámite sin costo adicional.`,
    },
    // "monotributistas" (29-sep-2026): verdad general del sistema argentino,
    // no un dato específico de la marca — se puede afirmar para cualquier
    // prepaga sin necesitar una fuente puntual por marca.
    {
      q: `¿${prep.nombre} acepta monotributistas?`,
      a: `Sí. Como monotributista podés contratar ${prep.nombre} en forma directa, sin depender de un empleador. El aporte de obra social del monotributo lo seguís pagando igual dentro de tu cuota mensual; conviene elegir una prepaga que lo tome, así pagás solo la diferencia.`,
    },
    ...(ES_OBRA_SOCIAL_O_PREPAGA[prep.slug] ? [{
      q: `¿${prep.nombre} es obra social o prepaga?`,
      a: ES_OBRA_SOCIAL_O_PREPAGA[prep.slug],
    }] : []),
    // Keyword research 14-oct-2026: "[prepaga] para jubilados / mayores de
    // 65". Ingreso hasta los 66 años inclusive (Darío, 27-oct-2026), "[prepaga] dar de baja". Precio del cuadro oficial; la baja, con
    // lo verificado en la guía /guias/como-dar-de-baja-prepaga-u-obra-social.
    ...(() => {
      const e = comp.entrada.oficial ? escalaPorEdad(prep.slug, comp.entrada.plan.slug, 'caba') : null
      const p65 = e?.rangos.find((x) => x.desde <= 65 && 65 <= x.hasta)?.precio
      return p65 ? [{
        q: `¿Cuánto cuesta ${prep.nombre} para jubilados o mayores de 65?`,
        a: `El plan más económico de ${prep.nombre}, el ${comp.entrada.plan.nombre}, sale ${formatPrecio(p65)} por mes para una persona de 65 años según el cuadro tarifario oficial (${periodoTextoDe(prep.slug).toLowerCase()}, contratación directa, IVA incluido). Para afiliarte por primera vez tenés que tener 66 años o menos: ${prep.nombre} acepta ingresos nuevos hasta los 66. Si ya sos afiliado y tenés 10 años de antigüedad continua, la ley no permite aumentarte por edad después de los 65.`,
      }] : []
    })(),
    // 17-oct-2026, keyword research de Darío (Swiss, OSDE, Sancor, Omint,
    // Medicus… "[prepaga] teléfono / 0800 / whatsapp / turnos" es lo más
    // buscado de cada lista). Solo los canales que la propia prepaga publica
    // (lib/data/contactos.ts, copiados de su web oficial).
    ...(contactos[prep.slug]?.canales.length ? [{
      q: `¿Cuál es el teléfono, el 0800 y el WhatsApp de ${prep.nombre}?`,
      a: `${contactos[prep.slug].canales.map((c) => `${c.etiqueta}: ${c.valor}${c.detalle ? ` (${c.detalle})` : ''}`).join('. ')}. Son los canales que ${prep.nombre} publica en su web oficial (verificados el ${CONTACTOS_VERIFICADOS}); para cotizar, el asesor oficial te lo resuelve en ${TIEMPO_RESPUESTA}.`,
    }] : []),
    {
      q: `¿Cómo dar de baja ${prep.nombre}?`,
      a: BAJA_ESPECIFICA[prep.slug] ?? `Desde el botón de baja que ${prep.nombre} tiene que ofrecer en su web (Resolución 316/2018 y Disposición 472/2019). La Ley 26.682 (art. 9) te permite rescindir en cualquier momento, sin penalidad, notificando de forma fehaciente con 30 días de anticipación; el decreto reglamentario aclara que no pueden condicionar tu baja al pago previo de deudas. Guardá la constancia. Antes de darte de baja, pensá en la antigüedad: bajar de plan o pasarte a otra prepaga sin hueco de cobertura la conserva.`,
    },
  ]
}

function getPerfilesIdeales(prep: Prepaga, precioMin: number): { titulo: string; desc: string }[] {
  const items: { titulo: string; desc: string }[] = []
  if (nivelPrecio(precioMin) === 'economico') items.push({
    titulo: 'Quienes buscan el mejor precio del mercado',
    desc: 'Nivel de precio económico con cobertura PMO completa. Ideal si necesitás cobertura sin pagar de más.',
  })
  if (prep.sanatoriosPropios >= 3) items.push({
    titulo: 'Familias que quieren sanatorios propios',
    desc: `${prep.sanatoriosPropios} centros de alta complejidad incluidos. Sin depender de convenios que pueden cambiar.`,
  })
  if (prep.caracteristicas.coberturaNacional && prep.sanatoriosPropios === 0) items.push({
    titulo: 'Personas en el interior del país',
    desc: 'Red de prestadores en todo el territorio. Una de las mejores opciones fuera de AMBA.',
  })
  if (prep.profesionales && prep.profesionales >= 100000) items.push({
    titulo: 'Usuarios de muchos especialistas',
    desc: `Más de ${Math.round(prep.profesionales / 1000)}k prestadores en cartilla, según ${prep.nombre}.`,
  })
  if (prep.caracteristicas.saludMental && items.length < 3) items.push({
    titulo: 'Quienes priorizan salud mental',
    desc: 'Psicología y psiquiatría cubiertos desde el plan base. Sin restricciones de derivación.',
  })
  if (prep.caracteristicas.maternidad && items.length < 3) items.push({
    titulo: 'Parejas con planes de tener hijos',
    desc: 'Maternidad completa y pediatría incluidos. Cobertura de embarazo, parto y controles del bebé.',
  })
  return items.slice(0, 3)
}

// El segmento [slug] despacha dos tipos: prepaga (/prepagas/osde) y hub
// provincial del silo SEO local (/prepagas/cordoba). Sin colisiones de slug.
// Reseñas de usuarios: la ficha se regenera una vez por día (cada lectura despierta la base de Neon y gasta cupo) y al aprobar una reseña
// en el panel (revalidatePath en /api/panel/resenas).
export const revalidate = 86400

export async function generateStaticParams() {
  return [
    ...prepagas.map((p) => ({ slug: p.slug })),
    ...provinciasSEO.map((p) => ({ slug: p.slug })),
  ]
}

// Keywords de cola larga con volumen de búsqueda real confirmado (research de
// mercado), específicas por marca. Se suman a las genéricas de cada ficha.
const KEYWORDS_EXTRA: Record<string, string[]> = {
  'swiss-medical': ['swiss medical anses', 'swiss medical afip', 'swiss medical pami', 'swiss medical convenio empleados', 'swiss medical banco nacion', 'swiss medical banco provincia', 'swiss medical banco macro', 'swiss medical supervielle', 'swiss medical banco ciudad'],
  'sancor-salud': ['sancor salud precios', 'sancor salud cordoba', 'sancor plan 1000', 'sancor salud interior del país'],
  'avalian': ['avalian ex aca salud', 'aca salud ahora avalian', 'avalian planes precios', 'avalian as200', 'avalian as300'],
  'premedic': ['premedic precios', 'premedic opiniones', 'premedic plan 200', 'premedic monotributistas', 'prepaga mas barata argentina'],
  medicus: ['medicus prestadores', 'mi medicus', 'medicus telefono', 'medicus atencion al asociado', 'medicus que sanatorios tiene'],
  hominis: ['hominis autorizaciones', 'hominis atencion al socio', 'hominis opiniones'],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const prov = getProvinciaSEO(slug)
  if (prov) return provinciaHubMetadata(prov)
  const prep = prepagas.find((p) => p.slug === slug)
  if (!prep) return {}
  // Título y descripción con precio real "desde" (Search Console, sept 2026:
  // estas fichas tenían 1000+ impresiones y CTR menor a 0.5% — el título
  // genérico anterior no respondía la intención de búsqueda "precio" ni
  // "cartilla", que son las dos consultas de mayor volumen sin clics).
  const precioMinTitulo = precioDesde(prep)
  const titulo = tituloFicha(prep)
  const description = descripcionFicha(prep, precioMinTitulo)
  const imagen = { url: urlOgPrepaga(prep.slug), ...OG_SIZE, alt: altOgPrepaga(prep) }
  return {
    // "Cartilla" salió del título (22-sep-2026): esa intención ahora la toma
    // /cartillas/[prepaga] con datos oficiales por zona; esta ficha apunta a
    // planes y precios y enlaza a la cartilla.
    // "Cuánto sale" (23-sep-2026): "cuánto sale osde" busca ~7 veces más que
    // "prepagas precios" (Google Trends); es la misma intención de esta ficha.
    // "precios" explícito (30-sep-2026): datos reales de Ahrefs muestran
    // "[prepaga] planes"/"[prepaga] precios" rankeando muy mal (pos. 15-28
    // con volumen real: "osde planes" 3.1K, "sancor salud precios" 600)
    // mientras "[prepaga] cartilla" rankea 1-2 — el título no decía "precios"
    // ni una sola vez. Se saca el monto del título (ya está en la
    // descripción) para poder sumar "precios" sin superar ~60 caracteres.
    // absolute: sin el sufijo "| PrepagaYa", para que entre completo en Google.
    // Ola 1 de CTR (17-oct-2026): "compará sus N planes en 1 minuto". Las
    // páginas de comparación tienen el triple de CTR (Search Console) y la
    // promesa se cumple arriba de la ficha (ComparaPlanesHero). Sin precio
    // oficial no se promete "precios" (lib/seo/titulos.ts).
    title: { absolute: titulo },
    description,
    // Vista previa propia (20-oct-2026): sin esto heredaba el título genérico
    // del layout al compartir; la imagen sale de lib/og/tarjeta.tsx.
    openGraph: { type: 'website', locale: 'es_AR', siteName: SITE_NAME, url: `${SITE_URL}/prepagas/${slug}`, title: titulo, description, images: [imagen] },
    twitter: { card: 'summary_large_image', title: titulo, description, images: [imagen.url] },
    alternates: { canonical: `${SITE_URL}/prepagas/${slug}` },
    keywords: [
      `${prep.nombre.toLowerCase()} planes`,
      `${prep.nombre.toLowerCase()} opiniones`,
      `${prep.nombre.toLowerCase()} cobertura`,
      `prepaga ${prep.nombre.toLowerCase()}`,
      `cuanto sale ${prep.nombre.toLowerCase()}`,
      `aumento ${prep.nombre.toLowerCase()}`,
      // "cartilla" y "es obra social o prepaga" (29-sep-2026): volumen real y
      // repetido en las 5 marcas partner, ver lib/data/coberturas-marca.ts y
      // ES_OBRA_SOCIAL_O_PREPAGA más arriba.
      `cartilla ${prep.nombre.toLowerCase()}`,
      `${prep.nombre.toLowerCase()} cartilla`,
      `${prep.nombre.toLowerCase()} monotributistas`,
      ...(ES_OBRA_SOCIAL_O_PREPAGA[slug] ? [`${prep.nombre.toLowerCase()} es obra social o prepaga`] : []),
      ...(contactos[slug] ? [`telefono ${prep.nombre.toLowerCase()}`] : []),
      ...(KEYWORDS_EXTRA[slug] ?? []),
    ],
  }
}

export default async function PrepagaSlugPage({ params }: Props) {
  const { slug } = await params
  const prov = getProvinciaSEO(slug)
  if (prov) return <ProvinciaHubPage prov={prov} />
  const prep = prepagas.find((p) => p.slug === slug)
  if (!prep) notFound()
  const opiniones = await resenasAprobadas(prep.slug)

  const PARTNERS_TIER: Record<string, string> = {
    'swiss-medical': 'Premium',
    'sancor-salud': 'Intermedia',
    'premedic': 'Económica',
  }
  const isPartner = PARTNERS_OFICIALES_SLUGS.includes(slug)
  const osMatch = obraSocialHermana(prep.slug)

  const planesOrdenados = [...prep.planes].sort((a, b) => a.precio - b.precio)
  const precioMin = precioDesde(prep)
  const precioMax = Math.max(...prep.planes.map(pl => pl.precio).filter(Number.isFinite))
  const planEstrella = prep.planes.find(pl => pl.destacado) ?? planesOrdenados[0]
  const comparacion = compararPlanes(prep)
  // Hero con respuesta directa (Darío, 28-oct-2026 en Swiss Medical; 29-oct
  // OSDE y Sancor, las fichas con más impresiones en Search Console): los
  // planes con escala por edad del cuadro oficial (el S2 de Swiss se vende
  // solo en el interior). El 15% OFF, solo en Swiss.
  type PlanCaja = { slug: string; nombre: string; copago: boolean; rangos: { desde: number; hasta: number; precio: number }[] }
  const precioA30 = (pl: PlanCaja) => (pl.rangos.find((r) => r.desde <= 30 && 30 <= r.hasta) ?? pl.rangos[0]).precio
  const esSwiss = prep.slug === 'swiss-medical'
  const planesCaja: PlanCaja[] = !['swiss-medical', 'osde', 'sancor-salud'].includes(prep.slug) ? [] : planesOrdenados.flatMap((pl) => {
    const e = pl.slug === 's2' ? null : escalaPorEdad(prep.slug, pl.slug, 'caba')
    return e?.rangos.length ? [{ slug: pl.slug, nombre: codigoCorto(pl.nombre), copago: pl.copago, rangos: e.rangos }] : []
  }).sort((a, b) => precioA30(a) - precioA30(b))
  const conCaja = planesCaja.length > 0
  const masAccesible = planesCaja[0]
  const primeroSinCopago = planesCaja.find((pl) => !pl.copago)
  // "lista general" (Sancor) vale para todo el país; el resto, CABA y GBA
  const regionCaja = conCaja ? escalaPorEdad(prep.slug, masAccesible.slug, 'caba')?.region ?? '' : ''
  const zonaCaja = /^general$/i.test(regionCaja) ? 'de la lista general' : 'en CABA y GBA'
  // Precio por edad (GEO, 30-oct-2026): a las IA les preguntan "¿cuánto sale
  // {prepaga} a los 40?" y la ficha solo daba los 30 años. Mismos cuadros
  // oficiales de la SSSalud que la caja de arriba; null si el plan no tiene
  // franja para esa edad.
  const EDADES_TABLA = [25, 30, 40, 50, 60]
  const precioAEdadCaja = (pl: PlanCaja, edad: number) => pl.rangos.find((r) => r.desde <= edad && edad <= r.hasta)?.precio ?? null
  const faqPorEdad = conCaja ? {
    q: `¿Cuánto sale ${prep.nombre} según la edad?`,
    a: `Según el cuadro oficial de ${PRECIO_ACTUALIZADO.toLowerCase()} declarado ante la Superintendencia de Servicios de Salud (precio de lista con IVA, una persona, ${zonaCaja}), el ${masAccesible.nombre} sale ${EDADES_TABLA.flatMap((e) => { const p = precioAEdadCaja(masAccesible, e); return p === null ? [] : [`${formatPrecio(p)} a los ${e} años`] }).join(', ')}${primeroSinCopago && primeroSinCopago.slug !== masAccesible.slug ? `; el ${primeroSinCopago.nombre}, el primero sin copago, ${EDADES_TABLA.flatMap((e) => { const p = precioAEdadCaja(primeroSinCopago, e); return p === null ? [] : [`${formatPrecio(p)} a los ${e}`] }).join(', ')}` : ''}.${esSwiss ? ' Cotizando online tenés 15% OFF sobre esos valores.' : ''} El precio final depende también de tu zona y tu grupo familiar.`,
  } : null
  // Los planes que comparten cartilla real van pegados en vez de ordenados
  // solo por precio (hoy solo hay data cargada para Swiss Medical).
  const perfiles = getPerfilesIdeales(prep, precioMin)
  const app = getAppPrepaga(prep.slug)
  const contacto = contactos[prep.slug]
  const conv = getConvenios(prep.slug)
  const telSocios = contacto?.canales.find((c) => c.tipo === 'socios') ?? contacto?.canales.find((c) => c.tipo === 'whatsapp')
  const telEmergencias = contacto?.canales.find((c) => c.tipo === 'emergencias')
  // Aumento oficial del mes de esta prepaga (auditoría SEO 24-sep-2026):
  // "aumento [prepaga] [mes]" es de las búsquedas más grandes por marca y la
  // ficha no lo decía. Mismo dato que /aumentos (cuadros de la SSSalud).
  const aumentosPrep = Object.keys(AUMENTOS_OFICIALES.meses).sort()
    .map((per) => ({ mes: AUMENTOS_OFICIALES.meses[per], dato: AUMENTOS_OFICIALES.meses[per].prepagas[prep.slug] }))
    .filter((x) => x.dato)
  const aumento = aumentosPrep[aumentosPrep.length - 1]
  const aumentoAnterior = aumentosPrep[aumentosPrep.length - 2]
  const pct = (n: number) => `${n.toLocaleString('es-AR')}%`
  const aumentoRango = aumento && aumento.dato.minimo !== aumento.dato.maximo
    ? ` (de ${pct(aumento.dato.minimo)} a ${pct(aumento.dato.maximo)} según el plan y la región)` : ''
  const faqCartillas = faqCartillasSwiss(prep)
  const faqLineas = faqLineasPlanes(prep)
  const faqs = [
    ...(faqLineas ? [faqLineas] : []),
    ...buildFAQs(prep, precioMin, precioMax, planEstrella, comparacion),
    ...(faqPorEdad ? [faqPorEdad] : []),
    ...(faqCartillas ? [faqCartillas] : []),
    ...(aumento ? [{
      q: `¿Cuánto aumenta ${prep.nombre} en ${aumento.mes.label.toLowerCase()}?`,
      a: `Según el cuadro tarifario que ${prep.nombre} declaró ante la Superintendencia de Servicios de Salud, aumenta ${pct(aumento.dato.mediana)} en ${aumento.mes.label.toLowerCase()}${aumentoRango}. El promedio del mercado ese mes es ${pct(aumento.mes.promedio)}.${aumentoAnterior ? ` En ${aumentoAnterior.mes.label.toLowerCase()} había aumentado ${pct(aumentoAnterior.dato.mediana)}.` : ''}`,
    }] : []),
    ...(conv?.codigoAfip?.codigos.length ? [{
      q: `¿Cuál es el código de obra social de ${prep.nombre} para AFIP/ARCA?`,
      a: `${conv.codigoAfip.codigos.map((c) => `${c.codigo}${c.nota ? ` (${c.nota})` : ''}`).join('; ')}. ${conv.codigoAfip.explicacion}`,
    }] : []),
    ...(conv?.pami?.respuesta ? [{
      q: `¿${prep.nombre} atiende PAMI?`,
      a: `${conv.pami.respuesta} ${conv.pami.detalle}`,
    }] : []),
    ...(conv?.convenios?.length ? [{
      q: `¿Qué convenios tiene ${prep.nombre}?`,
      a: conv.convenios.map((c) => `${c.entidad}: ${c.beneficio} (${c.paraQuien.toLowerCase()})`).join('. ') + '.',
    }] : []),
    ...(conv?.bancos?.length ? [{
      q: `¿Con qué bancos tiene afinidad ${prep.nombre}?`,
      a: `${prep.nombre} tiene convenios de afinidad con ${conv.bancos.map((b) => b.banco).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Consultanos qué planes y condiciones aplican a tu caso: te respondemos en ${TIEMPO_RESPUESTA}.`,
    }] : []),
    ...(contacto && telSocios ? [{
      q: `¿Cuál es el teléfono de ${prep.nombre}?`,
      a: `${telSocios.etiqueta}: ${telSocios.valor}${telSocios.detalle ? ` (${telSocios.detalle.toLowerCase()})` : ''}.${telEmergencias ? ` ${telEmergencias.etiqueta}: ${telEmergencias.valor}.` : ''} Datos publicados por ${prep.nombre} en su web oficial. Si querés contratar un plan, te cotizamos en ${TIEMPO_RESPUESTA}.`,
    }] : []),
    // "¿X tiene app?": única búsqueda de apps con intención previa a contratar
    // (análisis de keywords, 22-sep-2026). Solo con datos de la ficha oficial.
    ...(app ? [{
      q: `¿${prep.nombre} tiene app?`,
      a: `Sí. La app oficial se llama "${app.nombreApp}" y está en Google Play. ${app.credencialDigital ? 'Incluye credencial digital. ' : ''}Según su ficha oficial permite: ${app.funciones.slice(0, 4).map((f) => f.toLowerCase()).join('; ')}.`,
    }] : []),
    ...(FAQ_EXTRA[slug] ?? []),
  ]

  const jsonLd: Record<string, unknown>[] = [
    ...(opiniones.cantidad > 0 ? [{
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: prep.nombre,
      url: `${SITE_URL}/prepagas/${slug}`,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: opiniones.promedio,
        reviewCount: opiniones.cantidad,
        bestRating: 5,
        worstRating: 1,
      },
      review: opiniones.resenas.slice(0, 5).map((o) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: o.nombre },
        datePublished: o.creado_en.slice(0, 10),
        reviewBody: o.texto,
        reviewRating: { '@type': 'Rating', ratingValue: o.rating, bestRating: 5, worstRating: 1 },
      })),
    }] : []),
    {
      '@context': 'https://schema.org',
      // Service, no Product: un plan de salud no es un bien físico y
      // "Product" hace que Search Console lo valide como ficha de compras
      // (Merchant Listing), pidiendo campos que no aplican como "image" de
      // producto, política de devolución o envío. Corregido 17-sep-2026
      // tras el error real reportado en Search Console.
      '@type': 'Service',
      name: `${prep.nombre} — Medicina Prepaga Argentina`,
      description: prep.descripcion,
      url: `${SITE_URL}/prepagas/${slug}`,
      image: urlOgPrepaga(prep.slug),
      provider: { '@type': 'Organization', name: prep.nombre },
      // AggregateOffer con el rango real de precios de los planes — sin esto
      // Google no tiene forma de mostrar "desde $X" en el resultado de
      // búsqueda para consultas tipo "{prepaga} planes" (pedido de Darío,
      // 15-sep-2026: posicionar justo esa keyword).
      // Solo con precios oficiales (offerCount = planes con precio)
      ...(Number.isFinite(precioMin) ? { offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'ARS',
        lowPrice: precioMin,
        highPrice: precioMax,
        offerCount: prep.planes.filter((pl) => Number.isFinite(pl.precio)).length,
        availability: 'https://schema.org/InStock',
        priceValidUntil: PRECIO_VALIDO_HASTA,
      } } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Prepagas', item: `${SITE_URL}/prepagas` },
        { '@type': 'ListItem', position: 3, name: prep.nombre },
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

  const StarRow = ({ rating, size = 'md' }: { rating: number; size?: 'sm' | 'md' }) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} viewBox="0 0 20 20" fill="currentColor"
          className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${i <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )

  // La tabla de planes y precios va antes del aumento (ver FICHAS_PRECIOS_PRIMERO)
  const aumentoDespues = FICHAS_PRECIOS_PRIMERO.includes(prep.slug)
  const bloqueAumento = (
    aumento && (
      <section id="aumento" className="pt-8 bg-white">
        <div className="container max-w-5xl mx-auto">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900">
                Aumento de {prep.nombre} en {aumento.mes.label.toLowerCase()}: {pct(aumento.dato.mediana)}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mt-1">
                Dato oficial del cuadro tarifario declarado ante la Superintendencia de Servicios de Salud{aumentoRango}. Promedio del mercado: {pct(aumento.mes.promedio)}.
                {aumentoAnterior && <> En {aumentoAnterior.mes.label.toLowerCase()} había aumentado {pct(aumentoAnterior.dato.mediana)}.</>}
              </p>
            </div>
            <div className="flex-shrink-0 flex flex-col gap-1.5 sm:items-end">
              {TIENE_CHEQUEO.has(prep.slug) && (
                <Link href={`/chequeo-prepaga?prepaga=${prep.slug}`} className="text-sm font-bold text-[#E8002D] hover:underline">
                  ¿Cuánto vas a pagar vos? Chequeá tu plan →
                </Link>
              )}
              <Link href="/aumentos" className="text-sm font-semibold text-gray-600 hover:text-[#E8002D] hover:underline">
                Aumentos de todas las prepagas →
              </Link>
            </div>
          </div>
          {/* Te aviso el aumento (15-oct-2026) */}
          <div className="mt-4"><AvisoAumento compacto prepagaInicial={prep.nombre} titulo={`¿Querés saber cuánto aumenta ${prep.nombre} el mes que viene?`} /></div>
        </div>
      </section>
    )
  )

  // Logo, sellos y H1: igual en el hero de siempre y en el de la caja de Swiss
  const cabecera = (
    <div className="flex items-center gap-4 mb-4">
      <PrepagaLogo
        slug={prep.slug}
        nombre={prep.nombre}
        colorPrimario={prep.colorPrimario}
        size="lg"
        className="shadow-sm"
      />
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
            {periodoTextoDe(prep.slug)}
          </span>
          {isPartner && (
            <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              ✓ {PARTNERS_TIER[slug] ? `Opción ${PARTNERS_TIER[slug]} de PrepagaYa` : 'Partner oficial de PrepagaYa'}
            </span>
          )}
        </div>
        {/* "Precios" en el H1 (auditoría SEO 24-sep-2026): el título
            ya dice "cuánto sale"; así la ficha cubre también
            "[prepaga] precios", la otra forma de la búsqueda. */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          {Number.isFinite(precioMin)
            ? `${prep.nombre}: planes y precios de ${periodoTextoDe(prep.slug).toLowerCase()}`
            : `${prep.nombre}: compará sus planes`}
        </h1>
      </div>
    </div>
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      {/* Swiss Medical (Clarity, 16-22 nov: 6 contactos de 220 visitantes): la barra, que duplicó los contactos, aparece antes (a los 250 px y no a los 500) */}
      <BarraCotizar titulo={prep.nombre} origen={`ficha:${slug}`} href={`/comparador?prepaga=${slug}&desde=barra`} apareceEn={slug === 'swiss-medical' ? 250 : 500} />

      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-3">
        <div className="container">
          <nav className="text-sm text-gray-500 flex items-center gap-1 flex-wrap">
            <Link href="/" className="hover:text-[#E8002D] transition-colors">{SITE_NAME}</Link>
            <span className="text-gray-300">›</span>
            <Link href="/prepagas" className="hover:text-[#E8002D] transition-colors">Prepagas</Link>
            <span className="text-gray-300">›</span>
            <span className="text-gray-700">{prep.nombre}</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 py-10">
        <div className="container max-w-5xl mx-auto">
          {conCaja ? (
            // Swiss, OSDE y Sancor: respuesta directa, chips y el botón de
            // cotizar (con 15% OFF solo en Swiss). La lista de planes con
            // precio está abajo, en "Planes y precios".
            <div className="flex max-w-3xl flex-col gap-4">
              <div>
                {cabecera}
                {/* Respuesta directa a "[prepaga] planes precios" para Google y las IA */}
                <p className="max-w-[62ch] text-[15.5px] leading-relaxed text-gray-600">
                  {prep.nombre} tiene <b className="text-gray-900">{prep.planes.length} planes</b>. El más accesible {zonaCaja}, el {masAccesible.nombre}, sale{' '}
                  {esSwiss ? (
                    <><b className="text-gray-900">{formatPrecio(precioA30(masAccesible) * 0.85)} por mes con 15% OFF</b> cotizando online (lista {formatPrecio(precioA30(masAccesible))}, una persona de 30 años, cuadro oficial de {periodoTextoDe(prep.slug).toLowerCase()}).</>
                  ) : (
                    <><b className="text-gray-900">{formatPrecio(precioA30(masAccesible))} por mes</b> (precio de lista con IVA, una persona de 30 años, cuadro oficial de {periodoTextoDe(prep.slug).toLowerCase()}).</>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ContratarPlanButton
                  prepagaNombre={prep.nombre}
                  fuente="ficha-prepaga"
                  titulo={esSwiss ? 'Tu precio con 15% OFF' : `Cotizá ${prep.nombre}`}
                  label={esSwiss ? 'Quiero mi precio con 15% OFF' : `Cotizar ${prep.nombre}`}
                  conPromo={esSwiss}
                  planesOpciones={prep.planes.map((pl) => pl.nombre)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
                />
                <Link href="#planes" className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl transition-all text-sm">
                  Ver los {prep.planes.length} planes y precios ↓
                </Link>
                {getCartillaInfo(prep.slug) && (
                  <Link href={`/cartillas/${prep.slug}`} className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#E8002D] text-[#E8002D] hover:bg-red-50 font-bold rounded-xl transition-all text-sm">
                    Buscar en la cartilla
                  </Link>
                )}
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
                {[
                  // Con uno solo no: en Sancor es un centro médico (Vitus), no un sanatorio
                  ...(prep.sanatoriosPropios > 1 ? [`${prep.sanatoriosPropios} sanatorios propios`] : []),
                  ...(prep.planes.every((pl) => !pl.copago) ? ['Sin copago en todos los planes'] : primeroSinCopago ? [`Sin copagos desde el ${primeroSinCopago.nombre}`] : []),
                  'Precio oficial SSSalud',
                ].map((c) => (
                  <li key={c} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-gray-700">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" aria-hidden><path d="M5 12.5l4 4 10-10" /></svg>
                    {c}
                  </li>
                ))}
              </ul>
              <a href="#opiniones" className="inline-flex items-center gap-2 group">
                {opiniones.cantidad > 0 ? (
                  <>
                    <StarRow rating={opiniones.promedio} />
                    <span className="text-sm font-semibold text-gray-700">{opiniones.promedio.toLocaleString('es-AR')}</span>
                    <span className="text-sm text-gray-400 group-hover:text-[#E8002D]">({opiniones.cantidad} {opiniones.cantidad === 1 ? 'opinión' : 'opiniones'} de usuarios)</span>
                  </>
                ) : (
                  <span className="text-sm text-gray-500 group-hover:text-[#E8002D]">★ Dejá tu opinión sobre {prep.nombre}</span>
                )}
              </a>
              <p className="text-gray-600 text-sm leading-relaxed max-w-xl">{prep.descripcion}</p>
              {(prep.slug === 'swiss-medical' || prep.slug === 'osde') && (
                <Link href={`/empresas/${prep.slug}`} className="text-xs text-gray-400 hover:text-[#E8002D] font-medium transition-colors">
                  ¿Buscás cobertura para tu empresa? Plan corporativo de {prep.nombre} →
                </Link>
              )}
            </div>
          ) : (
            <>
            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              {/* Left */}
              <div className="flex-1 min-w-0">
                {cabecera}

                {/* Respuesta directa a "[prepaga] planes precios 2026" (26-sep-2026),
                    ahora como mini comparación con los planes y su precio (17-oct-2026) */}
                <ComparaPlanesHero prep={prep} />

                {/* Rating: solo el de las reseñas reales del sitio (las mismas del
                    rich snippet). Antes mostraba "4,2 (1.243 opiniones)" fijo,
                    sin fuente (Darío, 24-sep-2026). */}
                <a href="#opiniones" className="inline-flex items-center gap-2 mb-4 group">
                  {opiniones.cantidad > 0 ? (
                    <>
                      <StarRow rating={opiniones.promedio} />
                      <span className="text-sm font-semibold text-gray-700">{opiniones.promedio.toLocaleString('es-AR')}</span>
                      <span className="text-sm text-gray-400 group-hover:text-[#E8002D]">({opiniones.cantidad} {opiniones.cantidad === 1 ? 'opinión' : 'opiniones'} de usuarios)</span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-500 group-hover:text-[#E8002D]">★ Dejá tu opinión sobre {prep.nombre}</span>
                  )}
                </a>

                <p className="text-gray-600 text-sm leading-relaxed mb-5 max-w-xl">{prep.descripcion}</p>

                <div className="flex flex-wrap gap-3">
                  {/* 28-sep-2026 (Darío): en todas las prepagas, "Cotizar y
                      contratar online" abre el cotizador de ESTA prepaga (popup
                      con selector de plan), no el comparador general. Comparar
                      queda como botón aparte. */}
                  <ContratarPlanButton
                        prepagaNombre={prep.nombre}
                        fuente="ficha-prepaga"
                        label="Cotizar y contratar online"
                        titulo={`Cotizá y contratá ${prep.nombre}`}
                        planesOpciones={prep.planes.map((pl) => pl.nombre)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg text-sm"
                      />
                      <Link
                        href="/comparador"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl transition-all text-sm"
                      >
                        Comparar con otras prepagas
                      </Link>

                  {/* Botón a la cartilla por zona/nombre — pedido de Darío, 23-sep-2026, para darle visibilidad */}
                  {getCartillaInfo(prep.slug) && (
                    <Link
                      href={`/cartillas/${prep.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#E8002D] text-[#E8002D] hover:bg-red-50 font-bold rounded-xl transition-all text-sm"
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.45 4.39l3.08 3.08a.75.75 0 11-1.06 1.06l-3.08-3.08A7 7 0 012 9z" clipRule="evenodd" /></svg>
                      Buscar en la cartilla de {prep.nombre}
                    </Link>
                  )}
                  {/* Web oficial como botón solo para las que no vendemos: en las
                      partner mandaba al visitante más calificado a contratar
                      directo (pedido de Darío, 23-sep-2026). En las partner
                      queda como link de texto al pie de las preguntas frecuentes. */}
                  {!isPartner && (
                    <a
                      href={`https://${prep.web}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-600 font-semibold rounded-xl transition-all text-sm"
                    >
                      Web oficial ↗
                    </a>
                  )}
                </div>
                {isPartner && (
                  <p className="mt-3 text-xs text-gray-500 flex items-center gap-1.5">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" aria-hidden><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .2.08.39.22.53l3 3a.75.75 0 101.06-1.06l-2.78-2.78V5z" clipRule="evenodd" /></svg>
                    Te respondemos en {TIEMPO_RESPUESTA} con la cotización de {prep.nombre}, hecha con nuestro sistema propio de cotización.
                  </p>
                )}
                {(prep.slug === 'swiss-medical' || prep.slug === 'osde') && (
                  <Link href={`/empresas/${prep.slug}`} className="inline-block mt-3 text-xs text-gray-400 hover:text-[#E8002D] font-medium transition-colors">
                    ¿Buscás cobertura para tu empresa? Plan corporativo de {prep.nombre} →
                  </Link>
                )}
              </div>

              {/* Right: nivel de precio card */}
              <div className="sm:w-52 flex-shrink-0">
                {/* Clickeable (13-oct-2026, Clarity): "Desde $" juntaba clics muertos */}
                <Link href="#planes" className="block bg-white rounded-2xl border-2 border-[#E8002D] p-5 text-center shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-xs text-gray-400 mb-2 uppercase tracking-wide font-medium">{Number.isFinite(precioMin) ? 'Desde' : 'Precio'}</div>
                  <div className="text-2xl font-black text-gray-900">{formatPrecio(precioMin)}</div>
                  <div className="flex justify-center mt-1.5">
                    <NivelPrecioBadge nivel={nivelPrecio(precioMin)} />
                  </div>
                  {/* Sello de fuente (14-oct-2026, tendencias de diseño: transparencia) */}
                  {Number.isFinite(precioMin) && (
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3" aria-hidden><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      Precio oficial SSSalud
                    </div>
                  )}
                  <div className="mt-4 pt-3 border-t border-gray-100 space-y-1">
                    <div className="text-xs text-gray-500 font-medium">{prep.planes.length} planes disponibles</div>
                    <div className="text-xs text-gray-400">El precio exacto depende de tu edad y zona</div>
                    <div className="text-xs font-bold text-[#E8002D] pt-1">Ver planes y precios ↓</div>
                  </div>
                </Link>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
              {[
                ...(prep.profesionales ? [{ label: 'Prestadores', value: `${(prep.profesionales / 1000).toFixed(0)}k+`, href: getCartillaInfo(prep.slug) ? `/cartillas/${prep.slug}` : '#planes' }] : []),
                { label: 'Sanatorios propios', value: prep.sanatoriosPropios > 0 ? String(prep.sanatoriosPropios) : 'Red por convenio', href: '/prepagas-con-sanatorios-propios' },
                { label: 'Planes', value: String(prep.planes.length), href: '#planes' },
                ...(opiniones.cantidad > 0 ? [{ label: 'Opiniones de usuarios', value: String(opiniones.cantidad), href: '#opiniones' }] : []),
              ].map((s) => (
                // Clickeables (13-oct-2026, Clarity: clics muertos en "Satisfacción")
                <Link key={s.label} href={s.href} className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm hover:border-red-200 transition-colors">
                  <div className="text-lg font-bold text-[#E8002D]">{s.value}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                </Link>
              ))}
            </div>
            </>
          )}

          {getCartillaInfo(prep.slug) && (
            <Link
              href={`/cartillas/${prep.slug}`}
              className="inline-block mt-3 text-xs text-gray-400 hover:text-[#E8002D] font-medium transition-colors"
            >
              ¿Buscás un médico puntual? Cartilla de {prep.nombre}: sanatorios y cómo consultarla →
            </Link>
          )}

          {/* Accesos rápidos (13-oct-2026, Clarity): en mobile solo el 11% llega
              a la mitad de la ficha, y sucursales/teléfonos están al 60-72%
              aunque "[prepaga] + ciudad/teléfono" es de lo más buscado. */}
          <nav aria-label={`Secciones de ${prep.nombre}`} className="mt-4 -mx-4 px-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[
              { href: '#planes', label: 'Planes' },
              ...(getCartillaInfo(prep.slug) ? [{ href: `/cartillas/${prep.slug}`, label: 'Cartilla' }] : []),
              // Swiss Medical Center: sedes y especialidades (11-dic-2026)
              ...(prep.slug === 'swiss-medical' ? [{ href: '/swiss-medical-center', label: 'Swiss Medical Center' }] : []),
              ...(totalSucursales(prep.slug) ? [{ href: '#sucursales', label: 'Sucursales' }] : []),
              ...(contacto ? [{ href: '#telefonos', label: 'Teléfonos' }] : []),
              ...(conv?.codigoAfip?.codigos.length ? [{ href: '#convenios', label: 'Código AFIP' }] : []),
              { href: '#opiniones', label: 'Opiniones' },
              { href: '#preguntas', label: 'Preguntas' },
            ].map((x) => (
              <Link key={x.href} href={x.href} className="shrink-0 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 hover:border-[#E8002D] hover:text-[#E8002D] transition-colors">
                {x.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Aumento oficial del mes (ver aumentosPrep arriba). En Swiss, OSDE y Sancor va después de los
          planes: lo primero tiene que ser la tabla de precios (ver FICHAS_PRECIOS_PRIMERO) */}
      {!aumentoDespues && bloqueAumento}

      {/* Planes */}
      <section id="planes" className="py-10 bg-white">
        <div className="container max-w-5xl mx-auto">
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">Planes y precios de {prep.nombre} — {periodoTextoDe(prep.slug).toLowerCase()}</h2>
          </div>
          <p className="text-xs text-gray-400 -mt-3 mb-5">
            {prep.planes.every((pl) => pl.fuentePrecio === 'sssalud') ? (
              <>Precios de lista oficiales declarados ante la{' '}
                <a href={PRECIOS_FUENTE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Superintendencia de Servicios de Salud</a>
                {' '}({periodoTextoDe(prep.slug)}): 30 años, contratación directa, CABA/AMBA, IVA incluido.</>
            ) : (
              prep.planes.some((pl) => pl.fuentePrecio === 'sssalud') ? (
                <>Precios de lista oficiales declarados ante la Superintendencia de Servicios de Salud ({periodoTextoDe(prep.slug)}), 30 años. Los planes que no figuran en la lista oficial se cotizan a pedido.</>
              ) : (
                <>{prep.nombre} no publica una lista de precios oficial: cada plan se cotiza según tu edad, tu zona y tu grupo familiar.</>
              )
            )}
          </p>

          <LineasPlanes prep={prep} />

          {/* Lista de planes (Darío, 28-oct-2026): reemplaza las tarjetas
              "Más elegido" + grilla, con el diseño de la lista de Swiss */}
          <ListaPlanesPrecios prep={prep} destacado={planEstrella} />
          {/* Enlace con el texto que se busca (9-nov-2026, lib/seo/titulos.ts) */}
          {PLANES_PRECIO_ARRIBA.some((x) => x.startsWith(`${prep.slug}/`)) && (
            <p className="text-sm text-gray-600 mt-3">
              Precio por edad:{' '}
              {prep.planes.filter((pl) => PLANES_PRECIO_ARRIBA.includes(`${prep.slug}/${pl.slug}`)).map((pl, i) => (
                <span key={pl.slug}>{i > 0 && ' · '}<Link href={`/prepagas/${prep.slug}/${pl.slug}`} className="font-semibold text-[#E8002D] hover:underline">precio del {prep.nombre} {pl.nombre.replace(/^Plan\s+/, '')}</Link></span>
              ))}
            </p>
          )}
          {prep.slug === 'swiss-medical' && (
            <p className="text-xs text-gray-500 mt-3">Tachado, el precio de lista; abajo, con el 15% OFF cotizando online (25% para monotributistas).</p>
          )}

          {/* Precio por edad (GEO, 30-oct-2026): tabla HTML con fuente y fecha,
              el formato que las IA citan para "cuánto sale X a los N años". */}
          {conCaja && (
            <div id="precio-por-edad" className="mt-8">
              <h3 className="text-lg font-bold text-gray-900">Precio de {prep.nombre} por edad — {PRECIO_ACTUALIZADO.toLowerCase()}</h3>
              <p className="text-sm text-gray-600 mt-1 mb-4">
                Cuánto sale cada plan por mes para una persona, según la edad, {zonaCaja}.{esSwiss ? ' Cotizando online, a estos valores se les descuenta el 15%.' : ''}
              </p>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full min-w-[560px] text-sm">
                  <caption className="sr-only">Precio mensual de los planes de {prep.nombre} por edad, {PRECIO_ACTUALIZADO.toLowerCase()}</caption>
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 text-left font-semibold">Plan</th>
                      {EDADES_TABLA.map((e) => (
                        <th key={e} scope="col" className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">{e} años</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {planesCaja.map((pl) => (
                      <tr key={pl.slug} className="border-t border-gray-100">
                        <th scope="row" className="px-3 py-2.5 text-left font-semibold text-gray-900 whitespace-nowrap">
                          <Link href={`/prepagas/${prep.slug}/${pl.slug}`} className="hover:text-[#E8002D]">{pl.nombre}</Link>
                          {pl.copago && <span className="ml-1.5 text-xs font-normal text-gray-500">con copago</span>}
                        </th>
                        {EDADES_TABLA.map((e) => {
                          const p = precioAEdadCaja(pl, e)
                          return <td key={e} className="px-3 py-2.5 text-right tabular-nums text-gray-800 whitespace-nowrap">{p === null ? '—' : formatPrecio(p)}</td>
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Fuente: cuadro tarifario de {prep.nombre} declarado ante la{' '}
                <a href={PRECIOS_FUENTE_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Superintendencia de Servicios de Salud</a>
                {' '}({PRECIO_ACTUALIZADO}). Precio de lista por mes, con IVA, contratación directa. Para tu grupo familiar y tu zona exacta, <Link href={`/comparador?prepaga=${prep.slug}&desde=tabla-edad`} className="underline hover:text-gray-600">cotizá gratis</Link>.
              </p>
            </div>
          )}

          <div className="mt-6 bg-gradient-to-r from-[#E8002D] to-[#B8001F] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              {/* H2 "Cotizador de X" (14-oct-2026): "[prepaga] cotizador" / "cotizar
                  [prepaga]" sin URL nueva, para no canibalizar la ficha */}
              <h2 className="text-white font-bold text-lg">Cotizador de {prep.nombre}: ¿cuánto te sale a vos?</h2>
              <div className="text-white text-sm mt-0.5">El precio final depende de tu edad y tu zona. Cotizalo gratis, sin DNI y sin compromiso.</div>
            </div>
            <ContratarPlanButton
              prepagaNombre={prep.nombre}
              fuente="ficha-prepaga-final"
              label="Cotizar mi precio"
              className="flex-shrink-0 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-[#E8002D] font-bold rounded-xl transition-all shadow-md text-sm hover:bg-red-50 whitespace-nowrap"
            />
          </div>
        </div>
      </section>

      {aumentoDespues && bloqueAumento}

      {prep.planes.length > 1 && <ComparacionPlanes prep={prep} datos={comparacion} />}

      <CartillasSwiss prep={prep} />

      {/* Sucursales y teléfonos subidos debajo de los planes (13-oct-2026, Clarity:
          en mobile estaban al 60-72% de la página y solo el 11% pasa de la mitad). */}
      {/* Sucursales oficiales por provincia (24-sep-2026): "osde rosario",
          "swiss medical tucumán"... Cada provincia lleva a su página, donde
          están las direcciones (lib/data/sucursales.ts). */}
      {(() => {
        const total = totalSucursales(prep.slug)
        const porProv = PROVINCIAS_SEO_SUC
          .filter((pv) => pv.prepagas.some((x) => x.slug === prep.slug && x.enSitio))
          .map((pv) => ({ pv, n: sucursalesEnProvincia(prep.slug, pv, PROVINCIAS_SEO_SUC).length }))
          .filter((x) => x.n > 0)
        if (!total || !porProv.length) return null
        // Auditoría 18-oct-2026: el total es del país y las provincias son solo
        // las que tienen página en el sitio (65 contra 49 en Swiss): se aclara.
        const enProvincias = porProv.reduce((s, x) => s + x.n, 0)
        return (
          <section id="sucursales" className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-5xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Sucursales de {prep.nombre}</h2>
              <p className="text-sm text-gray-600 mb-4">{total} sucursales y centros de atención en el país, según el buscador oficial de {prep.nombre}. Elegí tu provincia para ver direcciones y horarios{enProvincias < total ? ' (las de otras provincias están en el buscador oficial)' : ''}:</p>
              <ul className="flex flex-wrap gap-2">
                {porProv.map(({ pv, n }) => (
                  <li key={pv.slug}>
                    <Link href={`/prepagas/${pv.slug}/${prep.slug}#sucursales`} className="inline-block rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:border-[#E8002D] hover:text-[#E8002D]">
                      {pv.nombre} <span className="text-gray-400">{n}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {FUENTES_SUCURSALES[prep.slug] && <a href={FUENTES_SUCURSALES[prep.slug]} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-gray-500 underline">Buscador oficial de sucursales de {prep.nombre}</a>}
            </div>
          </section>
        )
      })()}

      {/* Teléfonos (23-sep-2026): "teléfono osde" / "swiss medical teléfono"
          tienen mucho volumen. Va como H2 dentro de la ficha (no página
          aparte) para no canibalizar. Solo datos de lib/data/contactos.ts. */}
      {contacto && (
        <section id="telefonos" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Teléfonos de {prep.nombre} y canales de atención</h2>
            <p className="text-sm text-gray-500 mb-5">
              Publicados por {prep.nombre} en su{' '}
              <a href={contacto.fuente} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-700">web oficial</a>
              {' '}(verificados el {CONTACTOS_VERIFICADOS}).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {contacto.canales.map((c) => {
                const numero = /\d{6}/.test(c.valor.replace(/\D/g, '')) ? c.valor.split('/')[0].replace(/[^\d+]/g, '') : null
                return (
                  <div key={c.etiqueta} className={`rounded-xl border p-4 ${c.tipo === 'emergencias' ? 'border-red-100 bg-red-50/60' : 'border-gray-100 bg-gray-50'}`}>
                    <div className="text-xs font-semibold text-gray-500">{c.etiqueta}</div>
                    {numero ? (
                      <a href={c.tipo === 'whatsapp' ? `https://wa.me/${numero.startsWith('+54') ? numero.slice(1) : `549${numero}`}` : `tel:${numero}`} className="block mt-1 font-bold text-gray-900 tabular-nums hover:text-[#E8002D]">
                        {c.valor}
                      </a>
                    ) : (
                      <div className="mt-1 font-semibold text-gray-900 text-sm">{c.valor}</div>
                    )}
                    {c.detalle && <div className="text-xs text-gray-500 mt-1">{c.detalle}</div>}
                  </div>
                )
              })}
            </div>
            <div className="mt-5 rounded-2xl border-2 border-[#E8002D]/20 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-gray-700">
                <strong>¿Querés contratar {prep.nombre}?</strong>{' '}
                {isPartner ? `Somos partner oficial: te cotizamos en ${TIEMPO_RESPUESTA}, sin esperas en el conmutador.` : `Te cotizamos en ${TIEMPO_RESPUESTA} y lo comparamos con otras prepagas.`}
              </p>
              <Link href="/comparador" className="flex-shrink-0 text-center px-5 py-2.5 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors">
                Cotizar {prep.nombre} →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Italiano con Swiss Medical (28-nov-2026): el que busca el plan del
          Italiano puede tenerlo en cartilla con Swiss, según su cartilla oficial */}
      {prep.slug === 'hospital-italiano' && (() => {
        const sw = prepagasEnSanatorio('hospital-italiano').find((x) => x.prepagaSlug === 'swiss-medical')
        if (!sw?.desde) return null
        return (
          <section className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-3xl mx-auto rounded-2xl border-2 border-[#E8002D]/25 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-2">¿Querés atenderte en el Hospital Italiano con otra prepaga?</h2>
              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                Swiss Medical tiene el Hospital Italiano en su cartilla: para internación desde el {sw.desde.label}{sw.guardia.length ? `, y para guardia en ${sw.guardia.map((g) => g.label).join(', ').replace(/, ([^,]*)$/, ' y $1')}` : ''} ({sw.fecha}). Sumás la red de sanatorios propios de Swiss y cotizando online tenés 15% OFF.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <BotonCotizarArriba desde="italiano-swiss" query="prepaga=swiss-medical" />
                <Link href="/sanatorios/hospital-italiano" className="text-sm font-semibold text-[#E8002D] hover:underline">Qué prepagas atienden en el Hospital Italiano →</Link>
              </div>
            </div>
          </section>
        )
      })()}

      {/* Para quién es ideal */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-1">¿Para quién es ideal {prep.nombre}?</h2>
          <p className="text-sm text-gray-500 mb-6">Los perfiles que más se benefician de esta prepaga.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {perfiles.map((perfil, i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-gray-200">
                <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center mb-3">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-[#E8002D]">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="font-semibold text-gray-900 text-sm mb-1">{perfil.titulo}</div>
                <div className="text-xs text-gray-500 leading-relaxed">{perfil.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mid-page CTA */}
      <div className="bg-gradient-to-r from-[#E8002D] to-[#B8001F] py-5">
        <div className="container max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 px-4">
          <div>
            <div className="text-white font-bold text-sm">¿Cuánto te costaría {prep.nombre} a tu edad?</div>
            <div className="text-white text-xs">El precio varía con la edad. Cotizá gratis en 2 minutos.</div>
          </div>
          <Link
            href="/comparador"
            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#E8002D] font-bold rounded-xl text-sm hover:bg-red-50 transition-colors shadow-sm"
          >
            Cotizar mi precio →
          </Link>
        </div>
      </div>

      {/* Pros y Contras */}
      <section className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-6">{prep.nombre}: pros y contras</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-green-100 p-6">
              <h3 className="font-bold text-green-700 mb-4 flex items-center gap-2 text-sm">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-500">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Ventajas
              </h3>
              <ul className="space-y-2.5">
                {prep.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-red-100 p-6">
              <h3 className="font-bold text-red-700 mb-4 flex items-center gap-2 text-sm">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-red-400">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                Desventajas
              </h3>
              <ul className="space-y-2.5">
                {prep.contras.map((contra) => (
                  <li key={contra} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    {contra}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Coberturas incluidas</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {([
              { key: 'appMovil', label: 'App móvil' },
              { key: 'atencion24hs', label: 'Atención 24hs' },
              { key: 'coberturaNacional', label: 'Cobertura nacional' },
              { key: 'odontologia', label: 'Odontología' },
              { key: 'saludMental', label: 'Salud mental' },
              { key: 'maternidad', label: 'Maternidad' },
              { key: 'optica', label: 'Óptica' },
              { key: 'farmacia', label: 'Farmacia' },
            ] as { key: keyof typeof prep.caracteristicas; label: string }[]).map(({ key, label }) => {
              const ok = prep.caracteristicas[key]
              return (
                <div key={key} className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium ${
                  ok ? 'bg-green-50 border-green-100 text-green-800' : 'bg-gray-50 border-gray-100 text-gray-400'
                }`}>
                  <svg viewBox="0 0 20 20" fill="currentColor" className={`w-4 h-4 flex-shrink-0 ${ok ? 'text-green-500' : 'text-gray-300'}`}>
                    {ok
                      ? <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      : <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    }
                  </svg>
                  {label}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Otros planes sin precio declarado ante la SSSalud: se cotizan a pedido */}
      {prep.otrosPlanes && prep.otrosPlanes.length > 0 && (
        <section className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Otros planes de {prep.nombre}</h2>
            <p className="text-sm text-gray-500 mb-5">No tienen precio de lista publicado: te los cotizamos según tu situación.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {prep.otrosPlanes.map((o) => (
                <div key={o.nombre} className="rounded-2xl border border-gray-200 p-5 flex flex-col gap-3">
                  <div className="font-bold text-gray-900">{o.nombre}</div>
                  <p className="text-sm text-gray-600 flex-1">{o.descripcion}</p>
                  <div className="flex items-center justify-between gap-2">
                    <Link href="/comparador" className="text-sm font-semibold text-[#E8002D] hover:underline">Pedir cotización →</Link>
                    <a href={o.url} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-400 hover:text-gray-600 underline">Ficha oficial</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

            {/* Qué cubre esta prepaga (silo /coberturas/[tema]/[prepaga], datos oficiales) */}
      {coberturasMarca.some((x) => x.prepagaSlug === prep.slug) && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Qué cubre {prep.nombre}, plan por plan</h2>
            <p className="text-sm text-gray-500 mb-5">Ortodoncia, anteojos, psicología, exterior y más, según los documentos oficiales de {prep.nombre}.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {coberturasMarca.filter((x) => x.prepagaSlug === prep.slug).map((x) => (
                <Link key={x.tema} href={`/coberturas/${x.tema}/${x.prepagaSlug}`}
                  className="p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:bg-red-50 transition-all group">
                  <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">{x.temaNombre}</div>
                  <div className="text-xs text-gray-400 mt-1">{x.pregunta.replace(/^¿|\?$/g, '')} →</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cobertura por provincia (silo SEO local — link vertical) */}
      {(() => {
        const zonasConPagina = provinciasSEO.filter((prov) =>
          prov.prepagas.some((pz) => pz.slug === prep.slug && pz.enSitio)
        )
        if (zonasConPagina.length === 0) return null
        return (
          <section className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-5xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-2">{prep.nombre} por provincia</h2>
              <p className="text-sm text-gray-500 mb-5">La cartilla de {prep.nombre} cambia según la zona: mirá el detalle de tu provincia.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {zonasConPagina.map((prov) => (
                  <Link key={prov.slug} href={`/prepagas/${prov.slug}/${prep.slug}`}
                    className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:border-red-200 hover:bg-red-50 transition-all group">
                    <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">{prep.nombre} en {prov.nombre}</div>
                    <div className="text-xs text-gray-400 mt-1">Planes y precios locales →</div>
                  </Link>
                ))}
              </div>
              {ciudadesDestacadas(prep.slug).length > 0 && (
                <>
                  <h3 className="text-sm font-bold text-gray-900 mt-6 mb-3">{prep.nombre} en las ciudades más buscadas</h3>
                  <div className="flex flex-wrap gap-2">
                    {ciudadesDestacadas(prep.slug).map((c) => (
                      <Link key={c.href} href={c.href} className="rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:border-[#E8002D] hover:text-[#E8002D]">
                        {prep.nombre} en {c.nombre}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )
      })()}

      {/* Cross-link a la ficha de obra social de la misma marca, cuando existe */}
      {osMatch && (
        <section className="py-10 bg-gray-50 border-t border-gray-100">
          <div className="container max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center gap-5 justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">{prep.nombre} también existe como obra social</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                  Esta ficha es la contratación directa (prepaga). Si trabajás en relación de dependencia, también podés derivar tu aporte a {osMatch.nombre}.
                </p>
              </div>
              <Link
                href={`/obras-sociales/${osMatch.slug}`}
                className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-200 hover:border-red-200 text-gray-700 hover:text-[#E8002D] font-bold rounded-xl text-sm transition-colors"
              >
                Ver {osMatch.nombre} como obra social →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ¿Pensás cambiarte? (link a /cambios cuando esta prepaga es origen) */}
      {(() => {
        const cambios = getCambiosPorOrigen(prep.slug)
        if (cambios.length === 0) return null
        return (
          <section className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-5xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-2">¿Estás en {prep.nombre} y pensás cambiarte?</h2>
              <p className="text-sm text-gray-500 mb-5">Analizamos con datos reales si conviene el cambio.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {cambios.map((c) => {
                  const ahorra = c.deltaMensual > 0
                  return (
                    <Link key={c.slug} href={`/cambios/${c.slug}`}
                      className="p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all group">
                      <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">A {c.destinoNombre}</div>
                      <div className="text-xs text-gray-400 mt-1 mb-2">{c.gancho}</div>
                      <div className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        ahorra ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {ahorra ? 'Cuota más accesible' : 'Mejor cartilla, cuota similar'}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })()}

      {/* ¿Te interesa cambiarte A esta prepaga? (link a /cambios cuando esta prepaga es destino) */}
      {(() => {
        const cambiosDestino = getCambiosPorDestino(prep.slug)
        if (cambiosDestino.length === 0) return null
        return (
          <section className="py-10 bg-gray-50 border-t border-gray-100">
            <div className="container max-w-5xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-2">¿Te conviene cambiarte a {prep.nombre}?</h2>
              <p className="text-sm text-gray-500 mb-5">Comparamos con datos reales si vale la pena el cambio desde otras prepagas.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {cambiosDestino.map((c) => {
                  const ahorra = c.deltaMensual > 0
                  return (
                    <Link key={c.slug} href={`/cambios/${c.slug}`}
                      className="p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all group">
                      <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">Desde {c.origenNombre}</div>
                      <div className="text-xs text-gray-400 mt-1 mb-2">{c.gancho}</div>
                      <div className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        ahorra ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {ahorra ? 'Cuota más accesible' : 'Mejor cartilla, cuota similar'}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </section>
        )
      })()}

      {/* Comparativas relacionadas */}
      {(() => {
        const comps = getComparativasByPrepaga(prep.slug)
        if (comps.length === 0) return null
        return (
          <section className="py-10 bg-white border-t border-gray-100">
            <div className="container max-w-5xl mx-auto">
              <h2 className="text-xl font-bold text-gray-900 mb-5">Comparativas de {prep.nombre}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {comps.map((c) => (
                  <Link key={c.slug} href={`/comparativas/${c.slug}`}
                    className="p-4 bg-white rounded-xl border border-gray-200 hover:border-red-200 hover:shadow-sm transition-all group">
                    <div className="font-semibold text-sm text-gray-900 group-hover:text-[#E8002D] transition-colors">{c.titulo}</div>
                    <div className="text-xs text-gray-400 mt-1 line-clamp-2">{c.descripcion}</div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )
      })()}

      {/* App oficial — datos de la ficha de Google Play (lib/data/apps-prepagas.ts) */}
      {app && (
        <section className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-5xl mx-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-2">App de {prep.nombre}: {app.credencialDigital ? 'credencial digital y gestiones' : 'cartilla y urgencias'}</h2>
            <p className="text-sm text-gray-600 mb-5 max-w-3xl">
              {prep.nombre} tiene app oficial: <strong>{app.nombreApp}</strong>.{' '}
              {app.credencialDigital ? 'Desde ahí usás la credencial digital y hacés gestiones sin ir a una sucursal.' : 'Está centrada en la cartilla y las urgencias; su ficha no menciona credencial digital.'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-gray-50 rounded-2xl border border-gray-100 p-5">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Qué podés hacer con la app</div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-gray-700">
                  {app.funciones.map((f) => (
                    <li key={f} className="flex gap-2"><span className="text-emerald-500 flex-shrink-0">✓</span>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-3">
                <div>
                  <div className="text-2xl font-black text-gray-900">{app.calificacion.toLocaleString('es-AR')} <span className="text-base text-amber-500">★</span></div>
                  <div className="text-xs text-gray-500">{app.opiniones.toLocaleString('es-AR')} opiniones en Google Play</div>
                </div>
                <a href={app.playUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#E8002D] hover:underline">Ver la app en Google Play →</a>
                {app.otras?.map((o) => (
                  <a key={o.playUrl} href={o.playUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-600 hover:text-[#E8002D]">
                    <strong>{o.nombre}</strong>: {o.descripcion} →
                  </a>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4">Fuente: {APPS_FUENTE}, consultadas el {APPS_FECHA}. La calificación cambia con el tiempo. <Link href="/blog/prepagas-con-mejor-app" className="underline hover:text-gray-600">Comparar las apps de todas las prepagas</Link>.</p>
          </div>
        </section>
      )}

      {/* Opiniones de usuarios (reseñas propias del sitio, moderadas en el panel) */}
      <section id="opiniones" className="py-10 bg-white border-t border-gray-100">
        <div className="container max-w-5xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Opiniones sobre {prep.nombre}</h2>
              <p className="text-sm text-gray-500 mt-1">
                {opiniones.cantidad > 0
                  ? <><span className="text-amber-500">★</span> <strong className="text-gray-800">{opiniones.promedio.toLocaleString('es-AR')}</strong> de 5 · {opiniones.cantidad} {opiniones.cantidad === 1 ? 'opinión' : 'opiniones'} de usuarios de PrepagaYa</>
                  : `Todavía no hay opiniones publicadas. ¿Tenés ${prep.nombre}? Contanos tu experiencia.`}
              </p>
            </div>
          </div>
          {opiniones.resenas.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {opiniones.resenas.slice(0, 10).map((o) => (
                <div key={o.id} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-amber-400 text-sm" aria-label={`${o.rating} de 5 estrellas`}>{'★'.repeat(o.rating)}<span className="text-gray-200">{'★'.repeat(5 - o.rating)}</span></span>
                    <span className="text-xs text-gray-400">{new Date(o.creado_en).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{o.texto}</p>
                  <p className="text-xs text-gray-500 mt-3 font-medium">{o.nombre}{o.ciudad ? ` · ${o.ciudad}` : ''}{o.plan_nombre ? ` · ${o.plan_nombre}` : ''}</p>
                </div>
              ))}
            </div>
          )}
          <ResenaForm prepagaSlug={prep.slug} prepagaNombre={prep.nombre} planes={prep.planes.map((pl) => pl.nombre)} />
        </div>
      </section>

      {/* Convenios, código AFIP y PAMI (23-sep-2026): solo se muestra lo que
          esté cargado en lib/data/convenios.ts. */}
      {conv && (
        <section id="convenios" className="py-10 bg-white border-t border-gray-100">
          <div className="container max-w-5xl mx-auto space-y-8">
            {conv.codigoAfip && conv.codigoAfip.codigos.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Código de obra social de {prep.nombre} para AFIP/ARCA</h2>
                <p className="text-sm text-gray-600 max-w-3xl mb-4">{conv.codigoAfip.explicacion}</p>
                <div className="flex flex-wrap gap-3">
                  {conv.codigoAfip.codigos.map((c) => (
                    <div key={c.codigo} className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                      <div className="text-lg font-black text-gray-900 tabular-nums">{c.codigo}</div>
                      {c.nota && <div className="text-xs text-gray-500 mt-0.5">{c.nota}</div>}
                    </div>
                  ))}
                </div>
                {conv.codigoAfip.fuente && <p className="text-xs text-gray-400 mt-3">Fuente: {conv.codigoAfip.fuente.url ? <a href={conv.codigoAfip.fuente.url} target="_blank" rel="noopener noreferrer" className="underline">{conv.codigoAfip.fuente.texto}</a> : conv.codigoAfip.fuente.texto}</p>}
                <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3">
                  <Link href={(PREPAGAS_DERIVAR as readonly string[]).includes(prep.slug) ? `/derivar-aportes/${prep.slug}` : '/guias/derivar-obra-social-a-prepaga'} className="text-sm font-semibold text-[#E8002D] hover:underline">Cómo derivar tus aportes a {prep.nombre} →</Link>
                  <Link href="/obras-sociales/codigos" className="text-sm font-semibold text-[#E8002D] hover:underline">Códigos de todas las obras sociales →</Link>
                </div>
              </div>
            )}

            {conv.pami?.respuesta && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">¿{prep.nombre} atiende PAMI?</h2>
                <p className="text-sm text-gray-800 max-w-3xl"><strong>{conv.pami.respuesta}</strong> {conv.pami.detalle}</p>
                {conv.pami.fuente && <p className="text-xs text-gray-400 mt-2">Fuente: {conv.pami.fuente.url ? <a href={conv.pami.fuente.url} target="_blank" rel="noopener noreferrer" className="underline">{conv.pami.fuente.texto}</a> : conv.pami.fuente.texto}</p>}
              </div>
            )}

            {((conv.convenios?.length ?? 0) > 0 || (conv.bancos?.length ?? 0) > 0) && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Convenios y afinidades de {prep.nombre}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {conv.convenios?.map((c) => (
                    <div key={c.entidad} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                      <h3 className="font-bold text-gray-900 text-sm">Convenio con {c.entidad}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{c.paraQuien}</p>
                      <p className="text-sm text-gray-700 mt-2">{c.beneficio}</p>
                      {c.fuente && <p className="text-[11px] text-gray-400 mt-2">Fuente: {c.fuente.url ? <a href={c.fuente.url} target="_blank" rel="noopener noreferrer" className="underline">{c.fuente.texto}</a> : c.fuente.texto}</p>}
                    </div>
                  ))}
                  {conv.planesConvenio && conv.planesConvenio.planes.length > 0 && (
                    <div className="sm:col-span-2">
                      <h3 className="font-bold text-gray-900 mt-2 mb-3">Planes de los convenios</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {conv.planesConvenio.planes.map((pl) => (
                          <div key={pl.codigo} className="rounded-xl border border-gray-200 bg-white p-4">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-lg font-black text-gray-900">{pl.codigo}</span>
                              <span className="text-xs font-semibold text-[#E8002D]">{pl.linea}</span>
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">{pl.sistema}</div>
                            <ul className="mt-3 space-y-1.5">
                              {pl.destacados.map((d) => (
                                <li key={d} className="flex gap-2 text-xs text-gray-700"><span className="text-emerald-500">✓</span>{d}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-2">Fuente: {conv.planesConvenio.fuente}.</p>
                    </div>
                  )}
                  {conv.bancos?.map((b) => (
                    <div key={b.banco} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                      <h3 className="font-bold text-gray-900 text-sm">Afinidad con {b.banco}</h3>
                      <p className="text-sm text-gray-700 mt-2">{b.beneficio}</p>
                      {b.fuente && <p className="text-[11px] text-gray-400 mt-2">Fuente: {b.fuente.url ? <a href={b.fuente.url} target="_blank" rel="noopener noreferrer" className="underline">{b.fuente.texto}</a> : b.fuente.texto}</p>}
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border-2 border-[#E8002D]/20 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-sm text-gray-700"><strong>¿Te corresponde algún convenio?</strong> Te decimos cuál aplica a tu caso y te cotizamos en {TIEMPO_RESPUESTA}.</p>
                  <Link href="/comparador" className="flex-shrink-0 text-center px-5 py-2.5 bg-[#E8002D] hover:bg-[#B8001F] text-white font-bold rounded-xl text-sm transition-colors">
                    Consultar mi convenio →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="preguntas" className="py-10 bg-gray-50 border-t border-gray-100">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Preguntas frecuentes sobre {prep.nombre}</h2>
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
          {/* Trámites de la prepaga (6-nov-2026): las guías propias de la marca
              (el slug lleva el de la prepaga) no tenían ningún enlace desde la ficha */}
          {(() => {
            const tramites = guias.filter((g) => g.slug.includes(prep.slug) && g.tituloCorto)
            return tramites.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-900 mb-2">Trámites de {prep.nombre}</h3>
                <ul className="flex flex-wrap gap-2">
                  {tramites.map((g) => (
                    <li key={g.slug}>
                      <Link href={`/guias/${g.slug}`} className="inline-block rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-[#E8002D] hover:text-[#E8002D]">
                        {g.tituloCorto}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })()}
          {isPartner && (
            <p className="text-xs text-gray-400 mt-5">
              Sitio oficial de {prep.nombre}:{' '}
              <a href={`https://${prep.web}`} target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">{prep.web}</a>
            </p>
          )}
        </div>
      </section>

      {/* CTA final */}
      <section className="py-12 bg-[#E8002D] text-white">
        <div className="container max-w-xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-2">Cotizá {prep.nombre} para tu perfil</h2>
          <p className="text-white text-sm mb-6">
            El precio cambia según tu edad y zona. {esSwiss ? 'Te pasamos el precio exacto con 15% OFF por contratar online.' : 'Te pasamos el precio exacto, gratis y sin DNI.'}
          </p>
          <div className="flex flex-col items-center gap-3">
              <ContratarPlanButton
                prepagaNombre={prep.nombre}
                fuente="ficha-prepaga-final"
                label={`Cotizar ${prep.nombre}`}
                titulo={`Cotizá y contratá ${prep.nombre}`}
                planesOpciones={prep.planes.map((pl) => pl.nombre)}
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#E8002D] font-bold rounded-2xl hover:bg-red-50 transition-all shadow-lg text-sm"
              />
              <Link href="/comparador" className="text-sm text-red-100 hover:text-white font-semibold underline underline-offset-2">
                O compará {prep.nombre} con otras prepagas
              </Link>
            </div>
        </div>
      </section>
    </>
  )
}
