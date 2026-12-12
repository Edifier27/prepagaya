import type { NextConfig } from "next";
import { CIUDADES_MIGRADAS } from "./lib/redirecciones-ciudades";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // URLs con impresiones en Search Console que daban 404 (export del
      // 24-sep-2026): páginas viejas y variantes mal escritas.
      // Canibalización blog vs página comercial (auditoría 13-oct-2026): el
      // post y la comparativa competían por la misma búsqueda.
      // Links rotos de afuera (26-nov-2026, Vercel: 24 visitantes en un mes, sin
      // sitio de origen): "/en/best-health-insurance-argentinaprepaga" y la
      // misma con ")." al final. No están en el sitio; se mandan a la página.
      { source: "/en/:p(best-health-insurance-argentina.+)", destination: "/en/best-health-insurance-argentina", permanent: true },
      { source: "/blog/osde-plan-210-vs-310", destination: "/prepagas/osde/210-vs-310", permanent: true },
      { source: "/blog/swiss-medical-smg20-vs-osde-310", destination: "/comparativas/swiss-medical-smg20-vs-osde-310", permanent: true },
      { source: "/blog/mejores-obras-sociales-argentina", destination: "/obras-sociales/mejores", permanent: true },
      // Hospital Italiano (13-oct-2026): los "Plan A/B/C" no existen (la SSSalud
      // declara Vita y Magna) y no tiene cobertura fuera de CABA y GBA.
      { source: "/prepagas/hospital-italiano/plan-:x(a|b|c)", destination: "/prepagas/hospital-italiano", permanent: true },
      { source: "/prepagas/buenos-aires/:loc(la-plata|mar-del-plata|bahia-blanca|tandil|azul)/hospital-italiano", destination: "/prepagas/hospital-italiano", permanent: true },
      // Premedic (20-oct-2026): su cartilla oficial no tiene centros en La Plata
      // ni en el interior bonaerense; la ciudad muestra las que sí cubren.
      { source: "/prepagas/buenos-aires/:loc(la-plata|mar-del-plata|bahia-blanca|tandil|azul)/premedic", destination: "/prepagas/buenos-aires/:loc", permanent: true },
      { source: "/cambios/omint-a-osde", destination: "/comparativas/omint-vs-osde", permanent: true },
      // Guía general de bajas unificada en el pilar (17-oct-2026)
      { source: "/guias/baja-de-prepaga-proceso", destination: "/guias/como-dar-de-baja-prepaga-u-obra-social", permanent: true },
      { source: "/guias/prepagas-precios-actualizados", destination: "/precios", permanent: true },
      { source: "/guias/prepagas-monotributistas", destination: "/para/monotributistas", permanent: true },
      { source: "/guias/prepagaya-devolucion-aportes", destination: "/guias/derivar-obra-social-a-prepaga", permanent: true },
      { source: "/prepagas/swiss-medical/plan-sport-s", destination: "/prepagas/swiss-medical/sport-s", permanent: true },
      { source: "/comparativas/avalian-sancor-salud", destination: "/comparativas/avalian-vs-sancor-salud", permanent: true },
      { source: "/prepagas/cordoba/villa-carlospaz", destination: "/prepagas/cordoba/villa-carlos-paz", permanent: true },
      { source: "/prepagas/cordoba/rio-cuarto/prevencion-sud", destination: "/prepagas/cordoba/rio-cuarto/prevencion-salud", permanent: true },
      { source: "/prepagas/:prov/(mejores-prepaga|mejor-prepaga|mejores-prpagas)", destination: "/prepagas/:prov/mejores-prepagas", permanent: true },
      { source: "/prepagas/corrientes/prepagas", destination: "/prepagas/corrientes", permanent: true },
      { source: "/provincia-de-neuqueni", destination: "/prepagas/neuquen", permanent: true },
      // /calculadora-costo duplicaba la intención de /calculadora — consolidado (SEO)
      {
        source: "/calculadora-costo",
        destination: "/calculadora",
        permanent: true,
      },
      // Alias de la herramienta (naming del silo SEO local)
      {
        source: "/cotizador",
        destination: "/comparador",
        permanent: true,
      },
      // Swiss Medical no es obra social: solo planes de prepaga (Darío,
      // 25-sep-2026). La ficha de obra social se eliminó.
      {
        source: "/obras-sociales/swiss-medical-os",
        destination: "/prepagas/swiss-medical",
        permanent: true,
      },
      // Migración /prepagas-en/[ciudad] → hubs provinciales del silo
      // (lista en lib/redirecciones-ciudades.ts).
      ...Object.entries(CIUDADES_MIGRADAS).map(([ciudad, destino]) => ({
        source: `/prepagas-en/${ciudad}`,
        destination: destino,
        permanent: true,
      })),
      // Consolidación "mejor prepaga para X": /para/[perfil] queda como
      // página canónica única. /guias y /blog tenían versiones casi
      // idénticas compitiendo por la misma búsqueda (canibalización).
      {
        source: "/blog/cuanto-cuesta-prepaga-familia",
        destination: "/para/familias",
        permanent: true,
      },
      {
        source: "/guias/mejor-prepaga-para-familias",
        destination: "/para/familias",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-para-embarazadas",
        destination: "/para/embarazadas",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-maternidad-embarazo-2026",
        destination: "/para/embarazadas",
        permanent: true,
      },
      {
        source: "/guias/prepaga-para-embarazadas",
        destination: "/para/embarazadas",
        permanent: true,
      },
      {
        source: "/blog/obra-social-monotributistas",
        destination: "/para/monotributistas",
        permanent: true,
      },
      {
        source: "/blog/prepaga-para-monotributistas-argentina-2026",
        destination: "/para/monotributistas",
        permanent: true,
      },
      {
        source: "/blog/prepaga-para-trabajadores-remotos",
        destination: "/para/monotributistas",
        permanent: true,
      },
      {
        source: "/guias/prepagas-para-monotributistas",
        destination: "/para/monotributistas",
        permanent: true,
      },
      {
        source: "/guias/prepaga-para-freelancers-autonomos",
        destination: "/para/monotributistas",
        permanent: true,
      },
      {
        source: "/blog/prepaga-para-jubilados-pami-complementaria",
        destination: "/para/adultos-mayores",
        permanent: true,
      },
      {
        source: "/blog/prepaga-para-adultos-mayores",
        destination: "/para/adultos-mayores",
        permanent: true,
      },
      {
        source: "/guias/prepaga-para-mayores-60",
        destination: "/para/adultos-mayores",
        permanent: true,
      },
      {
        source: "/guias/prepaga-o-pami-jubilados",
        destination: "/para/adultos-mayores",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-jovenes-2026",
        destination: "/para/jovenes",
        permanent: true,
      },
      {
        source: "/blog/prepagas-para-empresas-beneficios-empleados",
        destination: "/para/empresas",
        permanent: true,
      },
      // Consolidación anti-canibalización (sep-2026): posts del blog que competían
      // por la misma búsqueda con una guía, cobertura o comparativa más completa.
      {
        source: "/blog/osde-vs-cemic",
        destination: "/comparativas/osde-vs-cemic",
        permanent: true,
      },
      {
        source: "/blog/sancor-vs-medife",
        destination: "/comparativas/sancor-salud-vs-medife",
        permanent: true,
      },
      {
        source: "/blog/prepagas-vs-obra-social-diferencias",
        destination: "/guias/obra-social-vs-prepaga",
        permanent: true,
      },
      {
        source: "/blog/como-derivar-obra-social",
        destination: "/guias/derivar-obra-social-a-prepaga",
        permanent: true,
      },
      {
        source: "/blog/como-reclamar-a-una-prepaga",
        destination: "/guias/como-reclamar-a-una-prepaga",
        permanent: true,
      },
      {
        source: "/blog/como-pedir-reintegro-prepaga",
        destination: "/guias/reintegros-en-prepagas",
        permanent: true,
      },
      {
        source: "/blog/copago-coseguro-prepaga-diferencia",
        destination: "/guias/copago-en-prepagas-que-es",
        permanent: true,
      },
      {
        source: "/blog/prepagas-que-cubren-tratamientos-fertilidad",
        // 29-oct-2026: a la página única de fertilidad (tratamientos y centros)
        destination: "/fertilizacion-asistida",
        permanent: true,
      },
      {
        source: "/blog/prepaga-que-cubre-psicologia",
        destination: "/coberturas/psicologia",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-salud-mental-psicologia-2026",
        destination: "/condiciones/salud-mental",
        permanent: true,
      },
      {
        source: "/blog/cobertura-odontologia-prepaga",
        destination: "/coberturas/odontologia",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-odontologia-dental-2026",
        destination: "/coberturas/odontologia",
        permanent: true,
      },
      {
        source: "/blog/prepaga-cubre-anteojos-optica",
        destination: "/coberturas/optica",
        permanent: true,
      },
      {
        source: "/blog/que-es-el-pmo",
        destination: "/pmo",
        permanent: true,
      },
      {
        source: "/blog/ranking-prepagas-argentina-2026",
        destination: "/ranking",
        permanent: true,
      },
      {
        source: "/blog/mejor-prepaga-jovenes-argentina-2026",
        destination: "/para/jovenes",
        permanent: true,
      },
      {
        source: "/blog/aumento-prepaga-2026",
        destination: "/aumentos",
        permanent: true,
      },
      {
        source: "/blog/mayor-aumento-prepagas-2026-que-paso",
        destination: "/aumentos",
        permanent: true,
      },
      {
        source: "/blog/periodos-de-carencia-prepaga",
        destination: "/guias/prepaga-sin-periodo-carencia",
        permanent: true,
      },
      // La guía de preexistencias duplicaba la ficha de condiciones (27-sep-2026):
      // quedó una sola página, con la ley y la práctica.
      {
        source: "/guias/preexistencias-que-son-como-funcionan",
        destination: "/condiciones/preexistencias",
        permanent: true,
      },
      {
        source: "/blog/prepagas-que-mas-aumentaron",
        destination: "/guias/cuota-prepaga-aumento-inflacion",
        permanent: true,
      },
      // Una intención = una URL (12-dic-2026, docs/seo/keywords-transaccionales-2026-12-12.md): el post de Flux competía
      // con la ficha del plan por "osde flux" y el de precio-calidad, con /prepagas-economicas (que tiene precios oficiales).
      { source: "/blog/osde-plan-flux-que-es", destination: "/prepagas/osde/flux", permanent: true },
      { source: "/blog/mejor-prepaga-precio-calidad-argentina-2026", destination: "/prepagas-economicas", permanent: true },
      {
        source: "/guias/prepagas-economicas",
        destination: "/prepagas-economicas",
        permanent: true,
      },
      // IOSPER pasó a ser OSER en 2025 (Ley 11.202): misma obra social (1-oct-2026)
      { source: "/obras-sociales/iosper", destination: "/obras-sociales/oser", permanent: true },
      // "AmSALUD" no existe con ese nombre: es Amasalud, el plan de OSSACRA (1-oct-2026)
      { source: "/obras-sociales/amsalud", destination: "/obras-sociales/ossacra", permanent: true },
      // UPCN Salud → Unión Personal, el nombre con el que se busca (23-sep-2026)
      {
        source: "/obras-sociales/upcn",
        destination: "/obras-sociales/union-personal",
        permanent: true,
      },
      // Canibalización (23-sep-2026): la guía "¿cuánto sale una prepaga?"
      // competía con /precios por la misma búsqueda; su contenido pasó ahí.
      {
        source: "/guias/precios-prepagas-actualizados",
        destination: "/precios#cuanto-sale",
        permanent: true,
      },
      // Planes inventados de Avalian → planes reales (23-sep-2026)
      {
        source: "/prepagas/avalian/basico",
        destination: "/prepagas/avalian/as100",
        permanent: true,
      },
      {
        source: "/prepagas/avalian/plus",
        destination: "/prepagas/avalian/as204",
        permanent: true,
      },
      {
        source: "/prepagas/avalian/full",
        destination: "/prepagas/avalian/as300",
        permanent: true,
      },
      {
        source: "/prepagas/avalian/premium",
        destination: "/prepagas/avalian/as400",
        permanent: true,
      },
      // Con precios oficiales, el cambio Medifé Oro → Avalian ya no ahorra (23-sep-2026)
      {
        source: "/cambios/medife-a-avalian",
        destination: "/prepagas/avalian",
        permanent: true,
      },
      // Planes inventados de Prevención → planes reales (23-sep-2026)
      {
        source: "/prepagas/prevencion-salud/bronce",
        destination: "/prepagas/prevencion-salud/a1",
        permanent: true,
      },
      {
        source: "/prepagas/prevencion-salud/plata",
        destination: "/prepagas/prevencion-salud/a2",
        permanent: true,
      },
      {
        source: "/prepagas/prevencion-salud/oro",
        destination: "/prepagas/prevencion-salud/a4",
        permanent: true,
      },
      {
        source: "/prepagas/prevencion-salud/platino",
        destination: "/prepagas/prevencion-salud/a5",
        permanent: true,
      },
      // /quiz era la misma página que /prepaga-por-presupuesto (mismo quiz y
      // casi el mismo texto): dos URLs indexables compitiendo (24-sep-2026)
      {
        source: "/quiz",
        destination: "/prepaga-por-presupuesto",
        permanent: true,
      },
      // Slug con tilde (24-sep-2026): /coberturas/bariátrica daba 404
      {
        source: "/coberturas/bari%C3%A1trica",
        destination: "/coberturas/cirugia-bariatrica",
        permanent: true,
      },
      {
        source: "/coberturas/bariatrica",
        destination: "/coberturas/cirugia-bariatrica",
        permanent: true,
      },
      // Silo de empresas (23-sep-2026): /para/empresas canibalizaba al hub /empresas
      {
        source: "/para/empresas",
        destination: "/empresas",
        permanent: true,
      },
      // Fichas genéricas del registro de la SSSalud que canibalizaban la
      // ficha completa de la misma obra social, armada a mano con datos
      // reales (1-oct-2026): mismo RNOS, dos URLs distintas.
      {
        source: "/obras-sociales/uocra-construir-salud",
        destination: "/obras-sociales/construir-salud",
        permanent: true,
      },
      {
        source: "/obras-sociales/bancaria-osba",
        destination: "/obras-sociales/osba-bancarios",
        permanent: true,
      },
      {
        source: "/obras-sociales/osfatlyf",
        destination: "/obras-sociales/luz-y-fuerza",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
