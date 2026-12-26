'use client'

import { useEffect } from 'react'
import { Analytics } from '@vercel/analytics/next'
import { track } from '@vercel/analytics'
import { CANALES_IA, canalDeHost, canalIaDeUtm, esPropio } from '@/lib/entrada'

// Vercel Analytics sin el panel interno (acción 3e, 24-oct-2026): /panel-leads
// sumaba ~88 "visitantes" por mes, que son Darío y Gabriela.
//
// Visitas desde asistentes de IA (2-dic-2026): Vercel no deja ver el utm_source
// sin un plan pago, y ChatGPT puede mandar el clic sin referer. Este evento
// ("Visita IA") se registra una vez por sesión con el asistente y la página de
// entrada. Sin datos personales; no toca "Lead enviado".
function VisitaIA() {
  useEffect(() => {
    try {
      if (window.location.pathname.startsWith('/panel-leads')) return
      let canal = canalIaDeUtm(new URLSearchParams(window.location.search).get('utm_source'))
      if (!canal && document.referrer) {
        const host = new URL(document.referrer).hostname
        const c = canalDeHost(host)
        if (!esPropio(host) && (CANALES_IA as readonly string[]).includes(c)) canal = c
      }
      if (!canal || sessionStorage.getItem('pya_visita_ia')) return
      sessionStorage.setItem('pya_visita_ia', canal)
      // track() descarta el evento si window.va todavía no existe, y esa cola la crea <Analytics> en su propio efecto: al
      // montar la página este efecto corría antes y casi todas las visitas se perdían (diciembre 2026: 1 evento "Visita IA"
      // contra unas 50 visitas de chatgpt.com). Es la misma cola que arma inject() de @vercel/analytics: el script de
      // Vercel la vacía al cargar.
      const w = window as unknown as { va?: (...p: unknown[]) => void; vaq?: unknown[][] }
      if (!w.va) w.va = (...p: unknown[]) => { (w.vaq = w.vaq ?? []).push(p) }
      track('Visita IA', { canal, pagina: window.location.pathname.slice(0, 100) })
    } catch { /* sin storage o sin referrer válido: no se registra */ }
  }, [])
  return null
}

export function AnalyticsSitio() {
  return (
    <>
      <Analytics beforeSend={(e) => (new URL(e.url).pathname.startsWith('/panel-leads') ? null : e)} />
      <VisitaIA />
    </>
  )
}
