# Mercado de keywords "prepaga": huecos y sección nueva (13-dic-2026)

## 1. Método, y lo que no tuve

- **No tuve volúmenes en vivo.** Ahrefs está en el plan Free (0 unidades) y Google Ads no está conectado en Supermetrics. Todo volumen exacto sale del planner de octubre (`volumenes-google-ads-2026-10.md`).
- **Fuentes usadas:**
  - Search Console: export de 3 meses, top 1000 queries y páginas (`datos/gsc-2026-11-22`).
  - Autocompletado de Google, Argentina: 371 semillas con "prepaga" y ~600 de mercados vecinos. Dio **2.826 búsquedas únicas**, clasificadas por familia.
  - El inventario del sitio: `guias.ts`, `coberturas.ts`, `condiciones.ts`, `que-cubre.ts` y las rutas.
- **Cómo leer el autocompletado:** que una búsqueda aparezca prueba que existe. Cuántas variantes tiene una familia mide amplitud, no volumen.
- **Para validar:** dejé 118 keywords en `datos/kw-planner-a-validar-2026-12-13.txt`. Se pegan en Keyword Planner (AR, últimos 12 meses).

## 2. El universo, por familia

| Familia | Variantes | ¿La cubrimos? | Comentario |
|---|---|---|---|
| ¿Lo cubre? ("[obra social/prepaga] cubre X") | 499 | Parcial: 1 guía general + 13 temas de /coberturas | El hueco más grande. Ver §3.1 |
| Viaje / exterior ("[marca] asistencia al viajero") | 338 | Solo /coberturas/exterior/[marca] (3 marcas) | Estacional (dic–feb). Ver §3.2 |
| GLP-1 (Ozempic, Mounjaro, Wegovy × marca) | 249 | 1 guía (Ozempic) | Ver §3.3 |
| Precio / mejor / comparar | 184 | Sí (fichas, planes, /ranking, /comparar) | Nuestro core; no es "nuevo" |
| Planes de hospital (Italiano, Alemán, Británico, Austral) | 137 | Solo Hospital Italiano | Transaccional. Ver §3.4 |
| Edad / jubilados | 93 | Sí (/para) | — |
| Ciudades | 80 | Sí (/zonas) | — |
| Mascotas ("prepaga para perros/gatos") | 74 | 1 guía | Chico (~800/mes en total). Descartado |
| Monotributo | 68 | Sí | — |
| Noticias / bajas | 53 | /prensa | — |
| Fuera de tema ("tarjeta prepaga", seguros de otros países) | 283 | — | Descartado |
| Otros | 689 | — | Ruido y long tail de marca (teléfono, cartilla) |

## 3. Propuesta, de mayor a menor evidencia

### 3.1 Sección "¿Lo cubre?" por prestación, para obras sociales y prepagas (recomendada)

**Evidencia de Search Console (3 meses):**

| URL | Impresiones | Posición |
|---|---|---|
| /guias/prepaga-cubre-ozempic | 5.886 | 3,7 (132 clics) |
| /guias/que-cubre-la-prepaga | 4.252 | — |
| /guias/como-acceder-kinesiologia | 2.376 | — |
| /guias/anticonceptivos-cobertura-100-prepaga | 1.650 | — |

- /guias es la sección que más rinde por página: 3.094 impresiones por URL, contra ~2.400 de /obras-sociales.
- Google ya nos da posición en estas preguntas sin que tengamos una página por prestación.

**Demanda (autocompletado):** "[marca] cubre" + una prestación, con las mismas ~20 prestaciones repetidas en todas las marcas:
- prepagas: OSDE, Swiss, Sancor, Galeno, Medifé;
- obras sociales: IOMA, OSECAC, PAMI, Unión Personal, OSDE;
- prestaciones: anteojos, ortodoncia y brackets, implantes, tratamiento de conducto, leche de fórmula, psicólogo, vacunas (herpes zóster, fiebre amarilla), plantillas, cirugía estética, bariátrica, anticonceptivos, sepelio, geriátrico, pañales, fertilización, cobertura en Brasil.

Las marcas de obra social tienen un volumen de marca enorme (planner de octubre: PAMI 550k, OSECAC 165k, IOMA 135k, Unión Personal 90,5k), así que su cola "cubre X" probablemente tiene volumen real.

**Qué haríamos**
- Una página por prestación, del tipo **/coberturas/[prestacion]**. Va dentro del esquema actual, no en una raíz nueva:
  - Primero, la respuesta directa: "Sí. El PMO obliga a cubrir X al N% (Res. … / Ley …)".
  - Después, una tabla por prepaga con datos oficiales.
  - Al final, qué hacer si te lo niegan.
- Las 13 coberturas que ya existen siguen siendo las dueñas de su tema; las nuevas solo agregan prestaciones.
- La materia prima ya está: **`que-cubre.ts` tiene 64 prestaciones con fuente**, que hoy solo se ven dentro de una guía.
- Así la sección arranca con ~20–30 páginas sin inventar nada.

**Cuidados**
- IOMA y PAMI no se rigen por el PMO. Para ellas hay que citar su normativa propia o no responder por marca.
- Sepelio, pañales, geriátrico y plantillas necesitan la norma que los regula antes de publicarlos.
- Canibalización: la guía del Ozempic y la de anticonceptivos ya ganan. Quedan como dueñas, y la página nueva les enlaza.

**Por qué conviene:** es la familia más amplia, ya probamos que Google nos posiciona ahí, y cada página termina en "comparar planes que lo cubren", que es un puente a la cotización.

### 3.2 "Viajar con tu prepaga" (asistencia al viajero por marca y destino)

- **Evidencia:** /coberturas/exterior/swiss-medical tiene **4.256 impresiones** en 3 meses. Las queries son "swiss medical asistencia al viajero", con 290 + 251 + 142 + 72 impresiones en sus variantes.
- **Demanda:** "[marca] asistencia al viajero / cobertura internacional / cubre en Brasil / Europa / EEUU / Punta Cana".
- **Ventaja comercial:** lleva a los planes que incluyen cobertura internacional (Swiss SMG30+, OSDE 310+).
- **Timing:** el pico es ahora (diciembre a febrero). Si se hace, es ya o en otoño para julio.
- **Riesgo:** necesita la ficha oficial de cada marca (topes, países). Solo publicar las que tengan documento.

### 3.3 Medicamentos GLP-1: Mounjaro, tirzepatida, Wegovy, semaglutida

- Es la extensión natural de la guía del Ozempic, la que mejor rinde de /guias.
- Respuesta: diabetes al 100% por la Ley 26.914; para obesidad, no hay obligación hoy.
- **Riesgo de canibalización alto con la guía del Ozempic.** Mi recomendación es ampliar esa guía (sumar Mounjaro y Wegovy al título y al contenido) y no crear una sección.

### 3.4 Planes de salud de hospital: Alemán, Británico, Austral

- **Evidencia:** "hospital italiano plan de salud" tiene **3.120 impresiones en posición 10,5**.
- **Demanda:** precios, cartilla y teléfono de cada plan de hospital. La intención es transaccional.
- **Bloqueo:** sin precios oficiales no hay página útil. Hay que correr la Action del scraper de cuadros de la SSSalud para esas entidades. Están en `registro-sssalud.json`, pero el host no es accesible desde esta sesión.

### Descartado, con motivo

- **Mascotas:** ~800/mes en total y ya tiene guía.
- **"Tarjeta prepaga" y seguros de salud de otros países:** otra intención.
- **Celebridades y noticias de bajas:** ya están en /prensa y no convierten.

## 4. GEO: cómo escribirlo para que lo citen las IA

- La primera oración responde sí o no, con el porcentaje y la norma: "Sí, al 100% por la Ley 26.914".
- Tabla en HTML por prepaga, con la columna "fuente" y la fecha.
- Nada sin fuente. Si no hay dato oficial de una marca, la tabla dice "sin dato oficial" y no se completa.
- JSON-LD con FAQPage solo para preguntas reales del autocompletado.
- Agregar la sección a `llms.txt` y al sitemap.

## 5. Conclusión sincera y próximos pasos

- **Sí encontré un hueco real**, el 3.1. Tiene demanda probada en el autocompletado, señal propia en Search Console, y los datos con fuente ya están en el repo.
- **No tengo el volumen exacto de cada "cubre X".** Hay que validarlo antes de construir.

**Próximos pasos**
1. Darío pega la lista de 118 keywords en Keyword Planner, o conecta Google Ads en Supermetrics.
2. Con los volúmenes, se ordenan las prestaciones y se construyen las primeras 10.
3. Medir en Search Console a las 2–4 semanas: impresiones de /coberturas/[prestacion] y clics a /cotizar.
4. Si hay tiempo antes de febrero, hacer la 3.2 (viajes) para la temporada.

## 6. Avance "viajes" (13-dic-2026)

Publicado (PR #171 y #172):
- /guias/prepaga-cobertura-en-brasil (nueva).
- /coberturas/exterior: preguntas nuevas de Europa/EEUU, preexistencias y cómo usar la asistencia de OSDE/Sancor (fuente: Universal Assistance).
- Título nuevo en /coberturas/exterior/swiss-medical.

**Bloqueado por falta de dato oficial:**
- /coberturas/exterior/osde y /coberturas/exterior/sancor-salud.
  - Las páginas de Universal Assistance para socios no publican la cobertura plan por plan.
  - Los PDF de términos de OSDE (dic-24 y abr-25) dan 404.
- Guía de Europa: "¿es obligatorio el seguro de 30.000 euros?". Hay que citar el Código de Visados y el Código de Fronteras Schengen en EUR-Lex. Ese sitio no está habilitado y las fuentes comerciales se contradicen.
- Mounjaro, Wegovy y tirzepatida en la guía del Ozempic: falta la fuente (ANMAT, listado de diabetes del PMO).

**Lo que tiene que pasar Darío (como asesor) para las páginas de OSDE y Sancor:**

| Prepaga | Plan | ¿Limítrofes o mundial? | Días por viaje | Tope por evento | ¿Hay que registrar el viaje? ¿Dónde? | Edad máxima / preexistencias |
|---|---|---|---|---|---|---|
| OSDE | Neo, 210, 310, 410, 450, 510 | | | | | |
| Sancor Salud | 1000, 1500, 3000, 3500, 4000, 4500, 5000, 6000 | | | | | |

Con eso se cargan en `lib/data/coberturas-marca.ts` (tema `exterior`), con la fuente "según nuestro asesor oficial". Las páginas se generan solas, y la tabla de las guías de Brasil y Uruguay se actualiza.
