import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { detectarZona, COOKIE_ZONA_GEO, COOKIE_PAIS_IP } from '@/lib/geo-zonas'
import { COOKIE_ENTRADA, canalDeHost, canalIaDeUtm, esPropio, escribirEntrada } from '@/lib/entrada'
import { COOKIE_AB } from '@/lib/cotizador-v2'

// Detecta la zona del visitante a partir de los headers de geolocalización
// por IP que agrega Vercel Edge Network (x-vercel-ip-*) y la deja en una
// cookie para que los componentes cliente (ZonaBanner, ComparadorWizard) la
// lean después de hidratar. A propósito NO se expone vía header a los
// Server Components: eso forzaría renderizado dinámico en el home y otras
// páginas que hoy son 100% estáticas.
// No se usa para elegir contenido distinto para Google: Googlebot rastrea
// desde IPs sin geolocalización argentina, así que siempre ve la versión
// default — esto es personalización del lado del cliente, no cloaking.
export function middleware(request: NextRequest) {
  const region = request.headers.get('x-vercel-ip-country-region')
  const ciudad = request.headers.get('x-vercel-ip-city')
  const zona = detectarZona(region, ciudad)

  // Prueba 50/50 del cotizador (24-oct-2026): con AB_COTIZADOR=ab, a quien
  // entra a /comparador sin grupo se le sortea uno y se guarda 30 días (así
  // ve siempre la misma versión). Va también en el pedido, para que la página
  // ya lo lea en esta primera visita.
  let grupoAb = ''
  if (process.env.AB_COTIZADOR === 'ab' && request.nextUrl.pathname === '/comparador' && !request.cookies.has(COOKIE_AB)) {
    grupoAb = Math.random() < 0.5 ? 'a' : 'b'
    request.cookies.set(COOKIE_AB, grupoAb)
  }

  const response = grupoAb ? NextResponse.next({ request: { headers: request.headers } }) : NextResponse.next()
  if (grupoAb) response.cookies.set(COOKIE_AB, grupoAb, { maxAge: 60 * 60 * 24 * 30, path: '/', sameSite: 'lax' })
  if (zona) {
    // Sin encodeURIComponent acá a propósito: `response.cookies.set()` ya
    // codifica el valor solo al armar el header Set-Cookie. Codificarlo acá
    // también lo dejaba doble-codificado (%2522... en vez de %22...) y
    // `decodeURIComponent()` del lado del cliente (leerZonaGeoDeCookie) nunca
    // lograba des-codificarlo del todo — JSON.parse tiraba y devolvía null
    // siempre, para cualquier visitante, no solo por ciudad (bug real
    // encontrado 20-sep-2026 con un endpoint de diagnóstico, ya borrado, + un Set-Cookie de prueba).
    response.cookies.set(COOKIE_ZONA_GEO, JSON.stringify(zona), {
      maxAge: 60 * 60 * 24, // 1 día — la IP puede cambiar (wifi/datos), no persistir de más
      path: '/',
      sameSite: 'lax',
    })
  }

  // País de la IP (29-oct-2026): el formulario internacional arranca con la
  // bandera y el código de ese país. Solo el código ISO de dos letras.
  const paisIp = request.headers.get('x-vercel-ip-country')
  if (paisIp && /^[A-Z]{2}$/.test(paisIp) && request.cookies.get(COOKIE_PAIS_IP)?.value !== paisIp) {
    response.cookies.set(COOKIE_PAIS_IP, paisIp, { maxAge: 60 * 60 * 24, path: '/', sameSite: 'lax' })
  }

  // Por dónde entró la visita (acción 3, 24-oct-2026): se anota al llegar
  // desde afuera (o sin referer y sin cookie). La navegación interna no la
  // pisa. Cookie de sesión: dura lo que la visita.
  let hostReferer = ''
  try { hostReferer = new URL(request.headers.get('referer') ?? '').hostname } catch { /* sin referer */ }
  const deAfuera = hostReferer !== '' && !esPropio(hostReferer)
  // Enlaces de asistentes de IA con ?utm_source=chatgpt.com (2-dic-2026): a
  // veces llegan sin referer y se contaban como "directo".
  const canalUtm = canalIaDeUtm(request.nextUrl.searchParams.get('utm_source'))
  if (deAfuera || canalUtm || (!hostReferer && !request.cookies.has(COOKIE_ENTRADA))) {
    response.cookies.set(COOKIE_ENTRADA, escribirEntrada({ canal: canalUtm ?? canalDeHost(hostReferer), pagina: request.nextUrl.pathname }), {
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
    })
  }
  return response
}

export const config = {
  matcher: [
    // Corre en las páginas, no en assets, API, sitemap/robots ni en las
    // precargas de links (next-router-prefetch): la cookie ya queda con la
    // primera página y así cada link visible no pasa por acá (25-sep-2026).
    {
      source: '/((?!api|og/|_next/static|_next/image|favicon|logos|icon|sitemap.xml|robots.txt).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
