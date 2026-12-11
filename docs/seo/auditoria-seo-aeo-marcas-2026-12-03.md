# Auditoría SEO y AEO: Swiss Medical, OSDE, Sancor Salud y Avalian (3-dic-2026)

Barrido técnico del HTML generado (`next build`) de las **1.687 páginas** de las cuatro marcas, más una comparación antes/después de cada cambio. Complementa `swiss-medical-auditoria-2026-12-02.md`, `marcas-auditoria-2026-12-02.md` y `geo-2026-12-02.md`. Sin datos nuevos de Search Console (el último export es del 22-nov): la demanda y las prioridades siguen siendo las de esos informes.

## Páginas revisadas

| Tipo | Swiss | OSDE | Sancor | Avalian |
|---|---|---|---|---|
| Cartillas por zona y plan | 431 | 589 | 184 | 95 |
| Marca + ciudad | 56 | 59 | 59 | 53 |
| Planes y comparaciones de planes | 20 | 17 | 12 | 12 |
| Comparativas entre marcas | 7 | 15 | 10 | 4 |
| Coberturas | 8 | 7 | 0 | 8 |
| Guías | 6 | 2 | 2 | 2 |
| Cambios, derivar aportes, empresas, ficha | 2+1+2+1 | 2+1+2+1 | 3+1+1+1 | 2+1+1+1 |

## Lo que está bien (no tocar)

- **1 H1 por página, canonical en todas, 0 títulos repetidos** en las 1.687.
- **Migas (BreadcrumbList) y FAQPage en todas** las páginas; ninguna página fina (menos de 300 palabras).
- **Respuesta directa con dato** en el primer bloque de las fichas y de casi todos los tipos. Ejemplo de ficha: "OSDE tiene 5 planes. El más accesible en CABA y GBA, el 210, sale $327.964 por mes (precio de lista con IVA, una persona de 30 años, cuadro oficial de noviembre 2026)".
- Tablas HTML en fichas, coberturas, comparativas, cambios y derivar aportes; en el 88 % de las cartillas.

## Error encontrado y corregido: el mes de los precios

**El sitio rotulaba todos los precios con el mes global ("Noviembre 2026"), pero no todas las prepagas están en ese mes** (`periodoPorPrepaga` en `lib/data/precios-oficiales.json`):

| Prepaga | Mes real del cuadro cargado |
|---|---|
| Swiss Medical, OSDE, Sancor Salud, Galeno, Prevención Salud, Hospital Italiano, Luis Pasteur | Noviembre 2026 |
| Medifé | **Octubre 2026** |
| Avalian, Premedic | **Septiembre 2026** |

La ficha de Avalian decía "$288.674, noviembre 2026" con un valor de septiembre. Es el dato que más cita Google y las IA, y el criterio del sitio es "números con fuente y fecha, nada inventado".

**Qué se hizo:** `periodoTextoDe(slug)` en `lib/data/prepagas.ts` y su uso en las fichas, planes, comparaciones de planes, cartillas (sección de planes), derivar aportes, imagen social y en los textos de `/prepagas/[slug]`. En comparativas y cambios entre marcas se mantiene el mes global y se agrega "Los precios de X son del cuadro de Septiembre 2026, el último que tenemos cargado".

**Verificado** con el servidor levantado, antes y después: las 11 URLs de Swiss, OSDE, Sancor y `/ranking` (fichas, OSDE 210/310/410/510, SMG20, S1, Sancor 1500) quedaron **idénticas**; Avalian y Medifé cambiaron y ya no dicen "noviembre". Esto respeta lo congelado hasta el 21-dic porque esas marcas ya estaban en noviembre.

**Pendiente de fondo:** el archivo de precios se generó el 1-nov (`generado`) y el sitio dice que se actualiza cada 15 días. Hay que revisar si la SSSalud ya publicó los cuadros de octubre y noviembre de Avalian y Premedic, y de noviembre de Medifé, y regenerarlos (`scripts/cuadros-sssalud/generar.py`).

## Brechas que quedan

| # | Brecha | Dónde | Por qué importa | Cuándo |
|---|---|---|---|---|
| 1 | **Páginas de empresas sin tabla ni fuente**: 0 % de tablas, 16 % con fuente, fecha y Article; el primer bloque de Swiss no trae dato (0 de 2) y el de OSDE 1 de 2 | `/empresas/[marca]` | "osde empresas" 8.100 búsquedas/mes, "swiss medical empresas" 720, "sancor salud empresas" 590. Pero "osde empresas" puede ser el portal de empleadores, no compra | Necesito de Darío las equivalencias de planes corporativos |
| 2 | **Sin `dateModified`**: fichas (0 %), coberturas (0 %), derivar aportes (0 %), planes (67 %) | Fichas, `/coberturas`, `/derivar-aportes` | Las IA priorizan lo reciente | Fichas de Swiss: después del 21-dic. Hace falta una fecha real, no inventarla |
| 3 | **Sin schema Product/Offer en planes** (0 %); la ficha sí tiene AggregateOffer | `/prepagas/[marca]/[plan]` | Precio estructurado por plan | Planes de OSDE 210-510 y SMG20: después del 21-dic |
| 4 | **Títulos largos (más de 60 caracteres)**: 70 % de las páginas de ciudad (160 de 227) y 28 % de cartillas (368 de 1.299). **Descripciones de más de 160**: 85 % de ciudad, 31 % de cartillas | Ciudad y cartillas | Se cortan en el resultado | **No tocar las de ciudad**: están en medición desde el 26-nov. Cartillas: ver punto 5 |
| 5 | **`/cartillas/osde`**: 31.926 impresiones, posición 5,7, CTR 0,09 % | Cartilla de OSDE | La mayor distancia entre posición y clics | Prueba de título después del 21-dic |
| 6 | **Páginas de ciudad sin tabla HTML** (0 %) | Marca + ciudad | Las IA citan tablas | Después de que cierre la medición de títulos |
| 7 | **Sancor sin páginas de cobertura** (0; Swiss y Avalian 8) | `/coberturas/[tema]/sancor-salud` | Búsquedas "qué cubre" sin página | Faltan los datos oficiales de cobertura por plan |
| 8 | **`Organization` sin `sameAs` ni `contactPoint`** | Todo el sitio | Reconocimiento como entidad | Necesito los perfiles oficiales |

## Orden sugerido

1. **Ya (hecho):** mes real de los precios de Avalian, Medifé y Premedic.
2. **Esta semana:** regenerar los cuadros de la SSSalud (revisar si Avalian, Premedic y Medifé tienen mes más nuevo).
3. **Cuando Darío pase datos:** empresas (1), `sameAs` (8), cobertura de Sancor (7).
4. **Después del 21-dic:** 2, 3, 5 y 6 en este orden, midiendo cada uno en Search Console a las 2-4 semanas.
