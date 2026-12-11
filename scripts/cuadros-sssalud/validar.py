"""
Control antes de publicar los precios regenerados (lo corre la tarea
programada de .github/workflows/cuadros-sssalud.yml).

Compara lib/data/precios-oficiales.json nuevo contra la versión commiteada
(git HEAD). Falla (exit 1) si algún plan:
  - cambia más de UMBRAL (%) de un mes a otro, o
  - desaparece (estaba y ya no está).
Así un cambio raro en la fuente (plan renombrado, error de carga, región
distinta) no llega a la web sin que Darío lo revise.

Saltos revisados y aprobados (9-dic-2026): scripts/cuadros-sssalud/aprobados.json permite que una
prepaga pase el control con un salto de hasta "hasta_pct" % SOLO para el período indicado
("periodo"), así la aprobación no afloja la regla para los meses siguientes. Un plan que
desaparece nunca se aprueba. Para prepagas que no se quieren publicar mientras se verifican, ver
retener.json (generar.py).

Escribe un resumen en data/sssalud/ultimo-control.txt (se manda por Telegram).
"""
import json, os, subprocess, sys, time

UMBRAL = 15.0
RAIZ = os.path.join(os.path.dirname(__file__), '..', '..')
ARCHIVO = 'lib/data/precios-oficiales.json'


def main():
    nuevo = json.load(open(os.path.join(RAIZ, ARCHIVO), encoding='utf-8'))
    try:
        viejo_txt = subprocess.check_output(['git', 'show', f'HEAD:{ARCHIVO}'], cwd=RAIZ, text=True, encoding='utf-8')
        viejo = json.loads(viejo_txt)
    except subprocess.CalledProcessError:
        viejo = {'precios': {}}

    try:
        aprobados = json.load(open(os.path.join(os.path.dirname(__file__), 'aprobados.json'), encoding='utf-8'))
    except FileNotFoundError:
        aprobados = {}

    def aprobado(prep, dif):
        """Salto aprobado para esta prepaga: vale solo para el período indicado y hasta el tope fijado."""
        a = aprobados.get(prep)
        return bool(a) and nuevo.get('periodoPorPrepaga', {}).get(prep) == a.get('periodo') and abs(dif) <= a.get('hasta_pct', 0)

    problemas, cambios, saltos_aprobados = [], [], {}
    for prep, planes in viejo['precios'].items():
        for plan, antes in planes.items():
            ahora = nuevo['precios'].get(prep, {}).get(plan)
            if ahora is None:
                problemas.append(f'{prep}/{plan}: desapareció (antes ${antes:,})')
                continue
            dif = (ahora / antes - 1) * 100
            if abs(dif) > UMBRAL:
                if aprobado(prep, dif):
                    saltos_aprobados.setdefault(prep, []).append(f'{plan} {dif:+.1f}%')
                    cambios.append(dif)
                else:
                    problemas.append(f'{prep}/{plan}: {dif:+.1f}% (${antes:,} → ${ahora:,})')
            elif abs(dif) > 0.01:
                cambios.append(dif)

    lineas = [f"Cuadros SSSalud — período {nuevo.get('periodoTexto')} (generado {nuevo.get('generado')})"]
    if cambios:
        lineas.append(f'{len(cambios)} planes cambiaron de precio, entre {min(cambios):+.2f}% y {max(cambios):+.2f}%.')
    else:
        lineas.append('Sin cambios de precio.')
    # Prepagas retenidas en su último cuadro confirmado (retener.json): que se vea en el resumen y no se olvide
    try:
        retenidas = json.load(open(os.path.join(os.path.dirname(__file__), 'retener.json'), encoding='utf-8'))
    except FileNotFoundError:
        retenidas = {}
    hoy = time.strftime('%Y-%m-%d')
    for slug, r in retenidas.items():
        vencida = r.get('revisar_antes_de') and hoy > r['revisar_antes_de']
        lineas.append(f"⏸ {slug} retenida en el cuadro {r['hasta']} (desde {r.get('desde', '?')}){' — VENCIDA, revisar' if vencida else ''}: {r.get('motivo', '')[:140]}")
    for prep, xs in saltos_aprobados.items():
        a = aprobados[prep]
        lineas.append(f"✔ {prep}: {len(xs)} planes con salto aprobado el {a.get('aprobado', '?')} (período {a['periodo']}): {a.get('motivo', '')[:140]}")
    if problemas:
        lineas.append(f'⚠ {len(problemas)} planes para revisar (no se publicó):')
        lineas += [f'  • {p}' for p in problemas[:25]]
    resumen = '\n'.join(lineas)
    open(os.path.join(RAIZ, 'data', 'sssalud', 'ultimo-control.txt'), 'w', encoding='utf-8').write(resumen)
    print(resumen)
    sys.exit(1 if problemas else 0)


if __name__ == '__main__':
    main()
