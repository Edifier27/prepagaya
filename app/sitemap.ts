import type { MetadataRoute } from 'next'
import { prepagas } from '@/lib/data/prepagas'
import { comparativasPlanes } from '@/lib/data/comparativas-planes'
import { comparativas } from '@/lib/data/comparativas'
import { guias } from '@/lib/data/guias'
import { ciudades } from '@/lib/data/ciudades'
import { perfiles } from '@/lib/data/perfiles'
import { blogPosts } from '@/lib/data/blog'
import { coberturas } from '@/lib/data/coberturas'
import { condiciones } from '@/lib/data/condiciones'
import { PREEXISTENCIAS_DOC_FECHA } from '@/lib/data/preexistencias-documentacion'
import { obrasSociales } from '@/lib/data/obras-sociales'
import { FICHAS_REGISTRO } from '@/lib/data/fichas-registro'
import { INFORMES_PROVINCIA } from '@/lib/prensa/sueldo-prepaga'
import { REGISTRO_VERIFICADO } from '@/lib/data/registro-sssalud'
import { cartillasInfo } from '@/lib/data/cartillas'
import { SEDES_SMC } from '@/lib/data/swiss-medical-center'
import { CARTILLAS, combinacionesPlanZona, fechaCartillaISO, indiceZonas, slugPlan } from '@/lib/data/cartilla-zonas'
import { CARTILLAS_SINDICALES, provinciasConPagina } from '@/lib/data/sindicales-cartillas'
import { DESCARGADO_CENTROS_OSECAC } from '@/lib/data/osecac-centros'
import { coberturasMarca } from '@/lib/data/coberturas-marca'
import { provinciasSEO, prepagaEnLocalidad, ZONA_CANONICA_FICHA } from '@/lib/data/zonas'
import { mesesArchivoAumentos } from '@/lib/data/aumentos'
import { PREPAGAS_DERIVAR } from '@/lib/data/convenios'
import { sanatoriosPublicables } from '@/lib/data/sanatorios-seo'
import { paresComparativaAuto } from '@/lib/comparativas-auto'
import { PARES_CRUZADOS } from '@/lib/comparativas-cruzadas'
import { cambiosRecomendados } from '@/lib/data/cambios'
import { OS_COMPLEMENTARIA, URL_HUB_COMPLEMENTARIA, urlComplementaria } from '@/lib/data/prepaga-complementaria'
import { PRECIOS_UPDATE, CONTENT_UPDATE } from '@/lib/utils'

const BASE = 'https://www.prepagaya.com.ar'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE}/prepagas`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE}/precios`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE}/aumentos`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.9 },
    ...PREPAGAS_DERIVAR.map((x) => ({ url: `${BASE}/derivar-aportes/${x}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...mesesArchivoAumentos().map((m) => ({ url: `${BASE}/aumentos/${m.slug}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'yearly' as const, priority: 0.6 })),
    { url: `${BASE}/ranking`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE}/comparativas`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/guias`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/tramites`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/pmo`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/coberturas`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/condiciones`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/comparador`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${BASE}/calculadora`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.90 },
    { url: `${BASE}/comparar`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/blog`, lastModified: CONTENT_UPDATE, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/obras-sociales`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/obras-sociales/codigos`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/obras-sociales/monotributo`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.8 },
    // Páginas genéricas de obras sociales (1-oct-2026, keyword research)
    { url: `${BASE}/obras-sociales/mejores`, lastModified: '2026-10-01', changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/obras-sociales/coseguros`, lastModified: '2026-10-01', changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/obras-sociales/obra-social-de-cada-prepaga`, lastModified: '2026-10-01', changeFrequency: 'monthly', priority: 0.8 },
    // Prepaga para afiliados a obras sociales provinciales (18-oct-2026)
    { url: `${BASE}${URL_HUB_COMPLEMENTARIA}`, lastModified: '2026-10-18', changeFrequency: 'monthly', priority: 0.85 },
    ...OS_COMPLEMENTARIA.map((s) => ({ url: `${BASE}${urlComplementaria(s)}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 })),
    { url: `${BASE}/sobre-nosotros`, lastModified: CONTENT_UPDATE, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/metodologia`, lastModified: CONTENT_UPDATE, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/prepaga-por-presupuesto`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.80 },
    { url: `${BASE}/buscar-por-sanatorio`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/guardias-cerca`, lastModified: new Date('2026-09-27').toISOString(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/fertilizacion-asistida`, lastModified: new Date('2026-09-28').toISOString(), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE}/declaracion-jurada-de-salud`, lastModified: new Date(PREEXISTENCIAS_DOC_FECHA).toISOString(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/chequeo-prepaga`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/match-prepaga`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/calculadora-aportes`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/cartillas`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE}/historial-precios`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.70 },
    { url: `${BASE}/glosario`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE}/privacidad`, lastModified: CONTENT_UPDATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/terminos-y-condiciones`, lastModified: CONTENT_UPDATE, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/cambios`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.85 },
    // Faltaban en el sitemap (auditoría SEO 24-sep-2026): /prepagas-economicas
    // es la página de la búsqueda transaccional "prepagas económicas/baratas".
    { url: `${BASE}/prepagas-economicas`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 0.9 },
    // 2-nov-2026: estructura propia de cada prepaga (sanatorios, centros médicos, avión sanitario)
    { url: `${BASE}/prepagas-con-sanatorios-propios`, lastModified: new Date('2026-11-02'), changeFrequency: 'monthly', priority: 0.7 },
  ]

  // Silos internacionales (expats): antes solo figuraba 1 de las 10 páginas.
  const intlRoutes: MetadataRoute.Sitemap = [
    '/en/health-insurance-argentina',
    '/en/best-health-insurance-argentina',
    '/en/health-insurance-cost-argentina',
    '/en/mandatory-insurance-decree-366',
    '/ru/strahovanie-argentina',
    '/ru/luchshaya-strahovka-argentina',
    '/ru/stoimost-strahovaniya-argentina',
    '/ru/strahovka-dlya-beremennyh',
    '/zh/yiliao-baoxian-agenting',
    '/zh/yiliao-baoxian-feiyong-agenting',
    // 26-nov-2026: brasileños que viven o estudian en Argentina
    '/pt/plano-de-saude-argentina',
  ].map((path) => ({ url: `${BASE}${path}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.7 }))

  const cambioRoutes: MetadataRoute.Sitemap = cambiosRecomendados.map((c) => ({
    url: `${BASE}/cambios/${c.slug}`,
    lastModified: PRECIOS_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const prepagaRoutes: MetadataRoute.Sitemap = prepagas.flatMap((p) => [
    { url: `${BASE}/prepagas/${p.slug}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly' as const, priority: 0.85 },
    ...p.planes.map((pl) => ({
      url: `${BASE}/prepagas/${p.slug}/${pl.slug}`,
      lastModified: PRECIOS_UPDATE,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
  ])

  const comparativaRoutes: MetadataRoute.Sitemap = [...comparativas, ...PARES_CRUZADOS].map((c) => ({
    url: `${BASE}/comparativas/${c.slug}`,
    lastModified: PRECIOS_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const comparativaPlanesRoutes: MetadataRoute.Sitemap = [
    ...comparativasPlanes.map((c) => ({ prepagaSlug: c.prepagaSlug, slug: c.slug })),
    // Plan vs plan vecino, automáticas (4-oct-2026)
    ...paresComparativaAuto().map((c) => ({ prepagaSlug: c.prep.slug, slug: c.slug })),
  ].map((c) => ({
    url: `${BASE}/prepagas/${c.prepagaSlug}/${c.slug}`,
    lastModified: PRECIOS_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }))

  // Qué prepagas atienden en cada sanatorio (cartillas oficiales, 23-sep-2026)
  const sanatorioRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/sanatorios`, lastModified: CONTENT_UPDATE, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/prensa`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/prensa/sueldo-para-cubrir-la-prepaga`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/prensa/prepagas-dadas-de-baja`, lastModified: new Date('2026-09-29').toISOString(), changeFrequency: 'monthly', priority: 0.6 },
    // 28-nov-2026: compras de clínicas y red propia de Swiss Medical
    { url: `${BASE}/prensa/clinicas-compradas-por-prepagas`, lastModified: new Date('2026-11-28').toISOString(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/prepagas-con-sanatorios-propios/swiss-medical`, lastModified: new Date('2026-11-28').toISOString(), changeFrequency: 'monthly', priority: 0.8 },
    // 11-dic-2026: Swiss Medical Center, hub y una página por sede (cartilla oficial)
    { url: `${BASE}/swiss-medical-center`, lastModified: new Date('2026-12-11').toISOString(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/swiss-medical-center/odontologia`, lastModified: new Date('2026-12-11').toISOString(), changeFrequency: 'monthly', priority: 0.6 },
    ...SEDES_SMC.map((s) => ({ url: `${BASE}/swiss-medical-center/${s.slug}`, lastModified: new Date('2026-12-11').toISOString(), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...INFORMES_PROVINCIA.map((p) => ({ url: `${BASE}/prensa/sueldo-para-cubrir-la-prepaga/${p.slug}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...sanatoriosPublicables().map((s) => ({
      url: `${BASE}/sanatorios/${s.slug}`,
      lastModified: CONTENT_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]

  const guiaRoutes: MetadataRoute.Sitemap = guias.map((g) => ({
    url: `${BASE}/guias/${g.slug}`,
    lastModified: new Date(g.fechaActualizacion).toISOString(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const empresasRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/empresas`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${BASE}/empresas/como-cotizar`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${BASE}/empresas/beneficios-impositivos`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${BASE}/empresas/swiss-medical`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${BASE}/empresas/osde`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${BASE}/empresas/sancor-salud`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${BASE}/empresas/avalian`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${BASE}/empresas/empleados-fuera-de-convenio`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${BASE}/empresas/swiss-medical/plan-black`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${BASE}/empresas/swiss-medical/vs-osde`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.75 },
    { url: `${BASE}/empresas/ranking`, lastModified: PRECIOS_UPDATE, changeFrequency: 'monthly' as const, priority: 0.75 },
  ]

  // Ciudades cuya provincia ya migró al silo /prepagas/[provincia] (301 en next.config).
  // 'rosario', 'la-plata' y 'posadas' redirigen a su localidad dentro del hub provincial.
  const CIUDADES_MIGRADAS = new Set([...provinciasSEO.map((p) => p.slug), 'rosario', 'la-plata', 'posadas', 'mar-del-plata'])
  const ciudadRoutes: MetadataRoute.Sitemap = ciudades
    .filter((c) => !CIUDADES_MIGRADAS.has(c.slug))
    .map((c) => ({
      url: `${BASE}/prepagas-en/${c.slug}`,
      lastModified: PRECIOS_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    }))

  // Silo SEO local: hub provincial + ranking + prepaga×zona + localidades
  const zonaRoutes: MetadataRoute.Sitemap = provinciasSEO.flatMap((prov) => [
    { url: `${BASE}/prepagas/${prov.slug}`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly' as const, priority: 0.85 },
    { url: `${BASE}/prepagas/${prov.slug}/mejores-prepagas`, lastModified: PRECIOS_UPDATE, changeFrequency: 'weekly' as const, priority: 0.8 },
    // Sin las que tienen canonical a su ficha (ZONA_CANONICA_FICHA, 28-nov-2026)
    ...prov.prepagas.filter((pz) => pz.enSitio && !ZONA_CANONICA_FICHA.includes(pz.slug)).map((pz) => ({
      url: `${BASE}/prepagas/${prov.slug}/${pz.slug}`,
      lastModified: PRECIOS_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    ...prov.localidades.map((loc) => ({
      url: `${BASE}/prepagas/${prov.slug}/${loc.slug}`,
      lastModified: PRECIOS_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    // Cruce localidad × prepaga (ej. "Swiss Medical en Bahía Blanca") —
    // un nivel más específico que la ficha de prepaga a nivel provincial.
    ...prov.localidades.flatMap((loc) =>
      prov.prepagas.filter((pz) => prepagaEnLocalidad(pz, loc.slug) && !ZONA_CANONICA_FICHA.includes(pz.slug)).map((pz) => ({
        url: `${BASE}/prepagas/${prov.slug}/${loc.slug}/${pz.slug}`,
        lastModified: PRECIOS_UPDATE,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }))
    ),
  ])

  const perfilRoutes: MetadataRoute.Sitemap = perfiles.map((p) => ({
    url: `${BASE}/para/${p.slug}`,
    lastModified: CONTENT_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.65,
  }))

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    lastModified: new Date(p.fechaActualizacion ?? p.fechaPublicacion).toISOString(),
    changeFrequency: 'monthly' as const,
    priority: 0.65,
  }))

  const coberturaRoutes: MetadataRoute.Sitemap = coberturas.map((c) => ({
    url: `${BASE}/coberturas/${c.slug}`,
    lastModified: c.fechaActualizacion ? new Date(c.fechaActualizacion).toISOString() : CONTENT_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.80,
  }))

  const condicionRoutes: MetadataRoute.Sitemap = condiciones.map((c) => ({
    url: `${BASE}/condiciones/${c.slug}`,
    lastModified: c.fechaActualizacion ? new Date(c.fechaActualizacion).toISOString() : CONTENT_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.80,
  }))

  // lastmod de cartillas: la fecha de los datos oficiales relevados
  // (vigencia del PDF o consulta del buscador), no la editorial general.
  const fechaCartilla = (slug: string) => (CARTILLAS[slug] && fechaCartillaISO(CARTILLAS[slug])) || CONTENT_UPDATE
  const cartillaRoutes: MetadataRoute.Sitemap = cartillasInfo.map((c) => ({
    url: `${BASE}/cartillas/${c.slug}`,
    lastModified: fechaCartilla(c.slug),
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }))

  // Silo de cartilla por zona (OSDE / Premedic / Avalian): solo las zonas
  // indexables (las de 1 centro y las subzonas Sudeste/Sudoeste van noindex).
  const cartillaZonaRoutes: MetadataRoute.Sitemap = Object.values(CARTILLAS).flatMap((c) => [
    ...c.planesConPagina.map((p) => ({
      url: `${BASE}/cartillas/${c.prepagaSlug}/${slugPlan(p)}`,
      lastModified: fechaCartilla(c.prepagaSlug),
      changeFrequency: 'monthly' as const,
      priority: 0.72,
    })),
    ...indiceZonas(c.prepagaSlug)
      .filter((z) => z.indexable)
      .map((z) => ({
        url: `${BASE}/cartillas/${c.prepagaSlug}/${z.slug}`,
        lastModified: fechaCartilla(c.prepagaSlug),
        changeFrequency: 'monthly' as const,
        priority: 0.68,
      })),
    ...combinacionesPlanZona(c.prepagaSlug).map((x) => ({
      url: `${BASE}/cartillas/${c.prepagaSlug}/${x.plan}/${x.zona}`,
      lastModified: fechaCartilla(c.prepagaSlug),
      changeFrequency: 'monthly' as const,
      priority: 0.62,
    })),
  ])

  const coberturaMarcaRoutes: MetadataRoute.Sitemap = coberturasMarca.map((c) => ({
    url: `${BASE}/coberturas/${c.tema}/${c.prepagaSlug}`,
    lastModified: CONTENT_UPDATE,
    changeFrequency: 'monthly' as const,
    priority: 0.72,
  }))

  const obraSocialRoutes: MetadataRoute.Sitemap = [
    ...obrasSociales.map((os) => ({
      url: `${BASE}/obras-sociales/${os.slug}`,
      lastModified: CONTENT_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.80,
    })),
    // Fichas armadas con el registro de la SSSalud y obras sociales por provincia
    ...FICHAS_REGISTRO.map((f) => ({
      url: `${BASE}/obras-sociales/${f.slug}`,
      lastModified: REGISTRO_VERIFICADO,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...provinciasSEO.map((p) => ({
      url: `${BASE}/obras-sociales/provincia/${p.slug}`,
      lastModified: CONTENT_UPDATE,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),    // Cartilla de OSECAC: centros de atención del buscador oficial (18-oct-2026)
    { url: `${BASE}/obras-sociales/osecac/cartilla`, lastModified: DESCARGADO_CENTROS_OSECAC, changeFrequency: 'monthly' as const, priority: 0.8 },
    // Cartillas oficiales de sindicales (Anexo III, Res. SSSalud 2165/21)
    ...Object.values(CARTILLAS_SINDICALES).flatMap((c) => [
      { url: `${BASE}/obras-sociales/${c.slug}/cartilla`, lastModified: c.descargado, changeFrequency: 'monthly' as const, priority: 0.75 },
      ...provinciasConPagina(c).map((p) => ({
        url: `${BASE}/obras-sociales/${c.slug}/cartilla/${p.slug}`,
        lastModified: c.descargado,
        changeFrequency: 'monthly' as const,
        priority: 0.65,
      })),
    ]),
  ]

  // Sin URLs repetidas (auditoría 13-oct-2026: 10 obras sociales aparecían dos
  // veces, una por la ficha editorial y otra por el registro de la SSSalud).
  const vistas = new Set<string>()
  return [
    ...staticRoutes,
    ...intlRoutes,
    ...cambioRoutes,
    ...prepagaRoutes,
    ...zonaRoutes,
    ...comparativaRoutes,
    ...comparativaPlanesRoutes,
    ...guiaRoutes,
    ...sanatorioRoutes,
    ...empresasRoutes,
    ...ciudadRoutes,
    ...perfilRoutes,
    ...blogRoutes,
    ...coberturaRoutes,
    ...condicionRoutes,
    ...obraSocialRoutes,
    ...cartillaRoutes,
    ...cartillaZonaRoutes,
    ...coberturaMarcaRoutes,
  ].filter((r) => (vistas.has(r.url) ? false : (vistas.add(r.url), true)))
}
