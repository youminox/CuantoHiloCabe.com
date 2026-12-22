import type { Metadata } from "next";
import Link from "next/link";
import FishingHero from "@/components/FishingHero";
import LineCapacityCalculator from "@/components/LineCapacityCalculator";
import LineMaterialMatrix from "@/components/LineMaterialMatrix";
import AmazonProductCard from "@/components/AmazonProductCard";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Calculadora de Hilo en Carrete, Backing y Guías de Pesca`,
  description:
    "Calcula cuántos metros de hilo caben en tu carrete (monofilamento, fluorocarbono y trenzado PE), estima el relleno (backing) y consulta comparativas reales de pesca en Amazon.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  robots: { index: true, follow: true },
};

const TICKER_ROW_1 = [
  "Fórmula de capacidad: L₂ = L₁ × (d₁ / d₂)² × factor de material",
  "Deja 1,5 a 2 mm libres hasta el labio de la bobina para evitar pelucas (wind knots)",
  "Cama de nylon (backing): evita que el trenzado PE patine sobre el eje metálico",
  "PE #1.0 ≈ 0,165 mm (18–20 lb) · PE #1.5 ≈ 0,205 mm (25–30 lb)",
  "Nudo FG o Albright: máxima resistencia en la unión trenzado + fluorocarbono",
  "Regula el freno del carrete al 25%–33% de la resistencia de tu línea principal",
];

const TICKER_ROW_2 = [
  "Shimano FX · Sienna · Sedona · Nasci · Stradic · Ultegra XTE 14000",
  "Daiwa Crossfire LT · Ninja LT · Fuego LT · BG · Emblem Surf 35",
  "Penn Pursuit IV · Battle IV · Spinfisher VII · Abu Garcia Max X · Okuma Ceymar",
  "PowerPro Spectra · Daiwa J-Braid Grand X8 · Shimano Kairiki 8 · Seaguar InvizX · Berkley Trilene",
  "Ugly Stik GX2 · Rapala X-Rap · Fiiish Black Minnow · Owner · Gamakatsu · Mustad",
  "Garmin Striker Vivid 4cv · Deeper PRO+ 2 · Plano 3600 · Piscifun · Amazon.es y Amazon.com",
];

const COMMON_MISTAKES = [
  {
    mistake: "Atar el trenzado PE directamente al núcleo metálico del carrete sin cama de nylon",
    impact: "Toda la masa de hilo patina sobre la bobina cuando el pez tira y pierdes el freno real",
    fix: "Bobina primero 10–15 metros (o el backing calculado) de monofilamento económico de 0,25 mm con nudo Arbor.",
  },
  {
    mistake: "Sobrellenar la bobina hasta el borde exterior pensando que ganarás más metros",
    impact: "Salida incontrolada de espiras en el lance y nudos de viento (pelucas) imposibles de deshacer",
    fix: "Detén el bobinado dejando siempre un margen de 1,5 a 2 mm respecto al bisel metálico superior.",
  },
  {
    mistake: "Comprar 150 m de trenzado fino para un carrete 4000/5000 profundo sin calcular relleno",
    impact: "La bobina queda medio vacía, el hilo roza el borde al salir y pierdes hasta un 25% de distancia",
    fix: "Usa la pestaña Cama de Nylon (Backing) de nuestra calculadora para rellenar exactamente hasta el 94%.",
  },
  {
    mistake: "Confiar en el diámetro nominal impreso de trenzados baratos sin aplicar factor PE",
    impact: "Te quedas sin espacio en la bobina un 15–20% antes de terminar de meter el sedal",
    fix: "Aplica el factor real (0.90× en 4 hebras y 0.94× en 8 hebras) y usa marcas de calibrado fiable (Daiwa, Shimano, PowerPro).",
  },
  {
    mistake: "Bobinar sin tensión constante o con la bobina de hilo girando de costado en el suelo",
    impact: "Torsión interna severa (line twist) y espiras flojas donde el trenzado se clava en el combate",
    fix: "Mantén tensión firme pasando el hilo por un paño húmedo o usa una estación bobinadora sin torsión.",
  },
];

const HOME_FAQS = [
  {
    q: "¿Cómo se calcula cuántos metros de hilo caben en un carrete al cambiar de diámetro?",
    a: "Se utiliza la relación de áreas de sección transversal L₂ = L₁ × (d₁ / d₂)² multiplicada por el factor de empaquetamiento del material (1.00 para monofilamento, 0.98 para fluorocarbono, 0.90 para trenzado 4x y 0.94 para trenzado 8x/9x). Por ejemplo, si tu carrete indica 0,30 mm / 180 m, con trenzado 8x de 0,16 mm cabrán unos 558 m reales (dejando 1,5–2 mm libres al borde).",
  },
  {
    q: "¿Cuánto nylon de relleno (backing) debo poner debajo de 150 m de trenzado?",
    a: "Depende de la profundidad de tu bobina. En un carrete tamaño 4000 estándar (0,30 mm / 180 m), 150 m de trenzado de 0,16 mm ocupan menos del 30% del volumen, por lo que necesitarás unos 175–185 m de nylon económico de 0,25 mm debajo para dejar la bobina a ras óptimo. Puedes obtener la cifra exacta en la pestaña 2 de nuestra calculadora.",
  },
  {
    q: "¿Qué diferencia hay entre trenzado de 4 hebras y de 8 hebras al bobinar?",
    a: "El trenzado de 4 hebras tiene fibras individuales más gruesas y soporta mejor el roce en rocas o vegetación, pero su perfil es menos redondo y abulta ligeramente más en la bobina. El de 8 o 9 hebras ofrece un perfil más redondo, entra más compacto en el carrete y desliza en silencio por las anillas ganando distancia en spinning.",
  },
  {
    q: "¿Por qué los botones de Amazon abren Amazon.es o Amazon.com automáticamente?",
    a: "Detectamos tu zona horaria e idioma para dirigirte a la tienda con envío y divisa más cómodos: España y Europa abren Amazon.es y Estados Unidos o Latinoamérica abren Amazon.com. Además, cada botón incluye un conmutador manual para cambiar de tienda con un solo clic.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  // STRICT RULE: ONLY currently published transactional articles with verified local <100 KB .webp photos
  const photoComparisons = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfo = getFeaturedInformationalArticles(6);

  const clusterCounts = new Map<string, number>();
  for (const a of published) {
    clusterCounts.set(a.cluster, (clusterCounts.get(a.cluster) || 0) + 1);
  }

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    inLanguage: "es",
    description:
      "Calculadora interactiva de capacidad de hilo en carrete y cama de nylon (backing), guías técnicas de pesca deportiva y comparativas reales en Amazon.",
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    email: LEGAL_OWNER.email,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* 1. HERO NÁUTICO CON SIMULADOR MAR ↔ AGUA DULCE */}
      <FishingHero publishedCount={published.length} />

      {/* 2. DOBLE CINTA BIDIRECCIONAL A 60FPS */}
      <div className="border-y border-[#dbe4ea] bg-white py-4">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track font-display text-sm font-bold text-[#071b2c]"
              aria-hidden={k === 1}
            >
              {TICKER_ROW_1.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-2 w-2 rotate-45 rounded-[1px] bg-[#e05328]" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="marquee reverse mt-2" aria-hidden="true">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00668c]"
            >
              {TICKER_ROW_2.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. CALCULADORA TRIPLE DE CAPACIDAD DE HILO, BACKING Y CONVERSOR PE */}
      <section className="wrap py-12 sm:py-16" data-reveal>
        <LineCapacityCalculator />
      </section>

      {/* 4. GALERÍA VISUAL OBLIGATORIA DE COMPARATIVAS CON FOTOGRAFÍA REAL (EXCLUSIVAMENTE requiresImage: true) */}
      {photoComparisons.length > 0 && (
        <section className="border-y border-[#dbe4ea] bg-white py-14 sm:py-20" data-reveal>
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Comparativas y Análisis Estrella en Amazon</span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#071b2c] sm:text-4xl">
                  Rankings y reseñas técnicas de equipos reales de pesca
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#4b5e6d] sm:text-base">
                  Selección curada de los mejores hilos, carretes Shimano/Daiwa/Penn, cañas,
                  señuelos, anzuelos, sondas Garmin/Deeper y mochilas disponibles en Amazon España y
                  USA/Latinoamérica.
                </p>
              </div>
              <Link
                href="/guias/"
                className="font-display text-sm font-bold text-[#00668c] hover:underline"
              >
                Explorar las {published.length} guías activas →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {photoComparisons.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  className="spot group flex flex-col overflow-hidden rounded-2xl border border-[#dbe4ea] bg-[#f8fbfd] shadow-xs transition hover:-translate-y-1 hover:border-[#0088b8]/60 hover:shadow-lg"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#071b2c]">
                    <img
                      src={item.image!}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      alt={item.imageAlt || item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#071b2c]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#b8e635] backdrop-blur-xs">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="font-display text-base font-extrabold leading-snug text-[#071b2c] transition group-hover:text-[#0088b8]">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4b5e6d]">
                        {item.metaDescription}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-xs">
                      <span className="font-mono text-[10px] text-slate-500">{item.readTime}</span>
                      <span className="font-bold text-[#e05328]">Ver análisis →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. MATRIZ INTERACTIVA DE MATERIALES DE LÍNEA */}
      <section className="wrap py-12 sm:py-16" data-reveal>
        <LineMaterialMatrix />
      </section>

      {/* 6. 7 SILOS TEMÁTICOS (HUBS INDEXABLES) */}
      <section className="wrap py-8 sm:py-12" data-reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Arquitectura de Pesca Deportiva</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#071b2c]">
              Explora por categoría de equipamiento
            </h2>
          </div>
          <Link href="/calculadora/" className="font-display text-sm font-bold text-[#e05328] hover:underline">
            Ir a la Calculadora Completa →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUSTERS.map((c) => (
            <Link
              key={c.id}
              href={`/${c.id}/`}
              className="spot group flex flex-col justify-between rounded-2xl border border-[#dbe4ea] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#0088b8]/60 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-2xl">{c.icon}</span>
                  <span className="rounded-full bg-[#eef7fb] px-2.5 py-1 font-mono text-[11px] font-bold text-[#00668c]">
                    {clusterCounts.get(c.id) || 0} guías activas
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-extrabold text-[#071b2c] group-hover:text-[#0088b8]">
                  {c.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5e6d]">{c.description}</p>
              </div>
              <span className="mt-4 inline-flex items-center font-display text-xs font-bold text-[#e05328]">
                Explorar {c.shortName} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. 5 ERRORES CRÍTICOS AL BOBINAR UN CARRETE */}
      <section className="wrap py-10 sm:py-14" data-reveal>
        <div className="rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm sm:p-8">
          <span className="eyebrow">Prevención de Pelucas y Roturas</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
            5 errores frecuentes al bobinar hilo en un carrete (y cómo evitarlos)
          </h2>
          <div className="mt-6 spec-table-wrap">
            <table className="spec-table">
              <thead>
                <tr>
                  <th>Error habitual</th>
                  <th>Consecuencia en acción de pesca</th>
                  <th>Solución recomendada</th>
                </tr>
              </thead>
              <tbody>
                {COMMON_MISTAKES.map((m) => (
                  <tr key={m.mistake}>
                    <td className="font-bold text-[#071b2c]">{m.mistake}</td>
                    <td className="text-[#b83d19]">{m.impact}</td>
                    <td>{m.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 8. GUÍAS INFORMATIVAS TÉCNICAS DESTACADAS */}
      {featuredInfo.length > 0 && (
        <section className="wrap py-10 sm:py-14" data-reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Academia Técnica de Pesca</span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
                Guías técnicas de nudos, mantenimiento y técnicas
              </h2>
            </div>
            <Link href="/guias/" className="font-display text-sm font-bold text-[#00668c] hover:underline">
              Ver todas las guías →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredInfo.map((a) => (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                className="spot group flex flex-col justify-between rounded-2xl border border-[#dbe4ea] bg-white p-5 transition hover:border-[#0088b8]/50 hover:shadow-md"
              >
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00668c]">
                    Guía Técnica · {a.readTime}
                  </span>
                  <h3 className="mt-2 font-display text-base font-extrabold text-[#071b2c] group-hover:text-[#0088b8]">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4b5e6d]">
                    {a.metaDescription}
                  </p>
                </div>
                <span className="mt-4 text-xs font-bold text-[#e05328]">Leer guía completa →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 9. SELECCIÓN DESTACADA DE PRODUCTOS EN AMAZON */}
      <section className="wrap py-10" data-reveal>
        <span className="eyebrow">Equipamiento Verificado en Amazon</span>
        <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
          Básicos de referencia para tu próximo equipo
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <AmazonProductCard
            product={FEATURED_AMAZON_CATALOG["hilos-y-lineas-de-pesca"]}
            cluster="hilos-y-lineas-de-pesca"
          />
          <AmazonProductCard
            product={FEATURED_AMAZON_CATALOG["carretes-de-pesca"]}
            cluster="carretes-de-pesca"
          />
        </div>
      </section>

      {/* 10. PREGUNTAS FRECUENTES DE PORTADA */}
      <section className="wrap py-10 sm:py-14" data-reveal>
        <div className="mx-auto max-w-4xl">
          <span className="eyebrow">Resuelve tus dudas</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
            Preguntas frecuentes sobre capacidad de hilo y carretes
          </h2>
          <div className="mt-6 space-y-3">
            {HOME_FAQS.map((f, idx) => (
              <details
                key={f.q}
                open={idx === 0}
                className="group rounded-2xl border border-[#dbe4ea] bg-white p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-bold text-[#071b2c]">
                  <span>{f.q}</span>
                  <span className="font-mono text-lg text-[#0088b8] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#4b5e6d]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
