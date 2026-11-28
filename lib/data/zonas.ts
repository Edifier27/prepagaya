// Fuente única del silo SEO local: alimenta los hubs provinciales, rankings,
// páginas prepaga×zona, localidades Y el filtro por zona del cotizador.
// Regla de contenido: nada inventado — lo no verificado se marca y la página
// lo comunica como "sujeto a cotización". Investigación: docs/seo-local/fase1-dataset.json

export interface PrepagaZona {
  slug: string
  nombre: string
  // true = existe /prepagas/[slug] con planes y precios en lib/data/prepagas.ts
  enSitio: boolean
  fuerza: 'fuerte' | 'media' | 'marginal'
  resumen: string
  cartillaLocal: string[]
  verificado: boolean
  /** Si está, la prepaga solo tiene página en estas localidades de la
   *  provincia (ej. Hospital Italiano: solo GBA, 13-oct-2026). */
  soloLocalidades?: string[]
}

// Localidades de GBA en la provincia de Buenos Aires (sin La Plata ni el
// interior): para las prepagas que solo cubren el AMBA.
const LOCALIDADES_GBA = ['zona-norte', 'san-isidro', 'vicente-lopez', 'tigre-san-fernando', 'pilar', 'san-miguel', 'escobar', 'zona-sur', 'lomas-de-zamora', 'banfield', 'temperley', 'quilmes', 'berazategui', 'florencio-varela', 'adrogue', 'monte-grande', 'avellaneda-lanus', 'zona-oeste', 'moron', 'ramos-mejia-san-justo', 'isidro-casanova', 'ituzaingo-merlo']

export interface LocalidadZona {
  slug: string
  nombre: string
  descripcion: string
  prestadores: string[]
}

export interface ProvinciaSEO {
  slug: string
  nombre: string
  // key de ZONA_PREPAGAS del cotizador (deep-link /comparador?zona=)
  zonaKey: string
  capitalNombre: string
  descripcion: string
  rankingIntro: string
  prepagas: PrepagaZona[]
  localidades: LocalidadZona[]
  prestadoresClave: string[]
  // slug: ficha completa en /obras-sociales/[slug], cuando existe
  obraSocialProvincial?: { sigla: string; nombre: string; nota: string; slug?: string }
  faq: { q: string; a: string }[]
  fechaVerificacion: string
}

export const provinciasSEO: ProvinciaSEO[] = [
  {
    slug: 'cordoba',
    nombre: 'Córdoba',
    zonaKey: 'cordoba',
    capitalNombre: 'Córdoba capital',
    descripcion:
      'Córdoba es el segundo mercado de medicina privada del país y el que más competencia regional tiene: además de las prepagas nacionales, acá pesan fuerte las empresas nacidas en el interior como Avalian, Sancor Salud, Federada y la cordobesa Nobis. La provincia tiene una red sanatorial de primer nivel encabezada por el Hospital Privado Universitario, el Sanatorio Allende y la Clínica Universitaria Reina Fabiola, y una particularidad: la cobertura en el interior provincial (Río Cuarto, Villa María, San Francisco) puede ser muy distinta a la de capital, así que conviene verificar la cartilla de tu ciudad antes de decidir.',
    rankingIntro:
      'Este ranking pondera la cartilla efectiva en la provincia de Córdoba (capital e interior), la red de sanatorios locales y el precio. Una prepaga grande a nivel nacional pero con pocos prestadores cordobeses no puede estar arriba.',
    prepagas: [
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Presencia consolidada en Córdoba capital con cartilla urbana amplia y acceso a los principales sanatorios privados de la ciudad. Es la opción premium más elegida junto a OSDE en el mercado cordobés.',
        cartillaLocal: ['Cartilla en Córdoba capital con los principales sanatorios privados', 'Centros de diagnóstico asociados en la ciudad', 'Menor densidad de prestadores en el interior provincial'],
      },
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Nacida en Sunchales, es una de las redes más fuertes del centro del país. En Córdoba capital tiene algo que ninguna nacional puede igualar: su propio Centro Médico Vitus (Cerro de las Rosas), con 30+ especialidades y chequeos preventivos con resultados el mismo día. También tiene cartilla en el interior productivo (Villa María, San Francisco, Río Cuarto), donde muchas nacionales flaquean.',
        cartillaLocal: ['Centro Médico Vitus propio en Cerro de las Rosas, Córdoba capital', 'Farmavitus y Óptica Vitus: farmacia y óptica propias con descuentos exclusivos', 'Cartilla provincial publicada por provincia (PDF oficial)', 'Fuerte presencia en el interior productivo cordobés'],
      },
      {
        slug: 'nobis', nombre: 'Nobis Salud', enSitio: false, fuerza: 'fuerte', verificado: true,
        resumen: 'La prepaga cordobesa por definición: centros médicos propios en Córdoba capital y acceso a las principales clínicas y sanatorios de la ciudad. Desde Córdoba se expandió a otras 7 provincias del norte y centro. Planes B200, N200, N400 y N500.',
        cartillaLocal: ['Centros médicos propios en Córdoba capital', 'Acceso a las principales clínicas y sanatorios cordobeses', '20+ sucursales de atención en 8 provincias'],
      },
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La filial Córdoba de OSDE mantiene la red más amplia del segmento premium, con cobertura en el Hospital Privado Universitario y los grandes sanatorios de capital. Es la referencia de cartilla abierta en la provincia.',
        cartillaLocal: ['Filial propia en Córdoba', 'Cobertura en los sanatorios de mayor complejidad de capital', 'Red premium también en ciudades del interior'],
      },
      {
        slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'De origen cooperativo (ex ACA Salud) y con ADN de interior: declara acceso a cerca del 80% de los prestadores del país y presencia en todas las ciudades importantes de Córdoba. Muy competitiva en precio para familias del interior.',
        cartillaLocal: ['Presencia en Córdoba capital y ciudades del interior', 'Red cooperativa con fuerte llegada rural', 'Buena relación precio/cartilla en la provincia'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La prepaga del grupo Sancor Seguros replica en Córdoba su fórmula de interior: red nacional con presencia notable fuera de las capitales y planes accesibles con cobertura nacional (plan A1).',
        cartillaLocal: ['Oficinas comerciales en la provincia', 'Red de prestadores en capital e interior', 'Respaldo del grupo Sancor Seguros'],
      },
      {
        slug: 'federada-salud', nombre: 'Federada Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Santafesina, con más de 200 puntos de atención y más de 200.000 prestadores según Sancor Salud, históricamente fuerte en Córdoba y todo el centro. Es una de las opciones más sólidas si vivís en el interior provincial.',
        cartillaLocal: ['Agencias de atención en la provincia', 'Red de 60.000+ profesionales a nivel país', 'Cobertura consolidada en el corredor Córdoba–Santa Fe'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Tiene sucursal propia en Córdoba capital (Mariano Fragueiro 142) y cobertura nacional en todos sus planes. Tené en cuenta que sus sanatorios propios (Trinidad) están en Buenos Aires: en Córdoba atendés por cartilla de convenio.',
        cartillaLocal: ['Sucursal Córdoba: Mariano Fragueiro 142', 'Cobertura nacional por convenios (sin sanatorios propios en la provincia)', 'Farmacias con descuentos de hasta 70%'],
      },
      {
        slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con buena relación precio-calidad. Su densidad de cartilla en Córdoba es menor que la de las regionales fuertes; para el interior provincial conviene verificar prestadores al cotizar.',
        cartillaLocal: ['Cobertura nacional declarada', 'Cartilla cordobesa sujeta a verificación al cotizar'],
      },
      {
        slug: 'premedic', nombre: 'Premedic', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'La prepaga más económica del mercado también cotiza en Córdoba capital: es de las pocas opciones de entrada realmente baratas disponibles en la provincia, con red odontológica propia (Smile Group) como diferencial. Buena alternativa para monotributistas y jóvenes que buscan cobertura básica sin pagar de más.',
        cartillaLocal: ['Cobertura declarada en Córdoba capital', 'Smile Group: red odontológica propia con descuentos', 'El plan de entrada más económico disponible en la provincia'],
      },
      {
        slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'marginal', verificado: true,
        resumen: 'Sus centros médicos propios están en CABA, GBA, Mar del Plata, Mendoza, Neuquén, Rosario y Bariloche — en Córdoba no tiene sede propia, así que la atención es por cartilla de convenio. Igual cotiza para la provincia; conviene revisar qué sanatorios cordobeses incluye antes de contratar.',
        cartillaLocal: ['Sin centro médico propio en Córdoba (atención por convenio)', 'Cobertura nacional declarada en todos sus planes'],
      },
    ],
    localidades: [
      {
        slug: 'cordoba-capital', nombre: 'Córdoba capital',
        descripcion: 'Capital concentra la red privada más densa de la provincia: Hospital Privado Universitario, Sanatorio Allende (Nueva Córdoba y Cerro), Clínica Universitaria Reina Fabiola y Sanatorio del Salvador. Acá compiten todas: nacionales premium (OSDE, Swiss Medical, Galeno) y regionales (Nobis con centros propios, Avalian, Sancor, Federada, Prevención).',
        prestadores: ['Hospital Privado Universitario de Córdoba', 'Sanatorio Allende', 'Clínica Universitaria Reina Fabiola', 'Sanatorio del Salvador'],
      },
      {
        slug: 'rio-cuarto', nombre: 'Río Cuarto',
        descripcion: 'Segunda ciudad de la provincia y cabecera del sur cordobés. Acá el mapa cambia: las regionales del interior (Sancor Salud, Federada, Avalian, Prevención) tienen cartillas más profundas que varias nacionales premium. Antes de contratar, verificá qué sanatorios locales incluye tu plan.',
        prestadores: ['Instituto Médico Río Cuarto', 'Clínica Regional del Sud', 'Sanatorio Privado Río Cuarto'],
      },
      {
        slug: 'villa-carlos-paz', nombre: 'Villa Carlos Paz',
        descripcion: 'La ciudad turística del Valle de Punilla suma población estable año a año. La mayoría de los afiliados combina atención local para consultas con derivación a Córdoba capital (a 36 km) para alta complejidad — un factor clave al elegir prepaga: mirá la cartilla de capital, no solo la local.',
        prestadores: ['Clínica Privada San Antonio', 'Sanatorio Privado San José'],
      },
      {
        slug: 'villa-maria', nombre: 'Villa María',
        descripcion: 'Polo agroindustrial del centro-este cordobés donde las prepagas de origen cooperativo y regional (Sancor Salud, Federada, Avalian) son históricamente fuertes. Las nacionales premium cubren, pero con redes más chicas que en capital.',
        prestadores: ['Clínica de Especialidades (Villa María)', 'Sanatorio de la Cañada'],
      },
    ],
    prestadoresClave: ['Hospital Privado Universitario de Córdoba', 'Sanatorio Allende', 'Clínica Universitaria Reina Fabiola', 'Sanatorio del Salvador'],
    obraSocialProvincial: {
      sigla: 'APROSS',
      nombre: 'Administración Provincial del Seguro de Salud',
      nota: 'Es la obra social de los empleados públicos de la provincia de Córdoba: no se puede contratar de forma voluntaria. Si tenés APROSS y buscás más cobertura, podés complementar con una prepaga.',
      slug: 'apross',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Córdoba?', a: 'Depende de dónde vivas y qué priorices. En Córdoba capital, Swiss Medical y OSDE tienen las cartillas premium más completas; Nobis (cordobesa) suma centros propios; y en el interior provincial las regionales como Sancor Salud, Federada y Avalian suelen tener mejor cartilla efectiva que las nacionales. Nuestro ranking pondera cartilla local y precio.' },
      { q: '¿Qué prepagas tienen cartilla en el interior de Córdoba?', a: 'Sancor Salud, Federada Salud, Avalian y Prevención Salud son las de mayor presencia en ciudades como Río Cuarto, Villa María y San Francisco. Las premium nacionales cubren el interior pero con redes más acotadas que en capital.' },
      { q: 'Tengo APROSS, ¿puedo contratar una prepaga igual?', a: 'Sí. APROSS es la obra social de los empleados públicos cordobeses y no se elige voluntariamente, pero podés contratar una prepaga en paralelo para acceder a cartilla privada. Muchos afiliados lo hacen para internación y especialistas.' },
      { q: '¿Cuánto cuesta una prepaga en Córdoba?', a: 'Depende de la prepaga, el plan y tu edad. Swiss Medical y OSDE declaran ante la Superintendencia una lista de precios para Córdoba o el interior distinta de la de CABA (en Swiss Medical, más baja), y Federada Salud tiene planes propios para Córdoba. En esta página ves el precio de lista oficial de cada prepaga para una persona de 30 años en Córdoba; cotizá con las edades de tu grupo y te pasamos el precio con descuentos.' },
      { q: '¿Cuál es la prepaga más barata en Córdoba?', a: 'Premedic es, en general, la opción más económica con cobertura declarada en Córdoba capital: su plan de entrada arranca bien por debajo del promedio del mercado. Sancor Salud y Avalian también tienen planes accesibles con buena cartilla local. Si sos joven y sano y buscás bajar la cuota, empezá comparando estas tres.' },
      { q: '¿Qué prepaga conviene si soy monotributista en Córdoba capital?', a: 'Como monotributista podés usar tus aportes de obra social para pagar parte de la cuota de una prepaga por derivación. En Córdoba, Sancor Salud, Avalian y Prevención Salud suelen tener los planes de entrada más convenientes para esa combinación; Premedic es la opción más barata si preferís pagar la cuota completa sin derivación. Cotizá con tu edad para ver el descuento real por aportes.' },
    ],
    fechaVerificacion: '2026-07-14',
  },
  {
    slug: 'salta',
    nombre: 'Salta',
    zonaKey: 'salta',
    capitalNombre: 'Salta capital',
    descripcion:
      'En Salta el mercado de la medicina privada tiene un jugador propio que las comparativas nacionales suelen ignorar: Boreal Salud, la prepaga del NOA, con cartilla salteña publicada y centros médicos propios en la región. Conviven con ella las nacionales (OSDE, Swiss Medical, Galeno) y las regionales del interior (Sancor Salud, Prevención). La red privada de la capital está encabezada por el Sanatorio El Carmen, la Clínica Güemes, el Sanatorio San Roque y la Clínica Urkupiña.',
    rankingIntro:
      'Ranking según cartilla efectiva en la provincia de Salta: acá pesa tener prestadores reales en la capital y el interior (Orán, Tartagal, Metán), no el tamaño nacional de la empresa.',
    prepagas: [
      {
        slug: 'boreal', nombre: 'Boreal Salud', enSitio: false, fuerza: 'fuerte', verificado: true,
        resumen: 'La prepaga del norte argentino: más de 30 sucursales en NOA/NEA y 260.000 beneficiarios, con cartilla específica de Salta publicada oficialmente. Centros médicos propios, telemedicina, urgencias 24 hs e internación al 100%. Para quien vive en Salta, es la referencia local a comparar antes que cualquier nacional.',
        cartillaLocal: ['Cartilla de Salta publicada (PDF oficial en borealsalud.com.ar)', 'Centros médicos propios en la región NOA', 'Urgencias 24 hs y telemedicina incluidas'],
      },
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Tiene sanatorio propio en la ciudad: Altos de Salta (Laprida 145), inaugurado por Swiss Medical Group en 2017 con una inversión de USD 50 millones, 120 camas y alta complejidad (terapia intensiva, neonatología, diagnóstico por imágenes de última generación). Es el único caso de un jugador premium nacional con infraestructura propia de alta complejidad en la provincia.',
        cartillaLocal: ['Sanatorio propio: Altos de Salta (Laprida 145)', '120 camas, terapia intensiva y neonatología', 'Centro de diagnóstico por imágenes propio (resonancia, tomografía)'],
      },
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La filial Salta de OSDE ofrece la cartilla abierta más reconocida del segmento premium en la provincia, con acceso a los principales sanatorios privados de la capital.',
        cartillaLocal: ['Filial propia en Salta', 'Acceso a los principales sanatorios privados de la capital'],
      },
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Publica cartilla provincial específica y mantiene una red sólida en el NOA. Para grupos familiares del interior salteño suele ser de las opciones con mejor relación cartilla/precio.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Red consolidada en el NOA'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Del grupo Sancor Seguros, con presencia notable en el interior del país. En Salta compite en el segmento accesible con cobertura nacional incluida.',
        cartillaLocal: ['Oficinas en la región', 'Plan A1 con cobertura nacional'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Sucursal propia en Salta capital (España 414) y cobertura nacional en todos los planes. Sus sanatorios propios están en Buenos Aires, así que en Salta la atención es por cartilla de convenio.',
        cartillaLocal: ['Sucursal Salta: España 414', 'Cobertura por convenios locales'],
      },
      {
        slug: 'nobis', nombre: 'Nobis Salud', enSitio: false, fuerza: 'media', verificado: true,
        resumen: 'La cordobesa Nobis abrió sucursal en Salta como parte de su expansión por el norte. Cartilla en crecimiento: vale cotizarla como alternativa accesible frente a las nacionales.',
        cartillaLocal: ['Sucursal de atención en Salta', 'Red en expansión en el NOA'],
      },
      {
        slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Red nacional con más de 50 sucursales en el país. Su presencia en Salta es menor que la de Boreal o las regionales del centro; conviene verificar qué sanatorios salteños incluye tu plan antes de contratar.',
        cartillaLocal: ['Cobertura nacional declarada', 'Cartilla salteña sujeta a verificación al cotizar'],
      },
    ],
    localidades: [
      {
        slug: 'salta-capital', nombre: 'Salta capital',
        descripcion: 'La capital concentra la red privada provincial: Sanatorio El Carmen, Clínica Güemes, Sanatorio San Roque, Clínica Urkupiña, Sanatorio Modelo, el Hospital Santa Clara de Asís y el Sanatorio Altos de Salta (de Swiss Medical Group, alta complejidad). Acá Boreal juega de local y las nacionales premium tienen sus cartillas más completas de la provincia.',
        prestadores: ['Sanatorio El Carmen', 'Clínica Güemes', 'Sanatorio San Roque', 'Clínica Urkupiña', 'Sanatorio Modelo', 'Hospital Santa Clara de Asís', 'Sanatorio Altos de Salta'],
      },
      {
        slug: 'oran', nombre: 'San Ramón de la Nueva Orán',
        descripcion: 'Cabecera del norte salteño, a 270 km de la capital. La cobertura efectiva acá es el filtro decisivo: las regionales del NOA (Boreal, Sancor) tienen presencia real, mientras que varias nacionales premium derivan la alta complejidad a Salta capital.',
        prestadores: [],
      },
      {
        slug: 'tartagal', nombre: 'Tartagal',
        descripcion: 'Centro del departamento San Martín, zona de actividad hidrocarburífera. Igual que en Orán, conviene priorizar prepagas con cartilla local real (Boreal, Sancor Salud) y verificar derivaciones a capital para internación compleja.',
        prestadores: [],
      },
    ],
    prestadoresClave: ['Sanatorio El Carmen', 'Clínica Güemes', 'Sanatorio San Roque', 'Clínica Urkupiña', 'Sanatorio Modelo', 'Hospital Santa Clara de Asís', 'Sanatorio Altos de Salta'],
    obraSocialProvincial: {
      sigla: 'IPS Salta',
      nombre: 'Instituto Provincial de Salud de Salta',
      nota: 'La obra social provincial con mayor cobertura de Salta (empleados públicos provinciales); no es de contratación voluntaria. En diciembre de 2025 firmó un convenio con las clínicas privadas de ACLISASA para atención de guardia sin copagos. Si tenés IPS y buscás cartilla privada completa, podés complementar con una prepaga.',
      slug: 'ips-salta',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Salta?', a: 'Para cartilla local, Boreal Salud es la referencia regional del NOA con red propia en Salta. Swiss Medical tiene sanatorio propio de alta complejidad (Altos de Salta, 120 camas), lo que la pone al nivel de OSDE en el segmento premium. Sancor Salud y Prevención destacan en relación precio/cartilla, especialmente fuera de la capital.' },
      { q: '¿Boreal Salud es buena opción en Salta?', a: 'Es la prepaga con más presencia regional del NOA: 30+ sucursales, 260.000 beneficiarios, cartilla salteña publicada, centros propios, urgencias 24 hs y telemedicina. Para residentes de Salta suele ser la primera a cotizar y comparar contra las nacionales.' },
      { q: '¿Swiss Medical tiene sanatorio propio en Salta?', a: 'Sí. Swiss Medical Group inauguró en 2017 el Sanatorio Altos de Salta (Laprida 145), con una inversión de USD 50 millones: 120 camas, terapia intensiva, neonatología y diagnóstico por imágenes de alta complejidad. Es el único caso de un jugador premium nacional con sanatorio propio en la provincia.' },
      { q: 'Tengo IPS Salta, ¿puedo sumar una prepaga?', a: 'Sí. IPS es la obra social provincial y no se puede elegir voluntariamente, pero muchos afiliados contratan además una prepaga para acceder a sanatorios privados sin restricciones. Desde el convenio IPS–ACLISASA (dic. 2025) la guardia privada mejoró, pero la cartilla completa sigue siendo terreno de las prepagas.' },
      { q: '¿Qué sanatorios privados hay en Salta capital?', a: 'Los principales son el Sanatorio El Carmen, la Clínica Güemes, el Sanatorio San Roque, la Clínica Urkupiña, el Sanatorio Modelo, el Hospital Santa Clara de Asís y el Sanatorio Altos de Salta (Swiss Medical). Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
    ],
    fechaVerificacion: '2026-08-08',
  },
  {
    slug: 'neuquen',
    nombre: 'Neuquén',
    zonaKey: 'neuquen',
    capitalNombre: 'Neuquén capital',
    descripcion:
      'Neuquén es el mercado de medicina privada que más creció en la Patagonia, empujado por Vaca Muerta y los salarios del sector energético. Swiss Medical tiene centro médico propio en la capital, OSDE es históricamente fuerte en la región y Sancor Salud publica cartilla provincial específica. La red privada local incluye al Sanatorio San Carlos y la Clínica Pasteur, con derivaciones frecuentes al Alto Valle rionegrino (Cipolletti, General Roca) — un dato clave: mirá la cartilla de las dos provincias.',
    rankingIntro:
      'Ranking según cartilla efectiva en la provincia de Neuquén y el corredor del Alto Valle. En una zona con alta demanda y red privada acotada, tener prestadores reales acá vale más que el tamaño nacional.',
    prepagas: [
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Centro médico propio en Neuquén capital (Fotheringham 155) más dos puntos de atención (Av. Argentina 376 y Diagonal 25 de Mayo 160). Para el perfil de ingresos altos del sector energético, es una de las referencias premium locales.',
        cartillaLocal: ['Centro médico propio: Fotheringham 155', 'Sucursales: Av. Argentina 376 y Diag. 25 de Mayo 160', 'Cartilla premium en capital y Alto Valle'],
      },
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Filial propia y décadas de presencia patagónica: OSDE es la cartilla abierta más buscada por las familias del sector petrolero y profesional de Neuquén, con red en capital y derivaciones fluidas al Alto Valle.',
        cartillaLocal: ['Filial Neuquén', 'Red consolidada en capital y Alto Valle', 'Cobertura de derivaciones de alta complejidad'],
      },
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Publica cartilla específica de la provincia de Neuquén (documento oficial) y mantiene red en las principales ciudades. Es de las opciones más equilibradas en precio/cartilla para grupos familiares de la zona.',
        cartillaLocal: ['Cartilla provincial Neuquén publicada (PDF oficial)', 'Red en Neuquén capital y ciudades del interior'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Sucursal propia en Neuquén capital (Santa Fe y Diagonal España) y otra en Bariloche. Cobertura nacional por convenio: sus sanatorios propios (Trinidad) están en Buenos Aires.',
        cartillaLocal: ['Sucursal Neuquén: Santa Fe y Diagonal España', 'Sucursal cercana en Bariloche', 'Atención por cartilla de convenio'],
      },
      {
        slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Es la otra premium con centro médico propio en Neuquén, algo que muy pocas prepagas ofrecen en la Patagonia. Junto a Swiss Medical, es la opción a comparar si el sector energético es tu perfil y buscás atención propia en capital.',
        cartillaLocal: ['Centro médico propio en Neuquén capital'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con foco en el interior. En Neuquén es una alternativa accesible frente a las premium; la densidad exacta de su cartilla local conviene confirmarla al cotizar.',
        cartillaLocal: ['Cobertura nacional declarada', 'Cartilla neuquina sujeta a verificación al cotizar'],
      },
      {
        slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'La cooperativa con llegada de interior también opera en la Patagonia norte. Compite en precio; su cartilla local es más acotada que la de Swiss/OSDE, verificala según tu ciudad.',
        cartillaLocal: ['Presencia declarada en la región', 'Cartilla sujeta a verificación al cotizar'],
      },
      {
        slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Cobertura nacional con buena relación precio-calidad. En Neuquén su red es razonable en capital; para el interior provincial (Cutral Có, Zapala, San Martín de los Andes) verificá prestadores antes de contratar.',
        cartillaLocal: ['Cobertura nacional declarada', 'Verificar cartilla en ciudades del interior neuquino'],
      },
    ],
    localidades: [
      {
        slug: 'neuquen-capital', nombre: 'Neuquén capital',
        descripcion: 'El principal polo de salud privada de la Patagonia norte: Sanatorio San Carlos, Clínica Pasteur y el centro médico propio de Swiss Medical. La demanda creció fuerte con Vaca Muerta, así que los turnos con especialistas premium se valoran tanto como el precio.',
        prestadores: ['Sanatorio San Carlos', 'Clínica Pasteur'],
      },
      {
        slug: 'cutral-co', nombre: 'Cutral Có – Plaza Huincul',
        descripcion: 'El corazón petrolero histórico de la provincia. La mayoría de los trabajadores tiene cobertura por convenio (OSPEPRI u otras del sector) y complementa con prepaga para la familia; la alta complejidad deriva a Neuquén capital, a 100 km.',
        prestadores: ['Cardio Sur', 'CEM (Cutral Có)'],
      },
      {
        slug: 'san-martin-de-los-andes', nombre: 'San Martín de los Andes',
        descripcion: 'Destino cordillerano con población estable creciente. La atención local cubre consultas y urgencias; la alta complejidad deriva a Neuquén capital o Bariloche. Al elegir prepaga, pesá la cartilla de esas dos ciudades además de la local.',
        prestadores: ['Centro Médico Roca', 'Centro Médico del Sur'],
      },
    ],
    prestadoresClave: ['Sanatorio San Carlos', 'Clínica Pasteur'],
    obraSocialProvincial: {
      sigla: 'ISSN',
      nombre: 'Instituto de Seguridad Social del Neuquén',
      nota: 'La obra social de los empleados públicos provinciales y municipales de Neuquén (creada por ley provincial 611 en 1970); no es de contratación voluntaria. Junto a OSPEPRI (petroleros privados) y OSECAC concentra la mayor cantidad de afiliados de la provincia. Se puede complementar con una prepaga.',
      slug: 'issn',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Neuquén?', a: 'Swiss Medical es la única premium con centro médico propio en la capital y OSDE tiene la red abierta más consolidada de la región. Sancor Salud, con cartilla provincial publicada, es la alternativa regional más equilibrada en precio. El ranking completo pondera cartilla local y precio.' },
      { q: '¿Qué cobertura conviene si trabajo en Vaca Muerta?', a: 'La mayoría de los trabajadores petroleros ya tiene obra social de convenio (como OSPEPRI). Lo habitual es complementarla con una prepaga para el grupo familiar, priorizando cartilla en Neuquén capital y Añelo/Alto Valle, y urgencias 24 hs.' },
      { q: 'Tengo ISSN, ¿puedo contratar una prepaga?', a: 'Sí. El ISSN es la obra social de los empleados públicos neuquinos y no se elige voluntariamente, pero podés contratar una prepaga en paralelo para acceder a la red privada (Sanatorio San Carlos, Clínica Pasteur y derivaciones al Alto Valle).' },
      { q: '¿Las prepagas cubren derivaciones a Río Negro?', a: 'Las principales (Swiss Medical, OSDE, Sancor, Galeno) tienen cartilla en el corredor Neuquén–Cipolletti–General Roca, donde la red privada funciona de forma integrada. Verificá que tu plan incluya prestadores de ambas provincias: es el punto que más diferencia a los planes en esta zona.' },
    ],
    fechaVerificacion: '2026-07-14',
  },
  {
    slug: 'santa-fe',
    nombre: 'Santa Fe',
    zonaKey: 'santa-fe',
    capitalNombre: 'Rosario y Santa Fe capital',
    descripcion:
      'Santa Fe es la cuna de la medicina prepaga del interior: acá nacieron Sancor Salud y Prevención Salud (Sunchales), Federada Salud (Rosario) y Jerárquicos Salud (Santa Fe capital). El resultado es el mercado más competitivo del país fuera de Buenos Aires, con dos polos privados fuertes: Rosario (Sanatorio Parque, Británico, Americano, de la Mujer) y Santa Fe capital (Sanatorio Güemes, San Gerónimo, Mayo). Las nacionales premium compiten fuerte en Rosario; en el interior provincial, las regionales suelen tener mejor cartilla efectiva.',
    rankingIntro:
      'Ranking según cartilla efectiva en la provincia de Santa Fe. Con cuatro prepagas de origen santafesino operando en su propia casa, acá las regionales juegan de local: el tamaño nacional pesa menos que en cualquier otra provincia.',
    prepagas: [
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Juega de local: nació en Sunchales y su cartilla santafesina es de las más profundas de la empresa, tanto en Rosario y la capital como en el interior productivo (Rafaela, Venado Tuerto, Reconquista). Su red odontológica propia (Vitus) también tiene clínica en la provincia.',
        cartillaLocal: ['Origen y casa central en Sunchales', 'Clínica odontológica propia Vitus en la provincia', 'Cartilla profunda en Rosario, Santa Fe capital e interior', 'Cartillas provinciales publicadas (PDF oficial)'],
      },
      {
        slug: 'federada-salud', nombre: 'Federada Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Nacida en Rosario, con 250+ agencias en el país y 60.000+ profesionales. En su provincia de origen tiene una de las redes más consolidadas, especialmente fuerte en el sur santafesino.',
        cartillaLocal: ['Origen rosarino con red histórica en la provincia', 'Agencias de atención en las principales ciudades', 'Cobertura consolidada en el corredor Rosario–Santa Fe'],
      },
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Presencia consolidada en Rosario con cartilla premium en los grandes sanatorios de la ciudad. Es la opción de gama alta más elegida del sur provincial.',
        cartillaLocal: ['Cartilla premium en Rosario', 'Acceso a los principales sanatorios privados', 'Menor densidad en el interior provincial'],
      },
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Filiales en Rosario y Santa Fe capital con la red abierta más amplia del segmento premium en ambas ciudades.',
        cartillaLocal: ['Filiales en Rosario y Santa Fe capital', 'Red premium en los dos polos privados de la provincia'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La otra sunchalense (grupo Sancor Seguros): red nacional con fuerza particular en su provincia de origen y planes accesibles con cobertura nacional.',
        cartillaLocal: ['Casa central en Sunchales', 'Red en capital, Rosario e interior', 'Respaldo del grupo Sancor Seguros'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Sucursales en Rosario y Santa Fe capital, con cobertura nacional por convenio. Sus sanatorios propios (Trinidad) están en Buenos Aires.',
        cartillaLocal: ['Sucursales en Rosario y Santa Fe capital', 'Atención por cartilla de convenio'],
      },
      {
        slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con buena relación precio-calidad y presencia razonable en Rosario. Para el interior provincial conviene verificar la cartilla al cotizar.',
        cartillaLocal: ['Cobertura nacional declarada', 'Cartilla del interior santafesino sujeta a verificación'],
      },
      {
        slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'La cooperativa de origen agropecuario tiene llegada natural al interior santafesino. Compite en precio frente a las locales.',
        cartillaLocal: ['Presencia declarada en las principales ciudades', 'Cartilla sujeta a verificación al cotizar'],
      },
      {
        slug: 'jerarquicos-salud', nombre: 'Jerárquicos Salud', enSitio: false, fuerza: 'fuerte', verificado: true,
        resumen: 'Con casa central en Santa Fe capital, es una de las obras sociales/prepagas más elegidas de la ciudad y el centro-norte provincial. Planes PMI, PMI 2000, PMI 3000 y PMI Soltero (hasta 30 años), con descuentos de farmacia del 40 al 70%.',
        cartillaLocal: ['Casa central en Santa Fe capital', 'Muy fuerte en la capital y el centro-norte provincial', 'Red de farmacias con 40-70% de descuento'],
      },
      {
        slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Tiene uno de sus centros médicos propios en Rosario, algo que muy pocas prepagas premium pueden ofrecer fuera de Buenos Aires. Para quien vive en Rosario y busca atención de alta gama sin depender solo de cartilla de convenio, es una opción a comparar con Swiss Medical y OSDE.',
        cartillaLocal: ['Centro médico propio en Rosario', 'Fuera de Rosario, cobertura por cartilla de convenio'],
      },
    ],
    localidades: [
      {
        slug: 'rosario', nombre: 'Rosario',
        descripcion: 'El principal polo de salud privada del interior del país: Sanatorio Parque, Sanatorio Británico, Sanatorio Americano, Sanatorio de la Mujer, Sanatorio Norte y el Hospital Español, más el Hospital Italiano de Rosario. Acá compiten todas las prepagas con sus cartillas más completas de la provincia; la diferencia entre planes está en qué sanatorios de esta lista incluye cada uno.',
        prestadores: ['Sanatorio Parque', 'Sanatorio Británico', 'Sanatorio Americano', 'Sanatorio de la Mujer', 'Hospital Italiano de Rosario', 'Sanatorio Español'],
      },
      {
        slug: 'santa-fe-capital', nombre: 'Santa Fe capital',
        descripcion: 'La capital provincial tiene su propia red privada — Sanatorio Güemes, Sanatorio San Gerónimo, Sanatorio Mayo, Sanatorio Médico Quirúrgico — y un jugador local dominante: Jerárquicos Salud, con casa central en la ciudad. Las nacionales cubren, pero acá las regionales santafesinas tienen ventaja de cartilla.',
        prestadores: ['Sanatorio Güemes (Santa Fe)', 'Sanatorio San Gerónimo', 'Sanatorio Mayo (Santa Fe)', 'Sanatorio Médico Quirúrgico'],
      },
      {
        slug: 'rafaela', nombre: 'Rafaela',
        descripcion: 'El corazón de la cuenca lechera queda a 90 km de Sunchales, la ciudad donde nacieron Sancor Salud y Prevención Salud: acá esas dos marcas son casi la opción por defecto, con cartillas locales que las nacionales no igualan. Para alta complejidad, las derivaciones van a Santa Fe capital o Rosario.',
        prestadores: ['Clínica Parra', 'Sanatorio Rafaela', 'Clínica Nacer'],
      },
      {
        slug: 'venado-tuerto', nombre: 'Venado Tuerto',
        descripcion: 'Cabecera del sur agrícola santafesino, con atención local para consultas y urgencias y derivación a Rosario (160 km) para alta complejidad. Federada y Sancor tienen presencia histórica en la zona; al elegir plan, pesá la cartilla rosarina tanto como la local.',
        prestadores: ['Instituto Cardiovascular (Venado Tuerto)'],
      },
    ],
    prestadoresClave: ['Sanatorio Parque (Rosario)', 'Sanatorio Británico (Rosario)', 'Sanatorio Americano (Rosario)', 'Sanatorio de la Mujer (Rosario)', 'Sanatorio Güemes (Santa Fe)', 'Sanatorio San Gerónimo'],
    obraSocialProvincial: {
      sigla: 'IAPOS',
      nombre: 'Instituto Autárquico Provincial de Obra Social',
      nota: 'La obra social de los empleados públicos de la provincia de Santa Fe; no es de contratación voluntaria. Muchos afiliados la complementan con una prepaga para acceder sin restricciones a los sanatorios privados de Rosario y la capital.',
      slug: 'iapos',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Santa Fe?', a: 'Depende de la ciudad. En Rosario, Swiss Medical y OSDE tienen las cartillas premium más completas y Federada juega de local. En Santa Fe capital y el centro-norte, Jerárquicos Salud es el jugador dominante y Sancor/Prevención (nacidas en Sunchales) tienen cartillas muy profundas. Nuestro ranking pondera la cartilla efectiva por zona.' },
      { q: '¿Qué prepagas nacieron en Santa Fe?', a: 'Cuatro de las más importantes del interior: Sancor Salud y Prevención Salud (Sunchales), Federada Salud (Rosario) y Jerárquicos Salud (Santa Fe capital). Eso hace de Santa Fe el mercado más competitivo del país fuera de Buenos Aires — y suele traducirse en mejor relación precio/cartilla.' },
      { q: 'Tengo IAPOS, ¿puedo contratar una prepaga?', a: 'Sí. IAPOS es la obra social de los empleados públicos santafesinos y no se elige voluntariamente, pero podés contratar una prepaga en paralelo para sumar cartilla privada sin restricciones.' },
      { q: '¿Las prepagas cubren igual en Rosario que en el interior?', a: 'No. Las nacionales premium concentran su cartilla en Rosario y la capital; en ciudades como Rafaela, Venado Tuerto o Reconquista, las regionales santafesinas suelen tener redes más profundas. Verificá la cartilla de tu ciudad antes de decidir.' },
    ],
    fechaVerificacion: '2026-07-21',
  },
  {
    slug: 'mendoza',
    nombre: 'Mendoza',
    zonaKey: 'mendoza',
    capitalNombre: 'Mendoza capital',
    descripcion:
      'Mendoza tiene el mercado de salud privada más desarrollado de Cuyo, concentrado en el Gran Mendoza: Hospital Italiano de Mendoza, Hospital Privado, Clínica de Cuyo y Clínica Santa María encabezan la red. Las nacionales premium (OSDE, Swiss Medical) compiten con las regionales de precio (Sancor, Prevención, Avalian) y Galeno mantiene sucursal propia. Un dato local: el sur provincial (San Rafael, General Alvear) tiene su propia dinámica de cartilla, distinta a la del Gran Mendoza.',
    rankingIntro:
      'Ranking según cartilla efectiva en la provincia de Mendoza: pondera la red en el Gran Mendoza y la cobertura real en el interior provincial (San Rafael, este mendocino), no el tamaño nacional de cada empresa.',
    prepagas: [
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Filial Mendoza con la red abierta más completa del segmento premium: los grandes sanatorios del Gran Mendoza están en cartilla y la marca es la referencia histórica de la provincia.',
        cartillaLocal: ['Filial propia en Mendoza', 'Cartilla premium en el Gran Mendoza', 'Cobertura de derivaciones de alta complejidad'],
      },
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Presencia consolidada en Mendoza capital con cartilla premium. Sus sanatorios propios están en Buenos Aires: acá la atención es por convenio con los grandes privados locales.',
        cartillaLocal: ['Cartilla premium en el Gran Mendoza', 'Convenios con los principales sanatorios privados', 'Menor densidad en el interior provincial'],
      },
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con cartillas provinciales publicadas y buena profundidad en Mendoza, incluido el interior. De las opciones más equilibradas en precio/cartilla de la provincia.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Red en el Gran Mendoza y el interior'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Sucursal propia en Mendoza y cobertura nacional en todos sus planes. La atención es por cartilla de convenio: sus sanatorios propios (Trinidad) están en Buenos Aires.',
        cartillaLocal: ['Sucursal propia en Mendoza', 'Cobertura por convenios locales'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Del grupo Sancor Seguros, con presencia notable en el interior del país. En Mendoza compite en el segmento accesible con cobertura nacional incluida.',
        cartillaLocal: ['Oficinas en la región', 'Plan A1 con cobertura nacional'],
      },
      {
        slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'La cooperativa declara presencia en todas las ciudades importantes, Mendoza incluida. Compite en precio; la densidad exacta de su cartilla local conviene confirmarla al cotizar.',
        cartillaLocal: ['Presencia declarada en Mendoza', 'Cartilla sujeta a verificación al cotizar'],
      },
      {
        slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Su foco histórico es AMBA y el segmento premium. En Mendoza opera con red acotada: si tu prioridad es la cartilla local, hay opciones con más profundidad en la provincia.',
        cartillaLocal: ['Presencia acotada fuera de AMBA', 'Verificar cartilla local antes de contratar'],
      },
    ],
    localidades: [
      {
        slug: 'mendoza-capital', nombre: 'Mendoza capital',
        descripcion: 'El Gran Mendoza concentra la red privada de Cuyo: Hospital Italiano de Mendoza, Hospital Privado, Clínica de Cuyo, Clínica Santa María y el Sanatorio Fleming. Acá compiten todas las prepagas con sus mejores cartillas; la diferencia entre planes está en cuáles de estos centros incluye cada uno.',
        prestadores: ['Hospital Italiano Mendoza', 'Hospital Privado de Mendoza', 'Sanatorio Clínica de Cuyo', 'Clínica Santa María', 'Sanatorio Fleming'],
      },
      {
        slug: 'godoy-cruz', nombre: 'Godoy Cruz',
        descripcion: 'El departamento más poblado del Gran Mendoza comparte la red privada de la capital — la mayoría de los afiliados se atiende en los sanatorios del centro, a minutos de distancia. Al cotizar, la cartilla que importa es la del Gran Mendoza completo.',
        prestadores: ['Hospital Privado Godoy Cruz', 'Clínica Godoy Cruz'],
      },
      {
        slug: 'san-rafael', nombre: 'San Rafael',
        descripcion: 'La cabecera del sur mendocino, a 230 km de la capital, tiene su propia dinámica: la atención cotidiana es local y la alta complejidad deriva al Gran Mendoza. Acá el filtro decisivo es qué prepagas tienen prestadores reales en la ciudad — las regionales de precio suelen defenderse mejor que las premium.',
        prestadores: ['Clínica de Especialidades (San Rafael)', 'Sanatorio de Cuyo (Sede San Rafael)'],
      },
    ],
    prestadoresClave: ['Hospital Italiano Mendoza', 'Hospital Privado de Mendoza', 'Sanatorio Clínica de Cuyo', 'Clínica Santa María'],
    obraSocialProvincial: {
      sigla: 'OSEP',
      nombre: 'Obra Social de Empleados Públicos de Mendoza',
      nota: 'La obra social de los empleados públicos mendocinos, con red propia importante; no es de contratación voluntaria. Si tenés OSEP y buscás sanatorios privados sin restricciones, podés complementarla con una prepaga.',
      slug: 'osep-mendoza',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Mendoza?', a: 'OSDE tiene la red abierta más completa del Gran Mendoza y Swiss Medical compite en el mismo segmento premium. En relación precio/cartilla, Sancor Salud y Prevención son las alternativas regionales más equilibradas. El ranking completo pondera cartilla local y precio.' },
      { q: '¿Qué sanatorios privados hay en Mendoza?', a: 'Los principales son el Hospital Italiano de Mendoza, el Hospital Privado, la Clínica de Cuyo, la Clínica Santa María y el Sanatorio Fleming, concentrados en el Gran Mendoza. Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
      { q: 'Tengo OSEP, ¿puedo sumar una prepaga?', a: 'Sí. OSEP es la obra social provincial de los empleados públicos y no se elige voluntariamente, pero muchos afiliados contratan una prepaga en paralelo para acceder a la red privada sin las demoras y restricciones del sistema.' },
      { q: '¿Las prepagas cubren bien en San Rafael?', a: 'La cobertura del sur mendocino es más acotada que la del Gran Mendoza en todas las empresas. Antes de contratar, verificá qué prestadores locales incluye tu plan y cómo funciona la derivación a la capital para alta complejidad.' },
    ],
    fechaVerificacion: '2026-07-21',
  },
  {
    slug: 'tucuman',
    nombre: 'Tucumán',
    zonaKey: 'tucuman',
    capitalNombre: 'San Miguel de Tucumán',
    descripcion:
      'Tucumán es la capital sanitaria del NOA: San Miguel de Tucumán concentra la red privada más densa del norte argentino — Sanatorio 9 de Julio, Clínica Mayo, Sanatorio Modelo, Sanatorio Parque, Instituto de Cardiología — y recibe derivaciones de todas las provincias vecinas. Además es la casa de Boreal Salud, la prepaga regional del NOA, que acá juega de local. Las nacionales compiten en el segmento premium y las regionales del centro (Sancor, Prevención, Nobis) completan un mercado con mucha oferta.',
    rankingIntro:
      'Ranking según cartilla efectiva en Tucumán: en la provincia con la red privada más densa del NOA, lo que pesa es qué sanatorios de San Miguel incluye cada plan y la cobertura real en el interior (Concepción, Tafí Viejo, Monteros).',
    prepagas: [
      {
        slug: 'boreal', nombre: 'Boreal Salud', enSitio: false, fuerza: 'fuerte', verificado: true,
        resumen: 'La prepaga del NOA juega de local: nació en Tucumán, tiene centros médicos propios en la región y 260.000+ beneficiarios en el norte. Para quien vive en la provincia es la referencia regional a comparar antes que cualquier nacional.',
        cartillaLocal: ['Origen tucumano con centros médicos propios', '30+ sucursales en NOA/NEA', 'Urgencias 24 hs y telemedicina incluidas'],
      },
      {
        slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Presencia consolidada en San Miguel de Tucumán con cartilla premium en los grandes sanatorios de la ciudad. La opción de gama alta más elegida de la provincia junto a OSDE.',
        cartillaLocal: ['Cartilla premium en San Miguel de Tucumán', 'Convenios con los principales sanatorios'],
      },
      {
        slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Filial Tucumán con la red abierta más reconocida del segmento premium en el NOA, incluyendo los centros de alta complejidad que reciben derivaciones de toda la región.',
        cartillaLocal: ['Filial propia en Tucumán', 'Red premium con los centros de alta complejidad de la capital'],
      },
      {
        slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con cartillas provinciales publicadas y buena profundidad en el NOA. Para grupos familiares tucumanos es de las opciones más equilibradas en precio/cartilla.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Red en la capital y el interior tucumano'],
      },
      {
        slug: 'premedic', nombre: 'Premedic', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Su cartilla declarada cubre AMBA, Córdoba, Rosario, Tucumán y Mendoza: la provincia es una de sus cinco zonas de operación. Alternativa de precio accesible con red más acotada que las grandes.',
        cartillaLocal: ['Tucumán entre sus cinco zonas de cobertura declaradas', 'Red más acotada que las prepagas grandes'],
      },
      {
        slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Del grupo Sancor Seguros, con presencia en el interior del país. En Tucumán compite en el segmento accesible.',
        cartillaLocal: ['Oficinas en la región', 'Plan A1 con cobertura nacional'],
      },
      {
        slug: 'nobis', nombre: 'Nobis Salud', enSitio: false, fuerza: 'media', verificado: true,
        resumen: 'La cordobesa Nobis tiene sucursal en Tucumán como parte de su expansión por el norte. Cartilla en crecimiento: vale cotizarla como alternativa accesible.',
        cartillaLocal: ['Sucursal de atención en Tucumán', 'Red en expansión en el NOA'],
      },
      {
        slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Presencia declarada en las principales ciudades del país. En Tucumán compite en precio; verificá la densidad de su cartilla local al cotizar.',
        cartillaLocal: ['Presencia declarada en la provincia', 'Cartilla sujeta a verificación al cotizar'],
      },
      {
        slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Cobertura nacional por convenio, con presencia comercial acotada en el NOA — sus sucursales regionales más cercanas verificadas están en Salta. Si tu prioridad es la cartilla tucumana, hay opciones con más profundidad local.',
        cartillaLocal: ['Cobertura nacional declarada', 'Presencia local a verificar al cotizar'],
      },
    ],
    localidades: [
      {
        slug: 'san-miguel-de-tucuman', nombre: 'San Miguel de Tucumán',
        descripcion: 'La red privada más densa del NOA: Sanatorio 9 de Julio, Clínica Mayo, Sanatorio Modelo, Sanatorio Parque, Sanatorio Rivadavia, el Instituto de Cardiología y el Sanatorio Infantil San Lucas. La capital tucumana recibe derivaciones de Santiago del Estero, Catamarca y el sur de Salta — acá se define la cartilla que importa para toda la región.',
        prestadores: ['Sanatorio 9 de Julio', 'Clínica Mayo (Tucumán)', 'Sanatorio Modelo (Tucumán)', 'Sanatorio Parque', 'Instituto de Cardiología', 'Sanatorio Infantil San Lucas'],
      },
      {
        slug: 'yerba-buena', nombre: 'Yerba Buena',
        descripcion: 'La ciudad residencial del Gran San Miguel comparte la red privada de la capital, a minutos de distancia. Al cotizar, lo relevante es la cartilla del Gran Tucumán completo, no solo la local.',
        prestadores: ['Centro de Diagnóstico Los Ceibos', 'Centro Médico Trinidad'],
      },
      {
        slug: 'concepcion', nombre: 'Concepción',
        descripcion: 'La segunda ciudad de la provincia y cabecera del sur tucumano. La atención cotidiana es local y la alta complejidad deriva a San Miguel (80 km): al elegir prepaga, verificá tanto los prestadores locales como la cartilla de la capital.',
        prestadores: ['Centro de Alta Complejidad España'],
      },
    ],
    prestadoresClave: ['Sanatorio 9 de Julio', 'Clínica Mayo (Tucumán)', 'Sanatorio Modelo (Tucumán)', 'Sanatorio Parque', 'Instituto de Cardiología'],
    obraSocialProvincial: {
      sigla: 'Subsidio de Salud',
      nombre: 'Instituto de Previsión y Seguridad Social de Tucumán (IPSST)',
      nota: 'La obra social de los empleados públicos tucumanos (conocida como Subsidio de Salud); no es de contratación voluntaria. Muchos afiliados la complementan con una prepaga para acceder a los sanatorios privados de San Miguel sin restricciones.',
      slug: 'ipsst',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Tucumán?', a: 'Boreal Salud juega de local con centros propios y precios regionales; Swiss Medical y OSDE lideran el segmento premium con los grandes sanatorios de San Miguel en cartilla; y Sancor Salud es la alternativa más equilibrada en precio/cartilla. El ranking completo pondera la cartilla efectiva en la provincia.' },
      { q: '¿Boreal Salud es buena opción en Tucumán?', a: 'Es la prepaga con más identidad regional del NOA y Tucumán es su casa: centros médicos propios, urgencias 24 hs, telemedicina y precios pensados para el norte. Para residentes tucumanos suele ser la primera a cotizar y comparar contra las nacionales.' },
      { q: 'Tengo el Subsidio de Salud (IPSST), ¿puedo sumar una prepaga?', a: 'Sí. El Subsidio es la obra social provincial de los empleados públicos y no se elige voluntariamente, pero podés contratar una prepaga en paralelo para acceder a la red privada de San Miguel sin restricciones.' },
      { q: '¿Qué sanatorios privados hay en San Miguel de Tucumán?', a: 'Los principales son el Sanatorio 9 de Julio, la Clínica Mayo, el Sanatorio Modelo, el Sanatorio Parque, el Sanatorio Rivadavia, el Instituto de Cardiología y el Sanatorio Infantil San Lucas. Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
    ],
    fechaVerificacion: '2026-07-21',
  },
]

provinciasSEO.push(
  {
    slug: 'caba',
    nombre: 'CABA',
    zonaKey: 'caba',
    capitalNombre: 'Ciudad de Buenos Aires',
    descripcion:
      'La Ciudad de Buenos Aires es el mercado de salud privada más grande y competitivo del país: acá tienen su sede casi todas las prepagas nacionales, con sanatorios propios concentrados en un puñado de barrios (Palermo, Recoleta, Belgrano, Caballito). Es la única plaza donde compiten simultáneamente las prepagas premium con infraestructura propia (Swiss Medical, Omint, CEMIC, Medicus, Hospital Italiano) y las de mejor precio con red de convenios (Premedic, Avalian, Prevención Salud). La densidad de sanatorios de alta complejidad por km² no tiene comparación en el resto de Argentina.',
    rankingIntro:
      'Ranking según cartilla efectiva en CABA: acá casi todas las prepagas grandes tienen sanatorios propios o convenios de primer nivel, así que la diferencia entre planes pasa por la amplitud de red y el copago, no por la falta de cobertura.',
    prepagas: [
      { slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Ocho sanatorios propios, varios en la Ciudad (Suizo Argentina, Los Arcos en Palermo, Agote), y la cartilla premium más completa de CABA. Es la referencia del segmento junto a OSDE.',
        cartillaLocal: ['Sanatorio Suizo Argentina', 'Sanatorio Los Arcos (Palermo)', 'Sanatorio Agote', 'Guardia Ágil con reserva de turno desde el celular'] },
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La red más grande del país tiene en CABA su plaza más profunda: acceso a Hospital Italiano, Hospital Alemán y Fundación Favaloro desde el plan 310.',
        cartillaLocal: ['Hospital Italiano de Buenos Aires (desde plan 310)', 'Hospital Alemán (desde plan 310)', 'Fundación Favaloro', 'Cartilla Inteligente con IA'] },
      { slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: '11 centros médicos propios entre CABA y GBA, con acceso a Mater Dei, Hospital Alemán, Otamendi y Favaloro.',
        cartillaLocal: ['11 centros médicos propios', 'Sanatorio Mater Dei', 'Sanatorio Otamendi', 'Hospital Alemán y Fundación Favaloro'] },
      { slug: 'omint', nombre: 'Omint', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Tres sanatorios propios de alta complejidad, los tres en la Ciudad: Bazterrica, Del Sol y Santa Isabel. Primera prepaga argentina con certificación ISO 9001.',
        cartillaLocal: ['Clínica Bazterrica', 'Clínica del Sol', 'Clínica Santa Isabel', 'Cobertura internacional en todos los planes'] },
      { slug: 'hospital-italiano', nombre: 'Plan de Salud Hospital Italiano', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La prepaga propia de uno de los hospitales más prestigiosos del país, con 6 centros ambulatorios propios en toda el AMBA e historia clínica unificada.',
        cartillaLocal: ['Hospital Italiano de Buenos Aires', '6 centros ambulatorios propios en AMBA', 'Historia clínica unificada'] },
      { slug: 'cemic', nombre: 'CEMIC', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Asociación civil con 4 sedes propias en la Ciudad (Las Heras, Galván, Saavedra) y un modelo de atención universitaria de alta calidad médica.',
        cartillaLocal: ['CEMIC Las Heras (Recoleta)', 'CEMIC Galván (Belgrano)', 'CEMIC Saavedra', 'Modelo de atención preventiva'] },
      { slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Acceso al Sanatorio Finochietto (cirugía robótica) desde plan Plata, y Cam Doctor para consultas online en menos de 10 minutos.',
        cartillaLocal: ['Sanatorio Finochietto (desde plan Plata)', 'Cam Doctor: videoconsulta en <10 min'] },
      { slug: 'premedic', nombre: 'Premedic', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'La prepaga más económica del mercado, con cobertura declarada en Capital Federal desde su fundación hace más de 20 años.',
        cartillaLocal: ['Cobertura en Capital Federal desde el origen de la empresa', 'La más económica del mercado según nuestro relevamiento'] },
      { slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Sanatorios de la Trinidad propios en Palermo y Mitre, dentro de la Ciudad, más cobertura nacional en todos sus planes.',
        cartillaLocal: ['Sanatorio de la Trinidad Palermo', 'Sanatorio de la Trinidad Mitre', 'Farmacias con hasta 70% de descuento'] },
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Su fuerte es el interior del país; en CABA compite en precio con red de convenios, sin sanatorios propios en la Ciudad.',
        cartillaLocal: ['Cobertura por red de convenios en CABA', 'Mejor relación precio-calidad fuera de la Ciudad'] },
      { slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Origen cooperativo con acceso a ~80% de los prestadores del país. En CABA compite en el segmento accesible.',
        cartillaLocal: ['Red cooperativa con acceso a la mayoría de los prestadores del país'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Su fortaleza declarada es el interior del país; en CABA es una alternativa de precio con red de convenios.',
        cartillaLocal: ['Plan A1 con cobertura nacional', 'Foco principal en el interior del país'] },
      { slug: 'hominis', nombre: 'Hominis', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Prepaga de menor escala en el segmento de precio accesible, con presencia acotada frente a las grandes de CABA.',
        cartillaLocal: ['Alternativa de precio en el segmento de entrada'] },
    ],
    localidades: [
      { slug: 'recoleta-barrio-norte', nombre: 'Recoleta y Barrio Norte',
        descripcion: 'El corredor con mayor densidad de sanatorios de alta complejidad de todo el país: Sanatorio Otamendi, CEMIC Las Heras, Sanatorio Güemes y el Hospital Alemán quedan todos a pocas cuadras. Casi todas las prepagas premium tienen algún prestador propio o de referencia acá.',
        prestadores: ['Sanatorio Otamendi', 'CEMIC Las Heras', 'Sanatorio Güemes', 'Hospital Alemán'] },
      { slug: 'palermo', nombre: 'Palermo',
        descripcion: 'Zona con dos sanatorios propios de peso: Sanatorio Los Arcos (Swiss Medical) y Sanatorio de la Trinidad Palermo (Galeno), además del Hospital Italiano a pocas cuadras en Almagro/Palermo.',
        prestadores: ['Sanatorio Los Arcos', 'Sanatorio de la Trinidad Palermo', 'Hospital Italiano de Buenos Aires'] },
      { slug: 'belgrano', nombre: 'Belgrano',
        descripcion: 'Polo sanitario del norte de la Ciudad con Sanatorio Mater Dei, CEMIC Galván y buena densidad de centros ambulatorios. Zona de alta concentración de sedes corporativas, lo que explica la fuerte oferta de planes empresariales.',
        prestadores: ['Sanatorio Mater Dei', 'CEMIC Galván'] },
      { slug: 'caballito', nombre: 'Caballito',
        descripcion: 'Barrio residencial con buena densidad de salud privada: el Centro Médico Caballito del Hospital Alemán (más de 20 especialidades) funciona como extensión ambulatoria del hospital de Recoleta, sumado al Sanatorio Antártida y la Clínica San Camilo. Zona con fuerte presencia de hospitales públicos (Durand, Álvarez) que conviven con la oferta privada.',
        prestadores: ['Centro Médico Caballito (Hospital Alemán)', 'Sanatorio Antártida', 'Clínica San Camilo'] },
      { slug: 'villa-devoto', nombre: 'Villa Devoto',
        descripcion: 'Barrio residencial del noroeste porteño con una sede propia de CEMIC (Emilio Lamarca 3388), lo que le da acceso directo a esa cartilla premium sin depender de derivar al campus central de Saavedra o Palermo.',
        prestadores: ['CEMIC — sede Villa Devoto'] },
      { slug: 'flores', nombre: 'Flores',
        descripcion: 'Uno de los barrios más poblados del sur de la Ciudad, con la Clínica Santa Isabel como referencia de internación privada y el Hospital Universitario UAI sumando cartilla académica. Buena parte de la alta complejidad deriva a Caballito o al centro.',
        prestadores: ['Clínica Santa Isabel', 'Hospital Universitario UAI'] },
    ],
    prestadoresClave: ['Hospital Italiano de Buenos Aires', 'Hospital Alemán', 'Sanatorio Otamendi', 'CEMIC', 'Clínica Bazterrica', 'Sanatorio Finochietto'],
    obraSocialProvincial: {
      sigla: 'ObSBA',
      nombre: 'Obra Social de la Ciudad de Buenos Aires',
      nota: 'La obra social de los trabajadores activos y pasivos del Gobierno de la Ciudad de Buenos Aires (Ley 472), con su propio centro de salud, el Sanatorio Méndez; no es de contratación voluntaria. Si sos afiliado y buscás cartilla premium sin restricciones, podés complementarla con una prepaga.',
      slug: 'obsba',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en CABA?', a: 'En CABA casi todas las premium tienen sanatorios propios en la Ciudad: Swiss Medical, Omint, CEMIC, Medicus y el Plan Hospital Italiano lideran por infraestructura propia; OSDE por amplitud de red. La elección pasa más por precio, copago y qué sanatorio puntual te queda cerca que por falta de cobertura.' },
      { q: '¿Qué prepagas tienen sanatorio propio en CABA?', a: 'Swiss Medical (Suizo Argentina, Los Arcos, Agote), Omint (Bazterrica, Del Sol, Santa Isabel), CEMIC (Las Heras, Galván, Saavedra), Medicus (11 centros entre CABA y GBA), el Plan Hospital Italiano y Galeno (Trinidad Palermo y Mitre) son las que tienen infraestructura propia dentro de la Ciudad.' },
      { q: '¿Conviene una prepaga con sanatorio propio o con red de convenios?', a: 'El sanatorio propio suele dar turnos más rápidos y menos trabas de autorización, porque la prepaga y el sanatorio son la misma empresa. La red de convenios (como Premedic o Avalian) es más económica pero depende de acuerdos que pueden cambiar. Para uso frecuente, el sanatorio propio suele valer la diferencia.' },
      { q: '¿Cuánto cuesta una prepaga en CABA?', a: 'Dentro de CABA el precio de lista no cambia por barrio: depende de la edad y el plan. Lo que sí cambia por zona es qué cartilla te queda cerca. Cotizá con tu edad real para ver el valor exacto.' },
      { q: '¿Qué cobertura privada hay en Caballito?', a: 'El Centro Médico Caballito del Hospital Alemán (más de 20 especialidades) es la referencia más fuerte del barrio, junto con el Sanatorio Antártida y la Clínica San Camilo. Para alta complejidad, la mayoría deriva a las sedes centrales de Recoleta o Palermo, a pocos minutos.' },
    ],
    fechaVerificacion: '2026-08-08',
  },
  {
    slug: 'buenos-aires',
    nombre: 'Buenos Aires',
    zonaKey: 'buenos-aires',
    capitalNombre: 'Gran Buenos Aires',
    descripcion:
      'La provincia de Buenos Aires es el mercado más grande del país por población, con casi 17 millones de habitantes repartidos entre el Gran Buenos Aires (GBA) y el interior/costa. La cartilla privada se concentra en tres corredores del conurbano —Zona Norte (San Isidro, Vicente López, Pilar), Zona Sur (Quilmes, Lomas de Zamora, Avellaneda) y Zona Oeste (Morón, Ramos Mejía, San Justo)— más los polos de La Plata, Mar del Plata y Bahía Blanca. Ninguna prepaga cubre las tres zonas de GBA con la misma profundidad: Galeno es la única con sanatorios propios (Trinidad) en Norte, Sur y Oeste al mismo tiempo.',
    rankingIntro:
      'Ranking según cartilla efectiva en la provincia de Buenos Aires: pondera qué tan bien cubre cada empresa las tres zonas del conurbano, no solo su presencia en CABA.',
    prepagas: [
      { slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La única prepaga con sanatorios propios de la red Trinidad en las tres zonas del GBA: San Isidro (Norte), Quilmes (Sur) y Ramos Mejía (Oeste). Para quien vive en el conurbano, es la cartilla más pareja del mercado.',
        cartillaLocal: ['Sanatorio de la Trinidad San Isidro (Zona Norte)', 'Sanatorio de la Trinidad Quilmes (Zona Sur)', 'Sanatorio de la Trinidad Ramos Mejía (Zona Oeste)'] },
      { slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Dos de sus ocho sanatorios propios están en Zona Norte (Olivos y San Lucas en San Isidro), sumado a la cartilla premium más amplia del conurbano norte. También tiene sucursal en Mar del Plata (Córdoba 2142) con convenio en el Sanatorio Belgrano, uno de los dos referentes de alta complejidad de la ciudad.',
        cartillaLocal: ['Sanatorio propio en Olivos (Zona Norte)', 'Sanatorio San Lucas, San Isidro (Zona Norte)', 'Sucursal en Mar del Plata con convenio en Sanatorio Belgrano', 'Guardia Ágil con reserva desde el celular'] },
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'La red más grande del país mantiene profundidad en el conurbano, con acceso al Hospital Universitario Austral (Pilar, Zona Norte) desde los planes superiores.',
        cartillaLocal: ['Hospital Universitario Austral, Pilar (desde plan 310)', 'Amplia red de convenios en los tres corredores del GBA'] },
      { slug: 'medicus', nombre: 'Medicus', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'De sus 11 centros propios, varios están en GBA.',
        cartillaLocal: ['Centros médicos propios en el conurbano'] },
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'En el conurbano compite por red de convenios más que por infraestructura propia, pero tiene oficinas comerciales confirmadas en la costa atlántica: Mar del Plata (Av. Luro 3197) y Bahía Blanca (Sarmiento 1101), algo que varias nacionales premium no ofrecen fuera de GBA.',
        cartillaLocal: ['Oficina en Mar del Plata (Av. Luro 3197)', 'Oficina en Bahía Blanca (Sarmiento 1101)', 'Buena relación precio-calidad'] },
      { slug: 'medife', nombre: 'Medifé', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Más de 50 sucursales a nivel nacional con presencia en el conurbano; su sanatorio propio (Finochietto) queda en CABA, no en GBA.',
        cartillaLocal: ['50+ sucursales a nivel nacional', 'Cam Doctor disponible en toda la provincia'] },
      { slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Origen cooperativo con fuerte llegada al interior de la provincia; competitiva en precio en el conurbano.',
        cartillaLocal: ['Acceso declarado a ~80% de los prestadores del país'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Presencia en el interior bonaerense (Mar del Plata, Bahía Blanca) donde varias premium tienen menor densidad.',
        cartillaLocal: ['Presencia en el interior y la costa bonaerense'] },
      // Solo GBA (20-oct-2026): su cartilla oficial (buscador de
      // web.grupopremedic.com.ar, vigencia 22-sep-2026) tiene CABA, GBA
      // Norte, Oeste y Sur, y ningún centro en La Plata ni en el interior.
      { slug: 'premedic', nombre: 'Premedic', enSitio: true, fuerza: 'media', verificado: true,
        soloLocalidades: LOCALIDADES_GBA,
        resumen: 'Cobertura declarada en GBA desde su fundación, con el precio más accesible del mercado.',
        cartillaLocal: ['Cobertura en GBA desde el origen de la empresa', 'La más económica del mercado según nuestro relevamiento'] },
      { slug: 'cemic', nombre: 'CEMIC', enSitio: true, fuerza: 'marginal', verificado: true,
        resumen: 'Sus 4 sedes propias están todas dentro de CABA; en el conurbano depende de convenios externos.',
        cartillaLocal: ['Sin sedes propias en el conurbano', 'Acceso por convenio a especialistas CEMIC'] },
      { slug: 'omint', nombre: 'Omint', enSitio: true, fuerza: 'marginal', verificado: true,
        resumen: 'Sus tres sanatorios propios (Bazterrica, Del Sol, Santa Isabel) están dentro de CABA; en GBA opera con red de convenios.',
        cartillaLocal: ['Sin sanatorios propios en el conurbano', 'Cobertura internacional en todos los planes'] },
      // Solo CABA y GBA (cuadro SSSalud: región Buenos Aires; sin cobertura en el interior)
      { slug: 'hospital-italiano', nombre: 'Plan de Salud Hospital Italiano', enSitio: true, fuerza: 'marginal', verificado: true,
        soloLocalidades: LOCALIDADES_GBA,
        resumen: 'Sus centros ambulatorios propios se extienden por toda el AMBA, no solo CABA, así que buena parte del conurbano tiene acceso directo a la red del Hospital Italiano sin depender de convenios.',
        cartillaLocal: ['Centros ambulatorios propios en varios puntos del conurbano (AMBA)', 'Historia clínica unificada en toda la red', 'Internación en el Hospital Italiano de Buenos Aires'] },
      { slug: 'hominis', nombre: 'Hominis', enSitio: true, fuerza: 'marginal', verificado: false,
        resumen: 'Prepaga de menor escala en el segmento de precio accesible, con presencia acotada en la provincia.',
        cartillaLocal: ['Alternativa de precio en el segmento de entrada'] },
    ],
    localidades: [
      { slug: 'zona-norte', nombre: 'Zona Norte (San Isidro, Vicente López, Pilar)',
        descripcion: 'El corredor de mayor poder adquisitivo del conurbano concentra la cartilla privada más densa fuera de CABA: Hospital Universitario Austral en Pilar, Sanatorio de la Trinidad y Las Lomas en San Isidro, Clínica Olivos en Vicente López. Es la zona donde Swiss Medical y Galeno tienen infraestructura propia.',
        prestadores: ['Hospital Universitario Austral', 'Sanatorio de la Trinidad San Isidro', 'Sanatorio Las Lomas (Swiss Medical)', 'Clínica Olivos'] },
      { slug: 'san-isidro', nombre: 'San Isidro',
        descripcion: 'Cabecera de Zona Norte y uno de los partidos de mayor poder adquisitivo del conurbano: el Sanatorio de la Trinidad tiene sede propia acá, con cartilla premium equivalente a la de CABA. Swiss Medical también tiene dos centros propios en el partido: el Sanatorio San Lucas y el Sanatorio Las Lomas.',
        prestadores: ['Sanatorio de la Trinidad San Isidro', 'Sanatorio Las Lomas (Swiss Medical)', 'Sanatorio San Lucas (Swiss Medical)'] },
      { slug: 'vicente-lopez', nombre: 'Vicente López (Olivos)',
        descripcion: 'El partido más cercano a CABA por el norte, con buena cartilla premium heredada de su cercanía con la Ciudad. Clínica Olivos es la referencia de mediana complejidad de la zona; Swiss Medical también tiene un centro propio en Olivos.',
        prestadores: ['Clínica Olivos', 'Sanatorio propio Swiss Medical (Olivos)'] },
      { slug: 'tigre-san-fernando', nombre: 'Tigre y San Fernando',
        descripcion: 'El extremo norte del conurbano, con crecimiento fuerte en los últimos años (Nordelta y alrededores). El Sanatorio San Pablo en San Fernando es la referencia de guardia e internación más cercana; en Tigre la cartilla se apoya más en centros de atención ambulatoria que en sanatorios de alta complejidad propios.',
        prestadores: ['Sanatorio San Pablo (San Fernando)', 'Centro Médico Nordelta (Tigre)'] },
      { slug: 'pilar', nombre: 'Pilar',
        descripcion: 'El extremo más alejado de Zona Norte tiene en el Hospital Universitario Austral su gran diferencial: guardia de alta complejidad las 24 horas, internación y las principales especialidades, con más de 50 prepagas incluyéndolo en su cartilla. El Austral también tiene centros ambulatorios satélite en la zona, sin guardia ni internación.',
        prestadores: ['Hospital Universitario Austral'] },
      { slug: 'san-miguel', nombre: 'San Miguel',
        descripcion: 'Cabecera del corredor de la Ruta 8, con el Sanatorio General Sarmiento como referencia histórica del partido desde 1964: guardia de alta complejidad las 24 horas y hemodinamia propia, con cartilla que incluye OSDE, Swiss Medical, Medifé y Omint entre otras.',
        prestadores: ['Sanatorio General Sarmiento'] },
      { slug: 'escobar', nombre: 'Escobar',
        descripcion: 'El extremo norte del corredor, más allá de Pilar, tiene en la Clínica Privada Fátima su principal centro de referencia para internación y guardia, incluida en la cartilla de Sancor Salud, Omint y Hominis entre otras.',
        prestadores: ['Clínica Privada Fátima (Escobar)'] },
      { slug: 'zona-sur', nombre: 'Zona Sur (Quilmes, Lomas de Zamora, Avellaneda)',
        descripcion: 'Corredor con buena densidad de sanatorios de mediana y alta complejidad: Sanatorio Juncal en Temperley, Sanatorio de la Trinidad y Modelo en Quilmes, Hospital Británico con sede en Lomas de Zamora. Galeno es la que tiene infraestructura propia en esta zona.',
        prestadores: ['Sanatorio de la Trinidad Quilmes', 'Sanatorio Modelo Quilmes', 'Hospital Británico — sede Lomas de Zamora'] },
      { slug: 'lomas-de-zamora', nombre: 'Lomas de Zamora',
        descripcion: 'El partido cabecera de Zona Sur. Hospital Británico tiene sede propia en el centro de Lomas, y Swiss Medical cuenta con un SMG Center de atención ambulatoria en la misma zona. Banfield y Temperley, sus localidades más pobladas, tienen cartilla propia con centros de referencia distintos.',
        prestadores: ['Hospital Británico — sede Lomas de Zamora', 'SMG Center Lomas de Zamora (Swiss Medical)'] },
      { slug: 'banfield', nombre: 'Banfield',
        descripcion: 'La localidad más poblada del partido de Lomas de Zamora, con el Instituto Cardiológico Banfield como referencia de especialidad y el Centro Médico Alsina para consultas médicas e internación general.',
        prestadores: ['Instituto Cardiológico Banfield', 'Centro Médico Alsina'] },
      { slug: 'temperley', nombre: 'Temperley',
        descripcion: 'Localidad del partido de Lomas de Zamora con el Sanatorio Juncal como principal centro de guardia e internación las 24 horas, con cartilla que incluye a Sancor Salud y OSDE entre otras.',
        prestadores: ['Sanatorio Juncal (Temperley)'] },
      { slug: 'quilmes', nombre: 'Quilmes',
        descripcion: 'Uno de los partidos con mejor cartilla de Zona Sur: el Sanatorio de la Trinidad Quilmes (Galeno) es el centro de alta complejidad de referencia, junto con el Sanatorio Modelo Quilmes para internación de mediana complejidad.',
        prestadores: ['Sanatorio de la Trinidad Quilmes', 'Sanatorio Modelo Quilmes'] },
      { slug: 'berazategui', nombre: 'Berazategui',
        descripcion: 'El extremo sureste de Zona Sur, más allá de Quilmes, tiene en el Nuevo Sanatorio Berazategui su referencia de guardia de alta complejidad las 24 horas, con shock room propio para emergencias.',
        prestadores: ['Nuevo Sanatorio Berazategui'] },
      { slug: 'florencio-varela', nombre: 'Florencio Varela',
        descripcion: 'Más allá de Berazategui, en el extremo sureste del conurbano, la Clínica Santa Clara es la referencia privada del partido, con cartilla que incluye a Swiss Medical y Sancor Salud.',
        prestadores: ['Clínica Santa Clara (Florencio Varela)'] },
      { slug: 'adrogue', nombre: 'Adrogué (Almirante Brown)',
        descripcion: 'Cabecera del partido de Almirante Brown, con el IMA (Instituto Médico de Adrogué) como principal centro de referencia para internación y estudios de la zona.',
        prestadores: ['IMA — Instituto Médico de Adrogué'] },
      { slug: 'monte-grande', nombre: 'Monte Grande (Esteban Echeverría)',
        descripcion: 'Cabecera del partido de Esteban Echeverría, con la Clínica Monte Grande como referencia desde 1951: guardia de alta complejidad las 24 horas, terapia intensiva y maternidad propias, con cartilla que incluye OSDE, Swiss Medical, Galeno, Medifé y Sancor Salud.',
        prestadores: ['Clínica Monte Grande'] },
      { slug: 'avellaneda-lanus', nombre: 'Avellaneda y Lanús',
        descripcion: 'El corredor sur más cercano a CABA, con el Sanatorio Itoiz como referencia histórica en Avellaneda y la Clínica Modelo de Lanús cubriendo guardia e internación las 24 horas del lado de Lanús.',
        prestadores: ['Sanatorio Itoiz (Avellaneda)', 'Clínica Modelo de Lanús'] },
      { slug: 'zona-oeste', nombre: 'Zona Oeste (Morón, Ramos Mejía, San Justo)',
        descripcion: 'El corredor más poblado del conurbano tiene en el Sanatorio de la Trinidad Ramos Mejía (Galeno) su referencia de alta complejidad, junto con Casa Hospital San Juan de Dios y una red de clínicas medianas en Morón y Haedo.',
        prestadores: ['Sanatorio de la Trinidad Ramos Mejía', 'Casa Hospital San Juan de Dios', 'Clínica Modelo de Morón'] },
      { slug: 'moron', nombre: 'Morón',
        descripcion: 'Cabecera de Zona Oeste, con la Clínica Modelo de Morón como referencia de mediana complejidad. Para alta complejidad, buena parte de la cartilla privada del partido deriva a Ramos Mejía o a CABA.',
        prestadores: ['Clínica Modelo de Morón'] },
      { slug: 'ramos-mejia-san-justo', nombre: 'Ramos Mejía y San Justo (La Matanza)',
        descripcion: 'El corredor con la cartilla más completa de Zona Oeste: el Sanatorio de la Trinidad Ramos Mejía (Galeno) es el centro de alta complejidad de referencia, con Casa Hospital San Juan de Dios y una sede del Hospital Italiano en San Justo sumando opciones dentro del partido de La Matanza.',
        prestadores: ['Sanatorio de la Trinidad Ramos Mejía', 'Casa Hospital San Juan de Dios', 'Hospital Italiano — sede San Justo'] },
      { slug: 'isidro-casanova', nombre: 'Isidro Casanova, Laferrere y González Catán (La Matanza)',
        descripcion: 'El extremo sur y oeste del partido de La Matanza, más allá de Ramos Mejía y San Justo, tiene en la red Figueroa Paredes —con sedes en Isidro Casanova, Laferrere y González Catán— su principal cartilla privada, integrada a Sancor Salud.',
        prestadores: ['Sanatorio Privado Figueroa Paredes'] },
      { slug: 'ituzaingo-merlo', nombre: 'Ituzaingó y Merlo',
        descripcion: 'El extremo oeste del conurbano tiene en el Sanatorio del Oeste su principal red privada, con sede central en Ituzaingó y una segunda sede en Merlo, ambas con guardia de adultos y pediátrica las 24 horas.',
        prestadores: ['Sanatorio del Oeste — sede Ituzaingó', 'Sanatorio del Oeste — sede Merlo'] },
      { slug: 'la-plata', nombre: 'La Plata',
        descripcion: 'La capital provincial tiene su propia red privada, con el Hospital Italiano de La Plata y el Hospital Privado Sudamericano como referencias de alta complejidad, y atención de derivación desde toda la región.',
        prestadores: ['Hospital Italiano de La Plata', 'Hospital Privado Sudamericano', 'Sanatorio Ipensa'] },
      { slug: 'mar-del-plata', nombre: 'Mar del Plata',
        descripcion: 'La ciudad balnearia más poblada del país tiene su propia red privada consolidada, con el Sanatorio Belgrano y la Clínica Pueyrredón como referencias de mayor complejidad. Swiss Medical, Sancor Salud, OSDE y Galeno tienen sucursal de atención propia en la ciudad — la cartilla efectiva no es tan acotada como en otras ciudades del interior.',
        prestadores: ['Sanatorio Belgrano', 'Clínica Pueyrredón', 'Instituto Médico Bolívar', 'Clínica 25 de Mayo'] },
      { slug: 'bahia-blanca', nombre: 'Bahía Blanca',
        descripcion: 'Cabecera del sur bonaerense y polo de referencia para toda la región pampeana, con el Hospital Privado del Sur (70+ años de trayectoria) y el Hospital Italiano Regional del Sur como principales centros de alta complejidad. Sancor Salud y Galeno tienen oficina propia en la ciudad.',
        prestadores: ['Hospital Privado del Sur', 'Hospital Italiano Regional del Sur', 'Clínica Privada Bahiense'] },
      { slug: 'tandil', nombre: 'Tandil',
        descripcion: 'El Sanatorio Tandil (Sarmiento 770), con más de 100 años de trayectoria y guardia 24hs, es la principal institución privada de la ciudad. Swiss Medical (San Martín 365), Galeno (Chacabuco 739) y Sancor Salud (Gral. Rodríguez 921) tienen oficina de atención propia en Tandil.',
        prestadores: ['Sanatorio Tandil', 'Clínica y Maternidad Privada Sanatorio Juárez'] },
      { slug: 'azul', nombre: 'Azul',
        descripcion: 'El Sanatorio Azul (Av. Mitre 943), con 98 años de trayectoria, es la principal institución médica privada de la ciudad. Sancor Salud tiene oficina propia (Av. Juan Domingo Perón 984).',
        prestadores: ['Sanatorio Azul'] },
    ],
    prestadoresClave: ['Sanatorio de la Trinidad (San Isidro, Quilmes, Ramos Mejía)', 'Hospital Universitario Austral', 'Sanatorio Juncal', 'Hospital Italiano de La Plata', 'Sanatorio Belgrano (Mar del Plata)', 'Hospital Privado del Sur (Bahía Blanca)'],
    obraSocialProvincial: {
      sigla: 'IOMA',
      nombre: 'Instituto de Obra Médico Asistencial',
      nota: 'La obra social de los empleados públicos de la provincia de Buenos Aires, una de las más grandes del país; no es de contratación voluntaria. Muchos afiliados la complementan con una prepaga para acceder a sanatorios privados sin las demoras del sistema.',
      slug: 'ioma',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en el conurbano bonaerense?', a: 'Depende de la zona: Galeno es la única con sanatorios propios (Trinidad) en Norte, Sur y Oeste al mismo tiempo, lo que la hace pareja en toda la provincia. Swiss Medical y OSDE son fuertes en Zona Norte. Nuestro ranking pondera la cartilla real por corredor, no solo la presencia declarada.' },
      { q: '¿Qué prepaga cubre mejor Zona Norte, Sur y Oeste al mismo tiempo?', a: 'Galeno, a través de la red Sanatorios de la Trinidad: tiene sede propia en San Isidro (Norte), Quilmes (Sur) y Ramos Mejía (Oeste). Es la única con esa cobertura pareja en las tres zonas del conurbano.' },
      { q: 'Tengo IOMA, ¿puedo contratar una prepaga?', a: 'Sí. IOMA es la obra social provincial de los empleados públicos bonaerenses y no se elige voluntariamente, pero podés sumar una prepaga en paralelo para acceder a sanatorios privados sin restricciones.' },
      { q: '¿Las prepagas cubren igual en el conurbano que en CABA?', a: 'No siempre. Varias premium (CEMIC, Omint) tienen sus sanatorios propios solo dentro de CABA y en GBA dependen de convenios. Antes de contratar, verificá si tu plan tiene cartilla real en tu corredor del conurbano, no solo en la Ciudad.' },
      { q: '¿Qué prepagas tienen sucursal en Mar del Plata?', a: 'Swiss Medical, Sancor Salud, OSDE y Galeno tienen oficina de atención propia en la ciudad, con convenio en el Sanatorio Belgrano y la Clínica Pueyrredón, las dos referencias de mayor complejidad. Es una de las ciudades del interior bonaerense con mejor cartilla efectiva.' },
      { q: '¿Cuál es la mejor prepaga en Bahía Blanca?', a: 'Sancor Salud y Galeno tienen oficina propia en la ciudad. El Hospital Privado del Sur y el Hospital Italiano Regional del Sur son los dos centros de mayor complejidad: verificá cuál de los dos incluye tu plan antes de contratar, porque no todas las prepagas cubren ambos.' },
    ],
    fechaVerificacion: '2026-08-08',
  },
  {
    slug: 'entre-rios',
    nombre: 'Entre Ríos',
    zonaKey: 'entre-rios',
    capitalNombre: 'Paraná',
    descripcion:
      'Entre Ríos tiene un mercado de salud privada repartido entre tres ciudades: Paraná (capital), Concordia y Gualeguaychú, cada una con su propia red de sanatorios. Las nacionales (Swiss Medical, OSDE) compiten con las regionales del litoral (Sancor Salud, Federada Salud, Avalian, Prevención) y con Amur Salud, una prepaga de origen santafesino que expandió su red de convenios hacia la provincia. Es un mercado más chico que Córdoba o Santa Fe: comparar cartilla real antes de contratar pesa más acá que en provincias con más oferta.',
    rankingIntro:
      'Ranking según cartilla efectiva en Entre Ríos: en un mercado con menos jugadores que el resto del litoral, importa más verificar qué sanatorios de Paraná, Concordia o Gualeguaychú cubre cada plan.',
    prepagas: [
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con fuerte presencia en el litoral, incluida Entre Ríos. De las opciones con mejor relación precio/cartilla en la provincia.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Presencia en Paraná, Concordia y Gualeguaychú'] },
      { slug: 'swiss-medical', nombre: 'Swiss Medical', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Sucursal propia en Paraná (Buenos Aires 263) con cartilla de convenio que incluye a los principales sanatorios de la capital: Sanatorio Río, Sanatorio La Entrerriana, Instituto Rawson e Instituto Cardiovascular Entre Ríos. No tiene sanatorio propio en la provincia, pero su red de convenios cubre los mismos prestadores de referencia que el resto del mercado.',
        cartillaLocal: ['Sucursal propia en Paraná (Buenos Aires 263)', 'Convenio con Sanatorio Río y Sanatorio La Entrerriana', 'Convenio con Instituto Rawson e Instituto Cardiovascular Entre Ríos'] },
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con presencia en la provincia; en Entre Ríos su cartilla es menos profunda que en las capitales vecinas (Santa Fe, Córdoba).',
        cartillaLocal: ['Cobertura declarada en Entre Ríos', 'Cartilla más acotada que en provincias vecinas'] },
      { slug: 'federada-salud', nombre: 'Federada Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Nacida en Rosario, con fuerte despliegue en todo el litoral. 250+ agencias en el país y buena presencia en el corredor Paraná–Santa Fe.',
        cartillaLocal: ['Red histórica en el litoral', 'Agencias de atención en la provincia'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Del grupo Sancor Seguros, con presencia declarada en el interior del país, Entre Ríos incluida.',
        cartillaLocal: ['Plan A1 con cobertura nacional', 'Oficinas en la región'] },
      { slug: 'avalian', nombre: 'Avalian', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'La cooperativa con llegada al interior también declara presencia en Entre Ríos. Competitiva en precio frente a las nacionales premium.',
        cartillaLocal: ['Presencia declarada en la provincia', 'Cartilla sujeta a verificación al cotizar'] },
      { slug: 'amur-salud', nombre: 'Amur Salud', enSitio: false, fuerza: 'media', verificado: true,
        resumen: 'Prepaga de origen santafesino (sede central en Santa Fe) con sucursal propia en Paraná y una estrategia activa de expansión por convenios hacia Entre Ríos. Vale cotizarla como alternativa regional.',
        cartillaLocal: ['Sucursal en Paraná (25 de Mayo 292)', 'Red de farmacias propias en la región', 'En expansión hacia el interior entrerriano'] },
    ],
    localidades: [
      { slug: 'parana', nombre: 'Paraná',
        descripcion: 'La capital provincial concentra la red privada más grande de Entre Ríos: Sanatorio Río, Sanatorio La Entrerriana, Instituto Rawson e Instituto Privado de Pediatría son las referencias locales. Amur Salud tiene ahí su sucursal entrerriana.',
        prestadores: ['Sanatorio Río', 'Sanatorio La Entrerriana', 'Instituto Rawson', 'Instituto Privado de Pediatría'] },
      { slug: 'concordia', nombre: 'Concordia',
        descripcion: 'La segunda ciudad de la provincia tiene su propia red de referencia: el Instituto Médico Quirúrgico Garat y el Sanatorio Concordia cubren la mayor parte de la demanda local; la alta complejidad deriva a Paraná.',
        prestadores: ['Instituto Médico Quirúrgico Garat', 'Sanatorio Concordia'] },
      { slug: 'gualeguaychu', nombre: 'Gualeguaychú',
        descripcion: 'El sureste entrerriano tiene su red propia: Sanatorio Cometra, Sanatorio AGOS y Clínica Pronto. Al elegir plan, verificá si incluye estos prestadores o si deriva a Paraná para estudios de mayor complejidad.',
        prestadores: ['Sanatorio Cometra', 'Sanatorio AGOS', 'Clínica Pronto'] },
    ],
    prestadoresClave: ['Sanatorio Río (Paraná)', 'Sanatorio La Entrerriana (Paraná)', 'Instituto Médico Quirúrgico Garat (Concordia)', 'Sanatorio Cometra (Gualeguaychú)'],
    obraSocialProvincial: {
      sigla: 'OSER',
      nombre: 'Obra Social de Entre Ríos (ex IOSPER)',
      nota: 'La obra social de los trabajadores estatales entrerrianos, sucesora de IOSPER desde 2025 (Ley 11.202), con más de 300.000 afiliados según OSER. Si sos afiliado y buscás cartilla privada sin restricciones, podés complementarla con una prepaga.',
      slug: 'oser',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Entre Ríos?', a: 'Sancor Salud y Federada Salud, ambas de fuerte tradición en el litoral, tienen la cartilla más profunda en la provincia. Swiss Medical tiene sucursal propia en Paraná con convenio en los sanatorios de referencia de la capital (Río, La Entrerriana, Rawson). Amur Salud es una alternativa regional en expansión con sucursal en Paraná. OSDE cubre, pero con red más acotada que en Santa Fe o Córdoba.' },
      { q: '¿Qué sanatorios privados hay en Paraná?', a: 'Los principales son el Sanatorio Río, el Sanatorio La Entrerriana, el Instituto Rawson y el Instituto Privado de Pediatría. Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
      { q: 'Tengo OSER (ex IOSPER), ¿puedo contratar una prepaga?', a: 'Sí. OSER, sucesora de IOSPER desde 2025, es la obra social de los estatales entrerrianos y no se elige voluntariamente, pero podés sumar una prepaga en paralelo para acceder a cartilla privada sin restricciones.' },
      { q: '¿Las prepagas cubren igual en Concordia y Gualeguaychú que en Paraná?', a: 'No. La capital tiene la red más completa; en Concordia y Gualeguaychú la cartilla es más acotada y varios estudios de alta complejidad derivan a Paraná. Verificá los prestadores locales de tu plan antes de contratar.' },
    ],
    fechaVerificacion: '2026-08-08',
  },
  {
    slug: 'misiones',
    nombre: 'Misiones',
    zonaKey: 'misiones',
    capitalNombre: 'Posadas',
    descripcion:
      'Misiones tiene un mercado de salud privada concentrado en Posadas, con dos sanatorios de referencia —Sanatorio Boratti (fundado en 1960, referencia en ginecología y obstetricia) y Sanatorio Camino (con atención materno-infantil exclusiva)— y menos oferta de prepagas que las provincias del centro del país: apenas tres empresas tienen presencia declarada. Es un mercado donde comparar antes de contratar es especialmente importante, justamente por la oferta más acotada.',
    rankingIntro:
      'Ranking según cartilla efectiva en Misiones: con solo tres prepagas nacionales operando en la provincia, la diferencia entre planes pasa por si cubren Sanatorio Boratti o Sanatorio Camino, las dos referencias de Posadas.',
    prepagas: [
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con cartilla provincial publicada; una de las opciones con mejor relación precio/cartilla en Misiones.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Presencia en Posadas'] },
      { slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Tiene sucursal de atención propia en Posadas y cobertura nacional en todos sus planes. La atención es por cartilla de convenio: sus sanatorios propios (Trinidad) están en Buenos Aires.',
        cartillaLocal: ['Sucursal de atención en Posadas', 'Cobertura por convenios locales'] },
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con presencia declarada en Misiones; la cartilla en Posadas es más acotada que en capitales con filial propia.',
        cartillaLocal: ['Cobertura declarada en Misiones', 'Cartilla sujeta a verificación al cotizar'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Del grupo Sancor Seguros, con presencia declarada en el interior del país, Misiones incluida.',
        cartillaLocal: ['Plan A1 con cobertura nacional', 'Oficinas en la región'] },
    ],
    localidades: [
      { slug: 'posadas', nombre: 'Posadas',
        descripcion: 'La capital provincial concentra toda la red privada relevante de Misiones: el Sanatorio Boratti (referencia histórica en ginecología y obstetricia desde 1960) y el Sanatorio Camino (con atención materno-infantil exclusiva) son los dos centros de mayor complejidad de la ciudad.',
        prestadores: ['Sanatorio Boratti', 'Sanatorio Camino'] },
    ],
    prestadoresClave: ['Sanatorio Boratti (Posadas)', 'Sanatorio Camino (Posadas)'],
    obraSocialProvincial: {
      sigla: 'IPS',
      nombre: 'Instituto de Previsión Social de la Provincia de Misiones',
      nota: 'La obra social de los empleados públicos misioneros de los tres poderes del Estado; no es de contratación voluntaria. Tiene visitadores sanatoriales en Posadas, Eldorado, Oberá, Montecarlo, Puerto Rico y Leandro N. Além. Si sos afiliado y buscás cartilla privada sin restricciones, podés complementarla con una prepaga.',
      slug: 'ips-misiones',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Misiones?', a: 'Sancor Salud tiene la cartilla más completa de la provincia con red publicada oficialmente. Galeno suma sucursal propia en Posadas. OSDE y Prevención Salud completan la oferta, más acotada que en provincias vecinas. Verificá siempre si el plan cubre Sanatorio Boratti o Sanatorio Camino, las dos referencias de la capital.' },
      { q: '¿Qué sanatorios privados hay en Posadas?', a: 'Los dos de mayor referencia son el Sanatorio Boratti, con más de 60 años de trayectoria y fuerte en ginecología y obstetricia, y el Sanatorio Camino, con atención materno-infantil exclusiva. Qué cubra cada prepaga depende del plan.' },
      { q: 'Tengo IPS Misiones, ¿puedo contratar una prepaga?', a: 'Sí. El IPS es la obra social provincial de los empleados públicos misioneros y no se elige voluntariamente, pero podés sumar una prepaga en paralelo para acceder a cartilla privada sin restricciones.' },
      { q: '¿Por qué hay menos prepagas en Misiones que en otras provincias?', a: 'El mercado de salud privada en el NEA es más chico que en el centro del país. Eso hace que comparar las pocas opciones disponibles —Sancor Salud, Galeno, OSDE y Prevención Salud— importe todavía más antes de contratar.' },
    ],
    fechaVerificacion: '2026-07-22',
  },
  {
    slug: 'chaco',
    nombre: 'Chaco',
    zonaKey: 'chaco',
    capitalNombre: 'Resistencia',
    descripcion:
      'El mercado de salud privada del Chaco se concentra en Resistencia, con Sanatorio Güemes, Sanatorio La Sagrada Familia y Sanatorio Modelo como principales referencias. Es una de las provincias con menos oferta de prepagas del país —tres empresas nacionales, con Galeno sumando sucursal propia—, lo que hace que verificar la cartilla real antes de contratar sea más importante que en el centro del país.',
    rankingIntro:
      'Ranking según cartilla efectiva en Chaco: con una oferta acotada de prepagas, la diferencia entre planes pasa por qué sanatorios de Resistencia cubre cada uno.',
    prepagas: [
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con cartilla provincial publicada; la opción con mejor relación precio/cartilla declarada en la provincia.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Presencia en Resistencia'] },
      { slug: 'galeno', nombre: 'Galeno', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Tiene sucursal de atención propia en Resistencia y cobertura nacional en todos sus planes. Sus sanatorios propios (Trinidad) están en Buenos Aires: acá la atención es por convenio.',
        cartillaLocal: ['Sucursal de atención en Resistencia', 'Cobertura por convenios locales'] },
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Red nacional con presencia declarada en Chaco; cartilla más acotada que en capitales con filial propia.',
        cartillaLocal: ['Cobertura declarada en Chaco', 'Cartilla sujeta a verificación al cotizar'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: true,
        resumen: 'Con oficina propia en Resistencia (López y Planes 45), del grupo Sancor Seguros.',
        cartillaLocal: ['Oficina propia en Resistencia', 'Plan A1 con cobertura nacional'] },
    ],
    localidades: [
      { slug: 'resistencia', nombre: 'Resistencia',
        descripcion: 'La capital provincial concentra la red privada del Chaco: Sanatorio Güemes, Sanatorio La Sagrada Familia, Sanatorio Modelo y Sanatorio Chaco Oeste son las referencias de mayor complejidad de la ciudad.',
        prestadores: ['Sanatorio Güemes (Resistencia)', 'Sanatorio La Sagrada Familia', 'Sanatorio Modelo (Chaco)', 'Sanatorio Chaco Oeste'] },
    ],
    prestadoresClave: ['Sanatorio Güemes (Resistencia)', 'Sanatorio La Sagrada Familia', 'Sanatorio Modelo (Chaco)'],
    obraSocialProvincial: {
      sigla: 'INSSSEP',
      nombre: 'Instituto de Seguridad Social, Seguros y Préstamos',
      nota: 'La obra social de los empleados de la Administración Pública provincial y municipal del Chaco, con más de 65 años de historia; no es de contratación voluntaria. Si sos afiliado y buscás cartilla privada sin restricciones, podés complementarla con una prepaga.',
      slug: 'insssep',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Chaco?', a: 'Sancor Salud tiene la cartilla más completa con red publicada oficialmente. Galeno y Prevención Salud suman oficina propia en Resistencia. OSDE completa la oferta. El mercado chaqueño tiene menos jugadores que el centro del país: comparar las opciones disponibles pesa más antes de contratar.' },
      { q: '¿Qué sanatorios privados hay en Resistencia?', a: 'Los principales son el Sanatorio Güemes, el Sanatorio La Sagrada Familia, el Sanatorio Modelo y el Sanatorio Chaco Oeste. Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
      { q: 'Tengo INSSSEP, ¿puedo contratar una prepaga?', a: 'Sí. INSSSEP es la obra social provincial de los empleados públicos chaqueños y no se elige voluntariamente, pero podés sumar una prepaga en paralelo para acceder a cartilla privada sin restricciones.' },
      { q: '¿Por qué hay menos prepagas en Chaco que en otras provincias?', a: 'El mercado de salud privada del NEA es más chico que en el centro del país. Con menos oferta, comparar entre las opciones disponibles —Sancor Salud, Galeno, OSDE y Prevención Salud— importa todavía más antes de elegir.' },
    ],
    fechaVerificacion: '2026-07-22',
  },
  {
    slug: 'corrientes',
    nombre: 'Corrientes',
    zonaKey: 'corrientes',
    capitalNombre: 'Corrientes capital',
    descripcion:
      'Corrientes tiene un mercado de salud privada concentrado en la capital provincial, con Sanatorio del Norte, Sanatorio del Litoral y Sanatorio San Juan como principales referencias. OSDE mantiene filial propia con cartilla publicada oficialmente, y Sancor Salud y Prevención Salud completan una oferta más acotada que en el centro del país.',
    rankingIntro:
      'Ranking según cartilla efectiva en Corrientes: con OSDE como única filial confirmada en la provincia, la diferencia entre planes pasa por qué sanatorios de la capital cubre cada uno.',
    prepagas: [
      { slug: 'osde', nombre: 'OSDE', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Mantiene filial propia en Corrientes con cartilla publicada oficialmente (vigencia verificada junio 2026): es la prepaga con presencia más formalizada en la provincia.',
        cartillaLocal: ['Filial Corrientes con cartilla oficial publicada', 'Red de convenios en la capital provincial'] },
      { slug: 'sancor-salud', nombre: 'Sancor Salud', enSitio: true, fuerza: 'fuerte', verificado: true,
        resumen: 'Red nacional con cartilla provincial publicada; buena relación precio/cartilla declarada en la provincia.',
        cartillaLocal: ['Cartilla provincial publicada (PDF oficial)', 'Presencia en Corrientes capital'] },
      { slug: 'prevencion-salud', nombre: 'Prevención Salud', enSitio: true, fuerza: 'media', verificado: false,
        resumen: 'Del grupo Sancor Seguros, con presencia declarada en el interior del país, Corrientes incluida.',
        cartillaLocal: ['Plan A1 con cobertura nacional', 'Oficinas en la región'] },
    ],
    localidades: [
      { slug: 'corrientes-capital', nombre: 'Corrientes capital',
        descripcion: 'La capital provincial concentra la red privada de Corrientes: Sanatorio del Norte, Sanatorio del Litoral y Sanatorio San Juan son las referencias de mayor complejidad, junto con la Clínica Maternal del Iberá para atención materno-infantil.',
        prestadores: ['Sanatorio del Norte', 'Sanatorio del Litoral', 'Sanatorio San Juan', 'Clínica Maternal del Iberá'] },
    ],
    prestadoresClave: ['Sanatorio del Norte (Corrientes)', 'Sanatorio del Litoral', 'Sanatorio San Juan (Corrientes)'],
    obraSocialProvincial: {
      sigla: 'IOSCOR',
      nombre: 'Instituto de Obra Social de Corrientes',
      nota: 'La obra social de los empleados públicos correntinos; no es de contratación voluntaria. Si sos afiliado y buscás cartilla privada sin restricciones, podés complementarla con una prepaga.',
      slug: 'ioscor',
    },
    faq: [
      { q: '¿Cuál es la mejor prepaga en Corrientes?', a: 'OSDE es la única con filial propia y cartilla oficial publicada en la provincia. Sancor Salud tiene también cartilla provincial publicada y buena relación precio/cartilla. Prevención Salud completa una oferta más acotada que en el centro del país.' },
      { q: '¿Qué sanatorios privados hay en Corrientes capital?', a: 'Los principales son el Sanatorio del Norte, el Sanatorio del Litoral, el Sanatorio San Juan y la Clínica Maternal del Iberá para atención materno-infantil. Qué cubra cada prepaga depende del plan: verificalo al cotizar.' },
      { q: 'Tengo IOSCOR, ¿puedo contratar una prepaga?', a: 'Sí. IOSCOR es la obra social provincial de los empleados públicos correntinos y no se elige voluntariamente, pero podés sumar una prepaga en paralelo para acceder a cartilla privada sin restricciones.' },
      { q: '¿OSDE tiene cartilla oficial en Corrientes?', a: 'Sí, OSDE publica una cartilla específica para su filial Corrientes, con vigencia actualizada periódicamente. Es la prepaga con presencia más formalizada de la provincia.' },
    ],
    fechaVerificacion: '2026-07-22',
  },
)

// Versiones chicas para client components (header, footer, comparador): se
// arman en el servidor y viajan como props, así el navegador no descarga este
// archivo entero (~100 KB de textos) en cada página.
export interface ProvinciaMenu { slug: string; nombre: string }
export const provinciasMenu = (): ProvinciaMenu[] => provinciasSEO.map(({ slug, nombre }) => ({ slug, nombre }))

/** zonaKey → prepagas con ficha en el sitio que llegan a esa zona. */
export function prepagasEnSitioPorZona(): Record<string, string[]> {
  return Object.fromEntries(provinciasSEO.map((p) => [p.zonaKey, p.prepagas.filter((pz) => pz.enSitio).map((pz) => pz.slug)]))
}

// Ciudades grandes cuyo nombre no es el de su provincia, con búsquedas
// "prepaga + ciudad" en Search Console (8 al 22-sep-2026: osde rosario 197
// impresiones, avalian rosario 183, swiss medical rosario 174, osde mar del
// plata, osde la plata, osde parana, sancor salud posadas, osde bahia
// blanca…, en posiciones 6 a 12). La ficha de cada prepaga las enlaza: antes
// solo enlazaba provincias (26-sep-2026). Las ciudades que se llaman como su
// provincia (Córdoba, Salta, Mendoza…) quedan afuera hasta decidir con datos
// qué página va para esas búsquedas.
const CIUDADES_DESTACADAS: [provincia: string, localidad: string][] = [
  ['santa-fe', 'rosario'],
  ['buenos-aires', 'mar-del-plata'],
  ['buenos-aires', 'la-plata'],
  ['buenos-aires', 'bahia-blanca'],
  ['entre-rios', 'parana'],
  ['cordoba', 'rio-cuarto'],
  ['misiones', 'posadas'],
  ['chaco', 'resistencia'],
  ['cordoba', 'villa-carlos-paz'],
  ['santa-fe', 'rafaela'],
  ['entre-rios', 'concordia'],
]

/** Ciudades destacadas con página propia para la prepaga (/prepagas/[prov]/[localidad]/[prepaga]). */
export function ciudadesDestacadas(prepagaSlug: string): { href: string; nombre: string }[] {
  return CIUDADES_DESTACADAS.flatMap(([provSlug, locSlug]) => {
    const prov = provinciasSEO.find((p) => p.slug === provSlug)
    const loc = prov?.localidades.find((l) => l.slug === locSlug)
    // Mismo filtro que el sitemap (auditoría 18-oct-2026: Hospital Italiano
    // linkeaba Mar del Plata, La Plata y Bahía Blanca, que redirigen)
    const llega = !!loc && !!prov?.prepagas.some((pz) => pz.slug === prepagaSlug && prepagaEnLocalidad(pz, loc.slug))
    return prov && loc && llega ? [{ href: `/prepagas/${prov.slug}/${loc.slug}/${prepagaSlug}`, nombre: loc.nombre }] : []
  })
}

// Prepagas que solo operan en el AMBA con los mismos planes y precios que su
// ficha (28-nov-2026: Plan de Salud Hospital Italiano). La página por
// provincia repetía la ficha y competía con ella: canonical a la ficha y
// fuera del sitemap.
export const ZONA_CANONICA_FICHA = ['hospital-italiano']

export function getProvinciaSEO(slug: string): ProvinciaSEO | undefined {
  return provinciasSEO.find((p) => p.slug === slug)
}

/** ¿La prepaga tiene página propia en esta localidad? */
export function prepagaEnLocalidad(pz: PrepagaZona, locSlug: string): boolean {
  return pz.enSitio && (!pz.soloLocalidades || pz.soloLocalidades.includes(locSlug))
}
