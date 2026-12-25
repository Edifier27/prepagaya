import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { prepagas } from '@/lib/data/prepagas'
import { cartillaConNombre } from '@/lib/cartilla-plan-nombre'
import { formatPrecio, precioDesde } from '@/lib/utils'
import { OG_SIZE, mes } from '@/lib/og/datos'
import { getCartilla } from '@/lib/data/cartilla-zonas'

// Imagen de cada plan y de cada ficha (20-oct-2026): tarjeta con nuestros
// datos (precio oficial a los 30 años, copago, red, cartilla) en vez de una
// foto de marca. Va como vista previa al compartir (WhatsApp, redes), visible
// en la página para la miniatura de Google y Google Imágenes, y en el JSON-LD.
// Se arma con los mismos datos de la página: cambia sola con cada cuadro.

function Tarjeta({ color, marca, titulo, precio, nota, pastillas }: {
  color: string
  marca: string
  titulo: string
  precio: string
  nota: string
  pastillas: string[]
}) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: 'white', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', height: '18px', background: color }} />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '56px 72px 0' }}>
        <div style={{ display: 'flex', fontSize: '40px', fontWeight: 700, color }}>{marca}</div>
        <div style={{ display: 'flex', fontSize: '76px', fontWeight: 800, color: '#111827', lineHeight: 1.05, marginTop: '6px' }}>{titulo}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', marginTop: '36px' }}>
          <div style={{ display: 'flex', fontSize: '84px', fontWeight: 800, color: '#111827' }}>{precio}</div>
        </div>
        <div style={{ display: 'flex', fontSize: '28px', color: '#4B5563', marginTop: '4px' }}>{nota}</div>
        <div style={{ display: 'flex', gap: '14px', marginTop: '34px' }}>
          {pastillas.map((p) => (
            <div key={p} style={{ display: 'flex', fontSize: '26px', fontWeight: 700, color: '#374151', background: '#F3F4F6', borderRadius: '999px', padding: '10px 26px' }}>{p}</div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '0 72px 40px' }}>
        <div style={{ display: 'flex', fontSize: '30px', color: '#E8002D' }}>Compará y cotizá en 1 minuto</div>
      </div>
    </div>
  )
}

export function imagenPlan(prepSlug: string, planSlug: string): ImageResponse | null {
  const prep = prepagas.find((p) => p.slug === prepSlug)
  const plan = prep?.planes.find((pl) => pl.slug === planSlug)
  if (!prep || !plan) return null
  const conPrecio = Number.isFinite(plan.precio)
  const cartilla = cartillaConNombre(prep.slug, plan)
  return new ImageResponse(
    <Tarjeta
      color={prep.colorPrimario}
      marca={prep.nombre}
      titulo={plan.nombre}
      precio={conPrecio ? `${formatPrecio(plan.precio)} /mes` : 'Precio a cotizar'}
      nota={conPrecio ? `30 años · Precio oficial SSSalud · ${mes()}` : `${prep.nombre} no publica precio oficial de este plan`}
      pastillas={[plan.copago ? 'Con copago' : 'Sin copago', plan.redAbierta ? 'Red abierta' : 'Red cerrada', ...(cartilla ? [`Cartilla ${cartilla}`] : [])]}
    />,
    OG_SIZE,
  )
}

export function imagenPrepaga(prepSlug: string): ImageResponse | null {
  const prep = prepagas.find((p) => p.slug === prepSlug)
  if (!prep) return null
  const desde = precioDesde(prep)
  const conPrecio = Number.isFinite(desde)
  const sinCopago = prep.planes.filter((pl) => !pl.copago).length
  return new ImageResponse(
    <Tarjeta
      color={prep.colorPrimario}
      marca={prep.nombre}
      titulo={`${prep.planes.length} planes comparados`}
      precio={conPrecio ? `desde ${formatPrecio(desde)} /mes` : 'Precio a cotizar'}
      nota={conPrecio ? `30 años · Precios oficiales SSSalud · ${mes()}` : `${prep.nombre} no publica precios oficiales`}
      pastillas={[sinCopago ? `${sinCopago} sin copago` : '', prep.planes.length - sinCopago ? `${prep.planes.length - sinCopago} con copago` : ''].filter(Boolean)}
    />,
    OG_SIZE,
  )
}

// Imagen de las páginas de cartilla (/cartillas/[prepaga] y sus zonas y planes), 10-dic-2026. Antes no declaraban
// ninguna y heredaban la banda roja genérica del sitio, que no dice "cartilla" ni nombra a la prepaga: en los
// resultados de Google con IA, "cartilla osde" mostraba esa banda al lado de una imagen que decía "Cartilla Médica de
// OSDE". Las cifras salen de la cartilla oficial cargada (zonas y planes); si no hay, no se inventan.
// Mezcla un color #RRGGBB con negro (f = 0 deja el color, 1 lo vuelve negro): el fondo va del color de marca a una
// versión más oscura, para que el texto blanco contraste bien aun con los colores más claros (Avalian, Medifé).
function oscurecer(hex: string, f: number): string {
  const c = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f)))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

// Mezcla un color #RRGGBB con blanco (f = 0 deja el color, 1 lo vuelve blanco). Se usa en el degradé de fondo: un degradé
// de blanco a un color transparente pasa por grises sucios, uno entre colores sólidos no.
function aclarar(hex: string, f: number): string {
  const c = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - f) + 255 * f))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

function conAlfa(hex: string, a: number): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`
}

const ICONOS: { trazos: string[]; circulo?: [number, number, number]; titulo: string }[] = [
  { trazos: ['M12 5v14', 'M5 12h14'], titulo: 'Clínicas y sanatorios' },
  { trazos: ['M12 21s-6-5.2-6-10a6 6 0 1112 0c0 4.8-6 10-6 10z'], circulo: [12, 11, 2.2], titulo: 'Guardias cerca tuyo' },
  { trazos: ['M5 20c0-3.9 3.1-6 7-6s7 2.1 7 6'], circulo: [12, 8, 3.5], titulo: 'Especialistas y consultorios' },
]

// Color de cada prepaga tomado de su logo (11-dic-2026, a pedido de Darío). No es `colorPrimario` del sitio, que se usa en
// otros lados (planes, fichas) y no siempre coincide con el logo: Medifé es naranja, Hospital Italiano y Avalian verdes.
const COLOR_LOGO: Record<string, string> = {
  'swiss-medical': '#E30613',
  osde: '#003087',
  cemic: '#2FA463',
  'sancor-salud': '#1456B8',
  premedic: '#007A5E',
  medife: '#F26B21',
  omint: '#12238F',
  medicus: '#0B3C7D',
  avalian: '#3AA535',
  'prevencion-salud': '#2B3990',
  'hospital-italiano': '#1F8A4C',
  'federada-salud': '#D63F7C',
  hominis: '#6A5CFF',
  galeno: '#13599F',
  'luis-pasteur': '#1B78D8',
}

function TarjetaCartilla({ color, marca, pastillas }: { color: string; marca: string; pastillas: string[] }) {
  // Diseño claro y editorial (11-dic-2026, segunda versión): fondo suave, nombre en tinta oscura, una tarjeta que
  // imita los resultados de la cartilla y una franja de marca. Todo en la franja central (~640 px): Google recorta
  // muchas miniaturas a un cuadrado centrado.
  const tamanoMarca = marca.length <= 6 ? 128 : marca.length <= 10 ? 104 : marca.length <= 16 ? 84 : 62
  const texto = oscurecer(color, 0.3)
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', background: `linear-gradient(180deg, #FFFFFF 0%, ${aclarar(color, 0.88)} 100%)`, fontFamily: 'Inter', color: '#0F172A' }}>
      <div style={{ display: 'flex', width: '100%', height: '16px', background: color }} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <div style={{ display: 'flex', fontSize: '22px', fontWeight: 800, letterSpacing: '4px', color: texto, background: conAlfa(color, 0.14), borderRadius: '999px', padding: '9px 26px' }}>CARTILLA MÉDICA 2026</div>
        <div style={{ display: 'flex', maxWidth: '620px', textAlign: 'center', justifyContent: 'center', fontSize: `${tamanoMarca}px`, fontWeight: 800, lineHeight: 1.02, marginTop: '16px', color: '#0F172A' }}>{marca}</div>
        <div style={{ display: 'flex', flexDirection: 'column', width: '580px', background: 'white', borderRadius: '28px', border: '1.5px solid #E2E8F0', padding: '8px 26px', marginTop: '24px', boxShadow: '0 18px 40px rgba(15,23,42,0.14)' }}>
          {ICONOS.map((it, i) => (
            <div key={it.titulo} style={{ display: 'flex', alignItems: 'center', height: '62px', borderTop: i ? '1.5px solid #EEF2F7' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '12px', background: color }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  {it.trazos.map((d) => <path key={d} d={d} />)}
                  {it.circulo ? <circle cx={it.circulo[0]} cy={it.circulo[1]} r={it.circulo[2]} /> : null}
                </svg>
              </div>
              <div style={{ display: 'flex', flex: 1, fontSize: '27px', fontWeight: 700, color: '#1E293B', marginLeft: '18px' }}>{it.titulo}</div>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '70px', background: '#0F172A', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: '#E8002D', fontSize: '24px', fontWeight: 800 }}>P</div>
        <div style={{ display: 'flex', fontSize: '27px', fontWeight: 800, marginLeft: '10px' }}>PrepagaYa</div>
        <div style={{ display: 'flex', fontSize: '24px', fontWeight: 600, color: '#CBD5E1', marginLeft: '16px' }}>· {pastillas.join(' · ')}</div>
      </div>
    </div>
  )
}

// Inter ExtraBold (SIL OFL, ver lib/og/fonts/Inter-LICENSE.txt): la tipografía por defecto de las imágenes solo trae el
// peso normal y el nombre de la prepaga se veía fino. Solo se usa en esta imagen y se lee al generarla (es estática).
export async function imagenCartilla(prepSlug: string): Promise<ImageResponse | null> {
  const prep = prepagas.find((p) => p.slug === prepSlug)
  if (!prep) return null
  const c = getCartilla(prepSlug)
  const inter = await readFile(path.join(process.cwd(), 'lib/og/fonts/Inter-ExtraBold.otf'))
  return new ImageResponse(
    <TarjetaCartilla
      color={COLOR_LOGO[prep.slug] ?? prep.colorPrimario}
      marca={prep.nombre}
      pastillas={c
        ? [`${c.zonas.length} zonas`, `${c.planes.length} planes`, 'Cartilla oficial']
        : ['Cómo consultarla online', 'Por plan']}
    />,
    { ...OG_SIZE, fonts: [{ name: 'Inter', data: inter, weight: 800, style: 'normal' }] },
  )
}
