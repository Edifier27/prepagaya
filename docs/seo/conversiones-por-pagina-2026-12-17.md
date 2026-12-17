# Qué páginas y keywords convirtieron en venta (17-dic-2026)

Objetivo (criterio del sitio en AGENTS.md: volumen × intención de compra, datos antes que intuición): saber por qué páginas entraron los leads de PrepagaYa que terminaron en venta y qué búsqueda los trajo.

## Fuentes y límites

- **Leads de PrepagaYa:** 3 bases Neon. `prepagaya-leads` (original, 590 leads, 20-sep a 30-nov, casi sin canal ni página), `prepagaya-base2` (1.717 leads, 19-oct a 17-dic, 1.534 con canal y página de entrada; es la que recibe hoy) y `prepagaya-base3` (3 leads del 30-nov). Cada lead guarda canal, página de entrada y formulario, **no la keyword**: Google no la manda.
- **Ventas:** el CRM (Supabase `crm-asesor`). Contactos con origen "web" y detalle "PrepagaYa ·" (1.702; incluye las cuentas de Darío y de Gaby sin separar). El detalle trae el formulario, la página desde la que se envió y "entró por canal (página de entrada)".
- **Keyword probable:** se cruza la página de entrada con las consultas de Search Console (export del 9-dic, `datos/gsc-2026-12-09/`). Es una inferencia, no una medición: el export no trae página por consulta.
- **Números chicos:** 1 a 5 ventas por página. Sirven para ordenar, no para decidir con precisión. "Con venta" incluye las que están en falta de cobro; "impactadas" son las cobradas. 271 leads son anteriores al 24-oct y no tienen página de entrada (15 con venta).

## Por canal (1.702 leads, 65 con venta, 39 impactadas)

| Canal | Leads | Con venta | % |
|---|---|---|---|
| Google | 958 | 38 | 4,0 |
| Directo | 201 | 14 | 7,0 |
| Sin canal (antes del 24-oct) | 404 | 5 | 1,2 |
| Bing | 59 | 4 | 6,8 |
| ChatGPT | 28 | 0 | 0 |
| Yahoo | 24 | 1 | 4,2 |
| Gemini | 7 | 1 | 14,3 |
| DuckDuckGo, otros buscadores y otros | 21 | 2 | 9,5 |

## Páginas de entrada que vendieron

| Página de entrada | Leads | Con venta | Impactadas | Keyword probable (Search Console) |
|---|---|---|---|---|
| `/` | 164 | 7 | 5 | marca y búsquedas generales |
| `/ranking` | 36 | 5 | 2 | "mejores prepagas argentina", "las 10 mejores prepagas de argentina", "ranking de prepagas en argentina" |
| `/prepagas/osde/210` | 43 | 3 | 2 | "osde 210 precio" (1.662 impresiones, pos. 7,2), "osde 210" |
| `/comparador` | 49 | 2 | 2 | "comparar prepagas" (pos. 9,6), "comparador de prepagas" (pos. 17,7) |
| `/precios` | 26 | 2 | 0 | precios de prepagas |
| `/prepagas-economicas` | 25 | 2 | 2 | "prepagas economicas" (612 impresiones, pos. 13) |
| `/calculadora` | 23 | 2 | 2 | calculadora de aportes |
| `/para/monotributistas` | 20 | 2 | 1 | "prepagas que aceptan monotributistas" (CTR 6 %) |
| `/prepagas/swiss-medical` | 14 | 2 | 1 | "swiss medical planes", "swiss medical planes precios" |
| `/cartillas/swiss-medical` | 10 | 2 | 1 | "cartilla swiss medical" (6.398 impresiones, 97 clics) |
| `/comparar` | 10 | 1 | 0 | "comparar prepagas" |

Con 1 venta cada una: derivar aportes de Swiss (pos. 2,8 para "swiss medical derivar aportes"), ficha del SMG40, Neuquén "mejores prepagas", cartillas locales de OSDE y Sancor, Premedic Córdoba y otras páginas locales.

## Páginas con tráfico y sin ventas

| Página de entrada | Leads | Qué pasó con esos leads |
|---|---|---|
| `/para/adultos-mayores` | 46 | 22 perdidos (13 "otro", 4 por precio, 3 a otra prepaga, 2 no le interesa); 9 cotizados sin cerrar; 5 sin contestar |
| `/prepagas/cordoba` | 24 | 12 sin contestar o en las columnas de 30/60 días; 5 cotizados; 2 por precio |
| `/prepagas/osde/flux-vs-210` | 23 | 10 sin contestar; 4 "otro"; buscan OSDE Flux o 210 |
| `/prepagas/osde` | 22 | 6 sin contestar; 3 no le interesa; 2 ya eran afiliados |

Otras sin ventas: `/prepagas` (13), `/obras-sociales/monotributo` (11), `/en/health-insurance-argentina` (10), hospital italiano (8), discapacidad (8), ficha del SMG20 (8).

## Lectura

1. Lo que mejor convierte por lead son páginas de **intención de comparar o de comprar con marca**: `/ranking` (5 de 36), cartilla y ficha de Swiss, OSDE 210 y las herramientas (calculadora, comparador).
2. **Adultos mayores:** 46 leads y ninguna venta. Coincide con el cruce de precios por edad (17-dic): desde los 55-60 años OSDE sale más barata que los planes de Swiss y mucho más desde los 61. Son leads donde Swiss es menos competitiva en precio.
3. **Córdoba y OSDE Flux vs 210:** muchos leads que nunca contestaron. Son pedidos de cotización sin un plan Swiss claro detrás.
4. ChatGPT trae leads (28) pero ninguna venta, por ahora.
5. Falta la keyword real por lead. Para acercarse: export de Search Console por página (Rendimiento, filtrado por página).

## Cambios propuestos (más chico primero)

Páginas congeladas hasta el 21-dic (pruebas de títulos): `/ranking`, ficha de Swiss, fichas de OSDE 210/310/410/510, SMG20, marca×ciudad, `/cartillas/osde`. No se tocan antes.

1. **Después del 21-dic, `/ranking` y la ficha de Swiss:** son lo que más vende; asegurar el llamado a escribir por WhatsApp arriba del todo y la tabla de precio por edad con período y fuente.
2. **Comparativa S1 vs OSDE 210** (rama `claude/s1-vs-osde-210-por-edad`, lista para mergear después del 21-dic): el 210 es la página de entrada con 3 ventas y el S1 es el plan que más se separa en precio.
3. **`/para/adultos-mayores`:** decir con datos por edad (cuadro SSSalud) dónde conviene cada plan, en vez de prometer a todos; así llegan leads mejor calificados y se evita gastar tiempo del asesor.
4. **`/prepagas/cordoba` y `flux-vs-210`:** revisar que el formulario pida lo necesario para contactarlos y qué se ofrece (plan Swiss de la zona). Medir cuántos contestan.
5. **Medición:** repetir esta tabla mensualmente y pedir el export de Search Console por página para ver la keyword real.
