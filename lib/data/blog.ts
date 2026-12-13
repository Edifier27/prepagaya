import { appsPrepagas, APPS_FECHA } from './apps-prepagas'
import { prepagas, PRECIO_ACTUALIZADO } from './prepagas'
import { precioGrupo } from '@/lib/precios/motor'
import { formatPrecio } from '@/lib/utils'
import AF from './afiliados-prepagas.json'

const prepagaNombre = (slug: string) => prepagas.find((p) => p.slug === slug)?.nombre ?? slug

// Afiliados por prepaga (SSSalud, scripts/afiliados-sssalud/generar.py)
const miles = (n: number) => n.toLocaleString('es-AR')
const pct = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 })
const sumaCuota = (n: number) => AF.ranking.slice(0, n).reduce((a, r) => a + r.cuota, 0)
const variacionTotal = AF.totalUsuariosAnioAnterior ? (AF.totalUsuarios / AF.totalUsuariosAnioAnterior - 1) * 100 : 0
const grandes = AF.ranking.slice(0, 10).filter((r) => r.variacion !== null)
const nombreAf = (r: (typeof AF.ranking)[number]) => (r.slug ? prepagaNombre(r.slug) : r.nombre)
const unir = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''))
const listaAf = (rs: typeof grandes) => unir(rs.map((r) => `${nombreAf(r)} (${r.variacion! > 0 ? '+' : ''}${pct(r.variacion!)}%)`))
const crecen = listaAf([...grandes].filter((r) => r.variacion! > 0).sort((a, b) => b.variacion! - a.variacion!).slice(0, 4))
const bajan = listaAf([...grandes].filter((r) => r.variacion! < 0).sort((a, b) => a.variacion! - b.variacion!))

// Precios oficiales (cuadros SSSalud, CABA/GBA, 1 persona) — 13-dic-2026: los
// posts tenían precios escritos a mano de mayo/junio que habían quedado viejos.
const MES_PRECIO = PRECIO_ACTUALIZADO.toLowerCase()
const FUENTE_PRECIOS = { texto: `Cuadros tarifarios informados a la SSSalud, ${MES_PRECIO}`, url: 'https://www.argentina.gob.ar/sssalud' }
const valor = (prepaga: string, plan: string, edad = 30) => precioGrupo(prepaga, plan, [edad], 'caba')?.total
const lista = (prepaga: string, plan: string, edad = 30) => {
  const v = valor(prepaga, plan, edad)
  return v ? formatPrecio(v) : '—'
}
const nombrePlan = (prepaga: string, plan: string) =>
  prepagas.find((p) => p.slug === prepaga)?.planes.find((pl) => pl.slug === plan)?.nombre ?? plan
// El plan más caro de cada prepaga a los 50 años, de mayor a menor
const MAS_CAROS = prepagas
  .map((p) => {
    const planes = p.planes
      .filter((pl) => pl.fuentePrecio === 'sssalud')
      .map((pl) => ({ pl, v30: valor(p.slug, pl.slug, 30), v50: valor(p.slug, pl.slug, 50) }))
      .filter((x) => x.v30 && x.v50 && Number.isFinite(x.v50))
      .sort((a, b) => b.v50! - a.v50!)
    return planes[0] ? { p, ...planes[0] } : null
  })
  .filter((x) => x !== null)
  .sort((a, b) => b.v50! - a.v50!)
  .slice(0, 6)
// El plan más barato del mercado a los 30 años
const MAS_BARATO = prepagas
  .flatMap((p) => p.planes.filter((pl) => pl.fuentePrecio === 'sssalud').map((pl) => ({ p, pl, v: valor(p.slug, pl.slug, 30) })))
  .filter((x) => x.v && Number.isFinite(x.v))
  .sort((a, b) => a.v! - b.v!)[0]

export interface BlogPost {
  slug: string
  titulo: string
  bajada: string
  metaDescripcion: string
  categoria: string
  fechaPublicacion: string
  /** Última revisión del contenido (sitemap lastmod y dateModified) */
  fechaActualizacion?: string
  tiempoLectura: number
  imagen?: string
  contenido: {
    intro: string
    /** `enlace`: link a la página comercial del tema de la sección (plan,
     *  comparativa), al pie del texto — así la nota le pasa fuerza a la
     *  página que tiene que posicionar (26-sep-2026). */
    secciones: {
      titulo: string
      cuerpo: string
      enlace?: { href: string; texto: string }
      /** Tabla HTML debajo del texto (2-nov-2026: GEO, las IA citan tablas con fuente) */
      tabla?: { columnas: string[]; filas: { celdas: string[]; href?: string }[]; fuente?: { texto: string; url: string } }
    }[]
    conclusion: string
  }
  prepagasRelacionadas?: string[]
  /** Página comercial del tema, como botón destacado debajo de la intro
   *  (13-oct-2026: el post de Flux tenía 6.273 impresiones y la página del
   *  plan 88 — el post tiene que mandarle la visita y la fuerza). */
  paginaPrincipal?: { href: string; texto: string }
  keywords: string[]
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'prepagas-mas-caras-lujosas-argentina',
    titulo: '¿Cuáles son las prepagas más caras de Argentina? (2026)',
    get bajada() {
      return `A los 50 años, el ${nombrePlan(MAS_CAROS[0].p.slug, MAS_CAROS[0].pl.slug)} de ${MAS_CAROS[0].p.nombre} cuesta ${formatPrecio(MAS_CAROS[0].v50!)} por mes. Los planes más caros, con precio oficial de ${MES_PRECIO}.`
    },
    metaDescripcion: 'Las prepagas más caras de Argentina en 2026, con el precio oficial informado a la SSSalud: el plan más caro de cada prepaga a los 30 y a los 50 años.',
    categoria: 'Precios',
    fechaPublicacion: '2026-06-15',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 5,
    contenido: {
      get intro() {
        const [a, b, c] = MAS_CAROS
        return `Según los cuadros tarifarios informados a la Superintendencia de Servicios de Salud (${MES_PRECIO}), los planes más caros de Argentina para una persona de 50 años en CABA/GBA son el ${nombrePlan(a.p.slug, a.pl.slug)} de ${a.p.nombre} (${formatPrecio(a.v50!)} por mes), el ${nombrePlan(b.p.slug, b.pl.slug)} de ${b.p.nombre} (${formatPrecio(b.v50!)}) y el ${nombrePlan(c.p.slug, c.pl.slug)} de ${c.p.nombre} (${formatPrecio(c.v50!)}). El precio sube con la edad, así que a los 30 años la cuota es menor.`
      },
      secciones: [
        {
          titulo: 'El plan más caro de cada prepaga',
          cuerpo: 'Tomamos el plan de mayor precio de cada prepaga y lo ordenamos por la cuota a los 50 años. Son precios de lista para una persona, sin descuentos ni aportes de obra social.',
          get tabla() {
            return {
              columnas: ['Prepaga y plan', '30 años', '50 años'],
              filas: MAS_CAROS.map((x) => ({
                celdas: [`${x.p.nombre} ${nombrePlan(x.p.slug, x.pl.slug)}`, formatPrecio(x.v30!), formatPrecio(x.v50!)],
                href: `/prepagas/${x.p.slug}/${x.pl.slug}`,
              })),
              fuente: FUENTE_PRECIOS,
            }
          },
        },
        {
          titulo: 'OSDE 510 y Swiss Medical SMG70',
          get cuerpo() {
            return `Son los planes tope de las dos prepagas más grandes. El Plan 510 de OSDE cuesta ${lista('osde', '510')} a los 30 años y ${lista('osde', '510', 50)} a los 50; el SMG70 de Swiss Medical, ${lista('swiss-medical', 'smg70')} y ${lista('swiss-medical', 'smg70', 50)}. Qué incluye cada uno (habitación, reintegros, cobertura en el exterior) está en la página de cada plan.`
          },
          enlace: { href: '/prepagas/osde/510', texto: 'Precio y cobertura del OSDE 510' },
        },
        {
          titulo: '¿Vale la pena pagar tanto?',
          cuerpo: 'Todos los planes, del más barato al más caro, tienen que cubrir el Programa Médico Obligatorio (PMO). Lo que cambia en los planes altos es la cartilla (qué sanatorios y médicos entran), la habitación de internación, los copagos y los reintegros por atenderte fuera de cartilla. Si usás poco el sistema de salud, un plan intermedio suele alcanzar; antes de pagar un plan tope, fijate si tus médicos y tu sanatorio ya están en uno más barato.',
        },
      ],
      get conclusion() {
        return `Los planes más caros tienen sentido si vas a usar su cartilla o sus reintegros. Para comparar, un plan intermedio como el OSDE 310 cuesta ${lista('osde', '310')} y el Swiss Medical SMG20 ${lista('swiss-medical', 'smg20')} a los 30 años (${MES_PRECIO}).`
      },
    },
    prepagasRelacionadas: ['swiss-medical', 'osde'],
    keywords: ['prepagas mas caras argentina', 'prepaga premium argentina', 'osde 510 precio', 'swiss medical smg70'],
  },
  {
    // 2-nov-2026: reescrita con el dato oficial de afiliados de la SSSalud (antes tenía cifras sin fuente:
    // "Avalian declara la mayor cantidad", "más de 10 millones", Medicus con 11 "sanatorios").
    slug: 'cual-es-la-prepaga-mas-grande-argentina',
    titulo: '¿Cuál es la prepaga más grande de Argentina en 2026?',
    bajada: `Ranking oficial por cantidad de afiliados (SSSalud, ${AF.periodoTexto}): OSDE, Swiss Medical y Sancor Salud encabezan el mercado.`,
    metaDescripcion: `La prepaga más grande es OSDE, con ${miles(AF.ranking[0].usuarios)} afiliados. Ranking oficial de la SSSalud (${AF.periodoTexto}): cuántos afiliados tiene cada prepaga.`,
    categoria: 'Mercado',
    fechaPublicacion: '2026-06-10',
    fechaActualizacion: '2026-11-02',
    tiempoLectura: 5,
    contenido: {
      intro: `La prepaga más grande de Argentina es OSDE, con ${miles(AF.ranking[0].usuarios)} afiliados (${pct(AF.ranking[0].cuota)}% del total), según el padrón que la Superintendencia de Servicios de Salud publicó para ${AF.periodoTexto}. La siguen ${AF.ranking[1].nombre}, con ${miles(AF.ranking[1].usuarios)}, y ${AF.ranking[2].nombre}, con ${miles(AF.ranking[2].usuarios)}. En total hay ${miles(AF.totalUsuarios)} personas afiliadas a ${AF.entidades} prepagas.`,
      secciones: [
        {
          titulo: 'Ranking de prepagas por cantidad de afiliados',
          cuerpo: `Estas son las 15 prepagas con más afiliados de Argentina en ${AF.periodoTexto}, con su parte del total y cuánto cambiaron contra el mismo mes de ${Number(AF.periodo.slice(0, 4)) - 1}. Las cifras incluyen titulares y familiares a cargo, y también a quienes derivan sus aportes de obra social a la prepaga.`,
          tabla: {
            columnas: ['#', 'Prepaga', 'Afiliados', '% del total', `vs. ${AF.periodoTexto.split(' de ')[0].slice(0, 3)} ${Number(AF.periodo.slice(0, 4)) - 1}`],
            filas: AF.ranking.slice(0, 15).map((r) => ({
              celdas: [String(r.posicion), r.slug ? prepagaNombre(r.slug) : r.nombre, miles(r.usuarios), `${pct(r.cuota)}%`, r.variacion === null ? '—' : `${r.variacion > 0 ? '+' : ''}${pct(r.variacion)}%`],
              href: r.slug ? `/prepagas/${r.slug}` : undefined,
            })),
            fuente: { texto: `Superintendencia de Servicios de Salud, usuarios por prepaga (${AF.periodoTexto})`, url: AF.fuenteUrl },
          },
          enlace: { href: '/ranking', texto: 'Ver cuál es la mejor prepaga para vos' },
        },
        {
          titulo: 'Un mercado concentrado',
          cuerpo: `Las tres más grandes (OSDE, Swiss Medical y Sancor Salud) suman el ${pct(sumaCuota(3))}% de los afiliados, y las diez primeras, el ${pct(sumaCuota(10))}%. El resto se reparte entre más de ${Math.floor((AF.entidades - 10) / 10) * 10} prepagas chicas y regionales.`,
        },
        {
          titulo: 'Cuáles crecen y cuáles pierden afiliados',
          cuerpo: `Contra ${AF.periodoTexto.replace(/\d{4}/, String(Number(AF.periodo.slice(0, 4)) - 1))}, el total de afiliados a prepagas creció ${pct(variacionTotal)}%. Entre las grandes, las que más sumaron fueron ${crecen}. Las que perdieron afiliados fueron ${bajan}.`,
        },
        {
          titulo: 'La más grande no es la que tiene más sanatorios propios',
          cuerpo: 'OSDE es la que tiene más afiliados, pero no tiene sanatorios propios: trabaja con prestadores de cartilla. Swiss Medical es la que más sanatorios propios tiene (11), además de 20 SMG Center y un avión sanitario; la sigue Galeno, con 8 sanatorios (los de la Trinidad y el Dupuytren).',
          enlace: { href: '/prepagas-con-sanatorios-propios', texto: 'Ver el ranking de prepagas con sanatorios propios' },
        },
      ],
      conclusion: `Por afiliados, OSDE es la prepaga más grande del país y Swiss Medical la segunda. Que una prepaga sea grande no la hace mejor para vos: conviene comparar la cartilla de tu zona, los sanatorios que incluye cada plan y el precio para tu edad.`,
    },
    prepagasRelacionadas: ['osde', 'swiss-medical', 'sancor-salud', 'galeno'],
    paginaPrincipal: { href: '/comparador', texto: 'Compará el precio de cada prepaga para tu edad' },
    keywords: ['prepaga mas grande argentina', 'prepagas con mas afiliados', 'cuantos afiliados tiene osde', 'cuantos afiliados tiene swiss medical', 'ranking prepagas argentina', 'mayor prepaga argentina', 'cantidad de afiliados por prepaga'],
  },
  {
    slug: 'que-pasa-si-dejo-de-pagar-la-prepaga',
    titulo: '¿Qué pasa si dejo de pagar la prepaga? Todo lo que necesitás saber',
    bajada: 'Antes de cortar el débito, conocé los plazos de gracia, las consecuencias y cómo reactivar tu cobertura.',
    metaDescripcion: '¿Qué pasa si no pagás la prepaga en Argentina? Período de gracia, suspensión de cobertura y cómo reactivar. Guía completa con todos los detalles.',
    categoria: 'Trámites',
    fechaPublicacion: '2026-06-05',
    tiempoLectura: 5,
    contenido: {
      intro: 'Si pasaste por un momento difícil económicamente y dejaste de pagar la prepaga, o simplemente querés saber qué sucede antes de tomar una decisión, acá te explicamos todo el proceso.',
      secciones: [
        {
          titulo: 'Período de gracia: seguís cubierto por un tiempo',
          cuerpo: 'La mayoría de las prepagas tienen un período de gracia de 30 días desde el vencimiento del pago. Durante ese mes, tu cobertura se mantiene activa. Pasado ese período, la prepaga puede suspender la cobertura o darte de baja.',
        },
        {
          titulo: '¿Cuándo se corta la cobertura?',
          cuerpo: 'Generalmente a los 60-90 días de mora (2-3 cuotas impagas) la prepaga procede a la baja definitiva. Sin embargo, algunas prepagas son más flexibles y pueden negociar un plan de pago si te contactás antes de que eso ocurra.',
        },
        {
          titulo: 'Si querés reactivar la afiliación',
          cuerpo: 'Si te dieron de baja por falta de pago y querés reafiliarte, la prepaga puede exigirte abonar la deuda acumulada más intereses antes de reactivar la cobertura. También pueden aplicarte un nuevo período de carencia como si fueras un afiliado nuevo.',
        },
        {
          titulo: 'Alternativas antes de cortar',
          cuerpo: 'Antes de dejar de pagar, considerá: cambiar a un plan más económico (podés pedir el cambio de plan sin darte de baja), pedir una quita de deuda si tenés mora, o derivar a una obra social si pasás a relación de dependencia (en ese caso la prepaga puede absorber los aportes y bajar el costo).',
        },
      ],
      conclusion: 'Si estás en problemas económicos, lo mejor es llamar a la prepaga antes de acumular mora. La mayoría tiene opciones de refinanciación o planes alternativos. Cortar la cobertura sin aviso puede dejarte desprotegido justo cuando más lo necesitás.',
    },
    keywords: ['que pasa si dejo de pagar la prepaga', 'no pagar prepaga argentina', 'periodo gracia prepaga', 'baja prepaga por falta de pago'],
  },
  {
    slug: 'swiss-medical-para-jovenes',
    titulo: 'Swiss Medical para jóvenes: ¿qué plan conviene en 2026?',
    get bajada() {
      return `El plan S1 cuesta ${lista('swiss-medical', 's1')} a los 30 años (${MES_PRECIO}). Analizamos si vale la pena o conviene una alternativa más económica.`
    },
    metaDescripcion: 'Swiss Medical tiene planes económicos para jóvenes (S1, S2). ¿Vale la pena o conviene Premedic o Sancor? Comparativa honesta para menores de 30 años.',
    categoria: 'Comparativas',
    fechaPublicacion: '2026-05-20',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 7,
    contenido: {
      intro: 'Swiss Medical diseñó los planes S1 y S2 especialmente para jóvenes que buscan el respaldo de una prepaga premium sin pagar el precio de los planes SMG. ¿Son una buena opción?',
      secciones: [
        {
          titulo: 'Planes S1 y S2: lo que incluyen',
          get cuerpo() {
            return `El plan S1 (${lista('swiss-medical', 's1')} por mes a los 30 años) y el S2 (${lista('swiss-medical', 's2')}) cubren internación, urgencias, consultas con copago y maternidad. No se limitan a los Swiss Medical Center: se atienden con la cartilla de prestadores de Swiss (el S1, la misma que el SMG02; el S2 suma el Hospital Italiano y la Fundación Favaloro), según nuestro asesor oficial. El copago es lo que los hace más económicos. Precios oficiales de ${MES_PRECIO}, CABA/GBA.`
          },
        },
        {
          titulo: 'La limitación principal: el copago',
          cuerpo: 'En los planes S pagás un copago fijo en consultas y estudios. La cartilla es la de prestadores de Swiss, no solo sus centros propios: antes de contratar, fijate en la cartilla si tu médico de confianza está. En CABA y GBA la red es amplia; en el interior, más limitada.',
        },
        {
          titulo: '¿Vale más la pena Premedic o Sancor?',
          get cuerpo() {
            return `Si el precio es tu principal criterio: el Premedic Plan 200 cuesta ${lista('premedic', 'plan-200')} y cubre el PMO, contra ${lista('swiss-medical', 's1')} del S1. En Sancor Salud, el F700 cuesta ${lista('sancor-salud', 'f700')} y el F800 ${lista('sancor-salud', 'f800')}. Todos a los 30 años, ${MES_PRECIO}. La diferencia está en la cartilla: fijate cuál tiene a tus médicos y sanatorios.`
          },
        },
        {
          titulo: '¿Cuándo conviene el S1 o S2 de Swiss Medical?',
          cuerpo: 'El S1 y S2 convienen si: querés la cartilla de Swiss pagando menos y aceptás el copago, vivís en CABA/GBA donde la red es amplia, o tu empresa tiene un convenio con Swiss Medical. Si buscás el precio más bajo, Premedic cuesta menos.',
        },
      ],
      conclusion: 'Los planes S de Swiss Medical son la puerta de entrada a la marca Swiss a precio accesible, pero el copago es su gran limitación si vas seguido al médico. Para jóvenes sanos en CABA con buen presupuesto, es una opción. Si el presupuesto es lo que manda, Premedic es la opción más barata.',
    },
    prepagasRelacionadas: ['swiss-medical', 'premedic', 'sancor-salud'],
    keywords: ['swiss medical plan s1 jovenes', 'swiss medical s2 precio', 'swiss medical plan economico', 'prepaga economica jovenes swiss'],
  },
  {
    slug: 'premedic-vale-la-pena',
    titulo: 'Premedic 2026: ¿vale la pena la más barata de Argentina?',
    get bajada() {
      return `Con planes desde ${lista('premedic', 'plan-c100')} al mes a los 30 años (${MES_PRECIO}), Premedic tiene el plan más barato del mercado. Sus ventajas y límites.`
    },
    metaDescripcion: 'Análisis honesto de Premedic 2026: la prepaga más barata de Argentina. ¿Vale la pena o es muy básica? Opiniones de afiliados, cobertura real y comparativa.',
    categoria: 'Análisis',
    fechaPublicacion: '2026-05-10',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 6,
    contenido: {
      get intro() {
        return `Según los cuadros tarifarios informados a la SSSalud (${MES_PRECIO}), el plan más barato de Argentina a los 30 años es el ${nombrePlan(MAS_BARATO.p.slug, MAS_BARATO.pl.slug)} de ${MAS_BARATO.p.nombre}: ${formatPrecio(MAS_BARATO.v!)} por mes en CABA/GBA. ¿Qué tan buena es la cobertura por ese precio?`
      },
      secciones: [
        {
          titulo: 'Lo bueno: el precio',
          get cuerpo() {
            return `Premedic tiene cinco planes con precio oficial. A los 30 años, en CABA/GBA y para una persona (${MES_PRECIO}):`
          },
          get tabla() {
            return {
              columnas: ['Plan', '30 años', '50 años'],
              filas: ['plan-c100', 'plan-200', 'plan-300', 'plan-400', 'plan-500'].map((pl) => ({
                celdas: [nombrePlan('premedic', pl), lista('premedic', pl), lista('premedic', pl, 50)],
                href: `/prepagas/premedic/${pl}`,
              })),
              fuente: FUENTE_PRECIOS,
            }
          },
        },
        {
          titulo: 'La cobertura es el PMO completo',
          cuerpo: 'Premedic cumple con el Plan Médico Obligatorio en todos sus planes. Eso significa internaciones, urgencias, consultas, maternidad, salud mental y medicamentos con descuento. No es "cobertura recortada", es la cobertura mínima que establece la ley, que en muchos casos es suficiente.',
        },
        {
          titulo: 'Las limitaciones reales',
          cuerpo: 'Premedic vende sus planes en Buenos Aires (CABA y GBA), Córdoba y Tucumán; no es una prepaga de cobertura nacional como OSDE, Swiss Medical o Sancor Salud. Tampoco tiene sanatorios propios: atiende con prestadores de su cartilla, así que antes de contratar fijate si están tus médicos y la clínica que te queda cerca.',
        },
        {
          titulo: '¿Para quién es ideal?',
          cuerpo: 'Premedic es ideal para: jóvenes y adultos sanos en CABA/GBA que necesitan cobertura de urgencias y consultas básicas, monotributistas que buscan el menor costo posible, personas sin familia a cargo que no usan mucho el sistema. No es la mejor opción para quienes tienen enfermedades crónicas o necesitan especialidades frecuentes.',
        },
      ],
      conclusion: 'Premedic sí vale la pena para el perfil correcto: joven, sano, CABA/GBA, que necesita cobertura de respaldo. Pero si necesitás cobertura nacional, red amplia de especialistas o sanatorios de calidad, vale la pena invertir un poco más en Sancor o Medifé.',
    },
    prepagasRelacionadas: ['premedic', 'sancor-salud', 'medife'],
    keywords: ['premedic vale la pena', 'premedic prepaga opinion', 'premedic vs sancor', 'prepaga mas barata argentina vale'],
  },
  // ─── PRECIOS Y COSTOS ───────────────────────────────────────
  {
    slug: 'como-bajar-costo-prepaga',
    titulo: '5 formas reales de pagar menos por tu prepaga sin perder cobertura',
    bajada: 'Cambiar de plan, negociar con la empresa, sumar la obra social. Estrategias concretas para reducir el gasto en salud.',
    metaDescripcion: 'Cómo pagar menos por la prepaga en Argentina sin perder cobertura. 5 estrategias reales y efectivas: cambio de plan, negociación, obra social y más.',
    categoria: 'Finanzas',
    fechaPublicacion: '2026-06-12',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 7,
    contenido: {
      intro: 'Cuando la cuota de la prepaga empieza a pesar demasiado en el presupuesto, la primera reacción suele ser darse de baja. Pero hay opciones intermedias que pueden reducir el gasto sin quedarte sin cobertura.',
      secciones: [
        { titulo: '1. Bajá de plan (sin cambiar de empresa)', get cuerpo() { return `La opción más simple: pedile a tu prepaga cambiar a un plan inferior. Por ejemplo, a los 30 años el OSDE 310 cuesta ${lista('osde', '310')} y el 210 ${lista('osde', '210')}; el Swiss Medical SMG20 ${lista('swiss-medical', 'smg20')} y el SMG02 ${lista('swiss-medical', 'smg02')} (${MES_PRECIO}). Todos cubren el PMO; lo que cambia es la cartilla, los copagos y los reintegros.` } },
        { titulo: '2. Aprovechá la obra social del trabajo', cuerpo: 'Si trabajás en relación de dependencia, tu empleador ya aporta el 6% de tu sueldo a una obra social. Podés derivar esos aportes a una OS de tu elección, reduciendo o eliminando el costo de bolsillo.' },
        { titulo: '3. Negociá con la empresa', cuerpo: 'Antes de darte de baja, preguntá si hay alguna promoción vigente o un plan con copagos que baje la cuota. No tenés nada que perder llamando.' },
        { titulo: '4. Compará con la competencia', get cuerpo() { return `Los precios cambian todos los meses. Hacé la comparación una vez al año: a los 30 años, el plan más barato del mercado (${nombrePlan(MAS_BARATO.p.slug, MAS_BARATO.pl.slug)} de ${MAS_BARATO.p.nombre}) cuesta ${formatPrecio(MAS_BARATO.v!)}, y un plan intermedio de las grandes, como el OSDE 310, ${lista('osde', '310')} (${MES_PRECIO}). Revisá que la cartilla nueva tenga a tus médicos antes de cambiarte.` } },
        { titulo: '5. Evaluá un plan con copagos', cuerpo: 'Los planes con copago (pagás un monto fijo por consulta o estudio) tienen una cuota más baja. Si vas poco al médico, sumá cuánto pagarías de copagos en un año y compará con la diferencia de cuota.' },
      ],
      conclusion: 'La clave es no quedarse con el status quo. Revisá tu plan al menos una vez al año y compará precios. El mercado de prepagas en Argentina tiene opciones para todos los presupuestos.',
    },
    keywords: ['como pagar menos prepaga', 'reducir costo prepaga argentina', 'bajar cuota prepaga', 'prepaga mas barata sin perder cobertura'],
  },
  {
    slug: 'pami-que-cubre-guia-completa',
    titulo: 'PAMI 2026: qué cubre realmente y cómo aprovecharla al máximo',
    bajada: 'PAMI cubre más de lo que muchos jubilados conocen. Medicamentos gratis, óptica, odontología, kinesiología y más. Guía completa.',
    metaDescripcion: 'Guía completa de qué cubre PAMI en 2026: medicamentos gratuitos, turnos, odontología, óptica, kinesiología y todos los beneficios del PAMI para jubilados.',
    categoria: 'Coberturas',
    fechaPublicacion: '2026-06-10',
    tiempoLectura: 10,
    contenido: {
      intro: 'PAMI es la obra social más grande de América Latina con más de 5 millones de afiliados. Pero muchos jubilados desconocen todos los beneficios que tienen disponibles. Esta guía te explica todo lo que PAMI cubre en 2026.',
      secciones: [
        { titulo: 'Medicamentos: el mayor beneficio', cuerpo: 'El programa de medicamentos de PAMI es uno de los más generosos. Jubilados con haber mínimo o criterios socioeconómicos reciben hasta el 100% de medicamentos para enfermedades crónicas sin costo. El descuento general es del 40% al 80%.' },
        { titulo: 'Atención médica: el Médico de Cabecera', cuerpo: 'PAMI implementó el sistema de Médico de Cabecera, donde cada afiliado elige un médico de confianza como punto de entrada al sistema que coordina las derivaciones a especialistas.' },
        { titulo: 'Odontología y óptica', cuerpo: 'PAMI tiene programa de odontología básica gratuita (extracciones, prótesis básicas) y un subsidio para anteojos a través de ópticas convenidas. Los anteojos se tramitan con receta oftalmológica.' },
        { titulo: 'Cómo pedir turno', cuerpo: 'Tres formas de pedir turno: online en pami.org.ar, llamando al 0800-222-7264 (gratuito, 24 horas), o en la UGL más cercana a tu domicilio.' },
      ],
      conclusion: 'PAMI cubre mucho más de lo que la mayoría de los afiliados conoce. El error más común es no aprovechar los descuentos en medicamentos o no usar el Médico de Cabecera. Informarse es la mejor manera de sacarle el máximo partido.',
    },
    paginaPrincipal: { href: '/para/adultos-mayores', texto: 'Si querés sumar una prepaga: prepagas para jubilados y sus precios por edad' },
    keywords: ['pami que cubre 2026', 'beneficios pami jubilados', 'pami medicamentos gratis', 'pami turno medico'],
  },
  {
    slug: 'prepaga-cubre-remedios-cronicos',
    titulo: 'Medicamentos crónicos y prepagas: qué porcentaje te cubren',
    bajada: 'Diabetes, hipertensión, tiroides: qué porcentaje de los remedios crónicos cubren las prepagas según el PMO y cómo aprovechar el descuento.',
    metaDescripcion: 'Cobertura de medicamentos crónicos en prepagas argentinas 2026. Qué porcentaje cubren, qué remedios incluyen y cómo maximizar el descuento.',
    categoria: 'Coberturas',
    fechaPublicacion: '2026-06-05',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 7,
    contenido: {
      intro: 'Para personas con enfermedades crónicas, el costo de los medicamentos puede ser uno de los factores más importantes al elegir prepaga. Por eso conviene saber qué te tienen que cubrir por ley y qué depende del plan.',
      secciones: [
        { titulo: 'El PMO y los medicamentos crónicos', cuerpo: 'El PMO establece que las prepagas deben cubrir medicamentos para enfermedades crónicas con descuentos del 40% al 100% según el tipo. Las enfermedades contempladas incluyen diabetes, hipertensión, hipotiroidismo, EPOC y muchas más.' },
        { titulo: 'Diferencias entre prepagas', cuerpo: 'El PMO es el piso para todas las prepagas. Por encima de eso, algunos planes altos suman más medicamentos o un porcentaje mayor de descuento: si tomás un remedio fijo, preguntá antes de contratar qué porcentaje te cubren en ese plan y pedilo por escrito.' },
        { titulo: 'Cómo maximizar el descuento', cuerpo: 'Pedile al médico que recete el genérico cuando existe equivalente, presentá la receta en la farmacia con el carnet de la prepaga, consultá si hay un programa especial de tu prepaga para la patología, y verificá si podés acceder a programas de asistencia del laboratorio fabricante.' },
        { titulo: 'El Programa SUMAR y otros estatales', cuerpo: 'Para afiliados a obras sociales, el Programa SUMAR puede complementar la cobertura. PAMI tiene el programa REMEDIAR para jubilados, con medicamentos gratuitos para patologías crónicas.' },
      ],
      conclusion: 'Los medicamentos crónicos pueden ser un ítem enorme de gasto. Si tenés una patología crónica, la cobertura de medicamentos debe ser uno de los criterios principales.',
    },
    keywords: ['prepaga medicamentos cronicos cobertura', 'descuento remedios prepaga', 'prepaga diabetes medicamentos', 'cobertura farmacia prepaga argentina'],
  },
  // ─── COMPARATIVAS ────────────────────────────────────────────
  {
    slug: 'mejor-prepaga-interior-pais',
    titulo: '¿Cuál es la mejor prepaga si vivís en el interior de Argentina?',
    bajada: 'Las prepagas no cubren igual en todo el país. Te decimos cuál conviene según tu provincia: Córdoba, Rosario, Tucumán, Mendoza y más.',
    metaDescripcion: 'Mejor prepaga para el interior de Argentina 2026. Qué prepaga conviene en Córdoba, Rosario, Mendoza, Tucumán y otras provincias.',
    categoria: 'Ranking',
    fechaPublicacion: '2026-06-07',
    tiempoLectura: 8,
    contenido: {
      intro: 'Si vivís fuera de Buenos Aires, la elección de prepaga es diferente. La red de prestadores de una empresa que es excelente en CABA puede ser mediocre en Mendoza o Salta. Analizamos cuál conviene según tu provincia.',
      secciones: [
        { titulo: 'Córdoba: OSDE y Sancor, las más fuertes', cuerpo: 'Córdoba tiene una de las mejores coberturas del interior. OSDE tiene una red enorme en la capital cordobesa y ciudades satélite. Sancor Salud tiene muy buena presencia. Swiss Medical tiene centros propios en la ciudad.' },
        { titulo: 'Rosario: múltiples opciones', cuerpo: 'Rosario tiene un mercado de salud privada desarrollado. OSDE, Swiss Medical (con centro propio en Rosario), Sancor Salud y Medifé tienen buena presencia. Galeno también opera bien en la región.' },
        { titulo: 'Mendoza y Cuyo: Sancor y Medifé', cuerpo: 'En Mendoza, Sancor Salud y Medifé son las más recomendadas por su red extendida en toda la región de Cuyo. OSDE tiene presencia pero la red es más limitada que en el litoral.' },
        { titulo: 'Tucumán, NOA y NEA: Sancor es la referencia', cuerpo: 'Para el noroeste y noreste argentino, Sancor Salud tiene la cobertura más amplia, con prestadores en ciudades donde otras prepagas apenas tienen presencia.' },
      ],
      conclusion: 'La regla general: Sancor Salud y OSDE tienen la mejor cobertura nacional; Medifé es muy buena en el interior; Swiss Medical es excelente en las ciudades grandes. Siempre verificá la cartilla específica para tu ciudad antes de contratar.',
    },
    keywords: ['mejor prepaga interior argentina', 'prepaga cordoba argentina', 'prepaga rosario 2026', 'prepaga mendoza tucuman'],
  },
  // ─── TRÁMITES Y GESTIONES ───────────────────────────────────
  {
    slug: 'cambio-de-plan-misma-prepaga',
    titulo: 'Cómo cambiar de plan dentro de la misma prepaga',
    bajada: 'Cambiar a un plan más económico puede ahorrarte miles de pesos. Te explicamos cuándo se puede hacer, los períodos de espera y qué tener en cuenta.',
    metaDescripcion: 'Cómo cambiar de plan en la misma prepaga 2026. Períodos de espera, qué coberturas perdés, cómo hacerlo y cuándo es mejor cambiar de empresa.',
    categoria: 'Trámites',
    fechaPublicacion: '2026-06-03',
    tiempoLectura: 6,
    contenido: {
      intro: 'Si la cuota de tu prepaga está afectando tu presupuesto, una de las primeras opciones es pedir el cambio a un plan más económico dentro de la misma empresa. Es más simple que cambiar de empresa, pero tiene particularidades importantes.',
      secciones: [
        { titulo: '¿Se puede cambiar de plan en cualquier momento?', cuerpo: 'Sí, podés pedir el cambio de plan en cualquier momento del año. La empresa puede aplicar períodos de carencia para nuevas prestaciones al subir de plan. Al bajar de plan, el cambio es inmediato en términos de cobertura.' },
        { titulo: 'Subir de plan: períodos de carencia', cuerpo: 'Si subís a un plan con más coberturas, las nuevas prestaciones pueden tener un período de carencia de 3 a 12 meses. Esto significa que no podés usar de inmediato todo lo que cubre el plan nuevo.' },
        { titulo: 'Bajar de plan: lo que perdés', cuerpo: 'Si bajás de plan, perdés acceso a las prestaciones adicionales del plan actual. Por ejemplo, si bajás de un plan con odontología incluida a uno sin odontología, dejarás de tener esa cobertura.' },
        { titulo: 'Cuándo conviene cambiar de empresa en vez de plan', cuerpo: 'Si la empresa es lo que no te convence (red limitada, mala atención), cambiar de plan no resuelve el problema. En ese caso, evaluá directamente cambiar de empresa.' },
      ],
      conclusion: 'Cambiar de plan es la solución más rápida para ajustar el costo. Antes de hacerlo, pedile a la prepaga el detalle de las diferencias entre planes y cuáles son los períodos de carencia aplicables.',
    },
    keywords: ['cambiar plan prepaga argentina', 'bajar plan prepaga', 'como cambiar plan en prepaga', 'periodo de carencia cambio plan prepaga'],
  },
  {
    slug: 'telemedicina-prepaga-argentina',
    titulo: 'Telemedicina en prepagas argentinas: qué prepagas la incluyen y cómo usarla',
    bajada: 'La consulta médica por videollamada llegó para quedarse. Te contamos qué prepagas la ofrecen, cómo funciona y para qué sirve realmente.',
    metaDescripcion: 'Telemedicina en prepagas argentinas 2026. Qué empresas la incluyen, cómo funciona y qué consultas se pueden hacer por videollamada.',
    categoria: 'Información',
    fechaPublicacion: '2026-04-28',
    tiempoLectura: 5,
    contenido: {
      intro: 'La telemedicina se convirtió en parte de la oferta estándar de las prepagas argentinas. Hoy varias la incluyen sin costo adicional. ¿Qué podés resolver por videollamada y qué no?',
      secciones: [
        { titulo: '¿Qué prepagas ofrecen telemedicina?', cuerpo: 'Las principales son: Swiss Medical (app con consultas online), OSDE (portal Telemedicina OSDE), Sancor Salud (plataforma propia), Galeno y Medifé. En todos los casos, la plataforma está integrada a la app o web de la prepaga.' },
        { titulo: '¿Qué consultas se pueden hacer online?', cuerpo: 'Funciona bien para: clínica general y síntomas leves, seguimiento de tratamientos crónicos, renovación de recetas médicas, consultas psicológicas (muy valoradas), segundas opiniones y resultados de estudios.' },
        { titulo: 'Ventajas para el afiliado', cuerpo: 'Sin traslado, sin sala de espera, horarios más flexibles, menos contagio para enfermedades respiratorias, y posibilidad de conectarse desde cualquier lugar del país.' },
        { titulo: 'Las limitaciones', cuerpo: 'La telemedicina no puede reemplazar consultas que requieren auscultación, palpación o examen físico. Para emergencias, siempre es mejor la consulta presencial o el servicio de urgencias.' },
      ],
      conclusion: 'La telemedicina es un complemento muy útil, especialmente para consultas de seguimiento, renovación de recetas y salud mental. Verificá que tu prepaga la incluya antes de contratar si es algo que valorás.',
    },
    keywords: ['telemedicina prepaga argentina', 'consulta online prepaga', 'prepaga videollamada medica', 'telemedicina osde swiss medical'],
  },
  {
    slug: 'cemic-para-quien-conviene',
    titulo: 'CEMIC en 2026: ¿para quién es la mejor opción?',
    bajada: 'CEMIC tiene hospital universitario propio y su red está concentrada en Buenos Aires. ¿Es la prepaga para vos?',
    metaDescripcion: 'CEMIC prepaga 2026: análisis completo. Para quién conviene, cobertura, precios, limitaciones y comparativa con OSDE y Swiss Medical.',
    categoria: 'Análisis',
    fechaPublicacion: '2026-05-22',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 7,
    contenido: {
      intro: 'CEMIC es una de las opciones más interesantes del mercado: tiene hospital y centros propios ligados a su instituto universitario. Pero tiene una limitación importante: su cobertura es principalmente en Buenos Aires.',
      secciones: [
        { titulo: 'Las clínicas CEMIC: por qué son únicas', cuerpo: 'CEMIC tiene su propio hospital universitario y sedes ambulatorias en la Ciudad de Buenos Aires y el GBA, donde atienden sus médicos de planta. Si querés atenderte ahí, la prepaga de CEMIC te da acceso directo.' },
        { titulo: 'El precio', cuerpo: 'No tenemos el cuadro tarifario oficial de CEMIC cargado, así que no publicamos un precio: pedí la cotización y compará la cuota con la de un plan intermedio de OSDE o Swiss Medical para la misma edad.' },
        { titulo: 'La limitación: principalmente Buenos Aires', cuerpo: 'CEMIC tiene su fortaleza en la Ciudad de Buenos Aires y el GBA. Si viajás mucho o vivís en el interior, la red fuera de Buenos Aires es muy limitada.' },
        { titulo: '¿Para quién es ideal CEMIC?', cuerpo: 'Conviene para: personas que viven en AMBA, que valoran la excelencia médica académica, y que tienen sus médicos de cabecera en la red CEMIC.' },
      ],
      conclusion: 'CEMIC es una excelente opción para residentes de Buenos Aires que quieren atenderse en sus centros propios. No es la opción si vivís o viajás seguido al interior del país.',
    },
    prepagasRelacionadas: ['cemic', 'osde', 'swiss-medical'],
    keywords: ['cemic prepaga conviene', 'cemic analisis 2026', 'cemic vs osde calidad', 'cemic clinicas universitarias'],
  },
  {
    slug: 'medife-donde-conviene',
    titulo: 'Medifé 2026: en qué provincias y situaciones conviene',
    bajada: 'Medifé es una de las mejores opciones para el interior del país. Analizamos dónde brilla y dónde tiene limitaciones.',
    metaDescripcion: 'Medifé prepaga 2026: en qué provincias conviene, cuál es su red de prestadores y comparativa con Sancor y OSDE para el interior de Argentina.',
    categoria: 'Análisis',
    fechaPublicacion: '2026-05-18',
    fechaActualizacion: '2026-12-13',
    tiempoLectura: 6,
    contenido: {
      intro: 'Medifé es una de las prepagas menos conocidas en Buenos Aires pero muy valorada en el interior del país. Su fortaleza está en la red de prestadores en ciudades medianas y pequeñas donde otras empresas tienen menos presencia.',
      secciones: [
        { titulo: 'La fortaleza de Medifé: el interior profundo', cuerpo: 'Medifé tiene prestadores en buena parte del interior. En ciudades medianas, donde la cartilla de cada prepaga varía mucho, puede tener prestadores que otras no tienen: la única forma de saberlo es buscar tus médicos y la clínica más cercana en la cartilla de tu ciudad.' },
        {
          titulo: 'Los precios',
          get cuerpo() {
            return `A los 30 años, en CABA/GBA y para una persona (${MES_PRECIO}), Medifé va de ${lista('medife', 'medife-plus')} (${nombrePlan('medife', 'medife-plus')}) a ${lista('medife', 'platinum')} (${nombrePlan('medife', 'platinum')}).`
          },
          get tabla() {
            return {
              columnas: ['Plan', '30 años', '50 años'],
              filas: ['medife-plus', 'bronce', 'plata', 'oro', 'platinum'].map((pl) => ({
                celdas: [nombrePlan('medife', pl), lista('medife', pl), lista('medife', pl, 50)],
                href: `/prepagas/medife/${pl}`,
              })),
              fuente: FUENTE_PRECIOS,
            }
          },
        },
        { titulo: 'Limitaciones en Buenos Aires', cuerpo: 'En Buenos Aires compite con OSDE y con Swiss Medical y Galeno, que tienen sanatorios propios en AMBA. Si vivís en AMBA, compará la cartilla de tu zona antes de elegir.' },
        { titulo: 'Comparando con Sancor Salud', cuerpo: 'Sancor Salud y Medifé son dos prepagas con mucha presencia en el interior. Cuál conviene depende de tu ciudad: buscá en la cartilla de cada una tus médicos y la clínica más cercana antes de elegir.' },
      ],
      conclusion: 'Medifé es una excelente opción si vivís en el interior de Argentina, especialmente en ciudades medianas. Compará su precio con el de Sancor Salud para tu edad y revisá la cartilla de tu ciudad.',
    },
    prepagasRelacionadas: ['medife', 'sancor-salud'],
    keywords: ['medife prepaga conviene', 'medife interior argentina', 'medife vs sancor interior', 'medife prepaga analisis 2026'],
  },
  {
    // Reescrito 23-sep-2026 con datos de las fichas oficiales en Google Play
    // (lib/data/apps-prepagas.ts); la versión anterior no tenía fuente.
    slug: 'prepagas-con-mejor-app',
    titulo: 'Apps de las prepagas: qué permite cada una y cómo las califican (2026)',
    bajada: 'Credencial digital, token, turnos, reintegros: comparamos las apps oficiales de Swiss Medical, OSDE, Avalian, Sancor Salud y Premedic con los datos de sus fichas en Google Play.',
    metaDescripcion: 'Qué prepaga tiene la app más completa: funciones de las apps de Swiss Medical, OSDE, Avalian, Sancor Salud y Premedic y su calificación en Google Play, con fuente oficial.',
    categoria: 'Ranking',
    fechaPublicacion: '2026-09-23',
    tiempoLectura: 4,
    contenido: {
      intro: `Todas las prepagas grandes tienen app oficial, pero no hacen lo mismo. Revisamos la ficha de cada una en Google Play (${APPS_FECHA}): qué funciones declara la propia prepaga y qué calificación le dan sus afiliados.`,
      secciones: [
        ...[...appsPrepagas].sort((a, b) => b.funciones.length - a.funciones.length).map((a) => ({
          titulo: `App de ${prepagaNombre(a.prepagaSlug)}: ${a.nombreApp}`,
          cuerpo: `${a.credencialDigital ? 'Tiene credencial digital. ' : 'Su ficha no menciona credencial digital. '}Según la ficha oficial permite: ${a.funciones.map((f) => f.toLowerCase()).join('; ')}.${a.otras ? ` Además tiene ${a.otras.map((o) => `${o.nombre} (${o.descripcion.toLowerCase()})`).join(', ')}.` : ''} Calificación en Google Play: ${a.calificacion.toLocaleString('es-AR')} sobre 5, con ${a.opiniones.toLocaleString('es-AR')} opiniones.`,
        })),
        { titulo: 'Cómo leer las calificaciones', cuerpo: 'La nota de Google Play la ponen los afiliados que usan la app, y cuenta mucho la experiencia con la prepaga en general, no solo con la app. Una app con muchas funciones puede tener nota más baja que una simple, porque la usan más personas para más trámites. Por eso conviene mirar las dos cosas: qué te deja hacer y qué opinan quienes la usan.' },
      ],
      conclusion: 'Si querés hacer todo desde el celular (turnos, resultados, reintegros, pagar la factura), las apps con más funciones declaradas son las de Swiss Medical y Sancor Salud. Si lo que más te importa es la credencial digital, la tienen Swiss Medical, OSDE, Avalian y Sancor Salud. En cualquier caso, la app es un complemento: lo que define la prepaga son la cartilla en tu zona y el precio para tu edad.',
    },
    prepagasRelacionadas: ['swiss-medical', 'avalian', 'premedic', 'sancor-salud', 'osde'],
    keywords: ['prepaga con mejor app', 'prepaga tiene app', 'app prepaga credencial digital', 'swiss medical app vs osde app', 'avalian tiene app', 'sancor salud tiene app'],
  },
  {
    slug: 'prepagas-red-abierta-vs-cerrada',
    titulo: 'Red abierta vs red cerrada en prepagas: la diferencia que más importa',
    bajada: 'Con red abierta podés ir a cualquier médico. Con red cerrada, solo a los del listado. La diferencia afecta enormemente tu libertad de elección.',
    metaDescripcion: 'Red abierta vs red cerrada en prepagas argentinas 2026. Qué significa cada una, cuánto cuestan y cómo afecta tu libertad de elección médica.',
    categoria: 'Información',
    fechaPublicacion: '2026-04-05',
    tiempoLectura: 5,
    contenido: {
      intro: 'Cuando comparás planes de prepagas, uno de los primeros términos que encontrás es "red abierta" o "red cerrada". Puede determinar si podés seguir atendiendo con tu médico de siempre o tenés que cambiarlo.',
      secciones: [
        { titulo: '¿Qué es una red abierta?', cuerpo: 'Con red abierta, podés atenderte con cualquier médico del país que esté adherido al plan, sin importar si trabaja en una clínica propia de la prepaga o no. OSDE es el ejemplo más conocido: 90.000+ profesionales de distintas instituciones.' },
        { titulo: '¿Qué es una red cerrada?', cuerpo: 'Con red cerrada, solo podés atenderte con los médicos y en las instituciones que son propiedad o tienen convenio exclusivo con la prepaga.' },
        { titulo: 'Precio: la red cerrada es más barata', cuerpo: 'Los planes de red cerrada suelen ser 20-40% más baratos que los equivalentes de red abierta. La prepaga ahorra costos al dirigir a todos los afiliados a sus propios médicos y sanatorios.' },
        { titulo: '¿Cuándo conviene cada una?', cuerpo: 'Red cerrada conviene cuando: la red propia está bien establecida en tu zona, estás dispuesto a cambiar tus médicos actuales y querés pagar menos. Red abierta conviene cuando: ya tenés médicos de confianza fuera de la red propia, vivís en el interior, o valorás la libertad de elección.' },
      ],
      conclusion: 'La elección entre red abierta y cerrada depende principalmente de si tenés médicos establecidos que querés mantener y de si la red propia de la prepaga está bien establecida en tu zona. Verificá cuántos médicos de tu especialidad tiene la prepaga en tu código postal antes de contratar.',
    },
    keywords: ['red abierta vs cerrada prepaga', 'prepaga red abierta argentina', 'plan red cerrada prepaga que significa', 'libertad de eleccion medica prepaga'],
  },
  // ─── NUEVOS POSTS ALTA DEMANDA ──────────────────────────────
  // ─── ACTUALIDAD / LEGAL ───────────────────────────────────────
  {
    slug: 'fallo-corte-suprema-plan-corporativo-2026',
    titulo: 'La Corte Suprema falló: qué pasa con tu plan corporativo si dejás la empresa',
    bajada: 'La CSJN resolvió que la prepaga no está obligada a mantener las mismas condiciones del plan corporativo, pero reconoció un derecho clave para el empleado con antigüedad.',
    metaDescripcion: 'Fallo de la Corte Suprema (agosto 2026) sobre planes corporativos de prepaga: qué pasa cuando termina la relación laboral, antigüedad y carencias. Explicado en simple.',
    categoria: 'Actualidad',
    fechaPublicacion: '2026-09-17',
    tiempoLectura: 6,
    contenido: {
      intro: 'El 27 de agosto de 2026 la Corte Suprema de Justicia de la Nación (CSJN) dictó un fallo que aclara un punto que generaba mucha incertidumbre: qué pasa con tu cobertura de prepaga corporativa cuando dejás la empresa que la contrató. La causa es "S., L. M. y otro c/ Swiss Medical S.A. s/ prestaciones médicas", y el fallo tiene implicancias directas para cualquiera que hoy tenga un plan corporativo.',
      secciones: [
        {
          titulo: 'Qué dijo la Corte',
          cuerpo: 'La Corte resolvió que la prepaga NO está obligada a mantener idénticas las condiciones del plan corporativo una vez que termina la relación laboral que le dio origen. Es decir: un plan corporativo no es "para siempre" en las mismas condiciones que tenía como beneficio de la empresa. Esto tiene lógica comercial — el precio corporativo existe porque hay un volumen de nómina detrás, y ese volumen desaparece cuando el vínculo laboral se corta.',
        },
        {
          titulo: 'El derecho que sí te protege: pasar a un plan individual con tu antigüedad',
          cuerpo: 'Acá está la parte más importante para el afiliado: la Corte reconoció que el empleado tiene derecho a pasar a un plan de venta pública de la misma prepaga, conservando la antigüedad acumulada durante todo el tiempo que estuvo en el plan corporativo. No arrancás de cero. Y con más de 12 meses de antigüedad en la prepaga, no te pueden aplicar nuevas carencias ni diferenciales de precio por preexistencias. Eso significa que si veníamos, por ejemplo, tratando una condición durante el plan corporativo, esa cobertura sigue protegida al pasar al plan individual.',
        },
        {
          titulo: 'Por qué esto importa si tu empresa tiene un plan corporativo hoy',
          cuerpo: 'Si en algún momento cambiás de trabajo, te desvinculás o la empresa deja de pagar el plan, este fallo te da un piso de derechos claro: podés exigir el pase a un plan público de la misma prepaga sin perder la antigüedad ni sumar carencias nuevas, siempre que tengas más de 12 meses de permanencia. Lo que sí puede cambiar es el precio (pasás a pagar el valor de lista del plan individual) y los beneficios específicos que solo existían por ser corporativo.',
        },
        {
          titulo: 'Qué conviene hacer en la práctica',
          cuerpo: 'Antes de dejar la empresa, pedí por escrito un certificado de cobertura que acredite tu antigüedad real en la prepaga (no solo en la empresa). Ese documento es tu respaldo si después hay alguna discusión sobre carencias o antigüedad al momento de pasar a un plan individual. Si estás evaluando un cambio de trabajo y te ofrecen un plan corporativo, preguntá directamente qué pasa si en el futuro te vas — ahora hay jurisprudencia clara para exigir una respuesta.',
        },
      ],
      conclusion: 'El fallo no le garantiza al empleado mantener el plan corporativo tal cual para siempre, pero sí le da una protección concreta: con más de 12 meses de antigüedad, tenés derecho a pasar a un plan individual de la misma prepaga sin carencias nuevas ni recargos por preexistencias. Es un antecedente importante a tener en cuenta si tu cobertura hoy depende de un empleador.',
    },
    prepagasRelacionadas: ['swiss-medical'],
    keywords: ['fallo corte suprema plan corporativo prepaga', 'plan corporativo no es para siempre', 'que pasa con la prepaga si dejo la empresa', 'antiguedad prepaga corporativa individual', 'csjn swiss medical fallo 2026'],
  },
  {
    slug: 'pami-y-prepaga-al-mismo-tiempo',
    titulo: '¿Se puede tener PAMI y una prepaga al mismo tiempo?',
    bajada: 'Sí: son dos coberturas independientes y no hay que dar de baja una para tener la otra. Te contamos cuándo conviene combinarlas.',
    metaDescripcion: '¿Se puede tener PAMI y prepaga particular al mismo tiempo? Sí, son compatibles. Cuándo conviene combinarlas y qué cubre mejor cada una.',
    categoria: 'Información',
    fechaPublicacion: '2026-09-17',
    tiempoLectura: 5,
    contenido: {
      intro: 'Es una duda muy frecuente entre quienes se jubilan o ya tienen PAMI: ¿hay que elegir entre PAMI y una prepaga, o se pueden tener las dos? La respuesta es simple: sí, se pueden tener las dos coberturas al mismo tiempo, de forma totalmente independiente.',
      secciones: [
        {
          titulo: 'PAMI y prepaga particular no son excluyentes',
          cuerpo: 'PAMI es tu obra social y una prepaga contratada como particular es un contrato aparte. No hay ninguna norma que te obligue a dar de baja PAMI para afiliarte a una prepaga, ni viceversa. Vas a tener dos coberturas de salud simultáneas, y podés elegir con cuál atenderte según la situación.',
        },
        {
          titulo: 'Por qué mucha gente combina las dos',
          cuerpo: 'La razón más común es práctica: PAMI tiene muy buena cobertura de medicamentos (con descuentos importantes, en muchos casos superiores a los de las prepagas), pero la calidad de la atención médica presencial suele ser un punto débil — turnos más largos, menos comodidad. Combinando las dos, muchas personas usan PAMI para medicación crónica y la prepaga particular para consultas, estudios e internación, donde la diferencia en comodidad y tiempos de espera se nota más.',
        },
        {
          titulo: 'Cómo se contrata la prepaga en este caso',
          cuerpo: 'Se contrata como afiliación particular, igual que cualquier persona sin obra social. La cuota se calcula por franja etaria (a partir de los 65 años el valor sube, pero sigue siendo una opción viable para quien puede afrontarla). No hace falta ningún trámite de baja ni aviso a PAMI — son sistemas que funcionan en paralelo.',
        },
        {
          titulo: 'Una alternativa: los planes complementarios para mayores de 65',
          cuerpo: 'Si el costo de un plan particular completo es alto, algunas prepagas ofrecen planes parciales pensados específicamente para combinar con una obra social como PAMI, cubriendo solo una parte (por ejemplo, todo lo ambulatorio o toda la internación) a un costo menor que un plan integral. Es una forma de sumar cobertura privada sin pagar por algo que PAMI ya te resuelve bien.',
        },
      ],
      conclusion: 'PAMI y una prepaga particular son totalmente compatibles. No hay que elegir: podés mantener PAMI (sobre todo por medicamentos) y sumar una prepaga particular para mejorar la calidad de atención en consultas e internación. Si el presupuesto es un tema, un plan complementario puede ser más conveniente que uno integral.',
    },
    paginaPrincipal: { href: '/para/adultos-mayores', texto: 'Prepagas para jubilados: precios oficiales por edad y cuál conviene' },
    prepagasRelacionadas: ['swiss-medical'],
    keywords: ['tener pami y prepaga al mismo tiempo', 'pami y prepaga particular juntos', 'complementar pami con prepaga', 'jubilado prepaga particular pami'],
  },
]

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug)
}
