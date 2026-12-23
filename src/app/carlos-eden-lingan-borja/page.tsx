import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ${SITE_DOMAIN}`,
  description:
    "Información oficial sobre la titularidad legal, dirección editorial, trayectoria empresarial y contacto directo de CuantoHiloCabe.com, propiedad de Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_URL,
    siteName: SITE_DOMAIN,
    title: `Carlos Eden Lingan Borja — Propietario y Director Editorial de ${SITE_DOMAIN}`,
    description:
      "Declaración oficial de propiedad, transparencia E-E-A-T y vías de contacto de Carlos Eden Lingan Borja (Charlie Lingan) en CuantoHiloCabe.com.",
  },
  robots: { index: true, follow: true },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": PAGE_URL,
  url: PAGE_URL,
  name: `Carlos Eden Lingan Borja — Propietario y Director Editorial de ${SITE_DOMAIN}`,
  description:
    "Página oficial de titularidad, propósito editorial y contacto de CuantoHiloCabe.com, dirigido por Carlos Eden Lingan Borja (Charlie Lingan).",
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario Legal y Director Editorial",
    knowsAbout: [
      "Cálculo de capacidad de bobinas y cama de nylon en carretes de pesca",
      "Equivalencias técnicas de trenzado PE, fluorocarbono y monofilamento",
      "Análisis independiente de equipamiento de pesca deportiva",
      "Publicación digital transparente bajo estándares E-E-A-T",
    ],
    affiliation: [
      { "@type": "Organization", name: "You Minox" },
      { "@type": "Organization", name: "Venzzio" },
      { "@type": "Organization", name: "Proflimsa" },
    ],
  },
};

export default function TitularEditorialPage() {
  return (
    <div className="wrap py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      {/* Layout Variant 1: Nautical Hero Banner */}
      <section className="hero-nautical rounded-3xl border border-white/10 p-7 text-white shadow-lg sm:p-11">
        <div className="hero-grid" aria-hidden="true" />
        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#b8e635] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#071b2c]">
              Propietario y Director Editorial
            </span>
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/90">
              Transparencia E-E-A-T
            </span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            CARLOS EDEN LINGAN BORJA
          </h1>
          <p className="mt-2.5 text-lg font-medium text-[#b8e635] sm:text-xl">
            Más conocido como Charlie Lingan — Fundador y Titular Legal de {SITE_DOMAIN}
          </p>
          <p className="mt-5 text-base leading-relaxed text-white/80">
            En cumplimiento de nuestro compromiso de claridad con cada pescador deportivo y conforme
            a las directrices de <strong className="text-white">Google E-E-A-T</strong>, las
            políticas de <strong className="text-white">Google AdSense</strong> y el{" "}
            <strong className="text-white">Acuerdo Operativo de Amazon Afiliados</strong>, hacemos
            constar que <strong className="text-white">{SITE_DOMAIN}</strong> es propiedad legal,
            creación y responsabilidad editorial de{" "}
            <strong className="text-white">
              CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
            </strong>
            .
          </p>
        </div>
      </section>

      {/* Main 2-Column Grid */}
      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left Main Content (8 cols) */}
        <div className="space-y-8 lg:col-span-8">
          <article className="spot rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm sm:p-9">
            <span className="eyebrow">Propósito Real del Proyecto</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
              Cálculo técnico de bobinado y guías honestas para pescadores deportivos
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#1f3342]">
              <p>
                Cualquier pescador que ha llenado un carrete a ojo conoce las consecuencias: si
                queda corto de línea se pierden metros valiosos de lance en playa o escollera, y si
                se sobrepasa el borde de la bobina aparecen las temidas pelucas en pleno combate.
                Además, pasar de monofilamento a trenzado PE de 4 u 8 hebras exige calcular una cama
                de nylon (<em>backing</em>) exacta para que el multifilamento no patine sobre el eje
                y el carrete quede cargado con precisión.
              </p>
              <p>
                <strong>{SITE_NAME}</strong> fue diseñado precisamente para resolver ese problema
                cotidiano en España y Latinoamérica. Combinamos fórmulas reales de volumen de bobina
                y factores de empaquetamiento por material con tablas comparativas de carretes,
                cañas, hilos, señuelos, anzuelos y sondas disponibles en Amazon, contrastando datos
                reales de freno, diámetros y sellado frente al salitre.
              </p>
              <p>
                Nuestro propósito es ayudar a cada aficionado a comprar la bobina y el diámetro
                correctos a la primera, evitando desperdiciar metros de trenzado costoso y
                priorizando equipos duraderos que respondan de verdad junto al agua.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/calculadora/"
                className="inline-flex items-center rounded-full bg-[#e05328] px-5 py-2.5 font-display text-sm font-bold text-white transition hover:bg-[#b83d19]"
              >
                Abrir Calculadora de Hilo y Backing
              </Link>
              <Link
                href="/sobre-nosotros/"
                className="inline-flex items-center rounded-full border border-[#dbe4ea] bg-[#f6f5f0] px-5 py-2.5 font-display text-sm font-bold text-[#071b2c] transition hover:border-[#0088b8]"
              >
                Ver Metodología Editorial
              </Link>
            </div>
          </article>

          <article className="rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm sm:p-9">
            <span className="eyebrow">Transparencia y Cumplimiento</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c]">
              Independencia editorial, Google AdSense y Amazon Afiliados
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#dbe4ea] bg-[#f6f5f0] p-5">
                <h3 className="font-display text-base font-bold text-[#071b2c]">
                  Publicidad Google AdSense
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5e6d]">
                  Los espacios publicitarios permiten mantener gratuitas nuestras herramientas de
                  cálculo y guías técnicas sin restringir el acceso ni condicionar nuestros análisis
                  de equipos.
                </p>
              </div>
              <div className="rounded-2xl border border-[#dbe4ea] bg-[#f6f5f0] p-5">
                <h3 className="font-display text-base font-bold text-[#071b2c]">
                  Acuerdo Operativo de Amazon Afiliados
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5e6d]">
                  Participamos de forma transparente en Amazon.es y Amazon.com. Las compras
                  calificadas generan una comisión sin coste adicional para el comprador y jamás
                  alteran nuestro criterio técnico.
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-[#4b5e6d]">
              Puedes ampliar esta información en nuestro{" "}
              <Link href="/aviso-de-afiliados/" className="font-semibold text-[#00668c] underline">
                Aviso de Afiliados
              </Link>
              , el{" "}
              <Link href="/aviso-legal/" className="font-semibold text-[#00668c] underline">
                Aviso Legal
              </Link>{" "}
              y la{" "}
              <Link
                href="/politica-de-privacidad/"
                className="font-semibold text-[#00668c] underline"
              >
                Política de Privacidad
              </Link>
              .
            </p>
          </article>

          {/* Official Personal Website Box — Single Dofollow External Link */}
          <article className="rounded-3xl border border-[#0088b8]/30 bg-[#eef7fb] p-6 shadow-sm sm:p-9">
            <span className="eyebrow">Sitio Web Personal del Propietario</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c]">
              Proyectos digitales y perfil oficial del fundador
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#1f3342]">
              Si te interesa profundizar en la trayectoria empresarial, las iniciativas editoriales
              y el ecosistema de calculadoras y portales especializados creados por Carlos Eden
              Lingan Borja, puedes{" "}
              <a
                href="https://charlielingan.com"
                className="font-bold text-[#00668c] underline decoration-[#e05328] decoration-2 underline-offset-4 hover:text-[#071b2c]"
              >
                conocer más sobre Charlie Lingan
              </a>{" "}
              en su portal personal oficial, donde reúne su recorrido profesional y sus proyectos
              activos.
            </p>
          </article>
        </div>

        {/* Right Sidebar (4 cols): Business Trajectory + Official Direct Contact */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm">
            <span className="inline-flex rounded-full bg-[#eef7fb] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#00668c]">
              Trayectoria Empresarial
            </span>
            <h2 className="mt-3 font-display text-xl font-extrabold text-[#071b2c]">
              Emprendedor Digital y Constructor de Marcas
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5e6d]">
              Charlie Lingan desarrolla y dirige activos digitales y marcas consolidadas con foco en
              utilidad real, rigor técnico y transparencia hacia el usuario. Su experiencia
              empresarial se respalda en referencias reales de negocio:
            </p>

            <div className="mt-5 space-y-3 border-t border-[#dbe4ea] pt-5">
              <div className="rounded-2xl border border-[#dbe4ea] bg-[#f6f5f0] px-4 py-3">
                <p className="font-display font-bold text-[#071b2c]">You Minox</p>
                <p className="text-xs text-[#4b5e6d]">
                  Iniciativa de proyectos digitales y publicaciones especializadas
                </p>
              </div>
              <div className="rounded-2xl border border-[#dbe4ea] bg-[#f6f5f0] px-4 py-3">
                <p className="font-display font-bold text-[#071b2c]">Venzzio</p>
                <p className="text-xs text-[#4b5e6d]">
                  Marca comercial consolidada en gestión y posicionamiento
                </p>
              </div>
              <div className="rounded-2xl border border-[#dbe4ea] bg-[#f6f5f0] px-4 py-3">
                <p className="font-display font-bold text-[#071b2c]">Proflimsa</p>
                <p className="text-xs text-[#4b5e6d]">
                  Referencia empresarial sólida de operación corporativa
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#071b2c] p-6 text-white shadow-md">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8e635]">
              Contacto Oficial Directo
            </p>
            <h2 className="mt-2 font-display text-xl font-extrabold text-white">
              Habla con el titular del proyecto
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              ¿Tienes dudas sobre capacidades de bobina, quieres reportar una corrección editorial o
              proponer una consulta comercial relacionada con {SITE_DOMAIN}? Escríbenos directamente
              a nuestro correo oficial:
            </p>
            <div className="mt-5 rounded-2xl border border-white/15 bg-[#0b253c] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">
                Correo electrónico verificado
              </p>
              <a
                href="mailto:info@charlielingan.com"
                className="mt-1 inline-block break-all font-mono text-base font-bold text-[#b8e635] underline decoration-white/40 underline-offset-4 hover:text-white"
              >
                info@charlielingan.com
              </a>
            </div>
            <dl className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-white/70">
              <div className="flex justify-between gap-2">
                <dt className="text-white/50">Titular legal</dt>
                <dd className="text-right font-semibold text-white">{LEGAL_OWNER.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/50">Conocido como</dt>
                <dd className="text-right font-semibold text-white">Charlie Lingan</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-white/50">Domicilio</dt>
                <dd className="text-right font-semibold text-white">{LEGAL_OWNER.address}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
