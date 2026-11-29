# Auditoría de canibalización, estudiantes y obras sociales (28-nov-2026)

Pedido de Darío: auditar la web por canibalización de palabras clave, seguir investigando el mercado de estudiantes extranjeros y seguir con obras sociales para sumar volumen.

## 1. Canibalización

**Método**:
- Título y canonical de las 2.960 páginas del build (659 son noindex; las redirigidas quedan afuera).
- Búsqueda de títulos repetidos y de pares de secciones distintas con los mismos términos (similitud de 0,5 o más).
- Cruce con Search Console (export del 22-nov) y con los enlaces entre páginas.

**Resultado**:
- **Títulos repetidos entre páginas indexables: 0.**
- **Plan de Salud Hospital Italiano por barrio** (Belgrano, Palermo, Quilmes, Pilar, Adrogué…): eran copias de la ficha, con los mismos planes y precios. Ahora tienen canonical a `/prepagas/hospital-italiano` y salen del sitemap, igual que "en CABA" y "en Buenos Aires" (PR del 28-nov).
- **`/prepagas-en/[ciudad]` contra el silo `/prepagas/[provincia]/[localidad]`**: no es canibalización. Las 11 ciudades duplicadas ya tienen redirección 308 (`lib/redirecciones-ciudades.ts`) y no están en el sitemap; el build igual genera su HTML. Queda solo Bariloche (Río Negro no tiene página de provincia).
- **`/cambios/X-a-Y` contra `/comparativas/X-vs-Y`** (por ejemplo, "De OSDE a Swiss Medical: ¿conviene cambiarse?", 6.801 impresiones, contra "Swiss Medical vs OSDE", 3.884): intenciones distintas (cambiarse o comparar) y se enlazan en las dos direcciones. Se deja igual.
- **`/para/estudiantes-extranjeros` contra `/guias/seguro-medico-obligatorio-extranjeros`**: estudiantes contra la ley. Se enlazan entre sí. Se deja igual.
- **Casos ya resueltos esta semana**:
  - la página del Flux contra Flux vs 210;
  - la ficha del Italiano contra sus páginas por zona;
  - "[prepaga] [ciudad]" (planes y sucursal) contra la cartilla por zona, con intenciones separadas y enlaces cruzados.

## 2. Estudiantes extranjeros: búsquedas nuevas

Autocompletado del 28-nov, 526 consultas, 173 variantes nuevas relevantes.

| Intención | Ejemplos | Hoy |
|---|---|---|
| **Obra social o prepaga para estudiantes universitarios** (argentinos y extranjeros) | "obra social para estudiantes universitarios", "prepaga para estudiantes universitarios", "seguro médico para universitarios", "obra social para estudiantes" + UBA, UNC, UNR, UNLP, UNNE, UNT, Córdoba, Tucumán | No hay página y no aparecemos en Search Console. Es la veta nueva más grande |
| Atención médica de extranjeros | "atención médica para extranjeros en argentina", "hospital público extranjeros", "seguro médico argentina obligatorio / precio / barato" | La responden `/guias/seguro-medico-obligatorio-extranjeros` y `/para/extranjeros` |
| Certificado de cobertura | "certificado de cobertura médica", "certificado de cobertura swiss medical", "certificado cobertura médica visa" | Lo nombran las páginas de extranjeros; no hay una pregunta propia |
| Requisitos por país | "requisitos para estudiar en argentina siendo peruano / boliviano / colombiano / ecuatoriano / venezolano / chileno" | Intención informativa, compite con universidades y Migraciones. Prioridad baja |
| UBA y extranjeros | "uba extranjeros", "uba aranceles extranjeros", "uba medicina extranjeros" | Noticias y trámites de la universidad. No es nuestro |
| Inglés | "argentina student visa requirements / cost / process" | Se puede sumar a la sección `#students` de la guía en inglés |

**Para decidir con Darío (estudiantes universitarios)**:
- ¿Página propia o dentro de `/para/jovenes`? "Prepaga para jóvenes" y "prepaga para estudiantes universitarios" se parecen.
- Hasta los 25 años, el hijo estudiante sigue en la obra social de los padres (ya lo explica `/guias/hijos-21-a-25-anos-obra-social`, con 11.368 impresiones).
- Lo que se busca por universidad (UNC, UNR…) habría que verificarlo una por una antes de publicar, porque cada universidad tiene su propio servicio de salud.

## 3. Obras sociales: volumen

El bloque de obras sociales suma 529.000 impresiones en 3 meses.
- **Conversión**: monotributo convierte al 4%; códigos, al 0,1% (lo buscan contadores y RRHH que cargan altas); las fichas sindicales, cerca del 1%.
- **Patrón de búsqueda**: "[sigla] obra social" o el nombre completo. Por ejemplo, "osmata obra social" (2.205 impresiones, CTR 0,23%), "ossacra obra social" (1.856, 0,11%) y "osuomra obra social" (706, 0,28%). Los títulos no lo decían así.
- **Cambio (28-nov)**:
  - el molde de las 57 fichas del registro pasa a "[SIGLA] obra social ([sindicato]): teléfono, código y cómo cambiarte";
  - OSSACRA, que tiene título propio, pasa a "OSSACRA obra social (Amasalud): …".
- **Base para medir** (Search Console al 22-nov): las 57 fichas suman 717 clics y 164.405 impresiones, CTR 0,44%. Medir el 12-dic y el 26-dic.

## 4. Página de universitarios (29-nov)

Darío decidió hacer una página propia: `/para/estudiantes-universitarios`, con el título "Obra social o prepaga para estudiantes universitarios 2026".

**Qué intención toma y con qué no compite**:
- Toma "qué cobertura tengo si estudio": obra social de los padres hasta los 25, lo que da la universidad, trabajo o monotributo, y prepaga.
- No compite con `/para/jovenes`, que es sobre el plan más barato y le cede la palabra "prepaga para estudiantes".
- No compite con la guía de hijos de 21 a 25, que es sobre la ley.
- Las tres se enlazan entre sí, y también la de estudiantes extranjeros.

**Datos con fuente**:
- Ley 23.660, artículo 9.
- PASoS de la UNC (unc.edu.ar).
- Programa de salud de la UBA para alumnos sin cobertura (extension.rec.uba.ar).
- Precios a los 22 años, del cuadro oficial del mes.
- No nombré servicios de otras universidades (UNR, UNLP, UNT, UNNE) que no pude verificar en fuentes oficiales.

**Medición**: hoy no tiene impresiones. Revisar en Search Console el 26-dic las consultas con "estudiantes universitarios" y "para estudiantes".
