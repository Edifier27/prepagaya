# "swiss medical planes precios": auditoría contra MiObraSocial (25-dic-2026)

Pedido de Darío: auditar la keyword "swiss medical planes precios", ver qué agregar para subir CTR y posición y pasar a MiObraSocial. Criterio de `AGENTS.md`: datos antes que intuición, el cambio más chico que mueva la búsqueda de más volumen, medido en Search Console a las 2-4 semanas.

## Límites (leer primero)

- **No pude ver el resultado de Google Argentina.** La búsqueda web de esta herramienta es de EE.UU. y no muestra en qué puesto está cada sitio para alguien en Argentina. La posición nuestra sale de Search Console; **la de MiObraSocial y la de ComparaYa no las conozco**.
- **ComparaYa no pude verificarla**: no aparece en las búsquedas y no tengo su dirección exacta. Pendiente que Darío pase la URL.
- Search Console (export del 25-dic, últimos 3 meses) no cruza consulta con página. La página dueña de la consulta es la ficha `/prepagas/swiss-medical` según `keywords-transaccionales-2026-12-12.md`.
- MiObraSocial se leyó en su HTML real (`/medicina-prepaga/swiss-medical/`, actualizado por ellos el 15-dic-2026).

## 1. Dónde estamos (Search Console, 3 meses al 25-dic)

| Consulta | Clics | Impresiones | CTR | Posición |
|---|---|---|---|---|
| swiss medical planes | 23 | 1.672 | 1,38 % | 6,76 |
| swiss medical planes precios | 8 | 1.223 | **0,65 %** | 7,41 |
| planes swiss medical | 13 | 1.021 | 1,27 % | 7,74 |
| swiss medical planes precios 2026 | 12 | 594 | 2,02 % | 6,92 |
| swiss medical precios | 4 | 380 | 1,05 % | 8,16 |
| planes swiss medical precios | 7 | 362 | 1,93 % | 7,20 |
| swiss medical planes y precios | 5 | 233 | 2,15 % | 7,97 |

- Estamos en la primera página (puesto 7 a 8) pero la consulta principal rinde la tercera parte que las variantes con "2026" o "y precios": **0,65 % contra 2 %**. A igual posición, el título/descripción de esa consulta convence menos.
- El grupo suma unas 5.900 impresiones y unos 75 clics en 90 días. Subir de puesto 7 a puestos 1-3 es donde está el volumen (swiss medical planes: 6.600 búsquedas por mes según Ads).

## 2. MiObraSocial vs nosotros

| | MiObraSocial | PrepagaYa |
|---|---|---|
| Título | "Swiss Medical 2026: Compará planes y precios → Cotizá online" | "Swiss Medical planes y precios 2026: compará los 12 en 1 min" |
| Descripción | "Swiss Medical desde $209620/mes · Planes S1, SMG20, SMG30 y más · Cartilla con 81.500 profesionales · Leé opiniones reales y cotizá sin compromiso." | "Los 12 planes de Swiss Medical lado a lado: desde $ 209.620/mes (oficial SSSalud, diciembre 2026). Tu precio con 15% OFF, sin DNI." |
| H1 | "Swiss Medical: Planes, Precios y Opiniones 2026 – Guía Completa" | "Swiss Medical: planes y precios de diciembre 2026" |
| Fecha visible | "Actualizado el 15 de diciembre de 2026" | "Diciembre 2026" (sin día) |
| Estrellas | 3,8/5 con 886 votos visibles | No |
| Precios por plan | 5 tarjetas (S1, SMG20, SMG30, SMG40, SMG50) con asterisco "orientativos no vinculantes, calculados estimativamente" | Cuadro oficial SSSalud, 12 planes, con período y fuente |
| Tabla HTML | No (tarjetas) | Sí, pero **por línea** (6 filas), no por plan |
| Datos estructurados | FAQPage, BreadcrumbList, InsuranceAgency | Service/AggregateOffer, FAQPage, BreadcrumbList |
| Largo | ~4.700 palabras | ~5.900 palabras |
| Formulario para cotizar | Arriba de todo | Botón "Cotizá" arriba |

**Lectura.** Contenido y datos no son nuestra debilidad: tenemos más palabras, el precio oficial con fuente y fecha, y los 12 planes. Las diferencias reales son:

1. **Autoridad.** Ya estaba en la auditoría del 24-sep y en `plan-backlinks.md`: ellos tienen links de medios por sus sondeos. Es lo que más pesa para pasar del puesto 7 al 3 y no se arregla con texto.
2. **Estrellas y fecha del día** en el resultado (ellos las muestran; nosotros no).
3. **La ficha de Swiss es la única de las grandes que sigue con el título "sin precio"**: OSDE y Sancor ya tienen el "desde $X" en el título (`FICHAS_TITULO_PRECIO = ['osde', 'sancor-salud']`); Swiss quedó afuera como control de la prueba de títulos. MiObraSocial sí pone el precio, en la descripción.
4. En las respuestas de IA, Google atribuyó a MiObraSocial precios de SMG30 y SMG40 que coinciden con la tabla oficial (`geo-2026-12-02.md`): **misma cifra, otra fuente mostrada.**

## 3. Qué agregar, en orden (el cambio más chico primero)

| # | Cambio | Qué mueve | Riesgo |
|---|---|---|---|
| 1 | **Título de la ficha de Swiss con el "desde $X"**: sumar `swiss-medical` a `FICHAS_TITULO_PRECIO`. Sale "Swiss Medical planes y precios 2026: desde $209.620" (51 caracteres; se actualiza solo cada mes con el cuadro oficial) | CTR de "swiss medical planes precios" (0,65 %) | Bajo. Las ventanas de la prueba de títulos terminaron el 21-dic: tocar la ficha ahora no contamina esa lectura si se exporta por fechas |
| 2 | **Tabla HTML por plan (12 filas)** arriba de la ficha: Plan, precio de lista a los 30 años, con 15% OFF, copago, red, fuente y fecha. Hoy la tabla es por línea y los precios por plan están en tarjetas | Posición, resumen de IA, extracto destacado | Medio: toca la estructura de una página que es el 22 % de los clics |
| 3 | **Fecha de actualización con día** ("Actualizado el 15 de diciembre de 2026" visible) y `dateModified` en los datos estructurados | CTR y confianza | Bajo. La fecha tiene que ser real (la del cuadro SSSalud cargado) |
| 4 | **Descripción** con dato propio: "Cuadro oficial SSSalud + 12 planes + copagos y cartilla" en vez de repetir el título | CTR | Bajo, pero cambia dos cosas a la vez con el #1: hacerlo en un segundo paso |
| 5 | **Autoridad**: avanzar `plan-backlinks.md` (sondeo propio con las cotizaciones) | Posición, el único que cambia puesto 7 por 3 | Es trabajo de semanas, no de código |

**Lo que no recomiendo:**
- Poner estrellas propias o un puntaje inventado. Las opiniones tienen que ser reales y Google ignora el puntaje de una marca sobre sí misma. Un sistema de "Calificá esta empresa" es producto aparte y hay que confirmar si la web tiene votos genuinos antes.
- Copiar el asterisco de "precios orientativos calculados estimativamente": ese es justo nuestro diferencial (cuadro oficial con período y fuente).

## 4. Medición

- Línea de base: tabla de la sección 1 (export del 25-dic).
- Después de cada cambio, medir a las 2 y a las 4 semanas **esas 7 consultas**, no la ficha entera. Éxito del #1: CTR de "swiss medical planes precios" de 0,65 % a más de 1,3 % sin perder posición. Menos de 30 % de cambio = sin señal.
- Los cambios 1 y 2 se hacen por separado, con dos semanas entre uno y otro.

## 5. Pendientes con Darío

- Dirección exacta de ComparaYa para auditarla (hay que habilitar el dominio).
- Captura del resultado de Google Argentina para "swiss medical planes precios" (puestos reales de MiObraSocial y ComparaYa).
- OK para el cambio #1.
