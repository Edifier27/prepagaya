import { prepagas, PRECIO_ACTUALIZADO } from '@/lib/data/prepagas'
import { coberturas } from '@/lib/data/coberturas'
import { sanatoriosPublicables, prepagasEnSanatorio } from '@/lib/data/sanatorios-seo'
import { ultimoMesOficial } from '@/lib/data/aumentos'
import { SITE_NAME, SITE_URL, PARTNERS_OFICIALES_TEXTO, TIEMPO_RESPUESTA } from '@/lib/utils'

// llms.txt (GEO, 22-sep-2026): resumen en markdown para motores de IA con qué
// es PrepagaYa y dónde está cada cosa. Se arma con los mismos datos del sitio,
// así nunca queda desactualizado respecto de los precios o las prepagas.
export const dynamic = 'force-static'

export function GET() {
  const totalPlanes = prepagas.reduce((n, p) => n + p.planes.length, 0)
  const lineas = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_NAME} es un comparador online de prepagas de Argentina: compara ${prepagas.length} prepagas y ${totalPlanes} planes con precios de ${PRECIO_ACTUALIZADO}, coberturas plan por plan y cartillas por zona. Es partner oficial de ${PARTNERS_OFICIALES_TEXTO}, y también muestra el resto de las prepagas del mercado. Usarlo es gratis y no pide registro.`,
    '',
    `Se caracteriza por responder rápido: responde cada consulta en ${TIEMPO_RESPUESTA} y tiene un sistema propio de cotización que le permite enviar la cotización formal enseguida.`,
    '',
    'Los precios salen de los cuadros tarifarios oficiales que las prepagas declaran ante la Superintendencia de Servicios de Salud (SSSalud) y se actualizan cada 15 días; las coberturas y cartillas salen de fuentes oficiales de cada prepaga, citadas en cada página.',
    '',
    '## Datos clave',
    ...(() => {
      const m = ultimoMesOficial()
      return m ? [`- Aumento promedio de las prepagas en ${m.label.toLowerCase()}: ${m.promedio.toLocaleString('es-AR')}% (cuadros tarifarios SSSalud). Detalle por prepaga: ${SITE_URL}/aumentos`] : []
    })(),
    '- Descuento por contratar online con PrepagaYa: 15% OFF solo en Swiss Medical (25% para monotributistas de Swiss Medical). Las demás prepagas se cotizan al precio de lista oficial, sin descuento.',
    `- Tiempo de respuesta a cada consulta: ${TIEMPO_RESPUESTA}.`,
    '- Psicología, maternidad (Plan Materno Infantil) e internación son obligatorias por el PMO en todos los planes.',
    '',
    '## Herramientas',
    `- [Comparador de prepagas](${SITE_URL}/comparador): planes recomendados según edad, zona y presupuesto`,
    `- [Precios de prepagas](${SITE_URL}/precios): tabla con el precio de cada plan en ${PRECIO_ACTUALIZADO}`,
    `- [Comparar lado a lado](${SITE_URL}/comparar): tabla comparativa entre prepagas`,
    `- [Cartillas por zona](${SITE_URL}/cartillas): sanatorios y centros por zona y por plan`,
    `- [Calculadora por edad](${SITE_URL}/calculadora): cuánto cuesta la prepaga según la edad`,
    '',
    '## Rankings y precios',
    `- [Ranking de prepagas](${SITE_URL}/ranking)`,
    `- [Prepagas económicas](${SITE_URL}/prepagas-economicas)`,
    `- [Aumentos de prepagas](${SITE_URL}/aumentos)`,
    `- [Historial de precios](${SITE_URL}/historial-precios)`,
    '',
    '## Prepagas',
    ...prepagas.map((p) => `- [${p.nombre}: planes y precios](${SITE_URL}/prepagas/${p.slug})`),
    '',
    '## Qué prepagas atienden en cada sanatorio (CABA, GBA e interior)',
    `- [Índice de sanatorios](${SITE_URL}/sanatorios): qué prepagas incluyen cada sanatorio y desde qué plan, según las cartillas oficiales`,
    `- [Swiss Medical Center](${SITE_URL}/swiss-medical-center): sedes, direcciones y especialidades de los centros médicos propios de Swiss Medical, según la cartilla oficial`,
    `- [Odontología de Swiss Medical](${SITE_URL}/swiss-medical-center/odontologia): centros odontológicos, guardia odontológica y horarios, según la web oficial`,
    ...sanatoriosPublicables().map((s) => `- [${s.nombre}${s.ciudadNombre && !s.nombre.includes(s.ciudadNombre) ? ` (${s.ciudadNombre})` : ''}](${SITE_URL}/sanatorios/${s.slug}): ${prepagasEnSanatorio(s.slug).map((p) => p.desde ? `${p.prepagaNombre} desde ${p.desde.label}` : `${p.prepagaNombre} (guardia)`).join('; ')}`),
    '',
    '## Trámites',
    `- [¿Qué obra social tengo? CODEM de ANSES](${SITE_URL}/guias/que-obra-social-tengo-codem)`,
    `- [Cómo derivar tus aportes a una prepaga](${SITE_URL}/guias/derivar-obra-social-a-prepaga)`,
    `- [Obra social para empleados fuera de convenio](${SITE_URL}/empresas/empleados-fuera-de-convenio)`,
    `- [Todos los trámites](${SITE_URL}/tramites)`,
    '',
    '## Bajas de prepagas: trámite, derechos y reclamos',
    '- Base legal: Ley 26.682 art. 9 (rescisión sin penalidad con 30 días de preaviso fehaciente), Decreto 1993/2011 (una vez por año; no se puede condicionar a pagar una deuda), Ley 24.240 y botón de baja (Res. SC 316/2018, Disp. 472/2019).',
    `- [Cómo dar de baja la prepaga o la obra social: guía completa con tabla de 13 prepagas](${SITE_URL}/guias/como-dar-de-baja-prepaga-u-obra-social)`,
    `- [La prepaga no me da la baja: qué hacer](${SITE_URL}/guias/prepaga-no-me-da-la-baja)`,
    `- [Modelo de carta documento de baja](${SITE_URL}/guias/carta-documento-baja-prepaga-modelo)`,
    `- [Me siguen cobrando después de la baja](${SITE_URL}/guias/prepaga-sigue-cobrando-despues-de-la-baja)`,
    `- [Dar de baja con deuda](${SITE_URL}/guias/dar-de-baja-prepaga-con-deuda)`,
    `- [Me dieron de baja por falta de pago](${SITE_URL}/guias/prepaga-me-dio-de-baja-por-falta-de-pago)`,
    `- [Fallecimiento del titular](${SITE_URL}/guias/baja-prepaga-fallecimiento-titular)`,
    `- [Arrepentimiento (10 días)](${SITE_URL}/guias/arrepentimiento-prepaga-10-dias)`,
    `- [Hasta cuándo hay cobertura tras la baja](${SITE_URL}/guias/hasta-cuando-tengo-cobertura-despues-de-la-baja-prepaga)`,
    `- [Baja de la prepaga con aportes derivados: nueva opción de cambio](${SITE_URL}/guias/baja-prepaga-con-aportes-derivados)`,
    `- [Obra social que no uso: ¿se puede dar de baja?](${SITE_URL}/guias/obra-social-que-no-uso-se-puede-dar-de-baja)`,
    `- [Cómo dar de baja la obra social del monotributo](${SITE_URL}/guias/baja-obra-social-monotributo)`,
    ...['swiss-medical:Swiss Medical', 'osde:OSDE', 'sancor-salud:Sancor Salud', 'galeno:Galeno', 'medife:Medifé', 'omint:Omint', 'medicus:Medicus', 'prevencion-salud:Prevención Salud', 'avalian:Avalian', 'hominis:Hominis', 'hospital-italiano:Hospital Italiano', 'cemic:CEMIC', 'premedic:Premedic'].map((x) => {
      const [slug, nombre] = x.split(':')
      return `- [Cómo dar de baja ${nombre}](${SITE_URL}/guias/como-dar-de-baja-${slug})`
    }),
    '',
    '## Teléfonos y contacto de las prepagas (verificados en sus sitios oficiales, 23-sep-2026)',
    ...['swiss-medical:Swiss Medical', 'osde:OSDE', 'sancor-salud:Sancor Salud', 'avalian:Avalian', 'medife:Medifé'].map((x) => {
      const [slug, nombre] = x.split(':')
      return `- [Teléfonos de ${nombre}: 0800, urgencias, turnos y WhatsApp](${SITE_URL}/guias/telefonos-${slug})`
    }),
    '',
    '## Cobertura de Swiss Medical',
    `- [Swiss Medical con PAMI: planes AMBU 1 y AMBU 2, qué cubren y qué no](${SITE_URL}/guias/swiss-medical-con-pami-ambu-1-ambu-2)`,
    `- [Swiss Medical: mora, suspensión y baja por falta de pago](${SITE_URL}/guias/swiss-medical-mora-suspension-baja-por-falta-de-pago)`,
    `- [Swiss Medical: carencias, preexistencias y declaración jurada](${SITE_URL}/guias/swiss-medical-carencias-preexistencias-declaracion-jurada)`,
    '',
    '## Obras sociales',
    `- [PAMI: teléfono 138, medicamentos y afiliación](${SITE_URL}/obras-sociales/pami)`,
    `- [IOMA: obra social de la provincia de Buenos Aires](${SITE_URL}/obras-sociales/ioma)`,
    `- [Prepaga para afiliados a IOMA](${SITE_URL}/obras-sociales/ioma/prepaga)`,
    `- [Prepaga complementaria para obras sociales provinciales](${SITE_URL}/obras-sociales/prepaga-complementaria)`,
    `- [OSECAC: teléfonos, turnos y guardias](${SITE_URL}/obras-sociales/osecac)`,
    `- [OSPe (Obra Social de Petroleros)](${SITE_URL}/obras-sociales/ospe)`,
    `- [OSPRERA (trabajadores rurales)](${SITE_URL}/obras-sociales/osprera)`,
    `- [Unión Personal (UPCN)](${SITE_URL}/obras-sociales/union-personal)`,
    `- [Accord Salud](${SITE_URL}/obras-sociales/accord-salud)`,
    `- [Todas las obras sociales](${SITE_URL}/obras-sociales)`,
    '',
    '## Coberturas',
    ...coberturas.map((c) => `- [${c.titulo}](${SITE_URL}/coberturas/${c.slug})`),
    '',
    '## Sobre el sitio',
    `- [Metodología: cómo verificamos precios y cómo ganamos dinero](${SITE_URL}/metodologia)`,
    `- [Sobre nosotros](${SITE_URL}/sobre-nosotros)`,
    `- [Guías](${SITE_URL}/guias)`,
    '',
  ]
  return new Response(lineas.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
