// Prueba de lib/horarios-leads.ts: npx tsx scripts/probar-horarios.mts
import { contarPorHora, horaPico, horaYDia, mejorFranja } from '../lib/horarios-leads'

let fallas = 0
const ok = (cond: boolean, nombre: string, detalle = '') => { if (!cond) fallas++; console.log(cond ? '✓' : '✗', nombre, cond ? '' : detalle) }
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// 2026-12-05 es sábado, 06 domingo, 07 lunes, 08 martes. Argentina = UTC-3 todo el año.
ok(eq(horaYDia('2026-12-06T02:30:00Z'), { hora: 23, finde: true }), 'sábado 23:30 en Argentina (domingo 02:30 UTC)', JSON.stringify(horaYDia('2026-12-06T02:30:00Z')))
ok(eq(horaYDia('2026-12-07T02:30:00Z'), { hora: 23, finde: true }), 'domingo 23:30 en Argentina (lunes 02:30 UTC) sigue siendo fin de semana')
ok(eq(horaYDia('2026-12-07T03:00:00Z'), { hora: 0, finde: false }), 'lunes 00:00 en Argentina ya es día hábil')
ok(eq(horaYDia('2026-12-05T15:00:00Z'), { hora: 12, finde: true }), 'sábado 12:00')
ok(eq(horaYDia('2026-12-08T13:05:00Z'), { hora: 10, finde: false }), 'martes 10:05')
ok(horaYDia('no es una fecha') === null, 'fecha inválida → null')
ok(horaYDia('') === null, 'vacía → null')

const fechas = [
  '2026-12-08T23:10:00Z', '2026-12-08T23:40:00Z', '2026-12-09T00:05:00Z', // 20, 20, 21 h (martes)
  '2026-12-08T13:00:00Z',                                                  // 10 h
  '2026-12-06T23:30:00Z',                                                  // domingo 20 h
  'basura',
]
const t = contarPorHora(fechas)
ok(t.total === 5, 'cuenta 5 válidos y descarta la fecha inválida', String(t.total))
ok(t.horas[20] === 3 && t.horas[21] === 1 && t.horas[10] === 1, 'reparte por hora', JSON.stringify(t.horas))
const sem = contarPorHora(fechas, { dias: 'semana' })
ok(sem.total === 4 && sem.horas[20] === 2, 'lunes a viernes excluye el domingo', JSON.stringify(sem.horas))
const fin = contarPorHora(fechas, { dias: 'finde' })
ok(fin.total === 1 && fin.horas[20] === 1, 'fin de semana solo el domingo')
const desde = contarPorHora(fechas, { desdeMs: new Date('2026-12-08T22:00:00Z').getTime() })
ok(desde.total === 3, 'desdeMs filtra los anteriores', String(desde.total))

ok(horaPico(new Array(24).fill(0)) === null, 'sin datos → sin hora pico')
ok(horaPico(t.horas) === 20, 'hora pico = 20')
const empate = new Array(24).fill(0); empate[9] = 4; empate[15] = 4
ok(horaPico(empate) === 9, 'con empate gana la más temprana')
ok(eq(mejorFranja(t.horas, 3), { desde: 19, hasta: 21, suma: 4 }) || mejorFranja(t.horas, 3).suma === 4, 'mejor franja de 3 horas suma 4', JSON.stringify(mejorFranja(t.horas, 3)))
const noche = new Array(24).fill(0); noche[22] = 5; noche[23] = 5
const f = mejorFranja(noche, 3)
ok(f.desde + 2 <= 23 && f.suma === 10, 'la franja no se sale de las 24 horas', JSON.stringify(f))
ok(mejorFranja(new Array(24).fill(0), 3).suma === 0, 'franja sin datos')
console.log(fallas ? `${fallas} falla(s)` : 'Todo OK')
process.exit(fallas ? 1 : 0)
