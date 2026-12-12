// Páginas oficiales de cada Swiss Medical Center (swissmedical.com.ar/clinewsite/cma/),
// copiadas por Darío con Claude in Chrome el 11-dic-2026, incluidas las secciones
// plegadas. Desde el entorno de Claude Code la web devolvía "Mantenimiento".
// La odontología no va acá: está en swiss-medical-odontologia.ts.
// Texto tal cual la página (se corrigieron solo tildes y erratas evidentes:
// "Otorronilaringología", "Toráxica", "Neumonologia"). Lo que la página no dice no
// está: no se completa. Las contradicciones de la propia web van en `aviso`.

export const SMC_OFICIAL_CONSULTADO = '11 de diciembre de 2026'
export const SMC_OFICIAL_MENU = 'https://www.swissmedical.com.ar/clinewsite/cma/barrio_norte.php'
const BASE = 'https://www.swissmedical.com.ar/clinewsite/cma'

export interface GrupoOficial {
  titulo: string
  items: string[]
}

export interface SMCOficial {
  url: string
  direccion: string
  atencion: string
  /** Teléfono distinto de la central 0810-333-8876 */
  tel?: string
  turnosOnline: boolean
  /** Guardia médica, tal cual la página; null = no figura */
  guardia: string | null
  guardiaDetalle?: GrupoOficial[]
  /** Página de donde sale el detalle de la guardia, si es otra */
  guardiaUrl?: string
  /** Aclaraciones textuales sobre la guardia (con su página) */
  guardiaNotas?: { texto: string; url: string }[]
  especialidades: string[]
  /** Otros grupos de especialidades (ej. neurológicas de Los Arcos) */
  especialidadesExtra?: GrupoOficial[]
  estudios: string[]
  /** Horarios u otros datos de servicios: laboratorio, vacunatorio, espacio mujer... */
  servicios?: string[]
  /** Aclaración importante de la propia página (ej. "solamente atención para ART") */
  nota?: string
  /** Si la página cubre solo una de las sedes del slug (Microcentro) */
  sede?: string
  /** La cartilla oficial lo lista en otra dirección */
  direccionCartilla?: string
  /** Contradicciones de la propia web */
  aviso?: string
}

export const SMC_OFICIAL: Record<string, SMCOficial> = {
  'barrio-norte': {
    url: `${BASE}/barrio_norte.php`,
    direccion: 'Av. Pueyrredón 1443 (atención programada) y Av. Pueyrredón 1441 (guardia), con acceso también por Av. Santa Fe 2479',
    atencion: 'Lunes a viernes de 8 a 21 hs y sábados de 8 a 14 hs',
    turnosOnline: true,
    guardia: 'Guardia y atención de urgencias las 24 horas',
    guardiaDetalle: [
      { titulo: 'Las 24 horas, los 365 días del año', items: ['Clínica médica: Pueyrredón 1441, planta baja y subsuelo', 'Pediatría: Santa Fe 2479, 1° piso', 'Ortopedia y traumatología: Pueyrredón 1441, planta baja'] },
      { titulo: 'Todos los días de 8 a 21 hs', items: ['Ginecología: Santa Fe 2479, 2° piso', 'Oftalmología: Pueyrredón 1443, 10° piso (la página de oftalmología dice pisos 10 y 11)', 'Otorrinolaringología: Santa Fe 2479, 2° piso'] },
    ],
    guardiaUrl: `${BASE}/emergencias.php`,
    guardiaNotas: [
      { texto: 'En el servicio de guardia no se realizan recetas de medicamentos de uso habitual.', url: `${BASE}/preguntas_frecuentes.php` },
      { texto: 'No se hacen aplicaciones en guardia (por ejemplo, vacunas que trae el paciente).', url: `${BASE}/preguntas_frecuentes.php` },
      { texto: 'Los turnos se dan únicamente por la central de turnos 0810-333-8876, no en la recepción de la guardia.', url: `${BASE}/preguntas_frecuentes.php` },
    ],
    especialidades: ['Cardiología', 'Cirugía general', 'Clínica médica', 'Dermatología', 'Diabetología', 'Endocrinología', 'Gastroenterología', 'Ginecología', 'Hematología', 'Infectología', 'Nefrología', 'Neumonología', 'Neurología', 'Nutrición', 'Obstetricia', 'Oftalmología', 'Ortopedia y traumatología', 'Otorrinolaringología', 'Reumatología', 'Urología', 'Cirugía plástica reparadora', 'Cirugía de cabeza y cuello', 'Neurocirugía'],
    estudios: ['OCT', 'IOL Master', 'Campo visual', 'Ecografía', 'Ecometría', 'PAM', 'Recuento endotelial', 'YAG láser', 'Láser argón', 'Topografía', 'Paquimetría', 'Pentacam', 'Ecocardiografía', 'Ecocardiografía pediátrica', 'Ecografía doppler', 'Ecografía doppler pediátrica', 'Ecografía general', 'Ecografía general pediátrica', 'Ecografía tridimensional', 'Laboratorio de análisis clínicos', 'Monitoreo fetal', 'Radiología simple y contrastada', 'Resonancia magnética nuclear', 'Tomografía axial computada'],
    servicios: ['Laboratorio: lunes a viernes de 7 a 13 hs y sábados de 8 a 13 hs', 'Pentacam, ecografías, ecocardiografías y monitoreo fetal: lunes a viernes de 8 a 20 hs', 'Vacunatorio (Av. Pueyrredón 1443): figura "cerrado momentáneamente"', 'Pediatría: un piso completo'],
  },
  microcentro: {
    url: `${BASE}/microcentro_sarmiento.php`,
    sede: 'sede Sarmiento',
    direccion: 'Sarmiento 487, 1er subsuelo',
    atencion: 'Lunes a viernes de 8 a 20 hs; sábados de 8 a 13:30 hs, solo resonancias',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Medicina del deporte', 'Neumonología', 'Endocrinología', 'Nutrición', 'Reumatología', 'Traumatología'],
    estudios: ['Resonancia magnética nuclear'],
    // 12-dic: el link del menú (microcentro.php) da 404, pero la página existe en
    // microcentro_25_de_mayo.php. Falta relevarla.
    aviso: 'De la sede 25 de Mayo publicamos solo lo que dice la cartilla oficial (dirección y teléfono): el link a su página en el menú de la web de Swiss está roto.',
  },
  'barrio-parque': {
    url: `${BASE}/barrio_parque.php`,
    direccion: 'San Martín de Tours 2980',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 13 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología', 'Cirugía general', 'Cirugía plástica reparadora', 'Clínica médica', 'Gastroenterología', 'Ginecología', 'Hematología', 'Neumonología', 'Obstetricia', 'Oncología', 'Ortopedia y traumatología', 'Otorrinolaringología', 'Proctología', 'Urología'],
    estudios: ['Resonancia magnética nuclear'],
  },
  recoleta: {
    url: `${BASE}/recoleta.php`,
    direccion: 'Junín 1191',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Adolescencia', 'Alergia e inmunología pediátrica', 'Cardiología pediátrica', 'Cirugía general pediátrica', 'Cirugía plástica y reparadora pediátrica', 'Dermatología pediátrica', 'Gastroenterología pediátrica', 'Ginecología infanto-juvenil', 'Nefrología pediátrica', 'Neumonología pediátrica', 'Neurocirugía pediátrica', 'Neurología pediátrica', 'Nutrición pediátrica', 'Oftalmología pediátrica', 'Otorrinolaringología pediátrica', 'Ortopedia y traumatología pediátrica', 'Pediatría'],
    estudios: ['Placas odontológicas'],
    servicios: ['Vacunatorio: lunes a viernes de 7:30 a 19:30 hs y sábados de 8 a 14:30 hs'],
    nota: 'Es un centro pediátrico: todas sus especialidades son para chicos y adolescentes.',
    direccionCartilla: 'Larrea 1177',
  },
  olivos: {
    url: `${BASE}/olivos.php`,
    direccion: 'Maipú 1641, Vicente López',
    atencion: 'Lunes a viernes de 8 a 21 hs y sábados de 8 a 13 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Adolescencia', 'Alergia e inmunología', 'Cardiología', 'Cardiología pediátrica', 'Cirugía cardiovascular', 'Cirugía general', 'Cirugía general pediátrica', 'Cirugía plástica reparadora', 'Cirugía plástica reparadora pediátrica', 'Cirugía torácica', 'Cirugía vascular periférica', 'Cirugía videolaparoscópica', 'Cirugía de cabeza y cuello', 'Clínica médica', 'Dermatología', 'Dermatología pediátrica', 'Diabetología', 'Dietistas', 'Electrofisiología', 'Endocrinología', 'Endocrinología pediátrica', 'Flebología', 'Gastroenterología', 'Oncología', 'Ginecología', 'Hematología', 'Hepatología', 'Infectología', 'Neumonología', 'Neumonología pediátrica', 'Neurocirugía', 'Neurología', 'Obstetricia', 'Oftalmología', 'Ortopedia y traumatología', 'Ortopedia y traumatología pediátrica', 'Otorrinolaringología', 'Otorrinolaringología pediátrica', 'Patología mamaria', 'Pediatría', 'Proctología', 'Reumatología', 'Urología', 'Urología pediátrica'],
    estudios: [],
  },
  almagro: {
    url: `${BASE}/almagro.php`,
    direccion: 'Pringles 1337',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología', 'Cirugía cardiovascular periférica', 'Cirugía general', 'Cirugía torácica', 'Clínica médica', 'Dermatología', 'Endocrinología', 'Gastroenterología', 'Infectología', 'Neumonología', 'Neurología', 'Reumatología', 'Traumatología'],
    estudios: ['Radiología', 'Resonancia'],
    // Darío (asesor oficial, 12-dic-2026): atiende socios, no solo ART.
    nota: 'Atiende a socios de Swiss Medical y también pacientes de ART, según nuestro asesor oficial de Swiss Medical, y figura en la cartilla de los planes SMG. Ojo: la página del centro dice "solamente atención para ART", pero eso no aplica a los socios.',
  },
  berazategui: {
    url: `${BASE}/berazategui.php`,
    direccion: 'Av. Mitre 1301, Berazategui',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología', 'Cirugía torácica', 'Cirugía vascular periférica', 'Clínica médica', 'Dermatología', 'Dermatología pediátrica', 'Dietista', 'Endocrinología', 'Flebología', 'Ginecología y obstetricia', 'Pediatría', 'Traumatología', 'Urología'],
    estudios: ['Ecocardiografía', 'Ecografía general', 'Ecografía doppler', 'Kinesiología', 'Radiología'],
  },
  neuquen: {
    url: `${BASE}/neuquen.php`,
    direccion: 'Fotheringham 155, Neuquén capital',
    atencion: 'Consultorios: lunes a viernes de 8:30 a 19 hs. Turnos: lunes a viernes de 8:30 a 17:30 hs',
    tel: '(0299) 443-4730',
    // Turnos online por formulario; la página no dice que sean solo para asociados
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología', 'Cirugía general infantil', 'Clínica médica', 'Dermatología', 'Endocrinología', 'Fonoaudiología', 'Gastroenterología', 'Ginecología y obstetricia', 'Hemato-oncología infantil', 'Kinesiología y rehabilitación', 'Nefrología', 'Neumonología', 'Neurología pediátrica', 'Nutrición', 'Oftalmología', 'Ortopedia y traumatología', 'Otorrinolaringología', 'Pediatría', 'Psicología'],
    estudios: ['Imágenes', 'Laboratorio de alta complejidad'],
    servicios: ['Laboratorio: lunes a viernes de 7 a 15 hs'],
    aviso: 'La misma página da dos horarios de imágenes (de 7 a 19 y de 7 a 20:30) y dos de vacunatorio: confirmá por teléfono.',
  },
  campana: {
    url: `${BASE}/campana.php`,
    direccion: 'Colón 257, Campana (entre De Dominicis y Colón)',
    atencion: 'Lunes a viernes de 8 a 20 hs y sábados de 8 a 14 hs',
    turnosOnline: false,
    guardia: null,
    especialidades: ['Cardiología', 'Cardiología pediátrica', 'Cirugía general', 'Cirugía plástica', 'Clínica médica', 'Dermatología', 'Dietista', 'Flebología', 'Gastroenterología', 'Ginecología', 'Infectología', 'Kinesiología', 'Mastología', 'Neurología', 'Obstetricia', 'Oftalmología', 'Otorrinolaringología', 'Reumatología', 'Pediatría', 'Traumatología', 'Urología'],
    estudios: ['Ecografía doppler', 'Ecografía general', 'Ecocardiografía', 'Laboratorio de análisis clínicos', 'Radiografía', 'Tomografía', 'Resonancia magnética'],
    servicios: ['Laboratorio: lunes a viernes de 7:30 a 12 hs', 'Consultorios de ART y una sucursal de Swiss Medical'],
  },
  'lomas-de-zamora': {
    url: `${BASE}/lomas.php`,
    direccion: 'Vicente Oliden 141/151, Lomas de Zamora',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    turnosOnline: false,
    guardia: null,
    especialidades: ['Cardiología', 'Cardiología pediátrica', 'Cirugía cardiovascular', 'Cirugía general', 'Cirugía vascular periférica', 'Clínica médica', 'Coloproctología', 'Dermatología', 'Dermatología infantil', 'Diabetología', 'Dietista', 'Endocrinología', 'Enfermería', 'Flebología', 'Gastroenterología', 'Gastroenterología pediátrica', 'Ginecología', 'Hematología', 'Nefrología', 'Neurocirugía', 'Neurología', 'Obstetricia', 'Oftalmología', 'Oftalmología pediátrica', 'Otorrinolaringología', 'Otorrinolaringología pediátrica', 'Pediatría', 'Proctología', 'Traumatología', 'Traumatología pediátrica', 'Urología'],
    estudios: ['Ecocardiograma bidimensional, doppler y eco estrés', 'Ecografía general', 'Radiografía simple', 'Radiología odontológica, panorámica y periapical', 'Resonancia magnética', 'Tomografía'],
    servicios: ['Espacio mujer: densitometría, ecografía mamaria, ginecología y mamografía', 'Consultorios de ART: kinesiología, medicina laboral y terapia ocupacional'],
  },
  'los-arcos': {
    url: `${BASE}/arcos.php`,
    direccion: 'Guatemala 5455',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    turnosOnline: false,
    guardia: null,
    especialidades: ['Cardiología', 'Cirugía hepática', 'Cirugía plástica reparadora', 'Clínica médica', 'Cirugía general', 'Cirugía de cabeza y cuello', 'Dermatología', 'Endocrinología', 'Gastroenterología', 'Hematología', 'Hepatología', 'Infectología', 'Obstetricia', 'Tratamiento del dolor', 'Traumatología', 'Traumatología infantil'],
    especialidadesExtra: [{ titulo: 'Especialidades neurológicas', items: ['Epilepsia', 'Movimientos anormales', 'Neurocirugía adultos', 'Neurocirugía pediátrica', 'Neuroinmunología', 'Neurología cognitiva y neuropsicología', 'Neurología vascular', 'Patologías neuromusculares', 'Psiquiatría'] }],
    estudios: ['Laboratorio de análisis clínicos', 'Electroencefalografía', 'Electromiografía', 'Evaluaciones cognitivas', 'Evaluaciones neurolingüísticas', 'Potenciales evocados', 'Velocidades de conducción nerviosa'],
    servicios: ['Laboratorio: lunes a viernes de 7:30 a 13:30 hs y sábados de 7:30 a 12 hs'],
    aviso: 'La misma página da otro horario de laboratorio en una nota al pie (lunes a viernes de 8 a 20): confirmá por teléfono.',
  },
  salta: {
    url: `${BASE}/salta.php`,
    direccion: 'España 943, 4° piso, Salta',
    atencion: 'Lunes a viernes de 8 a 20 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología adultos y pediátrica', 'Cirugía general adultos y pediátrica', 'Clínica médica', 'Dermatología adultos y pediátrica', 'Diabetología', 'Endocrinología', 'Gastroenterología', 'Ginecología y obstetricia', 'Hematología', 'Infectología', 'Neumonología adultos y pediátrica', 'Neurología y neurocirugía', 'Nutrición', 'Oncología', 'Otorrinolaringología', 'Pediatría', 'Urología'],
    estudios: [],
  },
  dot: {
    url: `${BASE}/dot_baires.php`,
    direccion: 'Vedia 3626, Dot Baires Shopping',
    atencion: 'Lunes a viernes de 7:30 a 20 hs y sábados de 8 a 14 hs',
    turnosOnline: true,
    guardia: null,
    especialidades: ['Cardiología', 'Cardiología infantil', 'Cirugía general', 'Cirugía pediátrica', 'Cirugía plástica adultos e infantil', 'Cirugía vascular periférica', 'Clínica médica', 'Dermatología', 'Dermatología infantil', 'Diabetología', 'Endocrinología', 'Endocrinología infantil', 'Flebología', 'Gastroenterología', 'Ginecología y obstetricia', 'Infectología', 'Infectología infantil', 'Nutrición', 'Mastología', 'Medicina del viajero', 'Nefrología', 'Neumonología', 'Neumonología infantil', 'Neurocirugía', 'Neurocirugía infantil', 'Neurología', 'Obstetricia', 'Oftalmología', 'Oftalmología infantil', 'Otorrinolaringología', 'Otorrinolaringología infantil', 'Pediatría', 'Proctología', 'Reumatología', 'Traumatología', 'Urología', 'Urología infantil'],
    estudios: ['Ecocardiografía', 'Ecografía general', 'Ecografía mamaria', 'Laboratorio', 'Mamografía', 'Radiología', 'Resonancia magnética nuclear', 'Welltest: chequeos ejecutivos de salud'],
    servicios: ['Laboratorio: lunes a viernes de 8 a 11:30 hs'],
  },
}

/** Sedes que están en la cartilla pero no en el menú de la web oficial (11-dic-2026). */
export const SMC_FUERA_DEL_MENU = ['alto-avellaneda', 'tortuguitas']
