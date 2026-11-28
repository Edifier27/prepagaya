# Plan de Salud Hospital Italiano: una sola página dueña (28-nov-2026)

**Problema.** "hospital italiano plan de salud" tiene 3.120 impresiones, posición 10,5 y CTR 0,1% (Search Console al 22-nov). Las variantes con "precios" o "prepaga" suman unas 700 más. Se las repartían tres páginas con el mismo contenido (mismos planes y precios, porque el Italiano solo opera en el AMBA):

| Página | Clics | Impresiones | CTR | Posición |
|---|---|---|---|---|
| /prepagas/hospital-italiano (ficha, 11 leads/mes) | 85 | 4.629 | 1,84% | 6,5 |
| /prepagas/caba/hospital-italiano | 56 | 11.049 | 0,51% | 8,1 |
| /prepagas/buenos-aires/hospital-italiano | 9 | 2.155 | 0,42% | 9,9 |
| /sanatorios/hospital-italiano (otra intención: el hospital como prestador) | 57 | 9.380 | 0,61% | 6,7 |

**Qué cambió:**
- **Ficha**: título "Plan de Salud Hospital Italiano: planes y precios 2026". Antes decía "Hospital Italiano planes y precios 2026: compará los 2", sin "plan de salud". El resto de las fichas no cambia.
- **Páginas "en CABA" y "en Buenos Aires"**: canonical a la ficha y fuera del sitemap (`ZONA_CANONICA_FICHA` en `lib/data/zonas.ts`).
- **Ficha**: bloque "¿Querés atenderte en el Hospital Italiano con otra prepaga?". Swiss Medical lo tiene en cartilla para internación desde el SMG20 y S2 (Global), según su cartilla oficial; trae botón de cotizar Swiss (`desde=italiano-swiss`).
- **/sanatorios/hospital-italiano**: enlaza a la ficha con "¿Buscás el Plan de Salud del Hospital Italiano? Planes y precios".

**Medir el 12-dic y el 26-dic.**
- Impresiones, clics y posición de la ficha.
- Que las páginas de CABA y Buenos Aires bajen y la ficha suba.
- Leads con `desde=italiano-swiss`.

Si la ficha no gana lo que pierden las otras dos, revisar el canonical.
