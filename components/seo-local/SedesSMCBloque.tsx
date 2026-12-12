import Link from 'next/link'
import { getSedeSMC, direccionesDeSede, type SedeSMC } from '@/lib/data/swiss-medical-center'

// Centros médicos propios de Swiss (Swiss Medical Center) en la provincia o
// localidad. El autocompletado de Google (12-dic-2026) muestra que "swiss
// medical neuquen / salta / lomas" se busca con la dirección del centro
// ("salta calle españa 943", "neuquen fotheringham", "salta turnos"): las
// páginas de marca + lugar tienen que llevar a la ficha del centro.
const SEDES_POR_LUGAR: Record<string, string[]> = {
  salta: ['salta'],
  'salta/salta-capital': ['salta'],
  neuquen: ['neuquen'],
  'neuquen/neuquen-capital': ['neuquen'],
  caba: ['barrio-norte', 'recoleta', 'los-arcos', 'barrio-parque', 'almagro', 'microcentro', 'dot'],
  'caba/recoleta-barrio-norte': ['barrio-norte', 'recoleta'],
  'caba/palermo': ['los-arcos', 'barrio-parque'],
  'buenos-aires': ['olivos', 'lomas-de-zamora', 'berazategui', 'alto-avellaneda', 'campana', 'tortuguitas'],
  'buenos-aires/vicente-lopez': ['olivos'],
  'buenos-aires/lomas-de-zamora': ['lomas-de-zamora'],
  'buenos-aires/berazategui': ['berazategui'],
  'buenos-aires/avellaneda-lanus': ['alto-avellaneda'],
}

export function sedesSMCEnLugar(prepagaSlug: string, provincia: string, localidad?: string): SedeSMC[] {
  if (prepagaSlug !== 'swiss-medical') return []
  const slugs = SEDES_POR_LUGAR[localidad ? `${provincia}/${localidad}` : provincia] ?? []
  return slugs.map(getSedeSMC).filter((s): s is SedeSMC => !!s)
}

export function SedesSMCBloque({ sedes, lugar }: { sedes: SedeSMC[]; lugar: string }) {
  if (!sedes.length) return null
  return (
    <section id="swiss-medical-center" className="mb-8 scroll-mt-20">
      <h2 className="text-xl font-bold text-gray-900 mb-3">
        {sedes.length === 1 ? `Swiss Medical Center en ${lugar}` : `Swiss Medical Center en ${lugar}: ${sedes.length} centros médicos propios`}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {sedes.map((s) => (
          <li key={s.slug} className="rounded-xl border border-gray-200 bg-white p-4">
            <Link href={`/swiss-medical-center/${s.slug}`} className="font-semibold text-gray-900 text-sm hover:text-[#E8002D] hover:underline">
              {s.nombre}
            </Link>
            <div className="text-sm text-gray-700 mt-0.5">{direccionesDeSede(s).join(' · ')}</div>
            <div className="text-xs text-gray-500 mt-1">Especialidades, horario, guardia y turnos</div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500 mt-3">
        Son los centros de atención ambulatoria de Swiss Medical (consultorios, estudios y turnos). <Link href="/swiss-medical-center" className="underline">Ver todos los Swiss Medical Center</Link>.
      </p>
    </section>
  )
}
