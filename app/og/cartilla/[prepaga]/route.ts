import { prepagas } from '@/lib/data/prepagas'
import { imagenCartilla } from '@/lib/og/tarjeta'

// Imagen de las páginas de cartilla /cartillas/[prepaga] (ver lib/og/tarjeta.tsx)
export const dynamicParams = false

export function generateStaticParams() {
  return prepagas.map((p) => ({ prepaga: p.slug }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ prepaga: string }> }) {
  const { prepaga } = await params
  return (await imagenCartilla(prepaga)) ?? new Response('No encontrado', { status: 404 })
}
