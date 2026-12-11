# Swiss Medical: palabras clave y auditoría de la web (2-dic-2026)

Pedido de Darío: investigar todo lo que busca la gente sobre Swiss Medical (planes, precios, clínicas, la prepaga en general), auditar la web y encontrar qué preguntas no estamos respondiendo. Sigue el criterio de `AGENTS.md`: volumen × intención de compra, datos antes que intuición, una intención = una URL y el cambio más chico que mueva la búsqueda de más volumen.

Este informe **junta y ordena lo que ya había** (cartillas del 17-nov, palabras de OSDE/Swiss/Sancor del 26-nov, clínicas del 28-nov, canibalización del 28-nov, chats del 3-nov) y le suma el cruce completo con Search Console del 22-nov y los volúmenes del Planificador.

## Resumen

1. **Swiss es el 22 % de los clics del sitio** (753 de 3.413 en las 1.000 consultas con más clics) y el 13 % de las impresiones. Las páginas de Swiss suman 200.112 impresiones y 3.109 clics (CTR 1,55 %).
2. **Lo que más volumen tiene y menos capturamos son las búsquedas de compra y contacto**, no la cartilla. "swiss medical planes" (6.600 al mes) y "swiss medical precios" (1.000) las vemos en posición 7 a 8 con CTR de 0,5 a 1,8 %. "swiss medical teléfono" (8.100 al mes) **no tiene una página propia**: solo una pregunta dentro de la ficha.
3. **La cartilla ya está bien trabajada** (17.952 impresiones, CTR 2,09 %, la familia que mejor rinde). No hace falta más ahí.
4. **Las búsquedas por ciudad son el mayor desperdicio:** 29 consultas, 14.847 impresiones y CTR de 0,67 %. Se cambió el título de esas páginas el 26-nov (PR 124), así que ahora toca medir, no tocar.
5. **Faltan cuatro respuestas de compra que los chats y las búsquedas apuntan y la web no tiene:** cómo se da el alta de Swiss paso a paso (los chats preguntan "desde cuándo tengo cobertura", 38 veces), precio por edad y familia, planes corporativos (qué cartilla usa mi plan y cómo seguir si dejo la empresa) y mayores de 65 con PAMI. La de alta **no tiene volumen medido** todavía.
6. **Todo lo que toca la ficha de Swiss, SMG20 y los planes OSDE sigue congelado hasta el 21-dic** por las pruebas de título en curso. Lo que se puede hacer ya son páginas nuevas, que no tocan esas URLs.

## Fuentes y límites

- **Search Console, export del 22-nov** (3 meses hasta el 20-nov), en `docs/seo/datos/gsc-2026-11-22/`. Trae solo las **1.000 consultas y las 1.000 páginas con más clics**: lo que no figura puede tener impresiones sin clics. No se puede cruzar consulta con página.
- **Planificador de Google Ads** (promedio mensual nov-2025 a sep/oct-2026): `volumenes-google-ads-2026-10.md` y `clinicas-compras-2026-11.md`. Cubre ~200 frases, pocas de Swiss.
- **Autocompletado de Google**: de los 17 y 26-nov (`cartillas-swiss-2026-11.md`, `keywords-osde-swiss-sancor-2026-11.md`). **Hoy no se pudo repetir**: el entorno bloquea ese servicio. Muestra cómo se busca, no cuánto.
- **Chats del CRM** (299 preguntas de clientes, últimos 90 días, `keyword-research-planes-2026-11.md`).
- **Búsqueda web del 2-dic**: sin novedades confirmadas de planes nuevos ni aumento de diciembre/enero de Swiss (las fechas de las notas son poco confiables). No se usa nada de eso como dato.
- **Precios**: el sitio usa el cuadro de la SSSalud del período **2026-11**. Las listas de diciembre de Swiss que se cargaron en el CRM son internas y **no se publican**.
- **Impresiones no son búsquedas**: aparecer varias veces en una consulta cuenta varias impresiones. La comparación de abajo es orientativa.

## 1. Cuánto se busca y cuánto capturamos

| Búsqueda | Búsquedas por mes (Ads) | Impresiones nuestras en 3 meses | Posición | CTR | Lectura |
|---|---|---|---|---|---|
| swiss medical | 201.000 | 5.396 | 6,6 | 0,48 % | Navegacional: quien busca la marca quiere el sitio oficial. No es una batalla que dar |
| swiss medical teléfono | 8.100 | no figura en el top 1.000 | — | — | **Sin página propia.** Es la 2.ª más grande de Swiss |
| swiss medical planes | 6.600 | 619 (+277 "planes swiss medical") | 7,3 a 7,9 | 1,5 a 1,8 % | Compra. Hay margen grande de posición |
| swiss medical cartilla | 3.600 | 5.670 (+5.307 "cartilla swiss medical") | 7,0 y 6,5 | 1,4 y 1,7 % | Bien cubierta |
| swiss medical precios | 1.000 | 233 (+829 "planes precios", +434 "planes precios 2026") | 7,7 a 8,9 | 0,5 a 1,8 % | Compra. CTR bajo |
| swiss medical reintegros | 590 | `/coberturas/reintegros/swiss-medical`: 1.887 (pág.) | 5,7 | 1,4 % | Cubierta |
| swiss medical smg20 / cartilla smg20 | 260 / 320 | 375 y 876 | 7,4 y 6,0 | 0,8 % y 3,2 % | SMG20 en prueba de título |
| swiss medical art | 5.400 | — | — | — | **Decisión de Darío pendiente** (matrícula SSN). No se publica |
| dueño de swiss medical / clínica swiss medical | 590 / 390 | `clinicas-compras-2026-11.md` | — | — | Cubierta por el informe de clínicas |

## 2. Qué muestra Search Console de Swiss (22-nov)

| Familia | Consultas | Impresiones | Clics | CTR | Posición | Ejemplos |
|---|---|---|---|---|---|---|
| Cartilla y prestadores | 33 | 17.952 | 376 | 2,09 % | 6,8 | swiss medical cartilla; cartilla swiss medical; cartilla online |
| Ciudad o zona | 29 | 14.847 | 99 | **0,67 %** | 7,3 | swiss medical rosario (2.180); neuquén (1.691, pos. 9,3); mendoza (1.620); mar del plata (1.233); tucumán (1.215) |
| Marca sola | 1 | 5.396 | 26 | 0,48 % | 6,6 | swiss medical |
| Plan por código (SMG, S1, S2) | 35 | 4.310 | 113 | 2,62 % | 6,3 | smg20 (475, pos. 4,5); smg30; smg02; plan s2 |
| Planes y precios genérico | 12 | 3.329 | 38 | **1,14 %** | 7,9 | planes precios; planes; planes precios 2026 |
| Otras (mayores, comparaciones, barrios, guardias) | 21 | 1.372 | 49 | 3,57 % | 7,1 | para mayores de 65 y de 70 años; vs osde; caballito; guardias |
| Cobertura (viajero, ópticas…) | 7 | 1.109 | 21 | 1,89 % | 8,0 | asistencia al viajero; óptica |
| Obra social y aportes | 6 | 493 | 11 | 2,23 % | 4,6 | código obra social |
| Baja, gestiones y contacto | 5 | 417 | 14 | 3,36 % | 4,3 | dar de baja |
| Empresas | 1 | 147 | 6 | 4,08 % | 8,3 | swiss medical empresas |

**Páginas de Swiss con más impresiones** (3 meses): ficha de la prepaga 20.906 (CTR 1,07 %, pos. 6,8); cartilla CABA 15.630 (1,29 %); cartilla hub 9.153; **ficha SMG20 8.827 (0,71 %, pos. 6,5: la que más rinde mal)**; OSDE→Swiss 6.801; derivar aportes a Swiss 5.273 (2,69 %, pos. 3,5); cartilla SMG02 CABA 5.261 (2,91 %); asistencia al viajero 4.256; óptica 3.966; Swiss vs OSDE 3.884.

**Consultas con muchas impresiones y CTR menor a 1 %** (donde el título o la descripción no convence, o falta subir de posición):

| Consulta | Impresiones | Posición | CTR |
|---|---|---|---|
| swiss medical | 5.396 | 6,6 | 0,48 % |
| swiss medical rosario | 2.180 | 5,8 | 0,60 % |
| swiss medical neuquén | 1.691 | 9,3 | 0,30 % |
| swiss medical mendoza | 1.620 | 8,1 | 0,37 % |
| swiss medical mar del plata | 1.233 | 7,8 | 0,73 % |
| swiss medical tucumán | 1.215 | 5,3 | 0,58 % |
| swiss medical bahía blanca | 1.001 | 6,3 | 0,70 % |
| swiss medical comodoro rivadavia | 895 | 8,5 | 0,34 % |
| swiss medical planes precios | 829 | 7,7 | 0,48 % |
| smg20 swiss medical | 447 | 8,1 | 0,22 % |
| plan smg20 swiss medical / swiss medical plan smg20 | 349 / 314 | 8,9 / 9,0 | 0,29 % / 0,32 % |

## 3. Qué tiene la web hoy sobre Swiss

| Tipo | Qué hay |
|---|---|
| Ficha de la prepaga | `/prepagas/swiss-medical` (teléfonos oficiales en una pregunta; verificados el 23-sep) |
| Planes (12) | SMG02, S1, S2, Sport-S, SMG20, SMG30, Sport, SMG40, Sport+, SMG50, SMG60, SMG70 |
| Comparaciones entre planes | Automáticas entre vecinos, más S1 vs SMG02, S2 vs SMG20 y SMG20 vs SMG40 |
| Comparaciones con otras marcas | OSDE (y para familias y jubilados), Sancor, Premedic, Galeno, Medifé, Omint, Medicus, Avalian, Cemic |
| Cartillas | Hub, CABA, por zona y ciudad, por plan y por plan × zona (Nubial, Global, Premium) |
| Coberturas de Swiss | Ortodoncia, psicología, óptica, reintegros, implantes, medicamentos, cirugía estética, exterior (y los temas de `/coberturas/` según ficha oficial) |
| Cambios de prepaga | OSDE, Sancor, Avalian, Prevención y Medifé → Swiss |
| Guías de Swiss | Baja, agregar un familiar, carencias y preexistencias con la declaración jurada, mora y suspensión |
| Otras | Derivar aportes, red propia de clínicas, informe de clínicas compradas, blog "Swiss Medical para jóvenes", Swiss por ciudad (`/prepagas/[provincia]/[ciudad]/swiss-medical`) |

## 4. Qué falta: preguntas que la gente hace y no respondemos

Ordenado por volumen × intención de compra. "Bloqueo" dice qué impide hacerlo hoy.

| # | Pregunta o búsqueda | Evidencia | Qué hay hoy | Qué falta y dónde | Bloqueo |
|---|---|---|---|---|---|
| 1 | **"swiss medical teléfono"**, 0800, WhatsApp, atención al cliente, urgencias, turnos, sucursales | 8.100/mes (Ads); "sucursales swiss medical" 95 impresiones; "guardias swiss medical" 165 | Una pregunta dentro de la ficha. Los números ya están cargados (`lib/data/contactos.ts`, fuente oficial) | **Guía propia** "Teléfonos de Swiss Medical" en `/guias/`, como la de baja (posición 4,7, CTR 2,65 %). Tabla de canales con fuente y fecha, y enlace a "cotizar con un asesor oficial" | Reverificar los números (último chequeo 23-sep). El enlace desde la ficha, después del 21-dic |
| 2 | **Planes y precios genéricos**: "swiss medical planes", "precios", "2026" | 7.600/mes; posición 7 a 9 | Ficha de la prepaga y `/precios` | Subir de posición y CTR: tabla en HTML con el cuadro oficial de la SSSalud (período y fuente a la vista) y respuesta directa en el primer párrafo. Ver con Search Console qué página sale en cada consulta (hoy no se puede cruzar) | **Ficha de Swiss en control hasta el 21-dic.** Mientras tanto, solo medir |
| 3 | **Cómo contratar Swiss Medical**: requisitos, documentación, declaración jurada, cuándo empieza, primer pago | Chats: "desde cuándo tengo cobertura, alta y baja de la otra prepaga", 38 menciones. **Sin volumen medido ni autocompletado propio**: hay que correrla en el Planificador antes de invertir | Guías generales ("cómo afiliarse", "contratar online") y la de carencias y DDJJ de Swiss | **Guía propia** "Cómo contratar Swiss Medical: paso a paso" con alta el 1.º del mes, primer pago, documentación y plazos. Es la de intención de compra más alta que falta, pero la menos medida | Validar el paso a paso con Darío (no se inventa). No toca ninguna página en prueba |
| 4 | **Precio por edad y familia**: "cuánto sale swiss medical a los 40, 50, 60", "para una persona", "matrimonio" | Chats: precio, 78 menciones ("¿hay algo más barato?", "tengo hasta X"); OSDE ya lo tiene planificado | Escala por edad en cada ficha | Preguntas con respuesta directa a los 30, 40, 50 y 60 años y en pareja, tomadas del cuadro oficial (período 2026-11) | Fichas en prueba: después del 21-dic |
| 5 | **Planes corporativos de Swiss** (Docthos, Qualitas, SMMP, BG2, Care 1 a 3, CL10, SB02…) y qué cartilla usa cada uno | Autocompletado del 17 y 26-nov: decenas de códigos; momento de compra al dejar la empresa. Hay una nota sobre el fallo de la Corte | Cartillas Nubial/Global/Premium y el blog del fallo | Guía "Qué cartilla usa tu plan corporativo y cómo seguir si dejás la empresa", con la equivalencia de cada código | **Darío tiene que pasar la equivalencia** de cada código |
| 6 | **Mayores de 65 y 70, jubilados, PAMI** | "swiss medical para mayores de 65 / 70 años" y "jubilados": 178 impresiones, 13 clics; chats: 17 menciones | Blog Swiss vs OSDE para jubilados, `/para/adultos-mayores` | Sección "Para jubilados" en la ficha (precio a los 65, ingreso hasta los 66) y guía de PAMI con AMBU 1 e INTER 1 | Ficha: después del 21-dic. La guía ya se puede hacer |
| 7 | **Línea Sport** (Sport-S, Sport, Sport+): reintegro de gimnasio, para quién es | Existen las 3 páginas. **Ninguna consulta de Sport figura en el top 1.000** | Fichas de plan | Medir el volumen antes de invertir | Falta correrlas en el Planificador (lista abajo) |
| 8 | **"¿Vale la pena Swiss Medical?", opiniones, quejas** | Autocompletado: 8 variantes de opiniones y reclamos | Nada. Existe "Premedic vale la pena" como molde | Nota con **datos oficiales** (afiliados, red propia, cuadro SSSalud, cartilla), sin reseñas inventadas | No hay fuente de opiniones: solo con datos verificables |
| 9 | **Aumentos**: "aumento swiss medical enero" | "aumento prepagas" 320/mes (-46 %); no figura una consulta de Swiss | `/aumentos` y `/historial-precios` | Mantener al día cuando sale el cuadro de la SSSalud. No es prioridad | — |
| 10 | **Barrios y zonas de CABA y GBA** ("swiss medical caballito", "zona oeste", "ramos mejía") | 21 consultas sueltas; ~1.400 impresiones | Cartilla por zona | Página de barrio con los centros reales de la cartilla oficial | Baja prioridad; hay que ver qué zonas piden más |
| 11 | **Comparaciones que faltan**: "swiss medical o medicus", "sancor o swiss" | Aparecen en "Otras" | Las principales ya están | Hospital Italiano, Prevención, Jerárquicos | Baja |
| 12 | **Cobertura por tema que no existe para Swiss**: discapacidad (CUD), diabetes, trasplantes, audífonos, internación domiciliaria | Guías generales existen (discapacidad, ley de diabetes); sin consulta visible de Swiss | Guías sin marca | Versión de Swiss solo si hay ficha oficial | Sin evidencia de demanda: medir primero |
| 13 | **Swiss Medical ART y Seguros** | "swiss medical art" 5.400/mes | — | — | **Decisión de Darío** (matrícula de productor ante la SSN). No se publica |
| 14 | App, credencial digital, autorizaciones y turnos online | Para quien ya es socio; ya hay un blog de apps | `prepagas-con-mejor-app` | Pregunta en la ficha, nada más | Bajo valor de venta |

## 5. Lo que ya está bien y no hay que tocar

- **Cartilla y plan por código**: títulos con "Global", "Nubial", "Premium" y "SMG" ya aplicados.
- **Baja de Swiss**: posición 4,7 y CTR 2,65 %, la mejor página de gestión.
- **Derivar aportes a Swiss**: posición 3,5 y CTR 2,69 %. No se toca el título.
- **Comparaciones S1 vs SMG02 y S2 vs SMG20**: hechas para la duda de copago de los chats.
- **Ciudades**: los títulos "sucursal, horario y teléfono" se cambiaron el 26-nov; **medir a las 2 y 4 semanas** (10 y 24-dic) antes de más cambios.

## 6. Plan: orden propuesto

**Ya, sin tocar nada en prueba** (páginas nuevas):
1. Guía "Teléfonos de Swiss Medical" (#1). Reverificar los números oficiales.
2. Guía "Cómo contratar Swiss Medical, paso a paso" (#3), con el paso a paso validado por Darío.
3. Guía de PAMI para mayores con AMBU 1 e INTER 1 (#6).
4. Nota "¿Vale la pena Swiss Medical?" con datos oficiales (#8), si Darío lo aprueba.

**Después del 21-dic** (cuando termine la prueba de títulos):
5. Preguntas de precio por edad y familia en las fichas (#4).
6. Sección de jubilados en la ficha de Swiss (#6).
7. Tabla del cuadro oficial y respuesta directa en el primer párrafo de la ficha (#2).
8. Enlaces desde la ficha a las guías nuevas.

**Con datos de Darío:**
9. Equivalencia de los códigos corporativos (#5).
10. Decisión sobre ART y Seguros (#13).

**Medir** cada página nueva a las 2 y 4 semanas por URL.

## 7. Datos que faltan para decidir mejor

1. **Volúmenes de estas frases en el Planificador de Google Ads** (la cuenta de Darío con campaña activa):
   - *Contacto:* swiss medical teléfono; swiss medical 0800; swiss medical whatsapp; swiss medical atención al cliente; swiss medical sucursales; swiss medical guardia; swiss medical turnos; swiss medical ambulancia.
   - *Contratar:* cómo asociarse a swiss medical; contratar swiss medical; swiss medical alta online; swiss medical requisitos; swiss medical documentación; swiss medical cotizar; swiss medical solicitar plan.
   - *Planes y precios:* swiss medical planes; swiss medical precios; swiss medical precio por edad; cuánto sale swiss medical; swiss medical planes 2026; swiss medical sport; plan sport swiss medical; swiss medical sport plus; plan s1 swiss medical; plan s2 swiss medical; smg02; smg30; smg40; smg50; smg60; smg70.
   - *Edad y perfil:* swiss medical jubilados; swiss medical mayores de 65; swiss medical monotributo; swiss medical autónomos; swiss medical jóvenes; swiss medical estudiantes; swiss medical pareja.
   - *Corporativos:* swiss medical plan corporativo; swiss medical docthos; swiss medical qualitas; swiss medical smmp; swiss medical empresas; swiss medical pymes.
   - *Dudas:* swiss medical copago; swiss medical carencia; swiss medical preexistencias; swiss medical reintegros; swiss medical opiniones; swiss medical es buena; swiss medical vale la pena; swiss medical aumento.
2. **Search Console filtrado por consulta**: para "swiss medical planes", "swiss medical precios" y "swiss medical teléfono", ver **qué página** sale en cada una. El export actual no lo permite.
3. **Cuadro de la SSSalud de diciembre** cuando se publique, para actualizar los precios del sitio.
4. **Reverificar los teléfonos** de Swiss en su web oficial antes de publicar la guía.
