import preciosOficiales from './precios-oficiales.json'
import type { Prepaga } from '@/types'

export const prepagas: Prepaga[] = [
  {
    slug: 'swiss-medical',
    nombre: 'Swiss Medical',
    logo: '/logos/swiss-medical.svg',
    colorPrimario: '#E30613',
    descripcion:
      // 11 sanatorios, 20 SMG Center, 10 centros odontológicos y 1 avión sanitario: Darío (partner oficial,
      // 2-nov-2026). ICBA y Diagnóstico Maipú: confirmado por Darío
      // (partner oficial, 24-sep-2026). Antes: afiliados y centros sin fuente.
      'Swiss Medical tiene 11 sanatorios propios, 20 SMG Center, 10 centros odontológicos propios y un avión sanitario, y es dueña del ICBA (Instituto Cardiovascular de Buenos Aires) y de Diagnóstico Maipú. Guardia Ágil permite reservar turno en guardia desde el celular. Swity (WhatsApp) para trámites digitales.',
    satisfaccion: 91,
    calidadCartilla: 5,
    sanatoriosPropios: 11,
    pros: [
      '11 sanatorios propios (entre ellos Suizo Argentina, Los Arcos, Agote, Zabala, Olivos, San Lucas, Las Lomas)',
      'Sport Plan: reintegros por gimnasio, nutrición y kinesiología para quienes entrenan',
      'Guardia Ágil: reservá turno en guardia desde el celular',
      'Red nacional de profesionales y centros de diagnóstico',
      '20 SMG Center, 10 centros odontológicos propios y un avión sanitario',
      // Salta (24-sep-2026): sucursal verificada en swissmedical.com.ar/prepagaclientes/sucursales;
      // Altos de Salta figura en la cartilla oficial con internación y guardia desde SMG02.
      'En Salta: sucursal en España 943 y el Sanatorio Altos de Salta (Laprida 145) en cartilla desde el SMG02',
      'Dueña del ICBA (Instituto Cardiovascular de Buenos Aires) y de Diagnóstico Maipú',
      'Planes sin copago desde el SMG02',
    ],
    contras: [
      'Planes S/S1/S2 tienen copago y red más acotada',
      'Precio más alto que la media en planes premium',
      'Centros propios concentrados en CABA/GBA y algunas provincias',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'mar-del-plata', 'salta'],
    telefono: '0800-555-7000',
    web: 'swissmedical.com.ar',
    planes: [
      {
        slug: 'smg02',
        nombre: 'Plan SMG02',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 277558,
        descripcion: 'La puerta de entrada a Swiss Medical. Cobertura en CABA y GBA con consultas sin copago: el mejor precio para entrar a la red Swiss sin pagar por cada visita.',
        cobertura: ['Internación', 'Urgencias', 'Consultas sin copago', 'Maternidad PMO', 'Cobertura CABA y GBA'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 's1',
        nombre: 'Plan S1',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 197336,
        // Beneficios del comparativo oficial de coberturas de Swiss Medical (julio 2026, ver coberturas-marca.ts),
        // confirmados por Darío el 3-nov-2026: el S1 suma lo que el SMG02 no tiene. Prótesis por reintegro: Darío.
        descripcion: 'Plan con copago fijo en consultas y estudios y la misma cartilla que el SMG02. Suma lo que el SMG02 no tiene: un par de anteojos o lentes de contacto por año, cirugía refractiva, placa de descanso, y ortodoncia (hasta 15 años), prótesis e implantes por reintegro.',
        cobertura: ['Internación', 'Urgencias', 'Consultas generales', 'Maternidad', 'Óptica: 1 par de anteojos o lentes por año', 'Cirugía refractiva', 'Ortodoncia por reintegro hasta 15 años', 'Prótesis e implantes dentales por reintegro', 'Placa de descanso', '40% descuento en farmacias'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 's2',
        nombre: 'Plan S2',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 247743,
        // Óptica, refractiva, placa y reintegros: comparativo oficial de Swiss Medical (julio 2026), Darío 3-nov-2026
        descripcion: 'Suma Hospital Italiano y Fundación Favaloro a la red del S1. Con copago en consultas y estudios. Incluye un par de anteojos o lentes por año, cirugía refractiva, placa de descanso, y ortodoncia (hasta 15 años), prótesis e implantes por reintegro.',
        cobertura: ['Internación', 'Urgencias', 'Especialistas', 'Maternidad', 'Salud mental', 'Hospital Italiano', 'Fundación Favaloro', 'Óptica: 1 par de anteojos o lentes por año', 'Cirugía refractiva', 'Ortodoncia por reintegro hasta 15 años', 'Prótesis e implantes dentales por reintegro', 'Placa de descanso'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'sport-s',
        nombre: 'Plan Sport-S',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 307805,
        descripcion: 'Para quienes empiezan a entrenar: reintegro de hasta $338.740 por año en gimnasio, tenis, natación y otras actividades deportivas, más consultas de nutrición y traumatología con reintegro fuera de cartilla.',
        cobertura: ['Internación', '50 consultas ambulatorias por año', 'Nutrición y traumatología con reintegro', 'Kinesiología y fonoaudiología', 'Reintegro actividad física hasta $338.740/año', 'Chequeo médico anual', 'Óptica'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'smg20',
        nombre: 'Plan SMG20',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 346404,
        descripcion: 'El plan más elegido de Swiss Medical. Sin copago en consultas, estudios, kinesio y fonoaudiología. 30 sesiones de psicología por año sin cargo. Ortodoncia hasta 15 años. 40% descuento farmacias.',
        cobertura: ['Internación completa', 'Consultas sin copago', 'Especialistas', 'Maternidad', 'Psicología 30 sesiones sin cargo', 'Óptica', 'Dental', 'Kinesioterapia sin copago', 'Ortodoncia hasta 15 años', '40% descuento farmacias'],
        copago: false,
        redAbierta: false, // sistema cerrado según el Alcance de la cobertura SMG20 (Swiss Medical)
        destacado: true,
      },
      {
        slug: 'smg30',
        nombre: 'Plan SMG30',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 397934,
        descripcion: 'Plan premium de red abierta: reintegros por atención fuera de cartilla, ortodoncia hasta 18 años y mayor red de prestadores.',
        cobertura: ['Internación sin límite', 'Especialistas', 'Maternidad completa', 'Salud mental', 'Óptica', 'Dental', 'Ortodoncia hasta 18 años', 'Reintegros ampliados'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'sport',
        nombre: 'Plan Sport',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 405293,
        descripcion: 'Para quienes hacen del movimiento parte de su vida: sin copago en consultas, más reintegro de hasta $406.487 por año en gimnasio y actividades deportivas y estudio biomecánico de la marcha incluido.',
        cobertura: ['Internación completa', 'Consultas sin copago', 'Salud mental 30 sesiones sin cargo', 'Nutrición y traumatología con reintegro', 'Reintegro actividad física hasta $406.487/año', 'Estudio biomecánico de la marcha', 'Óptica', 'Odontología'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'smg40',
        nombre: 'Plan SMG40',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 415914,
        descripcion: 'Alta cobertura con acceso a los mejores centros médicos del país.',
        cobertura: ['Internación full', 'Red exclusiva', 'Maternidad VIP', 'Salud mental ampliada', 'Óptica premium', 'Dental completo', 'Reintegros'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'sport-plus',
        nombre: 'Plan Sport+',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 474143,
        descripcion: 'Para quienes entrenan intensamente: la línea Sport más completa, con reintegro de hasta $541.983 por año en actividad física, consultas y estudios con reintegro amplio fuera de cartilla, cobertura internacional de viaje y un test genético incluido.',
        cobertura: ['Internación premium habitación individual', 'Consultas y estudios con reintegro amplio', 'Salud mental ampliada', 'Reintegro actividad física hasta $541.983/año', 'Test genético (1 de por vida)', 'Cobertura internacional de viaje', 'Óptica', 'Odontología'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'smg50',
        nombre: 'Plan SMG50',
        // Precio oficial cotizador Swiss Medical (AMBA, particular, hasta 35 años) — vigencia 09/2026
        precio: 519697,
        descripcion: 'Línea premium: equivale al SMG30 con adicionales top. Una cirugía estética por año para titular o cónyuge, implantes dentales por reintegro y valores de reintegro superiores.',
        cobertura: ['Internación habitación individual', 'Especialistas', 'Maternidad completa', 'Salud mental', 'Óptica', 'Dental + implantes (reintegro)', 'Cirugía estética 1 por año', 'Reintegros máximos'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'smg60',
        nombre: 'Plan SMG60',
        // Precio estimado a partir de la lista oficial de agosto 2026 del cotizador de Swiss Medical,
        // ajustado +2,20% (mismo incremento aplicado a todos los demás planes en la actualización de
        // 09/2026, verificado contra el resto de los precios ya publicados) — confirmar contra la lista
        // oficial de septiembre cuando esté disponible.
        precio: 732788,
        descripcion: 'Sistema Combinado, línea Premium: habitación individual, cirugía estética una vez por año para titular o cónyuge, chequeo médico ejecutivo anual y cobertura internacional para todo el grupo familiar.',
        cobertura: ['Internación habitación individual', 'Consultas y estudios con reintegro amplio', 'Salud mental 30 sesiones sin cargo', 'Óptica', 'Odontología según plan', 'Cirugía estética 1 vez por año (titular o cónyuge)', 'Chequeo médico ejecutivo anual', 'Swiss Medical Internacional para el grupo familiar', 'Seguro de continuidad familiar'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'smg70',
        nombre: 'Plan SMG70',
        // Precio estimado a partir de la lista oficial de agosto 2026 del cotizador de Swiss Medical,
        // ajustado +2,20% (mismo incremento aplicado a todos los demás planes en la actualización de
        // 09/2026, verificado contra el resto de los precios ya publicados) — confirmar contra la lista
        // oficial de septiembre cuando esté disponible.
        precio: 890547,
        descripcion: 'El plan más alto de Swiss Medical: mismos beneficios que el SMG60 con topes de reintegro más altos, consultas 100% cubiertas, 36 sesiones de psicología por año y dermo-estética incluida para titular o cónyuge.',
        cobertura: ['Internación habitación individual', 'Consultas 100% cubiertas', 'Salud mental 36 sesiones sin cargo', 'Óptica', 'Odontología según plan', 'Cirugía estética 1 vez por año (titular o cónyuge)', 'Dermo-estética (titular o cónyuge)', 'Chequeo médico ejecutivo anual', 'Swiss Medical Internacional para el grupo familiar', 'Seguro de continuidad familiar'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'osde',
    nombre: 'OSDE',
    logo: '/logos/osde.png',
    colorPrimario: '#003087',
    descripcion:
      'OSDE informa más de 125.000 prestadores en todo el país y más de 1.000 descuentos para sus socios. Cartilla Inteligente con IA para orientar al paciente. Plan Flux, el plan joven, con psicología sin tope de sesiones.',
    satisfaccion: 84,
    calidadCartilla: 5,
    profesionales: 125000,
    profesionalesFuente: 'https://www.osde.com.ar/empresas',
    sanatoriosPropios: 0,
    pros: [
      'Más de 125.000 prestadores en todo el país (según OSDE)',
      '380+ centros de atención en todo el país',
      'Cartilla Inteligente con IA para encontrar el especialista',
      'Plan Flux, el plan joven, con psicología sin tope de sesiones',
      '50+ años de trayectoria — la más reconocida del mercado',
    ],
    contras: [
      'No tiene sanatorios propios (trabaja con red de convenios)',
      'Burocracia en autorizaciones de alta complejidad',
      'Precios de planes premium entre los más altos del mercado',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'mar-del-plata', 'salta'],
    telefono: '0800-555-6733',
    web: 'osde.com.ar',
    planes: [
      {
        slug: '210',
        nombre: 'Plan 210',
        precio: 267250,
        descripcion: 'El plan más accesible de OSDE. Cobertura básica con acceso a la red completa de prestadores.',
        cobertura: ['Internación', 'Urgencias', 'Consultas', 'Maternidad'],
        // Sin copago: confirmado por Darío como asesor (15-oct-2026)
        copago: false,
        redAbierta: true,
      },
      {
        slug: '310',
        nombre: 'Plan 310',
        precio: 345310,
        descripcion: 'Sin copago en consultas y estudios. Incluye visita médica domiciliaria, consulta online y Hospital Alemán. Ortodoncia hasta 18 años.',
        cobertura: ['Internación completa', 'Especialistas sin copago', 'Maternidad', 'Salud mental', 'Óptica', 'Dental', 'Ortodoncia hasta 18 años', 'Hospital Alemán', 'Visita domiciliaria'],
        copago: false,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: '410',
        nombre: 'Plan 410',
        precio: 459250,
        descripcion: 'Plan completo con habitación individual en internación, ortodoncia sin límite de edad, implantes dentales y cirugía estética cada 3 años.',
        cobertura: ['Internación habitación individual', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Dental + implantes', 'Ortodoncia sin límite de edad', 'Cirugía estética cada 3 años', 'Reintegros altos', 'Fertilización asistida'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: '510',
        nombre: 'Plan 510',
        precio: 1139396,
        descripcion: 'El plan más completo de OSDE. Internación en suite, cirugía estética anual, hasta el 70% de médicos de Argentina y 90% de clínicas privadas. Companion hospitalario ilimitado.',
        cobertura: ['Internación en suite', 'Todos los especialistas', 'Maternidad VIP', 'Salud mental ampliada', 'Cobertura internacional', 'Cirugía estética anual', 'Reintegros máximos', 'Companion hospitalario'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'flux',
        nombre: 'Plan Flux',
        precio: 198500,
        descripcion: 'El plan joven de OSDE (pensado para 18 a 35 años). Consultas médicas sin copago, psicología sin tope de sesiones, ortodoncia, lentes y kinesiología, asistencia al viajero sin cargo en países limítrofes y reintegros sin tope por factura. Toda la red de OSDE.',
        cobertura: ['Psicología sin tope de sesiones', 'Consultas sin copago', 'Ortodoncia y placa de descanso', 'Lentes recetados', 'Kinesiología', 'Anticonceptivos 100%', 'Asistencia al viajero', 'Chequeo anual', 'Reintegros sin tope por factura'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'cemic',
    nombre: 'CEMIC',
    logo: '/logos/cemic.svg',
    colorPrimario: '#1B4F9B',
    descripcion:
      'CEMIC es una asociación civil sin fines de lucro que ofrece atención médica de excelencia. Destaca por sus propias clínicas universitarias y un modelo de atención integral enfocado en la calidad médica.',
    satisfaccion: 71,
    calidadCartilla: 3,
    sanatoriosPropios: 4,
    pros: [
      'Clínicas propias de alta complejidad',
      'Centro universitario de prestigio',
      'Excelencia en especialidades médicas',
      'Modelo de atención preventiva',
    ],
    contras: [
      'Red de prestadores más acotada que OSDE/Swiss',
      'Menor presencia en el interior del país',
      'Menor oferta de planes',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'la-plata'],
    telefono: '5299-1300',
    web: 'cemic.edu.ar',
    planes: [
      {
        slug: 'plan-basico',
        nombre: 'Plan Básico',
        precio: 198000,
        descripcion: 'Cobertura esencial con acceso a las clínicas CEMIC.',
        cobertura: ['Internación', 'Urgencias', 'Consultas en CEMIC'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-individual',
        nombre: 'Plan Individual',
        precio: 245000,
        descripcion: 'Plan completo para individuos con acceso a toda la red CEMIC.',
        cobertura: ['Internación completa', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'plan-familiar',
        nombre: 'Plan Familiar',
        precio: 198000,
        descripcion: 'Plan optimizado para grupos familiares con descuentos por integrante.',
        cobertura: ['Internación', 'Pediatría', 'Maternidad completa', 'Especialistas', 'Salud mental'],
        copago: true,
        redAbierta: false,
      },
    ],
  },
  {
    slug: 'sancor-salud',
    nombre: 'Sancor Salud',
    logo: '/logos/sancor-salud.webp',
    colorPrimario: '#E30613',
    descripcion:
      'Sancor Salud informa más de 200.000 prestadores, más de 200 puntos de atención y 800.000 personas que la eligen, con fuerte presencia en el interior del país. Cuenta con su propio Centro Médico Vitus en Córdoba (30+ especialidades) y redes propias de farmacia (Farmavitus) y óptica (Óptica Vitus) con descuentos exclusivos para afiliados.',
    satisfaccion: 72,
    calidadCartilla: 3,
    profesionales: 200000,
    profesionalesFuente: 'https://sancorsalud.com.ar/quienes-somos',
    sanatoriosPropios: 0,
    pros: [
      'Centro Médico Vitus propio en Córdoba, con 30+ especialidades',
      'Farmavitus y Óptica Vitus: farmacia y óptica propias con descuentos exclusivos',
      'La prepaga más fuerte en el interior (Córdoba, Santa Fe, Entre Ríos)',
      'Muy buena relación precio-calidad',
      'Amplia cobertura nacional',
    ],
    contras: [
      'Red más pequeña que OSDE en CABA/GBA',
      'Menor presencia en hospitales de alta complejidad porteños',
      'App móvil mejorable',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'salta'],
    telefono: '0810-444-72583',
    web: 'sancorsalud.com.ar',
    // Grilla completa de Sancor (23-sep-2026, Darío: "vendemos todos los
    // planes"): líneas FAM, Digital Flex, Clásica, Exclusive y GEN tal cual
    // sancorsalud.com.ar/planes; nombres y precios del cuadro tarifario SSSalud
    // (lista GENERAL). Afuera: Línea ON (cobertura parcial) y variantes que
    // la web no explica (S1000B/S1500B, F801, S1501, S304JB).
    planes: [
      {
        slug: 'f700',
        nombre: 'Plan F700',
        precio: 232761,
        descripcion: 'Línea FAM: telemedicina 24-7, atención directa en la red regional de prestadores, tratamiento ambulatorio e internación, salud mental, kinesiología, nutrición y odontología general.',
        cobertura: ['Telemedicina 24-7', 'Red regional', 'Ambulatorio e internación', 'Salud mental', 'Kinesiología', 'Odontología general'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'f800',
        nombre: 'Plan F800',
        precio: 284014,
        descripcion: 'Línea FAM: la cobertura del F700 más ortodoncia. Telemedicina 24-7 y atención directa en la red regional de prestadores.',
        cobertura: ['Telemedicina 24-7', 'Red regional', 'Ambulatorio e internación', 'Salud mental', 'Odontología general y ortodoncia'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'f800-digital-flex',
        nombre: 'Plan F800 Digital Flex',
        precio: 252215,
        descripcion: 'Línea Digital Flex, enfocada en el acceso digital: telemedicina 24-7, atención directa en guardias, internación y tratamientos estéticos de baja complejidad.',
        cobertura: ['Telemedicina 24-7', 'Atención directa en guardias', 'Internación', 'Estética de baja complejidad'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'plan-1000-digital-flex',
        nombre: 'Plan 1000 Digital Flex',
        precio: 332874,
        descripcion: 'Línea Digital Flex: telemedicina 24-7, atención directa en guardias, ortodoncia hasta los 35 años y asistencia al viajero internacional.',
        cobertura: ['Telemedicina 24-7', 'Atención directa en guardias', 'Ortodoncia hasta 35 años', 'Asistencia al viajero internacional'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'plan-1000',
        nombre: 'Plan 1000',
        precio: 362977,
        descripcion: 'Línea Clásica, sin coseguro: amplia red de prestadores, telemedicina 24-7, ambulatorio e internación, odontología general y ortodoncia, óptica (cristales y armazón) y asistencia en viaje dentro del país.',
        cobertura: ['Sin coseguro', 'Amplia red', 'Telemedicina 24-7', 'Odontología y ortodoncia', 'Óptica', 'Asistencia en viaje nacional'],
        copago: false,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'plan-1000-cc',
        nombre: 'Plan 1000 con coseguro',
        precio: 356907,
        descripcion: 'La cobertura del Plan 1000 de la Línea Clásica, con coseguro en las prestaciones y una cuota menor.',
        cobertura: ['Con coseguro', 'Amplia red', 'Telemedicina 24-7', 'Odontología y ortodoncia', 'Óptica', 'Asistencia en viaje nacional'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-1500',
        nombre: 'Plan 1500',
        precio: 421490,
        descripcion: 'Línea Clásica, sin coseguro: lo del Plan 1000 más internación en habitación individual, kinesiología y fisiatría sin tope, óptica con bifocales, multifocales y lentes de contacto y asistencia en viaje a países limítrofes.',
        cobertura: ['Sin coseguro', 'Habitación individual', 'Kinesiología sin tope', 'Óptica ampliada', 'Asistencia en viaje limítrofes'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'plan-1500-cc',
        nombre: 'Plan 1500 con coseguro',
        precio: 414447,
        descripcion: 'La cobertura del Plan 1500 de la Línea Clásica, con coseguro en las prestaciones y una cuota menor.',
        cobertura: ['Con coseguro', 'Habitación individual', 'Kinesiología sin tope', 'Óptica ampliada', 'Asistencia en viaje limítrofes'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-3000',
        nombre: 'Plan 3000',
        precio: 452430,
        descripcion: 'Línea Clásica: lo del Plan 1500 sin coseguro, con prótesis médica, prótesis dental, óptica completa, asistencia en viaje internacional (excluye Europa) y servicio de reintegro.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Prótesis médica y dental', 'Óptica completa', 'Asistencia internacional'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-3500',
        nombre: 'Plan 3500',
        precio: 495511,
        descripcion: 'Línea Clásica: lo del Plan 3000 con cobertura ampliada en prótesis odontológica y en la red de prestadores.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Prótesis odontológica ampliada', 'Red ampliada'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-4000',
        nombre: 'Plan 4000',
        precio: 549037,
        descripcion: 'Línea Clásica: lo del Plan 3500 con más red de prestadores, implantes odontológicos y más sesiones de salud mental y fonoaudiología.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Implantes odontológicos', 'Más sesiones de salud mental'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-4500',
        nombre: 'Plan 4500',
        precio: 594123,
        descripcion: 'Línea Exclusive: cobertura nacional sin coseguros, habitación individual, ecografía 3D/4D/5D, ortodoncia de 8 a 30 años, prótesis e implantes, cirugía estética y asistencia en viaje internacional (excluye Europa), con reintegros.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Habitación individual', 'Implantes', 'Cirugía estética', 'Asistencia internacional'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-5000',
        nombre: 'Plan 5000',
        precio: 889024,
        descripcion: 'Línea Exclusive: lo del Plan 4500 con internación en habitación VIP, fonoaudiología sin tope, blanqueamiento dental, 60% en medicamentos ambulatorios y terapias como acupuntura y osteopatía.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Habitación VIP', '60% en medicamentos', 'Blanqueamiento dental'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-6000',
        nombre: 'Plan 6000',
        precio: 1155379,
        descripcion: 'Línea Exclusive, la más completa: lo del Plan 5000 con ortodoncia sin límite de edad (incluye alineadores), prótesis CAD CAM, 70% en medicamentos ambulatorios, implantes capilares y tratamiento para dejar de fumar.',
        cobertura: ['Sin coseguro', 'Reintegros', 'Ortodoncia sin límite de edad', '70% en medicamentos', 'Implantes capilares'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'plan-1000-gen',
        nombre: 'Plan 1000 GEN',
        precio: 522549,
        descripcion: 'El Plan 1000 sin coseguro de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Ortodoncia hasta 45 años', 'Psicoterapia sin coseguro', 'Asistencia internacional con Europa'],
        copago: false,
        redAbierta: false,
        edadMinima: 18,
        edadMaxima: 45,
      },
      {
        slug: 'plan-1500-gen',
        nombre: 'Plan 1500 GEN',
        precio: 563593,
        descripcion: 'El Plan 1500 sin coseguro de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Habitación individual', 'Psicoterapia sin coseguro', 'Asistencia internacional con Europa'],
        copago: false,
        redAbierta: false,
        edadMinima: 18,
        edadMaxima: 45,
      },
      {
        slug: 'plan-3000-gen',
        nombre: 'Plan 3000 GEN',
        precio: 607365,
        descripcion: 'El Plan 3000 de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Reintegros', 'Psicoterapia sin coseguro', 'Asistencia internacional con Europa'],
        copago: false,
        redAbierta: true,
        edadMinima: 18,
        edadMaxima: 45,
      },
      {
        slug: 'plan-3500-gen',
        nombre: 'Plan 3500 GEN',
        precio: 697491,
        descripcion: 'El Plan 3500 de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Reintegros', 'Psicoterapia sin coseguro'],
        copago: false,
        redAbierta: true,
        edadMinima: 18,
        edadMaxima: 45,
      },
      {
        slug: 'plan-4000-gen',
        nombre: 'Plan 4000 GEN',
        precio: 780806,
        descripcion: 'El Plan 4000 de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Reintegros', 'Implantes odontológicos'],
        copago: false,
        redAbierta: true,
        edadMinima: 18,
        edadMaxima: 45,
      },
      {
        slug: 'plan-4500-gen',
        nombre: 'Plan 4500 GEN',
        precio: 862703,
        descripcion: 'El Plan 4500 de la Línea GEN, para personas de 18 a 45 años. Además suma los beneficios de la Línea GEN según el plan (para personas de 18 a 45 años): ortodoncia hasta los 45, psicoterapia sin coseguro, chequeo preventivo, asistencia en viaje internacional con Europa y reintegros en actividad física, veterinaria y guardería.',
        cobertura: ['Línea GEN (18 a 45 años)', 'Sin coseguro', 'Reintegros', 'Cirugía estética'],
        copago: false,
        redAbierta: true,
        edadMinima: 18,
        edadMaxima: 45,
      },
    ],
  },
  {
    slug: 'premedic',
    nombre: 'Premedic',
    logo: '/logos/premedic.png',
    colorPrimario: '#0066CC',
    descripcion:
      'Premedic es consistentemente la prepaga más económica de Argentina. Con más de 20 años de trayectoria, ofrece cobertura en Capital Federal, GBA, Córdoba y Tucumán a precios muy competitivos, con red odontológica propia (Smile Group).',
    satisfaccion: 82,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'La prepaga más económica del mercado',
      'Smile Group: 7 centros odontológicos propios con hasta 50% off en implantes y ortodoncia',
      'Buena cobertura en CABA y GBA',
      'Atención personalizada',
    ],
    contras: [
      'Cobertura limitada al interior (solo Córdoba y Tucumán)',
      'Red de prestadores más reducida',
      'Planes sin cobertura internacional',
    ],
    caracteristicas: {
      appMovil: true, // Premedic Móvil, linkeada desde su web oficial (verificado 22-sep-2026),
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: false,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'tucuman'],
    telefono: '0810-222-5522',
    web: 'premedic.com.ar',
    // Planes de web.grupopremedic.com.ar (23-sep-2026, pedido de Darío: faltaban
    // C-100 y 500). Descripciones de la ficha oficial de cada plan; precio del
    // cuadro tarifario SSSalud (todos declaran copago). Joven, Simple y Por
    // aportes no tienen precio declarado → otrosPlanes, sin precio.
    planes: [
      {
        slug: 'plan-c100',
        nombre: 'Plan C-100',
        precio: 90938,
        descripcion: 'Cobertura esencial al mejor precio: consultas, estudios de rutina, habitación compartida, red odontológica propia, psicología y kinesiología, médico por videollamada y ópticas con 20% a 40% de descuento.',
        cobertura: ['Habitación compartida', 'Red odontológica propia', 'Psicología y kinesiología', 'Médico por videollamada', 'Ortodoncia con arancel preferencial', 'Ópticas con descuento'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-200',
        nombre: 'Plan 200',
        precio: 113485,
        descripcion: 'Más especialidades, centros médicos y estudios que el C-100 a un precio accesible: centros médicos propios, médico a domicilio sin cargo, coseguros excepto en guardias y consultas pediátricas, clínicas y de ginecología.',
        cobertura: ['Habitación compartida', 'Centros médicos propios', 'Médico a domicilio sin cargo', 'Médico por videollamada', 'Asistencia al viajero limítrofes', 'Anticonceptivos a domicilio'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'plan-300',
        nombre: 'Plan 300',
        precio: 178441,
        descripcion: 'Equilibrio entre cobertura y precio: más prácticas cubiertas, atención en centros de primer nivel, centros médicos propios y médico a domicilio sin cargo.',
        cobertura: ['Habitación compartida', 'Centros médicos propios', 'Red odontológica propia', 'Médico a domicilio sin cargo', 'Asistencia al viajero limítrofes', 'Anticonceptivos a domicilio'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-400',
        nombre: 'Plan 400',
        precio: 208611,
        descripcion: 'Alta cobertura: internación en clínicas de alta calidad con habitación individual, más estudios y tratamientos, más de 5000 sanatorios, centros y profesionales de acceso directo y descuentos en implantes, ortodoncia y estética dental.',
        cobertura: ['Habitación individual', 'Más de 5000 prestadores de acceso directo', 'Centros médicos propios', 'Descuentos en implantes y ortodoncia', 'Médico a domicilio sin cargo', 'Asistencia al viajero limítrofes'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'plan-500',
        nombre: 'Plan 500',
        precio: 296221,
        descripcion: 'El plan más completo de Premedic: acceso preferencial a los sanatorios más prestigiosos, habitación individual, la cobertura más alta en prestaciones y reintegros, blanqueamientos y tratamiento para dejar de fumar.',
        cobertura: ['Habitación individual', 'Sanatorios de mayor prestigio', 'Reintegros', 'Descuentos en implantes y ortodoncia', 'Blanqueamiento dental', 'Asistencia al viajero limítrofes'],
        copago: true,
        redAbierta: true,
      },
    ],
    otrosPlanes: [
      { nombre: 'Plan Joven', descripcion: 'Para monotributistas de hasta 35 años: cobertura completa con médico online 24 hs, habitación compartida, centros médicos propios y asistencia al viajero.', url: 'https://web.grupopremedic.com.ar/planes/plan-joven' },
      { nombre: 'Plan por aportes', descripcion: 'Si tenés recibo de sueldo: cobertura con cuota cero, solo con tus aportes. Más de 200 clínicas y sanatorios y sin coseguros en consultas pediátricas, clínicas y ginecológicas.', url: 'https://web.grupopremedic.com.ar/planes/aportes' },
      { nombre: 'Plan Simple', descripcion: 'Plan 100% ambulatorio (no incluye internación): una consulta sin cargo por mes, urgencias y emergencias, estudios con arancel preferencial y centros médicos propios.', url: 'https://web.grupopremedic.com.ar/planes/simple' },
    ],
  },
  {
    slug: 'medife',
    // Con tilde, como se escribe la marca (28-sep-2026); la URL sigue /medife
    nombre: 'Medifé',
    logo: '/logos/medife.jpg',
    colorPrimario: '#009639',
    descripcion:
      'Medifé tiene sucursales en todo el país. Destaca por Cam Doctor (médico por videoconsulta en menos de 10 minutos), acceso al Sanatorio Finochietto (cirugía robótica) y cobertura oficial de la AFA. Plan Indie para trabajadores independientes.',
    satisfaccion: 70,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'Cam Doctor: médico por videoconsulta en menos de 10 minutos',
      'Acceso a Sanatorio Finochietto (cirugía robótica, el más tecnológico del país)',
      'Sucursales en todo el país',
      'Plan Indie para trabajadores independientes y monotributistas',
      'Cobertura oficial de la AFA (fútbol argentino)',
    ],
    contras: [
      'Sin sanatorios propios',
      'Red menor que OSDE en zonas del interior',
      'Planes básicos con copago',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'la-plata', 'mendoza', 'tucuman', 'salta'],
    telefono: '0800-333-2700',
    web: 'medife.com.ar',
    planes: [
      {
        slug: 'medife-plus',
        nombre: 'Medifé+',
        precio: 173648,
        descripcion: 'El plan más conveniente del mercado. Incluye centro asistencial zonal + Sanatorio Finochietto + Cam Doctor (telemedicina). Ideal para quien usa salud frecuentemente.',
        cobertura: ['Internación', 'Urgencias', 'Consultas', 'Maternidad', 'Cam Doctor', 'Sanatorio Finochietto'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'bronce',
        nombre: 'Plan Bronce',
        precio: 240360,
        descripcion: 'Excelente relación costo-beneficio. Red nacional extensa y cobertura internacional en países limítrofes (Brasil incluido).',
        cobertura: ['Internación completa', 'Especialistas', 'Maternidad', 'Salud mental', 'Cobertura Brasil'],
        copago: true,
        redAbierta: true,
      },
      {
        slug: 'plata',
        nombre: 'Plan Plata',
        precio: 309892,
        descripcion: 'Acceso fuera de cartilla con reintegros. Habitación individual en internación. Prótesis dental. Cobertura internacional países limítrofes.',
        cobertura: ['Internación habitación individual', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Prótesis dental', 'Reintegros fuera de cartilla'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'oro',
        nombre: 'Plan Oro',
        precio: 393744,
        descripcion: 'Implantes dentales, ortodoncia hasta 18 años, cirugía estética desde los 2 años de antigüedad, asistencia al hogar y altos valores de reintegro.',
        cobertura: ['Internación', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Implantes dentales', 'Ortodoncia 8-18 años', 'Cirugía estética', 'Asistencia al hogar'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'platinum',
        nombre: 'Plan Platinum',
        precio: 478050,
        descripcion: 'Máxima cobertura Medifé. Ortodoncia sin límite de edad, cirugía estética desde el 1er año, cobertura internacional Tratado Schengen (Europa), homeopatía y acupuntura.',
        cobertura: ['Internación', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Implantes', 'Ortodoncia sin límite de edad', 'Cirugía estética', 'Cobertura Europa Schengen', 'Homeopatía'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'omint',
    nombre: 'Omint',
    logo: '/logos/omint.png',
    colorPrimario: '#005BAC',
    descripcion:
      'Omint es una de las prepagas más prestigiosas de Argentina con 3 sanatorios propios de alta complejidad: Clínica Bazterrica, Clínica del Sol y Clínica Santa Isabel. Primera prepaga certificada ISO 9001. Planes desde Smart hasta Premium, con cobertura internacional en todos sus planes.',
    satisfaccion: 79,
    calidadCartilla: 3,
    sanatoriosPropios: 3,
    pros: [
      '3 sanatorios propios de alta complejidad (Bazterrica, Del Sol, Santa Isabel)',
      'Primera prepaga ISO 9001 certificada de Argentina',
      'Cobertura internacional en todos los planes',
      'Plan Vos exclusivo para jóvenes 18–28 con telemedicina',
      '70% descuento en medicamentos para enfermedades crónicas',
    ],
    contras: [
      'Cobertura principalmente en CABA y GBA (red limitada en interior)',
      'Precio de entrada más alto que la media',
      'Red de prestadores menor que OSDE o Swiss Medical',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires'],
    telefono: '(011) 4808-2090',
    web: 'omint.com.ar',
    planes: [
      {
        slug: 'smart',
        nombre: 'Plan Smart',
        precio: 262000,
        descripcion: 'Plan de entrada con copago por consulta a especialistas. Acceso a los 3 sanatorios propios de Omint. Precio ~40% menor que el Global.',
        cobertura: ['Internación', 'Urgencias', 'Médico de cabecera', 'Clínica Bazterrica', 'Clínica del Sol', 'Santa Isabel'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'global',
        nombre: 'Plan Global',
        precio: 437027,
        descripcion: 'El plan más elegido de Omint. Sin copago en consultas, 30 sesiones de kinesio, psicología con copago, ortodoncia 5–18 años. 3 sanatorios propios incluidos + red de prestadores.',
        cobertura: ['Internación', 'Consultas sin copago', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Dental', 'Kinesioterapia', 'Clínica Bazterrica', 'Clínica del Sol', 'Santa Isabel'],
        copago: false,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'clasico',
        nombre: 'Plan Clásico',
        precio: 568962,
        descripcion: 'Médico a domicilio sin cargo, kinesio ilimitada, ortodoncia hasta 25 años. Ideal para familias que quieren máxima cobertura ambulatoria.',
        cobertura: ['Internación', 'Consultas sin copago', 'Médico a domicilio sin cargo', 'Kinesioterapia ilimitada', 'Maternidad', 'Salud mental', 'Óptica', 'Dental', 'Ortodoncia hasta 25 años'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'premium',
        nombre: 'Plan Premium',
        precio: 1029238,
        descripcion: 'El máximo de Omint. Psicología ilimitada sin copago, ortodoncia sin límite de edad, médico a domicilio sin cargo y cobertura internacional.',
        cobertura: ['Internación', 'Consultas sin copago', 'Psicología ilimitada', 'Ortodoncia sin límite de edad', 'Médico a domicilio sin cargo', 'Cobertura internacional', 'Dental completo', 'Óptica premium'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'medicus',
    nombre: 'Medicus',
    logo: '/logos/medicus.png',
    colorPrimario: '#0057A8',
    descripcion:
      'Medicus es una prepaga de alta prestación con 11 centros médicos propios en CABA, GBA, Mar del Plata, Mendoza, Neuquén, Rosario y Bariloche. Acceso a hospitales de primer nivel como Mater Dei, Hospital Alemán, Otamendi y Fundación Favaloro. Consulta online y presencial.',
    satisfaccion: 87,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      '11 centros médicos propios (CABA, GBA, MDQ, Mendoza, Neuquén, Rosario)',
      'Red premium: Mater Dei, Hospital Alemán, Otamendi, Favaloro, CEMIC',
      'Plan Azul cubre cirugía estética + viaje a Europa (Schengen)',
      '40% descuento farmacias, 70% en enfermedades crónicas',
    ],
    contras: [
      'Red nacional más acotada que OSDE o Sancor',
      'Precios de entrada más altos que la competencia',
      'Sin presencia en Salta, Santa Cruz, Río Negro',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'la-plata', 'mar-del-plata', 'cordoba', 'rosario', 'mendoza', 'neuquen', 'bariloche'],
    telefono: '0800-333-7624',
    web: 'medicus.com.ar',
    planes: [
      {
        slug: 'integra-x',
        nombre: 'Plan Integra X',
        precio: 142205,
        descripcion: 'El plan más accesible de Medicus con amplia cartilla y red sanatorial. Con copago en consultas y estudios.',
        cobertura: ['Internación', 'Urgencias', 'Consultas', 'Maternidad PMO', 'Salud mental básica'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'family',
        nombre: 'Plan Family',
        precio: 162533,
        descripcion: 'Hospitales y clínicas premium, ortodoncia hasta 18 años, salud mental y asistencia al viajero incluida.',
        cobertura: ['Internación', 'Especialistas', 'Maternidad', 'Salud mental', 'Ortodoncia -18 años', 'Asistencia al viajero'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'celeste',
        nombre: 'Plan Celeste',
        precio: 399484,
        descripcion: 'Plan estrella de Medicus. Sin copago, sanatorios y clínicas premium (Mater Dei, Alemán, Otamendi, Favaloro, CEMIC), kinesio y fonoaudiología ilimitadas, ortodoncia y prótesis dental sin límite.',
        cobertura: ['Internación completa', 'Consultas sin copago', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica', 'Dental + prótesis', 'Kinesio ilimitada', 'Mater Dei', 'Hospital Alemán', 'Sanatorio Otamendi'],
        copago: false,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'azul',
        nombre: 'Plan Azul',
        precio: 490333,
        descripcion: 'El plan más completo de Medicus. Reintegros máximos, cobertura de viaje a Europa (Schengen), implantes dentales cubiertos, cirugía estética para toda la familia y checkup ejecutivo anual gratuito.',
        cobertura: ['Internación', 'Consultas sin copago', 'Especialistas', 'Maternidad VIP', 'Salud mental', 'Óptica premium', 'Implantes dentales', 'Cirugía estética', 'Cobertura Europa Schengen', 'Checkup ejecutivo anual'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'avalian',
    nombre: 'Avalian',
    logo: '/logos/avalian.png',
    colorPrimario: '#0099D4',
    descripcion:
      'Avalian (ex ACA Salud, rebautizada en 2020) es parte del grupo cooperativo de La Segunda y ACA. No tiene sanatorios propios: informa una red de más de 100.000 prestadores (Hospital Alemán, CEMIC, Fleni, Instituto Fleming, ICBA, entre otros) y presencia en todo el país. Fuerte en cobertura digital, app propia y atención 24hs.',
    satisfaccion: 73,
    calidadCartilla: 3,
    profesionales: 100000,
    profesionalesFuente: 'https://avalian.com/empresas',
    sanatoriosPropios: 0,
    pros: [
      'Más de 100.000 prestadores en todo el país (según Avalian)',
      'Red de convenio con instituciones de primer nivel (Hospital Alemán, CEMIC, Fleni)',
      'Cobertura nacional en más de 24 provincias',
      'App Avalian con turnos, recetas y credencial digital',
      'Atención 24hs por telemedicina incluida en todos los planes',
    ],
    contras: [
      'No tiene sanatorios propios: depende de la red de convenio de terceros',
      'Red más acotada que OSDE en zonas del interior',
      'Planes básicos con copago en consultas',
      'Menor trayectoria de marca que Swiss Medical u OSDE',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'mar-del-plata', 'salta'],
    telefono: '0810-222-72583',
    web: 'avalian.com',
    // Planes reales de Avalian (23-sep-2026), reemplazan a Básico/Plus/Full/
    // Premium, que no existían. Familias de avalian.com/planes (Cerca,
    // Integral, Hoy, Superior, Selecta) con sus códigos AS. Cobertura: ítems
    // publicados por el cotizador oficial (compraonline.avalian.com, endpoint
    // /api/plans) y, para Cerca, la descripción de avalian.com/planes (no se
    // vende online). Precio: cuadro tarifario SSSalud, lista base "Avalian"
    // (lib/data/precios-oficiales.json lo pisa en cada actualización).
    planes: [
      {
        slug: 'as100',
        nombre: 'Plan Cerca AS100',
        precio: 288674,
        descripcion: 'Plan de entrada: cartilla de prestadores seleccionada por cercanía y servicios digitales (credencial digital, e-doc y app). Consultas con copago.',
        cobertura: ['Cartilla por cercanía', 'Credencial digital', 'Telemedicina (e-doc)', 'App Avalian'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'as204',
        nombre: 'Plan Integral AS204',
        precio: 356592,
        descripcion: 'Cobertura nacional con consultas con copago, internación sin copago en habitación compartida, 40% de descuento en farmacias y asistencia al viajero en Argentina y países limítrofes.',
        cobertura: ['Cobertura nacional', 'Internación sin copago', 'Habitación compartida', 'Urgencias 24 hs', '40% en farmacias', 'Odontología con copago', 'Asistencia al viajero limítrofes', 'Telemedicina (e-doc)'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'as200',
        nombre: 'Plan Integral AS200',
        precio: 392267,
        descripcion: 'Igual que el Integral AS204 pero con internación en habitación individual. Consultas con copago y 40% de descuento en farmacias.',
        cobertura: ['Cobertura nacional', 'Internación sin copago', 'Habitación individual', 'Urgencias 24 hs', '40% en farmacias', 'Odontología con copago', 'Asistencia al viajero limítrofes', 'Telemedicina (e-doc)'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'as200h',
        nombre: 'Plan Hoy AS200H',
        edadMinima: 18,
        edadMaxima: 35,
        precio: 392267,
        descripcion: 'Plan para personas de 18 a 35 años: la cobertura del Integral AS200 con los copagos de consultas bonificados los primeros 12 meses, por única vez.',
        cobertura: ['Para 18 a 35 años', 'Copagos bonificados 12 meses', 'Internación sin copago', 'Habitación individual', '40% en farmacias', 'Asistencia al viajero limítrofes', 'Telemedicina (e-doc)'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'as300',
        nombre: 'Plan Superior AS300',
        precio: 559614,
        descripcion: 'Consultas, consultas a domicilio y odontología sin copago, internación en habitación individual y asistencia al viajero internacional.',
        cobertura: ['Consultas sin copago', 'Internación sin copago', 'Habitación individual', 'Consultas a domicilio sin copago', '40% en farmacias', 'Odontología sin copago', 'Asistencia al viajero internacional', 'Telemedicina (e-doc)'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'as400',
        nombre: 'Plan Selecta AS400',
        precio: 782170,
        descripcion: 'El plan más completo con 50% de descuento en farmacias: sin copagos, reintegros, cirugías estéticas y asistencia al viajero internacional.',
        cobertura: ['Consultas sin copago', 'Internación sin copago', 'Habitación individual', 'Reintegros', '50% en farmacias', 'Odontología sin copago', 'Cirugías estéticas', 'Asistencia al viajero internacional'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'as500',
        nombre: 'Plan Selecta AS500',
        precio: 899432,
        descripcion: 'Igual que el Selecta AS400 pero con 75% de descuento en farmacias.',
        cobertura: ['Consultas sin copago', 'Internación sin copago', 'Habitación individual', 'Reintegros', '75% en farmacias', 'Odontología sin copago', 'Cirugías estéticas', 'Asistencia al viajero internacional'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'prevencion-salud',
    nombre: 'Prevención Salud',
    logo: '/logos/prevencion-salud.jpg',
    colorPrimario: '#0066A1',
    descripcion:
      'Prevención Salud es una prepaga de cobertura nacional con presencia en las principales ciudades argentinas. Destaca por su relación precio-calidad, atención personalizada y red de prestadores en todo el país. Planes accesibles para individuos, familias y monotributistas.',
    satisfaccion: 71,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'Buena relación precio-calidad en todas las categorías',
      'Cobertura nacional en 23 provincias',
      'Planes específicos para monotributistas y familias',
      'Atención personalizada y gestión de turnos ágil',
      'Descuentos en farmacias adheridas a nivel nacional',
    ],
    contras: [
      'Sin sanatorios propios',
      'Red menor que OSDE o Sancor',
      'App móvil con funciones limitadas',
      'Menor reconocimiento de marca que las prepagas más grandes',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'salta'],
    telefono: '0810-888-0010',
    web: 'prevencionsalud.com.ar',
    // Planes reales de Prevención Salud (23-sep-2026), reemplazan a Bronce/
    // Plata/Oro/Platino, que no existían. Descripciones de
    // prevencionsalud.com.ar/planes; precio: cuadro tarifario SSSalud (región
    // que incluye CABA). Prevención declara un único rango de 0 a 55 años:
    // mismo precio para cualquier edad hasta los 55.
    planes: [
      {
        slug: 'on-demand',
        nombre: 'Plan On Demand',
        precio: 409627,
        descripcion: 'Consultas y prácticas ambulatorias con copagos, cobertura nacional y en internaciones, prestadores según cartilla, habitación compartida y consultorio médico virtual.',
        cobertura: ['Cobertura nacional', 'Internación', 'Habitación compartida', 'Consultorio médico virtual', 'Copagos en ambulatorio'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'a1',
        nombre: 'Plan A1',
        precio: 755609,
        descripcion: 'Prestadores según cartilla, habitación compartida y consultorio médico virtual.',
        cobertura: ['Prestadores según cartilla', 'Habitación compartida', 'Consultorio médico virtual'],
        copago: false,
        redAbierta: false,
      },
      {
        slug: 'a2',
        nombre: 'Plan A2',
        precio: 901261,
        descripcion: 'Cartilla abierta con reintegros, habitación individual, programas preventivos y cobertura nacional e internacional.',
        cobertura: ['Cartilla abierta con reintegros', 'Habitación individual', 'Programas preventivos', 'Cobertura nacional e internacional'],
        copago: false,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'a4',
        nombre: 'Plan A4',
        precio: 1135628,
        descripcion: 'Cartilla con prestadores de mayor prestigio a nivel nacional, reintegros superadores y mayor cobertura en odontología, óptica, kinesiología y fisioterapia.',
        cobertura: ['Prestadores de mayor prestigio', 'Reintegros superadores', 'Odontología ampliada', 'Óptica ampliada', 'Kinesiología y fisioterapia'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'a5',
        nombre: 'Plan A5',
        precio: 1619107,
        descripcion: 'Habitación VIP en caso de internación, chequeo médico anual y cobertura nacional e internacional.',
        cobertura: ['Habitación VIP', 'Chequeo médico anual', 'Cobertura nacional e internacional', 'Reintegros'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'hospital-italiano',
    nombre: 'Plan de Salud Hospital Italiano',
    logo: '/logos/hospital-italiano.jpg',
    colorPrimario: '#003087',
    descripcion:
      'El Plan de Salud del Hospital Italiano es la prepaga propia de uno de los hospitales más prestigiosos de Argentina. Ofrece atención integrada en la red del Hospital Italiano de Buenos Aires, con centros ambulatorios propios en toda el AMBA y acceso a los mejores especialistas del país. Modelo de medicina interna con historia clínica unificada.',
    satisfaccion: 81,
    calidadCartilla: 3,
    sanatoriosPropios: 2,
    pros: [
      'Atención integrada en el Hospital Italiano de Buenos Aires (top 5 del país)',
      '2 sedes propias de alta complejidad (Almagro y San Justo) y 15 centros médicos ambulatorios, con historia clínica unificada',
      'Alta complejidad interna: trasplantes, oncología, neurología de primer nivel',
      'Medicina preventiva y gestión de crónicos incluidos',
    ],
    contras: [
      'Cobertura exclusiva en AMBA (sin red nacional)',
      'Sin cobertura fuera de Buenos Aires y alrededores',
      'Precios de entrada más altos que Premedic o Sancor',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'la-plata'],
    telefono: '4959-0200',
    web: 'hsitalianodesalud.com.ar',
    planes: [
      // Planes declarados ante la SSSalud (cuadro tarifario, región Buenos
      // Aires). Hasta el 13-oct-2026 el sitio mostraba "Plan A/B/C" con
      // precios sin fuente: no existen. El precio lo pisa precios-oficiales.json.
      {
        slug: 'vita',
        nombre: 'Plan Vita',
        precio: 190072,
        descripcion: 'Plan de salud propio del Hospital Italiano de Buenos Aires, con atención en sus sedes. Solo para quienes viven en CABA y el Gran Buenos Aires.',
        cobertura: ['Atención en las sedes del Hospital Italiano', 'Programa Médico Obligatorio (PMO)', 'Urgencias', 'Internación'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'magna',
        nombre: 'Plan Magna',
        precio: 265949,
        descripcion: 'El plan superior del Plan de Salud del Hospital Italiano, con atención en sus sedes. Solo para quienes viven en CABA y el Gran Buenos Aires.',
        cobertura: ['Atención en las sedes del Hospital Italiano', 'Programa Médico Obligatorio (PMO)', 'Urgencias', 'Internación'],
        copago: false,
        redAbierta: false,
      },
    ],
  },
  {
    slug: 'federada-salud',
    nombre: 'Federada Salud',
    logo: '/logos/federada-salud.png',
    colorPrimario: '#C0392B',
    descripcion:
      'Federada Salud es una de las prepagas más importantes del interior del país, con especial fortaleza en Córdoba, Santa Fe, Entre Ríos, La Rioja y San Juan. Se destaca por su cobertura regional extensa y su relación precio-calidad en el interior argentino.',
    satisfaccion: 74,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'Liderazgo en Córdoba, Santa Fe y Entre Ríos',
      'Presencia en 18 provincias — muy fuerte en el interior',
      'Buena relación precio-calidad para afiliados del interior',
      'Fuerte presencia en el interior del país',
      'Red de prestadores con foco en el interior del país',
    ],
    contras: [
      'Menor presencia en CABA y GBA que los grandes nacionales',
      'Sin sanatorios propios',
      'App móvil con funciones limitadas',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'salta'],
    telefono: '0800-888-3332',
    web: 'federadasalud.com.ar',
    planes: [
      {
        slug: 'gold-100',
        nombre: 'Plan Gold 100',
        precio: 195000,
        descripcion: 'El plan más accesible de Federada Salud. Cobertura PMO completa con red nacional y copago en consultas.',
        cobertura: ['Internación', 'Urgencias', 'Consultas con copago', 'Maternidad PMO', 'Salud mental básica'],
        copago: true,
        redAbierta: true,
      },
      {
        slug: 'gold-200',
        nombre: 'Plan Gold 200',
        precio: 274000,
        descripcion: 'Menor copago y mayor acceso a especialistas. Red extendida con excelente cobertura en el interior del país.',
        cobertura: ['Internación completa', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica básica'],
        copago: true,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'gold-300',
        nombre: 'Plan Gold 300',
        precio: 369000,
        descripcion: 'Sin copago en consultas y especialistas. Odontología, óptica y salud mental ampliada incluidos.',
        cobertura: ['Internación completa', 'Consultas sin copago', 'Especialistas sin copago', 'Maternidad', 'Salud mental 30 sesiones', 'Óptica', 'Dental básico'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'hominis',
    nombre: 'Hominis',
    logo: '/logos/hominis.jpg',
    colorPrimario: '#1B5E20',
    descripcion:
      'Hominis es una prepaga de Buenos Aires con más de 20 años en el mercado. Se destaca por su relación precio-calidad, atención personalizada y acceso a una red de prestadores de calidad en AMBA. Incluye Cam Doctor (videoconsulta médica) en todos sus planes.',
    satisfaccion: 76,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'Precio competitivo para AMBA — muy buena relación costo-beneficio',
      'Cam Doctor (videoconsulta) incluida en todos los planes',
      'Atención personalizada y trámites ágiles',
      'Acceso a Sanatorio Finochietto y clínicas de primer nivel en AMBA',
      '20+ años de trayectoria',
    ],
    contras: [
      'Cobertura limitada a AMBA y algunos municipios del Gran Buenos Aires',
      'Sin presencia en el interior del país',
      'Menor red de prestadores que OSDE o Swiss Medical',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: false,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: false,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'la-plata'],
    telefono: '0810-999-1950',
    web: 'hominis.com.ar',
    planes: [
      {
        slug: 'silver',
        nombre: 'Plan Silver',
        precio: 171000,
        descripcion: 'Plan de entrada con cobertura PMO completa en AMBA. Incluye Cam Doctor para videoconsultas médicas en menos de 10 minutos.',
        cobertura: ['Internación', 'Urgencias', 'Consultas con copago', 'Maternidad PMO', 'Cam Doctor', 'Salud mental básica'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'gold',
        nombre: 'Plan Gold',
        precio: 248000,
        descripcion: 'Acceso ampliado a especialistas y hospitales de primer nivel. Cam Doctor ilimitada, salud mental y óptica incluidos.',
        cobertura: ['Internación completa', 'Especialistas', 'Maternidad', 'Salud mental', 'Óptica básica', 'Cam Doctor ilimitada', 'Sanatorio Finochietto'],
        copago: true,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'platinum',
        nombre: 'Plan Platinum',
        precio: 334000,
        descripcion: 'Sin copago en consultas. Dental, ortodoncia hasta 18 años, habitación individual en internación y máxima cobertura en AMBA.',
        cobertura: ['Internación habitación individual', 'Consultas sin copago', 'Especialistas', 'Maternidad VIP', 'Salud mental 30 sesiones', 'Óptica', 'Dental + ortodoncia -18 años', 'Cam Doctor'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'galeno',
    nombre: 'Galeno',
    logo: '/logos/galeno.jpg',
    colorPrimario: '#005B9A',
    descripcion:
      'Galeno cuenta con los Sanatorios de la Trinidad, más de 80 sucursales de atención en todo el país y app para gestionar autorizaciones, reintegros y credencial. Ofrece el servicio de telemedicina "Llamando al Doctor" y "Guardia Inteligente".',
    satisfaccion: 74,
    calidadCartilla: 3,
    sanatoriosPropios: 8,
    pros: [
      'Red propia Sanatorios de la Trinidad (Palermo, Mitre, San Isidro, Quilmes, Ramos Mejía)',
      'Más de 80 sucursales de atención en todo el país (según Galeno)',
      'App Galeno: videoconsulta, receta digital, autorizaciones y reintegros',
      'Telemedicina "Llamando al Doctor" disponible 24/7',
      'Guardia Inteligente: emergencias con seguimiento en tiempo real',
    ],
    contras: [
      'Demoras en autorizaciones para procedimientos complejos',
      'Cobros adicionales (plus) frecuentes de algunos profesionales',
      'Cartilla más reducida en zonas del interior del país',
      'Precios sin aportes de obra social significativamente más altos',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'la-plata', 'mar-del-plata', 'salta', 'neuquen'],
    telefono: '0810-999-7828',
    web: 'galeno.com.ar',
    planes: [
      {
        slug: 'azul-200',
        nombre: 'Plan Azul 200',
        precio: 243415,
        descripcion: 'Plan de entrada accesible con prestaciones PMO completas. Sin reintegros fuera de red, acceso a Sanatorios de la Trinidad con copago en consultas.',
        cobertura: ['Internación', 'Urgencias 24hs', 'Consultas con copago', 'Maternidad PMO', 'Salud mental básica', 'Ortodoncia 5-8 años', 'Llamando al Doctor'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'azul-220',
        nombre: 'Plan Azul 220',
        precio: 267640,
        descripcion: 'Agrega reintegros por prestaciones fuera de red al Plan 200. Mayor flexibilidad para elegir prestadores.',
        cobertura: ['Internación', 'Urgencias 24hs', 'Consultas con copago', 'Maternidad', 'Salud mental', 'Reintegros fuera de red', 'Llamando al Doctor'],
        copago: true,
        redAbierta: true,
      },
      {
        slug: 'plata-300',
        nombre: 'Plan Plata 300',
        precio: 307804,
        descripcion: 'Mayor cantidad de prestadores disponibles respecto a los planes Azul. Sin reintegros pero con red ampliada y acceso a especialistas de primer nivel.',
        cobertura: ['Internación completa', 'Especialistas red ampliada', 'Maternidad', 'Salud mental 20 sesiones', 'Óptica', 'Dental', 'Llamando al Doctor'],
        copago: true,
        redAbierta: false,
        destacado: true,
      },
      {
        slug: 'plata-330',
        nombre: 'Plan Plata 330',
        precio: 344737,
        descripcion: 'Versión con reintegros del Plan 300. Combina la red Plata con la posibilidad de atenderse fuera de cartilla y obtener reintegros.',
        cobertura: ['Internación completa', 'Especialistas', 'Maternidad', 'Salud mental 20 sesiones', 'Óptica', 'Dental', 'Reintegros fuera de red'],
        copago: true,
        redAbierta: true,
      },
      {
        slug: 'oro-400',
        nombre: 'Plan Oro 400',
        precio: 395061,
        descripcion: 'Cartilla más completa y servicios diferenciales del segmento Oro. Sin copago en visitas domiciliarias, psicología con 30 sesiones.',
        cobertura: ['Internación sin límite', 'Consultas con copago reducido', 'Especialistas', 'Maternidad completa', 'Salud mental 30 sesiones', 'Óptica', 'Dental + ortodoncia', 'Visitas domiciliarias sin copago'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'oro-440',
        nombre: 'Plan Oro 440',
        precio: 458187,
        descripcion: 'La versión premium más elegida de Galeno. Reintegros + cartilla Oro, 36 sesiones de psicología, ortodoncia hasta 25 años y cobertura de cirugía estética.',
        cobertura: ['Internación sin límite', 'Especialistas', 'Maternidad VIP', 'Salud mental 36 sesiones', 'Óptica completa', 'Dental + ortodoncia -25 años', 'Cirugía estética', 'Reintegros ampliados'],
        copago: true,
        redAbierta: true,
      },
      {
        slug: 'oro-550',
        nombre: 'Plan Oro 550',
        precio: 692113,
        descripcion: 'El plan más completo y exclusivo de Galeno. Sin copago en consultas, máximos reintegros, habitación individual en internación y cobertura internacional.',
        cobertura: ['Internación habitación individual', 'Consultas sin copago', 'Especialistas VIP', 'Maternidad completa', 'Salud mental ilimitada', 'Óptica premium', 'Dental completo', 'Cobertura internacional', 'Cirugía estética'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
  {
    slug: 'luis-pasteur',
    nombre: 'Luis Pasteur',
    logo: '/logos/luis-pasteur.jpg',
    colorPrimario: '#006837',
    descripcion:
      'Luis Pasteur (OSLP) es una obra social fundada en 1975 que abrió sus puertas al público general. Con casi 50 años de trayectoria, ofrece 5 planes de salud con cobertura nacional, centros médicos propios en AMBA y 60% de descuento en farmacias. Se destaca por incluir consultas sin copago y dental completo desde el plan base.',
    satisfaccion: 78,
    calidadCartilla: 3,
    sanatoriosPropios: 0,
    pros: [
      'Plan N incluye consultas SIN copago — poco común en planes base',
      '60% de descuento en farmacias',
      'Odontología general completa desde el plan N',
      '6 centros médicos propios en AMBA (Congreso, Belgrano, Ramos Mejía, Pilar, Lomas de Zamora, Martínez)',
      'Cobertura nacional con casi 50 años de trayectoria',
    ],
    contras: [
      'Menor reconocimiento de marca que OSDE, Galeno o Swiss Medical',
      'Cartilla más acotada en zonas del interior del país',
      'Sin sanatorios propios (solo centros ambulatorios)',
      'Menor cantidad de opiniones disponibles en comparadores',
    ],
    caracteristicas: {
      appMovil: true,
      atencion24hs: true,
      coberturaNacional: true,
      odontologia: true,
      saludMental: true,
      maternidad: true,
      optica: true,
      farmacia: true,
    },
    ciudades: ['buenos-aires', 'cordoba', 'rosario', 'mendoza', 'tucuman', 'mar-del-plata'],
    telefono: '(011) 4370-1000',
    web: 'oslpasteur.com.ar',
    planes: [
      {
        slug: 'novo',
        nombre: 'Plan Novo',
        precio: 148000,
        descripcion: 'Plan de acceso inicial con PMO completo. Incluye salud mental básica, farmacia con 60% de descuento y atención de urgencias 24hs.',
        cobertura: ['Internación PMO', 'Urgencias 24hs', 'Consultas con copago', 'Salud mental básica', '60% descuento farmacias', 'Maternidad PMO'],
        copago: true,
        redAbierta: false,
      },
      {
        slug: 'n',
        nombre: 'Plan N',
        precio: 195000,
        descripcion: 'El plan más elegido de Luis Pasteur. Consultas sin copago, odontología general completa, óptica, ortodoncia y habitación individual en internación. Excelente relación precio-valor.',
        cobertura: ['Internación habitación individual', 'Consultas SIN copago', 'Estudios sin límite', 'Odontología general completa', 'Ortodoncia', 'Óptica', 'Maternidad completa', '60% descuento farmacias'],
        copago: false,
        redAbierta: true,
        destacado: true,
      },
      {
        slug: 'p',
        nombre: 'Plan P',
        precio: 258000,
        descripcion: 'Cartilla más amplia que el Plan N con mayores reintegros. Suma cirugía refractiva de ojos, prótesis odontológicas y prestadores de primer nivel.',
        cobertura: ['Internación habitación individual', 'Consultas sin copago', 'Odontología + prótesis', 'Ortodoncia', 'Óptica + cirugía refractiva', 'Salud mental', 'Reintegros ampliados', '60% descuento farmacias'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 's',
        nombre: 'Plan S',
        precio: 325000,
        descripcion: 'Plan para afiliados exigentes. Servicios y beneficios exclusivos, mayor cobertura de internación, asistencia al viajero y terapias alternativas.',
        cobertura: ['Internación VIP', 'Consultas sin copago', 'Odontología completa', 'Ortodoncia', 'Óptica premium', 'Salud mental ampliada', 'Asistencia al viajero', 'Terapias alternativas'],
        copago: false,
        redAbierta: true,
      },
      {
        slug: 'v',
        nombre: 'Plan V',
        precio: 430000,
        descripcion: 'El plan más completo de Luis Pasteur. Máxima calidad con altos reintegros, cobertura de acupuntura, botox, cirugía plástica, blanqueamiento dental y aparatos ortodónticos incoloros.',
        cobertura: ['Internación VIP', 'Consultas sin copago', 'Dental completo + blanqueamiento', 'Ortodoncia incolora', 'Óptica completa', 'Salud mental amplia', 'Acupuntura', 'Cirugía plástica', 'Homeopatía', 'Botox'],
        copago: false,
        redAbierta: true,
      },
    ],
  },
]

export function getPrepagaBySlug(slug: string): Prepaga | undefined {
  return prepagas.find((p) => p.slug === slug)
}

export function getPlanBySlug(prepagaSlug: string, planSlug: string) {
  const prepaga = getPrepagaBySlug(prepagaSlug)
  return prepaga?.planes.find((p) => p.slug === planSlug)
}

// Precios oficiales (23-sep-2026): los planes que cruzan sin ambigüedad con
// el cuadro tarifario que cada prepaga declara ante la SSSalud toman el precio
// de lib/data/precios-oficiales.json (lo genera scripts/cuadros-sssalud/
// generar.py: modalidad directa, CABA/AMBA, 30 años, IVA 10,5%). Pisa el
// valor manual del array de arriba; los planes sin cruce siguen con el manual.
for (const p of prepagas) {
  const oficiales = (preciosOficiales.precios as Record<string, Record<string, number>>)[p.slug]
  if (!oficiales) continue
  for (const pl of p.planes) {
    if (oficiales[pl.slug]) {
      pl.precio = oficiales[pl.slug]
      pl.fuentePrecio = 'sssalud'
    }
  }
}

// Sin fuente oficial → "Precio a cotizar" (Darío, 13-oct-2026: nada de
// precios sin fuente). El precio queda en Infinity: no se muestra
// (formatPrecio → "A cotizar"), va último al ordenar y no entra en los
// "desde". Para cargar uno, mapearlo en scripts/cuadros-sssalud/generar.py.
for (const p of prepagas) {
  for (const pl of p.planes) {
    if (pl.fuentePrecio !== 'sssalud') pl.precio = Number.POSITIVE_INFINITY
  }
}

/** ¿El plan tiene precio con fuente oficial? */
export const tienePrecio = (pl: { precio: number }) => Number.isFinite(pl.precio)

export const PRECIOS_FUENTE = preciosOficiales.fuente
export const PRECIOS_FUENTE_URL = preciosOficiales.fuenteUrl

// Mes de los precios: el del último cuadro oficial aplicado — así se
// actualiza solo cuando se regeneran los precios cada 15 días.
export const PRECIO_ACTUALIZADO = preciosOficiales.periodoTexto
export const PRECIO_REFERENCIA = '30 años, contratación individual'

// Mes del cuadro oficial de CADA prepaga (3-dic-2026). No todas publican en el mismo mes: Avalian y Premedic están
// en septiembre y Medifé en octubre mientras el resto está en noviembre, y rotular todo con el mes global ("Noviembre
// 2026") le ponía una fecha equivocada a esos precios. Para las que están al día da lo mismo que PRECIO_ACTUALIZADO.
const MESES_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export function periodoTextoDe(slug: string): string {
  const n = (preciosOficiales.periodoPorPrepaga as Record<string, number> | undefined)?.[slug]
  if (!n) return PRECIO_ACTUALIZADO
  const mes = MESES_ES[(n % 100) - 1]
  return mes ? `${mes} ${Math.floor(n / 100)}` : PRECIO_ACTUALIZADO
}
/** true si el cuadro de esa prepaga es de un mes anterior al global (hay que aclararlo en comparaciones entre marcas). */
export const periodoAtrasado = (slug: string) => periodoTextoDe(slug) !== PRECIO_ACTUALIZADO

// Versión en inglés de PRECIO_ACTUALIZADO para el silo /en/* — se deriva del
// mismo valor de arriba en vez de mantenerlo a mano aparte, así nunca queda
// desincronizado cuando se actualiza el precio cada mes.
const MESES_EN: Record<string, string> = {
  enero: 'January', febrero: 'February', marzo: 'March', abril: 'April',
  mayo: 'May', junio: 'June', julio: 'July', agosto: 'August',
  septiembre: 'September', octubre: 'October', noviembre: 'November', diciembre: 'December',
}
export const PRECIO_ACTUALIZADO_EN = PRECIO_ACTUALIZADO.replace(
  /^(\p{L}+)/u,
  (mes) => MESES_EN[mes.toLowerCase()] ?? mes,
)

// Ídem para /ru/* y /zh/* (auditoría SEO 24-sep-2026): usaban la versión en
// inglés y los títulos en ruso/chino decían "(September 2026)".
const MESES_ORDEN = Object.keys(MESES_EN)
const MESES_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const [mesActualizado, anioActualizado] = PRECIO_ACTUALIZADO.toLowerCase().split(/\s+/)
const MES_INDICE = MESES_ORDEN.indexOf(mesActualizado)
export const PRECIO_ACTUALIZADO_RU = MES_INDICE >= 0 ? `${MESES_RU[MES_INDICE]} ${anioActualizado}` : PRECIO_ACTUALIZADO_EN
export const PRECIO_ACTUALIZADO_ZH = MES_INDICE >= 0 ? `${anioActualizado}年${MES_INDICE + 1}月` : PRECIO_ACTUALIZADO_EN
// Ídem para /pt/* (26-nov-2026): "novembro de 2026"
const MESES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const PRECIO_ACTUALIZADO_PT = MES_INDICE >= 0 ? `${MESES_PT[MES_INDICE]} de ${anioActualizado}` : PRECIO_ACTUALIZADO_EN

// Nivel de precio: posición relativa de un plan dentro de la distribución de
// precios de todo el sitio, sin exponer el monto. Reemplaza a formatPrecio()
// en toda superficie pública que asocie precio a una marca puntual (las
// prepagas no permiten publicar esa combinación) — el monto real sigue
// existiendo para ordenar/filtrar puertas adentro, solo deja de renderizarse.
export type NivelPrecio = 'economico' | 'medio' | 'premium' | 'a-cotizar'

const TODOS_LOS_PRECIOS = prepagas
  .flatMap((p) => p.planes.map((pl) => pl.precio))
  .filter((n) => Number.isFinite(n))
  .sort((a, b) => a - b)

export function nivelPrecio(precio: number): NivelPrecio {
  if (!Number.isFinite(precio)) return 'a-cotizar'
  let i = 0
  while (i < TODOS_LOS_PRECIOS.length && TODOS_LOS_PRECIOS[i] < precio) i++
  const pct = i / TODOS_LOS_PRECIOS.length
  if (pct < 0.33) return 'economico'
  if (pct < 0.66) return 'medio'
  return 'premium'
}
