# Swiss Medical Center: qué busca la gente y qué páginas armar (11-dic-2026)

## 1. Resumen

- **Qué buscan:** casi todo va por sede, con el barrio o la ciudad ("swiss medical center barrio norte", "… olivos", "… recoleta"). Le sigue el contacto: teléfono, turnos, guardia y dirección. Las especialidades aparecen poco y casi siempre son odontología, guardia, laboratorio y oftalmología.
- **Lo que hoy tenemos:** ninguna página sobre los Swiss Medical Center, y ninguna consulta con "center" en Search Console (export del 22-nov). Los sanatorios de Swiss sí tienen página (`/sanatorios/[slug]`) y ya traen impresiones: Los Arcos 968, Agote 1.166, Zabala 105, Suizo Argentina 99.
- **Intención de compra:** baja. La mayoría de los que buscan "swiss medical center X teléfono" ya son socios. Un lead sale de otras dos búsquedas:
  - "¿[clínica] atiende OSDE / IOMA?" lo busca gente que no es socia. Hay 34 sugerencias con "atiende".
  - "centros médicos de Swiss Medical" lo busca quien evalúa la prepaga.

  En la página, el gancho de venta es que **los centros son exclusivos para socios**: si querés atenderte ahí, necesitás Swiss. Calculo que van a convertir parecido a las cartillas (2% de visitantes que dejan sus datos), no como las fichas de plan.
- **Volúmenes:** no los pude sacar. Ahrefs no lo cubre nuestro plan y el Google Ads de Supermetrics está desconectado. Por eso preparé el prompt de la sección 6, para Claude in Chrome con el Planificador de palabras clave. Hasta tenerlos, el orden sale del autocompletado de Google: 353 consultas, unas 310 sugerencias.

## 2. Sedes según la cartilla oficial

Fuente: [buscador oficial de cartilla de Swiss Medical](https://www.swissmedical.com.ar/prepagaclientes/cartilla), bajado el 2-nov-2026 (`lib/data/cartilla-zonas/swiss-medical-especialidades.json`). Están los centros que la cartilla marca como "Centro propio de Swiss Medical".

**Ojo:** esa descarga cubre solo 9 especialidades: pediatría, traumatología, ginecología, cardiología, dermatología, oftalmología, esterilidad, kinesiología y psicología. Por eso Barrio Norte figura solo con oftalmología, cuando tiene muchas más. La lista completa por sede la tiene que traer el prompt de Chrome.

### Centros médicos

| Centro (nombre en cartilla) | Dirección | Especialidades vistas (de esas 9) | Sugerencias en Google |
|---|---|---|---|
| Barrio Norte | Av. Pueyrredón 1443, Recoleta | Oftalmología (incompleto) | 8 (+ pueyrredón 3) |
| Olivos | Av. Maipú 1641, Vicente López | Cardio, dermato, gineco, oftalmo, pediatría, trauma | 6 |
| Recoleta | Larrea 1177 | Cardio, dermato, gineco, pediatría, trauma | 6 |
| Lomas | V. Oliden 149, Lomas de Zamora | 7 (todas menos esterilidad y psicología) | 5 + 4 |
| DOT Baires | Nicolás de Vedia 3626, Saavedra | Cardio, dermato, gineco, oftalmo, pediatría, trauma | 5 |
| Los Arcos | Guatemala 5455, Palermo | Cardio, dermato, gineco, pediatría, trauma | 4 |
| Almagro | Pringles 1337 | Cardio, dermato, kinesio, trauma | 4 |
| Microcentro, sede 25 de Mayo | 25 de Mayo 264 | Cardio, dermato, gineco, oftalmo, trauma | 3 + 3 |
| Microcentro, sede Sarmiento | Sarmiento 487 | Cardio, trauma | 3 |
| Campana | Colón 257 | 7 | 4 |
| Salta | España 943 | 6 | 4 |
| Alto Avellaneda | Gral. Güemes 897 | 7 | 2 |
| Barrio Parque | San Martín de Tours 2980 | 6 | 2 |
| Berazategui | Av. Mitre 1301 | 6 | 1 |
| Tortuguitas | Colectora Norte 4002 | 5 | 2 |
| Virtual | — | 5 | 1 |

### Sanatorios con consultorios

Clínica Olivos, Clínica Zabala, Clínica y Maternidad Suizo Argentina, Sanatorio Los Arcos (Juan B. Justo 909), Sanatorio Nordelta y Sanatorio Altos de Salta.

### Lo que Google muestra y la cartilla bajada no tiene

- **Charcas** (5 sugerencias) y **Caballito** (5): son centros odontológicos.
- La guardia odontológica de Belgrano, Martínez, Pedro Goyena, Quilmes, Mar del Plata y Lomas.
- **Neuquén** (centro odontológico).
- **Pilar** y **San Isidro**.

Swiss tiene una red odontológica aparte, y es un grupo de búsquedas propio: unas 32 sugerencias con "odontol…".

## 3. Lo que busca la gente (autocompletado de Google, Argentina)

| Tipo | Ejemplos | Sugerencias |
|---|---|---|
| Sede | "swiss medical center barrio norte", "… olivos", "… recoleta", "… dot" | ~180 |
| Contacto | "… teléfono" (15), "… turno" (7), "… guardia" (6), "… dirección" (5) | ~35 |
| Odontología | "guardia odontológica swiss medical caballito", "swiss medical center charcas centro odontológico" | ~32 |
| ¿Atiende mi cobertura? | "clínica zabala atiende osde 210", "sanatorio las lomas atiende ioma", "sanatorio san lucas atiende pami" | 34 |
| Especialidades de un sanatorio | "sanatorio los arcos especialidades", "clínica zabala especialidades", "sanatorio agote especialidades" | 6 |
| Especialidad en un center | laboratorio (4), oftalmología (3), guardia pediátrica, vacunatorio | ~15 |
| Visitas y horarios | "clínica zabala horarios de visita", "suizo argentina horario de visita" | 18 |
| Qué sanatorios tiene Swiss | "cuáles son los sanatorios propios de swiss medical", "clínicas y sanatorios de swiss medical" | varias |

**Corrección a la idea inicial:** "qué especialidades atiende el Swiss Medical Center" casi no aparece como búsqueda. Se busca la sede, y adentro de la sede, la especialidad. Por eso conviene que **cada sede tenga su página con su lista de especialidades**, y no una página por especialidad. La excepción es odontología, que sí tiene demanda propia.

## 4. Canibalización: qué URL responde cada búsqueda

| Búsqueda | URL que responde | Qué hacer |
|---|---|---|
| "sanatorio los arcos", "clínica zabala", "sanatorio agote" (+ teléfono, especialidades, atiende OSDE) | `/sanatorios/[slug]` (ya existe) | Queda ahí. Sumar especialidades con fuente y "qué prepagas lo cubren" |
| "swiss medical center los arcos" / "guatemala 5455" | Nueva página de sede | **Ojo, son dos lugares distintos:** el Centro Médico Los Arcos (Guatemala 5455) y el Sanatorio Los Arcos (Juan B. Justo 909). Las dos páginas se enlazan entre sí y lo aclaran en el primer párrafo |
| "swiss medical olivos" | Página de sede del Centro Olivos (Maipú 1641) | Pasa lo mismo con la Clínica Olivos (Arenales 1517). Enlace cruzado |
| "swiss medical center barrio norte" | Página de sede | Está a 20 metros de la Suizo Argentina (Pueyrredón 1461). Enlazarla |
| "centros médicos swiss medical", "swiss medical center" | Hub nuevo `/swiss-medical-center` | No toca la ficha de Swiss: la ficha responde a "Swiss Medical planes y precios" |
| "cuáles son los sanatorios de swiss medical" | `/prepagas-con-sanatorios-propios/swiss-medical` (ya existe) | Queda ahí. El hub enlaza a esta y esta al hub |
| "guardia swiss medical cerca" | `/guardias-cerca` (ya existe) | Queda ahí. Las páginas de sede enlazan a esta |
| "swiss medical caballito", "swiss medical zona oeste" | Hoy no la responde ninguna (auditoría 2-dic, punto 10) | La página de sede la cubre si hay sede en ese barrio |
| "guardia odontológica swiss medical [barrio]" | Nueva `/swiss-medical-center/odontologia` | Una sola página con todas las sedes odontológicas |

Va con el criterio de "una intención = una URL": el hub responde a "qué centros tiene Swiss", la sede a "dónde queda y qué atiende", y el sanatorio a "internación y clínica".

## 5. Propuesta

1. **Hub `/swiss-medical-center`**
   - Primer párrafo: "Swiss Medical tiene N centros médicos propios, exclusivos para sus socios…", con fuente y fecha.
   - Tabla HTML de sede × especialidad, la matriz que pidió Darío.
   - Mapa de enlaces a cada sede, a los sanatorios y a "cotizá Swiss".
2. **Una página por sede, `/swiss-medical-center/[sede]`**
   - Contenido: dirección, teléfono oficial (0810-333-8876, el de la cartilla), especialidades, planes que la incluyen (SMG02, SMG20 y SMG30 según la cartilla), cómo sacar turno, guardia sí o no.
   - Enlaza al sanatorio más cercano y a la ficha de Swiss.
   - Empezar por las de más demanda: Barrio Norte, Olivos, Recoleta, Lomas, DOT, Los Arcos, Almagro, Microcentro. Después, el resto.
3. **`/swiss-medical-center/odontologia`**: centros y guardias odontológicas.
4. **Mejorar `/sanatorios/[slug]` de los 6 de Swiss**
   - "Especialidades" solo con fuente oficial.
   - "¿Atiende OSDE / IOMA / PAMI?" contestado con nuestra cartilla de cada prepaga: es la búsqueda con intención de compra.
   - Enlace a la sede del center más cercano.
5. **Enlaces que entran**
   - Desde la ficha de Swiss: el dato "20 SMG Center" pasa a ser un enlace al hub.
   - Desde la página de sanatorios propios de Swiss, desde `/guardias-cerca` y desde la cartilla de Swiss.
   - Texto del enlace igual a lo que se busca: "Swiss Medical Center Barrio Norte".
6. **Antes de publicar**, Darío confirma:
   - si los SMG Center y los Swiss Medical Center son lo mismo (la web dice "20 SMG Center");
   - si Sanatorio Nordelta, Agote, San Lucas y Las Lomas siguen siendo propios. La cartilla marca Nordelta como propio y nuestro `SANATORIOS_PROPIOS` no lo tiene.

### Errores en el sitio que encontré y corregí hoy

- `lib/data/coberturas.ts` (maternidad): decía "maternidades propias (Swiss Medical Center, Sanatorio de la Trinidad)".
  - La Trinidad es de Galeno, según nuestro propio `estructura-prepagas.ts`.
  - El Swiss Medical Center no es una maternidad.
  - La maternidad propia de Swiss es la Clínica y Maternidad Suizo Argentina.
- `lib/data/blog.ts`: decía que los planes S1 y S2 "solo usan los Swiss Medical Centers". Darío confirmó el 11-dic que atienden con cartilla abierta de prestadores de Swiss. Corregido.
- Darío confirmó el 11-dic que SMG Center y Swiss Medical Center son lo mismo, y que el Sanatorio Nordelta es propio.

## 6. Prompt para Claude in Chrome

Está en `docs/seo/prompt-chrome-swiss-medical-center.md`. Pide dos cosas:

1. Los volúmenes del Planificador de palabras clave de Google Ads.
2. La lista oficial de sedes con sus especialidades, sacada de swissmedical.com.ar.

Cuando vuelva, se pega la respuesta en el chat y armo las páginas en el orden de volumen.

## 7. Lo que se publicó el 11-dic

- **`/swiss-medical-center`:** hub con la respuesta directa en el primer párrafo, la tabla sede × especialidad (cartilla oficial, 2-nov-2026), FAQ y la llamada a cotizar ("exclusivo para socios").
- **14 páginas de sede `/swiss-medical-center/[sede]`:**
  - Barrio Norte, Olivos, Recoleta, Lomas de Zamora, DOT, Los Arcos, Almagro, Microcentro, Campana, Salta, Alto Avellaneda, Barrio Parque, Berazategui, Tortuguitas.
  - Microcentro junta las sedes de 25 de Mayo y Sarmiento en una sola URL.
  - Cada página tiene dirección, teléfono, turno digital, especialidades, planes y el sanatorio relacionado.
- **Datos:** `lib/data/swiss-medical-center.ts`, que sale todo de la cartilla oficial.
- **Enlaces que entran:**
  - el acceso rápido "Swiss Medical Center" en la ficha de Swiss;
  - la página de clínicas y sanatorios de Swiss;
  - las páginas de Suizo Argentina, Sanatorio Los Arcos, Clínica Olivos y Altos de Salta, cada una hacia el center relacionado;
  - el sitemap y llms.txt.

**Falta (cuando vuelva el prompt de Chrome):**
1. La lista completa de especialidades por sede. Barrio Norte hoy figura solo con oftalmología.
2. Guardias y horarios por sede.
3. La página de odontología.
4. Página `/sanatorios/sanatorio-nordelta` (Darío confirmó el 11-dic que es propio).
5. Volúmenes, para decidir si vale la pena reforzar títulos.
6. Medir en Search Console el 8-ene: impresiones de "swiss medical center *".

## 8. Sanatorio Nordelta y cómo arma Swiss su red (11-dic)

- **Página nueva `/sanatorios/sanatorio-nordelta`.** Figura en las cartillas de Swiss (desde SMG02/S1) y de OSDE (desde el 310). Está en `SANATORIOS_PROPIOS`.
- **Dato de Darío como asesor oficial.** Al lado de cada sanatorio, Swiss arma un Swiss Medical Center y deriva ahí todo lo ambulatorio. Lo citamos así en el hub y en las páginas de los sanatorios propios de Swiss.

## 9. Odontología (11-dic)

- **Página nueva `/swiss-medical-center/odontologia`.** Tiene los 8 centros del menú "Centros odontológicos" de la web de Swiss: Charcas, Caballito, Recoleta (Junín 1191), Microcentro sede 25 de Mayo, Lomas de Zamora, Campana, Salta y Neuquén.
  - Cada centro tiene un ancla (`#charcas`, `#caballito`…), así "swiss medical center charcas" y "… caballito" caen en una sola URL.
  - La guardia figura en la página de cada centro: Charcas de lunes a domingo de 8 a 19:30, Caballito de lunes a viernes de 8 a 19 y sábados de 8 a 13. Salta y Neuquén dicen "12 horas", sin días ni horario.
- **De dónde salen los datos.** Las páginas oficiales de cada centro, copiadas por Darío con Claude in Chrome. Desde el entorno de Claude Code la web de Swiss devolvía "Mantenimiento".
- **Qué no se afirma.** Que la odontología sea solo para socios: ninguna página lo dice. Sí se cita que los turnos online son "exclusivos para asociados registrados" y que los asociados tienen valores preferenciales.
- **Discrepancias de la web de Swiss**, aclaradas en la página:
  - la página general de odontología dice 8 centros, pero no incluye Lomas y nombra "Implantes" sin dirección;
  - la nota de guardia todavía habla de la pandemia;
  - por eso la página pide confirmar al 0810-333-8876.
- **Belgrano, Martínez, Quilmes y Mar del Plata** no figuran como centros odontológicos en ninguna página oficial. Aparecían en el autocompletado ("guardia odontológica swiss medical belgrano"), pero no se publican.

## 10. Especialidades, horarios y guardia por sede (11-dic)

- **Fuente nueva.** La página oficial de cada centro del menú "Centros médicos" de la web de Swiss (`clinewsite/cma/*.php`), copiada por Darío con Claude in Chrome, incluidas las secciones plegadas. Está en `lib/data/swiss-medical-center-oficial.ts`. Reemplaza a la cartilla para especialidades, horarios, estudios y guardia. La cartilla queda para teléfono, planes y mapa.
- **Qué cambia en el hub.**
  - La tabla muestra las 12 especialidades más consultadas, para adultos salvo Pediatría, más una columna de guardia.
  - Sumamos la FAQ "¿Qué Swiss Medical Center tiene guardia?". Solo Barrio Norte: clínica, pediatría y traumatología las 24 horas; ginecología, oftalmología y ORL de 8 a 21.
- **Qué cambia en cada sede.** Cada página tiene ahora:
  - la lista completa de especialidades (Olivos tiene 44, DOT 37, Lomas 31);
  - el horario, los estudios y los servicios;
  - la sección de guardia (Barrio Norte);
  - las FAQ de horario y de guardia;
  - el link a la página oficial con la fecha de consulta.
- **Sede nueva: `/swiss-medical-center/neuquen`** (Fotheringham 155, turnos al (0299) 443-4730). No está en la cartilla que relevamos, así que la página dice que hay que confirmar el plan. Su odontología ya figuraba en la página de odontología, y ahora enlaza a la sede.
- **Discrepancias, aclaradas en cada página:**
  - Recoleta es un centro pediátrico. La web lo ubica en Junín 1191 y la cartilla, en Larrea 1177.
  - Almagro dice "solamente atención para ART", pero la cartilla lo lista para los planes SMG. Darío confirmó el 12-dic, como asesor oficial, que atiende socios también: la página lo dice así, citando al asesor.
  - Microcentro sede 25 de Mayo: el link del menú da 404, pero la página existe en `microcentro_25_de_mayo.php` (visto el 12-dic). Falta relevarla. Mientras tanto, se muestran los datos de la sede Sarmiento.
  - Alto Avellaneda y Tortuguitas no están en el menú de la web. Siguen con los datos de la cartilla y un aviso.
  - Neuquén y Los Arcos dan dos horarios distintos en la misma página (imágenes, vacunatorio y laboratorio).

## 11. Emergencias y urgencias (12-dic)

Darío revisó con Claude in Chrome las 35 páginas internas del sitio de los centros (`emergencias.php` y todo lo que enlaza el menú). El prompt está en `docs/seo/prompt-chrome-swiss-emergencias.md`.

- **La única guardia médica es la de Barrio Norte**, la misma que ya publicábamos. Las otras guardias son 4 odontológicas (Charcas, Caballito, Neuquén y Salta), que ya están en `/swiss-medical-center/odontologia`.
- **El sitio no publica ningún número de emergencias**, ni de ambulancia, médico a domicilio o WhatsApp. No lo agregamos de otra fuente.
- **Qué se sumó a Barrio Norte:**
  - la fuente `emergencias.php`;
  - "Qué no se hace en la guardia": recetas de medicación habitual y aplicaciones, y que los turnos van solo por la central (`preguntas_frecuentes.php`);
  - la diferencia de pisos de Oftalmología (10° o 10 y 11).
- **No hace falta otra página.** "Guardia swiss medical" ya la cubre `/guardias-cerca`, y Barrio Norte la cubre su propia sede. Una página de emergencias de Swiss no tendría datos propios y competiría con las dos.
- **Pendiente:** relevar `microcentro_25_de_mayo.php`.
