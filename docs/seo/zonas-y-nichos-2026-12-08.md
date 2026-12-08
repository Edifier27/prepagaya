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

## 5. Propuesta de despliegue (reordenada con el Planificador, 8-dic)

Orden por provincia, porque cada una necesita su página propia. Mezcla el rango del Planificador (suma de las 6 frases del lugar) con las impresiones de Search Console, que corrigen a los lugares con tilde que el Planificador subestima (ver sección 7).

| Tanda | Provincia y ciudades (rango mensual del Planificador) | Swiss tiene demanda y sucursal |
|---|---|---|
| **1** | **Chubut**: Comodoro Rivadavia 410–4.100, Puerto Madryn 320–3.200, Trelew 230–2.300, Esquel 110–1.100 · **Jujuy** 410–4.100 · **San Juan** 410–4.100 · **San Luis** 410–4.100 + Villa Mercedes 120–1.200 · **Río Negro**: Bariloche 310–3.100, General Roca 230–2.300, Viedma 30–300 | Comodoro, Madryn, Jujuy, San Juan, San Luis |
| **2** | **Catamarca** 320–3.200 · **Tierra del Fuego**: Ushuaia 310–3.100, Río Grande (subestimado: 562 impresiones en Search Console) · **La Pampa**: Santa Rosa 210–2.100, General Pico 120–1.200 · **Santiago del Estero** 230–2.300 · **La Rioja** 220–2.200 · **Santa Cruz**: Río Gallegos y Caleta Olivia (subestimados: 432 en Search Console) | Ushuaia |
| **3** | **Buenos Aires**: Campana 320–3.200, Moreno 320–3.200, Pergamino 210–2.100, Pinamar 110–1.100. Luján, San Nicolás, Junín y Olavarría quedan a medir sin tildes. Hurlingham, José C. Paz, Zárate y Ezeiza dan 10–200: **no justifican página** | Campana, Moreno, Pergamino |

**Esfuerzo real:** cada provincia necesita su ficha editorial (`ProvinciaSEO`: descripción, qué prepagas operan, obra social provincial, preguntas frecuentes, fecha de verificación). Hay que investigarla con fuente por provincia: es lo que lleva tiempo, no el código.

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

## 7. Resultado del Planificador (8-dic, 195 frases)

Pasaron 31 lugares por 6 frases cada uno, más 9 perfiles. **Google dio solo rangos** ("10–100", "100–1 mil"), porque la cuenta casi no gasta; con rangos no se puede armar un top ni sumar con precisión, solo ordenar por rangos sumados.

**Lo que dice el dato:**

1. **Todo el volumen está en las frases con marca.** 52 frases llegaron al rango más alto (100–1.000): Sancor 20, OSDE 18, Swiss 8, "obra social" 6. Las genéricas dan 10–100 o nada.
2. **"Mejores prepagas [lugar]" dio "Sin datos" en los 31 lugares.** No se justifica ninguna página con ese enfoque; confirma lo que ya mostraba Search Console. Se resuelve con la sección de ranking dentro de la página del lugar.
3. **"Prepagas en [lugar]" da 10–100 o nada.** Es un complemento de la página del lugar, no un frente propio.
4. **Sancor es la marca con más búsquedas locales** (20 de las 52) y a la vez es la que menos podemos ofrecer: sin datos de sucursales y sin páginas de cobertura. Con la regla anti-páginas-puerta, una página de ciudad de Sancor necesita al menos tres elementos únicos de esa ciudad. Hoy no los tenemos, salvo que aparezca una fuente oficial de oficinas o delegaciones.
5. **Swiss tiene demanda de 100–1.000 en 8 lugares** (Comodoro Rivadavia, Puerto Madryn, Jujuy, San Juan, Ushuaia, San Luis, Campana, Moreno) y **en los 8 tiene sucursal oficial cargada**.

**Rangos sumados por lugar** (las 6 frases; "Sin datos" cuenta 0):

| Rango | Lugares |
|---|---|
| 410–4.100 | Comodoro Rivadavia, Jujuy, San Juan, San Luis |
| 320–3.200 | Campana, Catamarca, Moreno, Puerto Madryn |
| 310–3.100 | Bariloche, Ushuaia |
| 230–2.300 | General Roca, Santiago del Estero, Trelew |
| 210–2.200 | La Rioja, Pergamino, Santa Rosa |
| 100–1.200 | General Pico, Villa Mercedes, Esquel, Pinamar, Luján, San Nicolás |
| Menos de 100–300 | Viedma, José C. Paz, Río Gallegos, Zárate, Ezeiza, Hurlingham, Olavarría, Río Grande, Junín |

**Cuidado: el Planificador subestima los nombres con tilde.** Dio "Sin datos" para frases que en Search Console tienen demanda: "osde río grande" 289 impresiones, "swiss medical río gallegos" 296, "osde luján" 288, "osde junín" 185, "swiss medical olavarría" 120. Probablemente agrupa las variantes bajo la versión sin tilde. Hay que repetir esas frases sin tildes.

**Tamaño del premio, con honestidad.** La suma de los rangos mínimos de los 31 lugares es de unas 5.700 búsquedas mensuales y la de los máximos de unas 56.000: demasiado ancho para fiarse. Search Console muestra unas 3.500 impresiones mensuales en las 12 provincias sin cobertura, lo que apunta al lado bajo del rango. Si se captura una parte razonable con buen puesto, el orden de magnitud es de **cientos de clics por mes, no miles**: significativo frente a los 70 clics de 3 meses que hoy tenemos en esas provincias, pero modesto frente al total de Google (~14.000 visitantes en noviembre). Es un programa incremental, no el que cambia la escala del sitio.

**Perfiles** (las frases "prepaga para…" dieron "Sin datos" casi todas):

| Frase | Rango mensual |
|---|---|
| obra social discapacidad | 100–1.000 (tendencia -90 %) |
| obra social casas particulares | 100–1.000 |
| prepaga para discapacidad, empleada doméstica, fuerzas de seguridad, bancarios, docentes, autónomos, estudiantes | Sin datos |

**El nicho por perfil se busca como "obra social", no como "prepaga".** Habría que repetir esos perfiles con ese enfoque.

## 8. Próximos pasos

1. **Repetir en el Planificador sin tildes** los lugares afectados (Junín, Luján, Olavarría, San Nicolás, Río Gallegos, Río Grande, Zárate, José C. Paz) y los perfiles con "obra social" en vez de "prepaga" (prompt en el chat).
2. **Leer la prueba del 11-dic** (títulos marca × ciudad) antes de definir el patrón de las páginas nuevas.
3. **Tanda 1** (Chubut, Jujuy, San Juan, San Luis, Río Negro): armar la ficha editorial de cada provincia con fuentes, empezando por las páginas de Swiss y OSDE, que tienen sucursal oficial.
4. **Sancor:** buscar una fuente oficial de oficinas o delegaciones por ciudad. Sin eso no se justifica página local (riesgo de páginas puerta).
5. **Descartar** páginas de "mejores prepagas en [lugar]" y las localidades de AMBA con menos de 100 búsquedas.
