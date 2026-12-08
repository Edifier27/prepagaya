# Cobertura de operaciones y tratamientos, y clínicas por especialidad (8-dic-2026)

Pedido de Darío (8-dic): abrir volumen de búsqueda con contenido de **cobertura de operaciones y tratamientos por prepaga** y con **clínicas por especialidad**, empezando por las clínicas de Swiss Medical, y llevar siempre la búsqueda informativa o intermedia a la intención de compra. Antes de decidir nada: qué tenemos, qué falta y qué se puede afirmar con fuente.

## Resumen

1. **El hueco es real y está medido en el contenido:** hoy cubrimos servicios (odontología, óptica, psicología, fertilidad…), no **procedimientos**. "Hernia", "catarata", "vesícula", "artroscopía", "ligamento/menisco": cero menciones en `coberturas`, `coberturas-marca`, `condiciones`, guías y blog.
2. **El ángulo que encaja con el sitio** es el intermedio: "¿Cubre mi prepaga la operación de X?", "¿Dónde operarse de X?". No es el médico ("qué es una hernia"), no es la compra directa ("mejor prepaga"): es el punto donde la persona ya piensa en afiliarse o en usar lo que tiene.
3. **Las especialidades de las clínicas se pueden afirmar solo con fuente.** Hoy el código lo hace bien: solo marca una especialidad cuando es institucional (FLENI, Favaloro, ICBA). Para ir más allá (Los Arcos en neurología, cardiología y traumatología) hace falta la fuente de cada una. Hoy tengo evidencia parcial; ver sección 3.
4. **Riesgo principal: salud es contenido de alta exigencia para Google.** Se maneja siendo descriptivos (qué cubre, dónde, cómo se tramita), con fuentes oficiales, fecha y un médico asesor que revise cualquier frase clínica. Nada hecho en masa.

## 1. Qué tenemos hoy

| Pieza | Qué es | Rendimiento (Search Console, 3 meses, top 1000) |
|---|---|---|
| `/coberturas/[tema]` y `/coberturas/[tema]/[marca]` | 12 temas de servicio (psicología, maternidad, odontología, fertilidad, oncología, medicamentos, urgencias, óptica, rehabilitación, cirugía bariátrica, ortodoncia, cirugía estética, exterior), por marca. Sancor: sin páginas | 35 páginas, 760 clics, 71.489 impresiones, CTR 1,06 % |
| `/condiciones/[slug]` | 8 condiciones (diabetes, celiaquía, hipertensión, preexistencias, salud mental, artritis, autismo, enfermedad cardiovascular, discapacidad) × marcas, 40 entradas | 8 páginas en el top, 230 clics, 12.757 impresiones, CTR 1,8 % |
| `/sanatorios/[slug]` | Qué prepagas atienden cada sanatorio, de las cartillas oficiales. Campo `especialidad` solo si es institucional | 55 páginas, 1.543 clics, 98.551 impresiones, CTR 1,57 %; varias en posición 4 a 5 |
| `/prensa/clinicas-compradas-por-prepagas` y red propia | Compras de clínicas y qué sanatorios son de cada prepaga | 1 página, tráfico mínimo (nueva) |
| Procedimientos puntuales (hernia, prótesis, cesárea, cataratas…) | **No existe** | — |

Lectura: las páginas de salud que ya tenemos tienen buen CTR (1,06 % a 1,8 %), pero **entre las 1.000 consultas visibles solo 3 son médicas** (452 impresiones: "reintegro celiaquía 2026", "monto celiaquía 2026", "ortodoncia osde 210"). No hay señal de que el contenido informativo de salud nos esté trayendo tráfico: lo que rinde es el cruce con la prepaga.

## 2. Escalera de palabras clave: de la información a la compra

| Escalón | Ejemplo (hernia de disco) | ¿Es para nosotros? | Qué página lo atiende |
|---|---|---|---|
| Informativa médica | "hernia de disco síntomas", "qué es" | **No.** Compite con hospitales y medios de salud; sin intención de compra; exige autoría médica | — |
| Informativa con cobertura | "operación de hernia de disco cobertura obra social", "¿cubre la prepaga la cirugía de columna?" | **Sí. Es el escalón principal** | `Cobertura de [procedimiento]` |
| Intermedia con lugar | "dónde operarse de hernia de disco", "mejor clínica de columna en CABA", "Los Arcos neurocirugía" | **Sí** | Clínica por especialidad + qué prepagas la incluyen |
| Costo | "cuánto cuesta operar una hernia de disco" | Solo si hay fuente oficial de precios; **no inventar montos** | Sección dentro de la página de cobertura |
| Compra | "prepaga que cubre cirugía de columna", "Swiss Medical cirugía de columna" | **Sí** | La misma página lleva al comparador y a cotizar |

Cada página de cobertura de procedimiento tiene la misma estructura, para que sea comparable y citable por las IA:

1. **Respuesta directa:** qué dice el PMO (Programa Médico Obligatorio) y qué cubre cada prepaga, con la fuente.
2. **Tabla HTML por marca y plan:** cobertura, copago, autorización, y límites o topes si la fuente los trae.
3. **En qué clínicas se hace** (solo las que la fuente documenta) y qué prepagas las incluyen.
4. **Cómo se tramita:** autorización, plazos, reintegros.
5. **Cierre comercial:** "Cotizá Swiss Medical" con las clínicas propias que sí lo hacen, sin prometer nada que no figure en el plan.
6. Fecha de revisión, fuente y "no es consejo médico".

## 3. Clínicas por especialidad: qué se puede afirmar hoy

Regla actual del código (`lib/data/sanatorios-seo.ts`): la especialidad se marca "solo si es su especialidad institucional: lo dice su nombre o es un instituto monotemático". Ir más allá es una afirmación editorial y **necesita fuente**.

Las 8 clínicas propias de Swiss que tiene el repo (`SANATORIOS_PROPIOS`): Suizo Argentina, Los Arcos, Agote, Zabala, Olivos, San Lucas, Las Lomas y Altos de Salta. **Darío confirmó el 8-dic que las 8 son de Swiss Medical** (la búsqueda web no lo pudo confirmar para Zabala; cuando se publique, citar la fuente oficial de Swiss). La ficha de Swiss dice 11 sanatorios propios: **faltan 3 por identificar**.

### Evidencia reunida hoy sobre Los Arcos

| Dato | Fuente | Nivel |
|---|---|---|
| Neurocirugía y neurointervencionismo en el servicio de hemodinamia de Los Arcos; trayectoria previa en el servicio de neuroangiografía y neurocirugía endovascular de FLENI, 1989 a 1995 | Currículum de un profesional publicado por Swiss Medical (PDF, nov-2020) | **Oficial.** Es un neurocirujano, no un neurólogo, y la trayectoria en FLENI es de hace 30 años. No se puede decir "médico actual de FLENI" |
| Residencia de neurología a cargo del Instituto de Neurología y Neurocirugía de Los Arcos | Resultado de búsqueda que apunta a un PDF de Swiss; **no pude abrirlo** (sitio en mantenimiento) | Sin verificar |
| Cardiología y cirugía cardiovascular, neurología y neurocirugía, oncología | Directorio de terceros | Sin verificar |
| Red de centros de ACV | Listado de Angels Initiative (tercero) | Sin verificar |
| **Traumatología en Los Arcos** | **No encontré fuente.** Hay traumatólogos de Swiss en Olivos, pero no ligados a Los Arcos | **Sin respaldo hoy** |
| Suizo Argentina: referente en maternidad y cirugías | Guía de un comparador (tercero) | Sin verificar |
| Agote, Zabala, Olivos, San Lucas, Las Lomas, Altos de Salta | Son propias de Swiss (lo confirmó Darío). **Especialidades: nada oficial encontrado** | Propiedad confirmada; especialidades sin respaldo |

**Sobre "tiene médicos que trabajaron en instituciones prestigiosas":** es un argumento válido, pero hay que usarlo con cuidado. Solo con trayectoria publicada por la propia clínica, con fechas, y revisando que el profesional siga en el servicio. Nunca "ex FLENI" a secas. No publicar nombres ni matrículas sin que la clínica los publique, y mejor hablar del servicio que de una persona.

**Fuentes admisibles, en orden:** (1) la página oficial de servicios o centros de la clínica; (2) documentos institucionales (programas de residencia, memorias, fichas de profesionales publicadas por la clínica); (3) certificaciones o redes oficiales verificables (centros de ACV, acreditaciones); (4) el nombre y el tipo de institución. Los directorios de terceros no alcanzan.

El sitio oficial de Swiss estaba en mantenimiento al intentar leerlo; hace falta leerlo desde un navegador real (prompt al final).

## 4. Piloto propuesto: procedimientos candidatos

Ordenados por afinidad con lo que ya tenemos (clínica propia de Swiss y cobertura documentable). **El orden final lo define el volumen**: falta medirlo en el Planificador.

| # | Procedimiento | Especialidad | Clínica propia de Swiss con posible vínculo (a verificar) |
|---|---|---|---|
| 1 | Cirugía de columna / hernia de disco | Neurocirugía, traumatología | Los Arcos |
| 2 | Prótesis de rodilla y de cadera | Traumatología | Los Arcos, Olivos |
| 3 | Cesárea y parto | Maternidad | Suizo Argentina |
| 4 | Angioplastia, stent y bypass | Cardiología | ICBA (de Swiss), Los Arcos |
| 5 | Cirugía de cataratas | Oftalmología | — |
| 6 | Vesícula, apendicitis y hernia inguinal | Cirugía general | Agote, Olivos |
| 7 | Cirugía bariátrica (ya existe como tema de servicio: pasar a procedimiento) | Cirugía | — |
| 8 | Artroscopía, ligamento cruzado y menisco | Traumatología | Los Arcos, Olivos |
| 9 | Cáncer de mama (qué cubre la prepaga: estudios, cirugía, quimioterapia) | Oncología | — |
| 10 | Várices y amígdalas / adenoides | Cirugía vascular, otorrino | — |

Cada una: una página de cobertura por procedimiento (hub) con filas por marca, siguiendo el patrón de `coberturas-marca`. **Sancor y Medifé** quedan fuera hasta tener datos oficiales de cobertura por plan.

## 5. Reglas para no arriesgarse (salud es de alta exigencia)

- **Descriptivo, no clínico.** Cobertura, lugar, trámite. Sin consejos de tratamiento ni diagnóstico.
- **Fuentes oficiales y fecha de revisión** en cada página: PMO, fichas de plan, cartillas oficiales, sitios de las clínicas.
- **Un médico asesor** que revise cualquier frase clínica y firme como revisor (a definir con Darío).
- **Nada de montos inventados.** Si la fuente no trae precio, la página lo dice.
- **Tandas chicas:** 10 páginas, medir a las 2-4 semanas en Search Console, y recién ahí escalar.
- **Una intención por URL:** revisar `nichos-y-canibalizacion-2026-10.md` antes de crear cada página y no competir con `coberturas`, `condiciones` o `sanatorios`.
- **Sin producción en masa con IA sin revisión humana.**

## 6. Frases para el Planificador (volumen)

Para cada procedimiento de la sección 4 (reemplazar `[X]`):
- `[X]` · `operación de [X]` · `[X] cobertura obra social` · `[X] cobertura prepaga` · `[X] cuánto cuesta` · `dónde operarse [X]` · `[X] recuperación`

Por especialidad (traumatología, neurología, cardiología, oncología, maternidad):
- `clínica de [especialidad] caba` · `mejor clínica de [especialidad]` · `sanatorio los arcos [especialidad]` · `swiss medical [especialidad]` · `prepaga cubre [especialidad]`

Por clínica de Swiss: `sanatorio los arcos` · `sanatorio los arcos teléfono` · `clínica suizo argentina` · `clínica suizo argentina teléfono` · `sanatorio agote` · `clínica olivos` · `clínica zabala` · `sanatorio san lucas` · `sanatorio las lomas`

## 7. Próximos pasos

1. **Volúmenes** (Planificador) de las frases de la sección 6.
2. **Leer las páginas oficiales de las clínicas de Swiss** desde un navegador real y registrar especialidades con su URL.
3. **Darío:** de dónde sale lo de traumatología, neurología y cardiología en Los Arcos, y si hay un médico que pueda revisar y firmar.
4. Con 1 y 2, **elegir las 10 páginas piloto** y armar la plantilla.
5. Después del 21-dic, enlazar el piloto desde las fichas.
