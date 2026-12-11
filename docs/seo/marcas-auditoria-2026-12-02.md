# OSDE, Sancor Salud, Avalian y Medifé: auditoría de captura (2-dic-2026)

Mismo método que la auditoría de Swiss Medical (`swiss-medical-auditoria-2026-12-02.md`): qué se busca, qué capturamos y qué falta. Complementa, no reemplaza, `keywords-osde-swiss-sancor-2026-11.md` (plan de 13 vetas) y `auditoria-canibalizacion-2026-11-28.md`.

## Fuentes y límites

- Search Console, export del 22-nov-2026 (`datos/gsc-2026-11-22/`): 3 meses, top 1000 consultas y páginas por clics. **No cruza consulta con página**, y lo que está debajo del top 1000 no se ve. Las cifras de "capturado" son por lo tanto un piso.
- Volúmenes: Google Ads Planner de `volumenes-google-ads-2026-10.md` (búsquedas por mes en Argentina). Para Avalian y Medifé solo hay "cartilla" (2.400 al mes cada una); el resto está sin medir (ver lista al final).
- No hay dato de teléfono en el top 1000 de ninguna de las cuatro marcas: o no aparecemos, o no se busca desde nuestras páginas. Las guías de teléfonos nuevas son la apuesta; se mide a las 2-4 semanas.

## 1. Cuánto capturamos hoy (Search Console, 3 meses)

| Marca | Consultas con la marca (top 1000) | Clics | Impresiones | CTR | Páginas nuestras con la marca (top 1000) | Clics | Impresiones |
|---|---|---|---|---|---|---|---|
| OSDE | 169 | 503 | 90.350 | 0,56 % | 141 | 2.580 | 297.127 |
| Sancor Salud | 72 | 191 | 27.378 | 0,70 % | 96 | 1.257 | 118.941 |
| Avalian | 28 | 59 | 14.545 | 0,41 % | 74 | 575 | 49.037 |
| Medifé | 7 | 9 | 1.460 | 0,62 % | 20 | 183 | 14.681 |

Lectura: el sitio ya tiene presencia grande, pero el CTR es bajo casi en todas las marcas. El problema no es de indexación sino de **qué mostramos en el resultado** (título y descripción) y de **dónde estamos frente a la cartilla oficial**.

## 2. Lo que más llama la atención

1. **Cartilla de OSDE: 17.142 + 10.966 impresiones con CTR de 0,05 % y 0,06 %, en posición 5-6.** `/cartillas/osde` tiene 31.926 impresiones y 28 clics (0,09 %). Es la página con más impresiones y menos CTR de las cuatro marcas. Hipótesis: el resultado muestra el buscador de la cartilla oficial o un panel de OSDE arriba y quien busca "osde cartilla" ya sabe dónde ir. Aun así, con posición 5,6 un CTR de 0,09 % es 10 veces menos de lo esperable. Esa URL **no está en la prueba de títulos** (ver `pruebas-titulos-2026-11-23.md`): candidata a prueba nueva.
2. **Sancor Salud**: la consulta "sancor salud" (7.003 impresiones, CTR 0,13 %, posición 6,5) y la ficha `/prepagas/sancor-salud` (14.862 impresiones, 0,53 %). Las páginas por provincia y ciudad (`/prepagas/cordoba/sancor-salud`: 4.592 impresiones y 4 clics) tampoco convierten. Sancor es además la única marca con **0 páginas de "qué cubre"** (`lib/data/coberturas-marca.ts`: avalian 8, osde 7, swiss 8, premedic 6, galeno 1, medife 1, sancor 0).
3. **Avalian**: "cartilla avalian" 2.846 impresiones y 1 clic; ficha `/prepagas/avalian` con CTR de 1,07 % (la mejor de las cuatro). El párrafo de apertura de la ficha no responde la pregunta directa (ver GEO).
4. **Medifé**: 74.000 búsquedas de marca por mes (Planner) contra 1.460 impresiones nuestras en el top 1000. Es el mayor hueco de captura relativo. "Cartilla medifé" mide 2.400 al mes y **no hay una sola página `/cartillas/medife/...` en el top 1000**: `lib/data/cartillas.ts` solo tiene el enlace a la cartilla oficial, sin páginas por zona como las otras tres marcas. Tiene 1 sola página de cobertura y 1 sola de "cambio de plan".

## 3. Lo que ya funciona (no tocar sin dato)

| Página | Clics | Impresiones | CTR | Posición |
|---|---|---|---|---|
| `/prepagas/osde/flux-vs-210` | 306 | 11.630 | 2,63 % | 7,0 |
| `/prepagas/osde/210` (en prueba hasta el 21-dic) | 217 | 23.176 | 0,94 % | 6,3 |
| `/blog/osde-plan-flux-que-es` | 137 | 11.943 | 1,15 % | 7,4 |
| `/prepagas/sancor-salud/f800` | 72 | 5.763 | 1,25 % | 5,9 |
| `/guias/como-dar-de-baja-sancor-salud` | 61 | 5.302 | 1,15 % | 5,4 |
| `/comparativas/sancor-salud-vs-medife` | 29 | 1.128 | 2,57 % | 4,0 |
| `/comparativas/osde-vs-medife` | 19 | 910 | 2,09 % | 4,5 |

Patrón: las **comparaciones** rinden el mejor CTR de cada marca (2-2,6 %). Es donde hay intención de compra.

## 4. Lo que se hizo en esta rama

- Cuatro guías nuevas de teléfonos, generadas desde `lib/data/contactos.ts` (verificado el 23-sep-2026, con la fuente oficial citada): `telefonos-osde`, `telefonos-sancor-salud`, `telefonos-avalian`, `telefonos-medife`. Cada una tiene respuesta directa en el primer párrafo, tabla HTML y FAQPage. En Sancor el canal de WhatsApp no tiene número cargado, por eso no se afirma uno.
- Las cuatro llevan `tituloCorto` ("Teléfonos y contacto"), así que la ficha de cada marca las enlaza sola. La ficha de OSDE **no** está congelada (solo lo están los planes 210/310/410/510, `/ranking`, SMG20 y la ficha de Swiss).

## 5. Huecos por marca, ordenados por volumen × intención de compra

| # | Hueco | Marca | Intención | Qué haría | Depende de |
|---|---|---|---|---|---|
| 1 | Cartilla de Medifé por zona | Medifé | Informativa de volumen (2.400/mes) | Páginas `/cartillas/medife/[zona]` como las demás marcas | Fuente oficial de prestadores de Medifé (hoy solo un enlace) |
| 2 | Qué cubre cada plan de Sancor | Sancor | Compra (evalúa) | Fichas `/coberturas/[tema]/sancor-salud` (ortodoncia, óptica, implantes, reintegros, exterior) | Cargar cobertura oficial de cada plan; hoy no hay datos |
| 3 | Prueba de título de `/cartillas/osde` | OSDE | Alto volumen, CTR 0,09 % | Una prueba de título/descripción medida a las 2-4 semanas | Que termine el calendario de pruebas (21-dic) para no mezclar |
| 4 | Comparaciones Flux vs 310 y vs 410 | OSDE | Compra | Mismo armado que `flux-vs-210` (la que más clics trae) | Nada; **después del 21-dic** porque toca el silo de los planes en prueba |
| 5 | Comparaciones entre planes de Sancor (1000 vs 1500, etc.) | Sancor | Compra | Comparativas automáticas como en Swiss y OSDE | El punto 2 |
| 6 | Precio por edad en respuesta directa | Las cuatro | Compra | Bloque "¿Cuánto sale a los 30, 40, 50, 60?" con el período de la SSSalud | Después del 21-dic en OSDE; Avalian, Medifé y Sancor ya se pueden |
| 7 | ~~Párrafo de apertura de ficha de Avalian y Medifé~~ | Avalian, Medifé | GEO y CTR | **Corregido el 3-dic:** el barrido del HTML mostró que la ficha de Avalian ya abre con precio, edad, período y fuente. El problema real era la fecha (ver `auditoria-seo-aeo-marcas-2026-12-03.md`). Medifé sin verificar | — |
| 8 | Jubilados y mayores | Las cuatro | Compra | Sección en la ficha con el precio a los 65 y la edad máxima de ingreso | Edad de ingreso de cada marca (fuente oficial) |
| 9 | La Pampa y San Luis | Sancor, OSDE | Marca + ciudad | Sumarlas al silo local | Ver `keywords-osde-swiss-sancor-2026-11.md`, veta 10 |
| 10 | Variantes de plan de Sancor (1000 B, 1000 R, GEN W…) | Sancor | Informativa | Pregunta por variante | Qué significa cada letra: **Darío o Sancor** |
| 11 | Guías de "teléfonos" en otras marcas con ficha | Resto | Informativa de afiliado | El generador `guiaTelefonos` sirve para cualquier marca con `contactos` verificado | Teléfonos oficiales verificados |
| 12 | "Con PAMI / planes parciales" por marca | OSDE, Sancor, Avalian, Medifé | Compra / mayores | Solo donde haya anexo oficial (como el de AMBU de Swiss) | Documento oficial de cada marca; **no inventar** |

## 6. Orden sugerido (lo más chico que mueve lo más grande)

1. **Ya**: las cuatro guías de teléfonos (hecho) y el párrafo de apertura de Avalian y Medifé (7).
2. **Esta semana**: conseguir las fuentes oficiales que destraban 1, 2 y 8 (cartilla de Medifé, planes de Sancor, edades de ingreso).
3. **21-dic en adelante** (cuando cierren las pruebas): 3, 4 y 6 en OSDE, más la comparativa de Flux.
4. Medir en Search Console a las 2-4 semanas: impresiones y clics de las cuatro guías de teléfonos, y de las fichas con el párrafo nuevo.

## 7. Datos que faltan: frases para el Planner (Claude in Chrome, solo lectura)

Volumen mensual en Argentina de cada frase, para las cuatro marcas (reemplazar `[marca]`):

- Contacto: `[marca] teléfono`, `[marca] 0800`, `[marca] whatsapp`, `[marca] urgencias`, `[marca] atención al cliente`, `[marca] turnos`
- Contratar: `[marca] planes`, `[marca] precios`, `[marca] cotizar`, `[marca] asociarse`, `[marca] sucursales`
- Perfil: `[marca] para jubilados`, `[marca] para monotributistas`, `[marca] plan joven`, `[marca] para familias`
- Otras: `[marca] empresas`, `[marca] aumento`, `[marca] vale la pena`, `[marca] opiniones`
- Medifé aparte: `medife cartilla`, `medife plan plata`, `medife plan oro`, `medife bronce`, `medife planes precios`
