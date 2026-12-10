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

function TarjetaCartilla({ color, marca, pastillas }: { color: string; marca: string; pastillas: string[] }) {
  // Todo en la franja central (~640 px): Google recorta muchas miniaturas a un cuadrado centrado. Fondo de marca a
  // pantalla completa, nombre grande y una barra de búsqueda que muestra qué hace la cartilla.
  const tamanoMarca = marca.length <= 6 ? 168 : marca.length <= 10 ? 124 : marca.length <= 16 ? 100 : 72
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', background: `linear-gradient(135deg, ${oscurecer(color, 0.45)} 0%, ${color} 100%)`, fontFamily: 'sans-serif', color: 'white' }}>
      <div style={{ display: 'flex', position: 'absolute', top: '-210px', right: '-150px', width: '560px', height: '560px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
      <div style={{ display: 'flex', position: 'absolute', bottom: '-230px', left: '-120px', width: '480px', height: '480px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, paddingBottom: '36px' }}>
        <div style={{ display: 'flex', fontSize: '24px', fontWeight: 700, letterSpacing: '4px', background: 'rgba(255,255,255,0.16)', border: '1.5px solid rgba(255,255,255,0.4)', borderRadius: '999px', padding: '10px 28px' }}>CARTILLA MÉDICA 2026</div>
        <div style={{ display: 'flex', maxWidth: '600px', textAlign: 'center', justifyContent: 'center', fontSize: `${tamanoMarca}px`, fontWeight: 800, lineHeight: 1.02, marginTop: '26px' }}>{marca}</div>
        <div style={{ display: 'flex', alignItems: 'center', width: '600px', height: '84px', background: 'white', borderRadius: '999px', padding: '0 34px', marginTop: '34px', boxShadow: '0 14px 34px rgba(0,0,0,0.28)' }}>
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20.5 20.5l-4.2-4.2" />
          </svg>
          <div style={{ display: 'flex', fontSize: '31px', fontWeight: 600, color: '#4B5563', marginLeft: '18px' }}>Buscá tu sanatorio o guardia</div>
        </div>
        <div style={{ display: 'flex', gap: '14px', marginTop: '28px' }}>
          {pastillas.map((p) => (
            <div key={p} style={{ display: 'flex', fontSize: '25px', fontWeight: 700, background: 'rgba(255,255,255,0.18)', borderRadius: '999px', padding: '9px 24px' }}>{p}</div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '42px', height: '42px', borderRadius: '50%', background: 'white', color: '#E8002D', fontSize: '28px', fontWeight: 800 }}>P</div>
        <div style={{ display: 'flex', fontSize: '32px', fontWeight: 700, marginLeft: '12px' }}>PrepagaYa</div>
      </div>
    </div>
  )
}

export function imagenCartilla(prepSlug: string): ImageResponse | null {
  const prep = prepagas.find((p) => p.slug === prepSlug)
  if (!prep) return null
  const c = getCartilla(prepSlug)
  return new ImageResponse(
    <TarjetaCartilla
      color={prep.colorPrimario}
      marca={prep.nombre}
      pastillas={c
        ? [`${c.zonas.length} zonas`, `${c.planes.length} planes`, 'Cartilla oficial']
        : ['Cómo consultarla online', 'Por plan']}
    />,
    OG_SIZE,
  )
}
