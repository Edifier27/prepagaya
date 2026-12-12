# Prompt para Claude in Chrome: Emergencias y Urgencias de Swiss Medical (12-dic-2026)

Para qué: completar la sección de guardias de /swiss-medical-center y de las sedes,
y ver si Swiss nombra guardias en otros lugares además de Barrio Norte.
Desde Claude Code la web de Swiss devuelve "Mantenimiento" o 403.

---

Necesito copiar, tal cual figura, la información de guardias y emergencias de la web oficial de Swiss Medical. No completes nada de memoria ni de otras webs: si un dato no está en la página, escribí "No figura".

1. Abrí https://www.swissmedical.com.ar/clinewsite/cma/barrio_norte.php. En el menú del sitio buscá "Emergencias y Urgencias" (está en la sección de servicios, no entre los centros) y abrilo. Anotá la URL exacta.
2. Algunas secciones pueden estar plegadas (acordeones, pestañas, "Ver más"). Abrilas todas, o leé el HTML completo, para no perder texto oculto.
3. Si la página enlaza a otras páginas del mismo sitio sobre guardias, emergencias, urgencias, médico a domicilio o ambulancias (por ejemplo, un listado de guardias o de sanatorios), abrí cada una y hacé lo mismo. No sigas links a otros sitios: solo anotá a dónde llevan.

Devolveme:

**A. Teléfonos y canales.** Copiá textual cada número o canal que figure: emergencias, urgencias, médico a domicilio, ambulancia, WhatsApp, app. Indicá para qué es cada uno y la página de donde sale.

**B. Una tabla por cada lugar con guardia que se nombre.** Una fila por lugar, con estas columnas:
- Nombre, tal cual figura (centro médico, sanatorio o clínica)
- Dirección
- Qué guardias tiene: clínica, pediatría, traumatología, ginecología y obstetricia, oftalmología, otorrino, odontología u otras
- Horario de cada guardia (24 hs, de 8 a 21, etc.)
- Teléfono, si es distinto de la central
- URL de la página de donde sale el dato

**C. Quién se atiende.** Copiá textual cualquier frase sobre quién puede usar la guardia o las emergencias: solo asociados, planes, copagos, si hace falta credencial, ART, etc.

**D. Diferencia entre emergencia, urgencia y consulta.** Si la página explica cuándo llamar y cuándo ir a la guardia, copiá ese texto textual.

**E. Contradicciones y cosas raras.** Horarios o direcciones que no coincidan entre páginas, links rotos (404), páginas en mantenimiento y textos que parezcan viejos (por ejemplo, de la pandemia).

Cada dato tiene que salir de una sola página, y esa URL tiene que figurar en la fila. Si "Emergencias y Urgencias" no existe o da error, decímelo, y buscá en el menú y en el buscador del sitio las palabras "guardia" y "emergencias".
