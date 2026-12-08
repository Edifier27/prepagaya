# Zonas y nichos: dónde hay demanda que no cubrimos (8-dic-2026)

Pedido de Darío: apuntar más a zonas y a nichos, comparar con la web y ver qué hueco se puede cubrir, **cuidando la canibalización**. Cruzo lo que la gente busca (Search Console al 22-nov y Planificador) con lo que el sitio tiene hoy.

## Fuentes y límites

- Search Console al 22-nov (`datos/gsc-2026-11-22/`): 3 meses, **top 1000 consultas**. Solo muestra lo que ya aparecemos: la demanda real es mayor. Para decidir cuánto, falta el Planificador (prompt al final).
- Reconocí lugares en las consultas con un diccionario propio de unas 700 localidades argentinas; puede dejar afuera alguno y confundir homónimos. Excluí consultas de clínicas ("sanatorio colegiales", "cemic saavedra") y de obras sociales sindicales.
- Cobertura del sitio: `lib/data/zonas.ts` (12 provincias, 59 localidades) y las páginas `marca × localidad`.
- No hay cruce de consulta por página.

## 1. Qué buscan, con lugar

El 25 % de las impresiones visibles (94.933 de 380.176) incluye un lugar. Los porcentajes de abajo son sobre ese total; sin las consultas de clínicas y de obras sociales sindicales quedan 86.511 (23 %).

| Patrón | Impresiones con lugar | Ejemplo |
|---|---|---|
| **"[marca] [ciudad]" y nada más** | **86 %** | "swiss medical rosario", "osde bariloche" |
| Cartilla, prestadores, clínicas | 4 % | "cartilla osde 310 caba" |
| "prepagas en [lugar]" | 2 % | "prepagas en tucumán" (posición 4,8), "prepagas en mendoza" (10,1) |
| "Mejores…" / ranking con lugar | menos de 1 % | "mejores obras sociales en salta" |
| Sucursal, teléfono, precio con lugar | menos de 1 % | "swiss medical tucumán dirección" |

**Lectura:** la demanda local está atada a la **marca**. "Prepagas en Banfield" o "mejores prepagas en [zona]" pesan poco en lo que vemos; lo que pesa es "[marca] [ciudad]", que casi seguro busca la sucursal (ver `marca-ciudad-2026-11-27.md`). Lo de "mejores" sí tiene volumen, pero **nacional** ("las 10 mejores prepagas de argentina": 522 impresiones en posición 5,8; "mejores obras sociales argentina": 768).

**Banfield ya está** (`/prepagas/buenos-aires/banfield`, igual que Temperley, Lomas de Zamora, Adrogué y otras 20 de Buenos Aires).

## 2. Dónde hay demanda y no hay página

### Provincias que no existen en el silo (12)

| Provincia | Impresiones (3 meses) | Clics | Ciudades y consultas |
|---|---|---|---|
| **Chubut** | **2.986** | 13 | Comodoro Rivadavia 2.278 ("swiss medical comodoro rivadavia" 895, "osde…" 599, "sancor salud…" 573), Puerto Madryn 375, Trelew 234, Esquel 99 |
| La Pampa | 1.405 | 6 | Santa Rosa 1.101, General Pico 304 |
| Río Negro | 1.115 | 13 | Bariloche 858, General Roca 143, Viedma 114 |
| Jujuy | 1.012 | 9 | Jujuy 1.012 |
| Santiago del Estero | 857 | 8 | Santiago del Estero 857 |
| San Juan | 589 | 1 | San Juan 589 |
| Tierra del Fuego | 562 | 3 | Río Grande 562 |
| La Rioja | 483 | 3 | La Rioja 483 |
| San Luis | 480 | 6 | San Luis 331, Villa Mercedes 149 |
| Santa Cruz | 432 | 2 | Río Gallegos 296, Caleta Olivia 136 |
| Catamarca | 392 | 4 | Catamarca 392 |
| Formosa | 59 | 2 | Formosa |
| **Total** | **10.372** | **70** | |

Ya aparecemos entre la posición 6 y la 10 por esas búsquedas (probablemente con las cartillas o las fichas), pero casi no nos hacen clic: **70 clics sobre 10.372 impresiones (0,7 %)**.

### Localidades que faltan dentro de provincias que sí tenemos

Luján (288, posición 5,5), Campana (285), Pergamino (277), San Nicolás (254), Junín (185), Pinamar (179), Olavarría (120), Trenque Lauquen (106), Lobos (91), San Vicente (85), Reconquista (65), Oberá (47). Total unas 2.000 impresiones. Las localidades de AMBA (Avellaneda/Lanús, Ramos Mejía/San Justo, Ituzaingó/Merlo, Tigre/San Fernando) **sí están**, agrupadas en páginas compuestas.

### Lo que ya cubrimos rinde bajo

Rosario 12.476 impresiones con CTR 0,41 %; Mendoza 7.845 con 0,55 %; Bahía Blanca 0,38 %; Lomas de Zamora 0,35 %; Tucumán 1,07 %; Corrientes 1,47 %. **Ese CTR bajo es lo que está en prueba** (títulos con sucursal, horario y teléfono; medición el 11 y el 25 de diciembre). No se toca hasta leerla.

## 3. Es viable: tenemos los datos

`lib/data/sucursales.json` (generado el 4-dic, se actualiza solo) tiene 434 sucursales oficiales con dirección, horario y, en la mayoría, teléfono: OSDE 157, Avalian 74, Galeno 72, **Swiss Medical 65**, Medifé 44, Premedic 22. **Sancor no tiene datos de sucursales** (ni fuente cargada).

Marcas con sucursal oficial en las ciudades de más demanda:

| Ciudad | Marcas con sucursal cargada |
|---|---|
| Comodoro Rivadavia | OSDE, **Swiss**, Galeno, Medifé, Avalian |
| Puerto Madryn | OSDE, **Swiss**, Galeno, Medifé, Avalian |
| Trelew | OSDE |
| Santa Rosa | OSDE, **Swiss**, Galeno, Avalian |
| Bariloche | OSDE, **Swiss**, Galeno, Medifé, Avalian |
| General Roca | **Swiss**, Galeno, Avalian |
| Viedma | OSDE, Galeno, Avalian |
| Jujuy | OSDE, **Swiss**, Galeno, Medifé |
| Santiago del Estero | OSDE, **Swiss**, Galeno |
| San Juan | OSDE, **Swiss**, Galeno, Medifé, Avalian |
| Río Grande | OSDE, Galeno, Medifé |
| Ushuaia | OSDE, **Swiss** |
| La Rioja | OSDE, Medifé |
| San Luis y Villa Mercedes | OSDE, **Swiss**, Galeno, Medifé |
| Río Gallegos | OSDE, **Swiss**, Medifé |
| Catamarca | OSDE |

**Swiss tiene sucursal oficial en 12 de estas ciudades**, así que se puede arrancar por Swiss.

## 4. Cómo abrir sin canibalizar ni caer en "páginas puerta"

### Una intención, una URL

| Intención | Página dueña | Qué NO crear |
|---|---|---|
| "[marca] [ciudad]" (sucursal, teléfono) | `/prepagas/[provincia]/[ciudad]/[marca]` | Otra página para "teléfono de [marca] en [ciudad]" |
| "prepagas en [ciudad]", "mejores prepagas en [ciudad]" | `/prepagas/[provincia]/[ciudad]` (la sección de ranking vive ahí) | Una página aparte de "mejores prepagas en X" |
| "prepagas en [provincia]" | `/prepagas/[provincia]` | — |
| "obra social [provincia]" | `/obras-sociales/[provincial]` | — |
| "cartilla [marca] [ciudad]" | `/cartillas/[marca]/[zona]` | — |
| "sanatorio X" | `/sanatorios/[slug]` | — |
| "[marca] teléfono" (nacional) | Guía `/guias/telefonos-[marca]` | Se mantiene: es otra intención (nacional) |

### Regla anti-páginas-puerta
Google penaliza páginas casi idénticas que solo cambian la ciudad. **Una página de lugar solo se crea si tiene al menos tres elementos únicos y verificables:** sucursal oficial (dirección, horario, teléfono), cartilla o prestadores de la zona, la obra social provincial, sanatorios del lugar, o qué prepagas operan allí. Sin eso, no se publica, aunque haya demanda.

### Reglas de ritmo
- Tandas por provincia, midiendo a las 2-4 semanas.
- No tocar las páginas existentes hasta leer la prueba del 11-dic.
- Las páginas nuevas arrancan con el patrón de título que gane esa prueba.
- Sancor: página de ciudad con teléfono y planes, sin sucursal (no hay dato); no prometer dirección.

## 5. Propuesta de despliegue

| Tanda | Provincias y ciudades | Páginas nuevas (aprox.) | Impresiones visibles en juego |
|---|---|---|---|
| **1** | Chubut (Comodoro, Madryn, Trelew, Esquel), La Pampa (Santa Rosa, General Pico), Río Negro (Bariloche, General Roca, Viedma), Jujuy, Santiago del Estero | 5 provincias, ~12 ciudades, y las páginas marca × ciudad de **Swiss y OSDE** con sucursal (~22) | ~7.400 |
| **2** | San Juan, Tierra del Fuego, La Rioja, San Luis, Santa Cruz, Catamarca | 6 provincias, ~9 ciudades, marca × ciudad de Swiss y OSDE | ~2.900 |
| **3** | Dentro de Buenos Aires: Luján, Campana, Pergamino, San Nicolás, Junín, Pinamar, Olavarría, Trenque Lauquen | 8 ciudades | ~1.700 |

**Esfuerzo real:** cada provincia necesita su ficha editorial (`ProvinciaSEO`: descripción, qué prepagas operan, obra social provincial, preguntas frecuentes, fecha de verificación). Eso hay que investigarlo con fuente por provincia: es lo que lleva tiempo, no el código.

## 6. El otro eje: nichos por perfil

Las páginas por perfil (`/para/[perfil]`) son **las de mejor CTR del sitio**:

| Página | Clics | Impresiones | CTR | Posición |
|---|---|---|---|---|
| `/para/adultos-mayores` | 446 | 11.736 | **3,8 %** | 5,1 |
| `/para/extranjeros` | 19 | 564 | 3,4 % | 4,4 |
| `/para/monotributistas` | 89 | 3.544 | 2,5 % | 6,8 |
| `/para/jovenes` | 16 | 670 | 2,4 % | 9,9 |
| `/para/familias` | 17 | 881 | 1,9 % | 6,4 |
| `/para/embarazadas` | 22 | 1.146 | 1,9 % | 8,5 |

Son 6 páginas, 609 clics, CTR 3,3 %: más del doble que las páginas de ciudad. Demanda por perfil en las consultas: **monotributo 5.100 impresiones (66 clics)**, "mayores de…" 1.059, jubilados 666, **discapacidad 586 (8 clics)**, fuerzas de seguridad 133, casas particulares 111, bancarios 60.

**Perfiles que no cubrimos y se buscan:** discapacidad (hoy solo una condición), empleadas de casas particulares, fuerzas de seguridad, bancarios, docentes, autónomos, estudiantes. El cruce **perfil × marca** ("osde para monotributistas", "swiss medical para jubilados") ya está identificado en `keywords-osde-swiss-sancor-2026-11.md` (vetas 5 y 6).

## 7. Qué falta para decidir (Planificador)

Los números de arriba son un piso. Para ordenar las tandas por volumen real hay que medir las frases (prompt al final del chat), por lugar:
- `prepagas en [lugar]` · `mejores prepagas [lugar]` · `obra social [lugar]`
- `swiss medical [lugar]` · `osde [lugar]` · `sancor salud [lugar]` · `[marca] [lugar] teléfono`

Lugares: los de las tandas 1 a 3, más candidatos de AMBA que podrían faltar (Hurlingham, José C. Paz, Moreno, Ezeiza, Zárate, Cañuelas, General Rodríguez, Villa Ballester).

## 8. Próximos pasos

1. **Volúmenes** de las frases de la sección 7.
2. **Leer la prueba del 11-dic** (títulos marca × ciudad) antes de definir el patrón de las páginas nuevas.
3. **Elegir la tanda 1** y armar la ficha editorial de cada provincia con fuentes (qué prepagas operan, obra social provincial).
4. **Perfiles:** medir volumen de discapacidad, casas particulares, fuerzas de seguridad y bancarios, y armar los que lo justifiquen.
