import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import {
  slugifyHeading,
  SUBTYPE_LABELS,
  type ArticleCardDTO,
  type ArticleData,
} from "@/lib/types";

interface ArticleLayoutProps {
  article: ArticleData;
  related: ArticleCardDTO[];
}

export default function ArticleLayout({ article, related }: ArticleLayoutProps) {
  const cluster = getClusterById(article.cluster);
  const clusterName = cluster?.shortName || "Guías de Pesca";
  const clusterHref = `/${article.cluster}/`;
  const hasPhoto = Boolean(article.type === "transactional" && article.requiresImage && article.image);

  const tocItems: Array<{ id: string; label: string }> = [];
  if (article.comparisonTable) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0 && article.type === "transactional") {
    tocItems.push({ id: "analisis-modelos", label: "Análisis detallado de modelos en Amazon" });
  }
  for (const s of article.sections) {
    if ((s.level || 2) === 2) {
      tocItems.push({
        id: s.id || slugifyHeading(s.heading),
        label: s.heading,
      });
    }
  }
  if (article.buyersGuide) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs && article.faqs.length > 0) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const clusterAmazonFallback =
    FEATURED_AMAZON_CATALOG[article.cluster] ||
    FEATURED_AMAZON_CATALOG["hilos-y-lineas-de-pesca"];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: clusterName, item: `${SITE_URL}${clusterHref}` },
      { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    inLanguage: "es",
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    mainEntityOfPage: canonicalUrl,
    author: {
      "@type": "Organization",
      name: `Equipo Editorial Técnico de ${SITE_DOMAIN}`,
      url: `${SITE_URL}/sobre-nosotros/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    ...(hasPhoto && article.image ? { image: [`${SITE_URL}${article.image}`] } : {}),
  };

  const itemListJsonLd =
    article.type === "transactional" && article.products && article.products.length > 1
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          numberOfItems: article.products.length,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            description: p.bestFor,
          })),
        }
      : null;

  const badge = article.fishingSpecBadge;

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      {/* Article Header (handles both WITH verified <100 KB photo and WITHOUT photo cleanly) */}
      <section className="hero-nautical border-b border-white/10 py-10 text-white sm:py-14">
        <div className="hero-grid" aria-hidden="true" />
        <div className="wrap relative z-10">
          <nav aria-label="Migas de pan" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-white/70">
            <Link href="/" className="hover:text-[#b8e635]">
              Inicio
            </Link>
            <span>/</span>
            <Link href={clusterHref} className="hover:text-[#b8e635]">
              {clusterName}
            </Link>
            <span>/</span>
            <span className="truncate text-white/95">{article.title}</span>
          </nav>

          <div className={hasPhoto ? "grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]" : "max-w-4xl"}>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0088b8]/30 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8e635] ring-1 ring-[#b8e635]/30">
                  {cluster?.icon || "🎣"} {clusterName}
                </span>
                {article.type === "transactional" && article.transactionalSubtype ? (
                  <span className="rounded-full bg-[#e05328] px-3 py-1 font-mono text-[11px] font-bold uppercase text-white">
                    {SUBTYPE_LABELS[article.transactionalSubtype]}
                  </span>
                ) : (
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-white/85">
                    Guía Técnica
                  </span>
                )}
                <span className="font-mono text-xs text-white/65">
                  {article.readTime} · Actualizado {article.updatedAt || article.publishedAt}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
                {article.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-white/80">
                {article.metaDescription}
              </p>

              {badge && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {badge.lineOrGearType && (
                    <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-white">
                      Equipo: {badge.lineOrGearType}
                    </span>
                  )}
                  {badge.diameterOrSize && (
                    <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-[#b8e635]">
                      Calibre/Talla: {badge.diameterOrSize}
                    </span>
                  )}
                  {badge.capacityOrAction && (
                    <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-white">
                      Spec: {badge.capacityOrAction}
                    </span>
                  )}
                  {badge.environment && (
                    <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs text-white/90">
                      Entorno: {badge.environment}
                    </span>
                  )}
                </div>
              )}
            </div>

            {hasPhoto && article.image && (
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#041320] shadow-2xl">
                <img
                  src={article.image}
                  width={article.imageWidth || 840}
                  height={article.imageHeight || 560}
                  alt={article.imageAlt || article.title}
                  className="h-auto w-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="wrap py-8 sm:py-12">
        {/* Affiliate Transparency Banner */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#cde0ec] bg-white px-4 py-3 text-xs text-[#4b5e6d]">
          <span>
            <strong className="text-[#071b2c]">Transparencia editorial:</strong> Como Afiliado de
            Amazon, {SITE_DOMAIN} puede recibir una comisión si compras mediante nuestros enlaces en{" "}
            <strong>Amazon.es</strong> o <strong>Amazon.com</strong>, sin coste adicional para ti.
          </span>
          <Link href="/aviso-de-afiliados/" className="font-semibold text-[#00668c] underline">
            Más información
          </Link>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_320px]">
          <article className="min-w-0 space-y-10">
            {/* Direct Answer / Quick Verdict Box (Featured Snippet & Retention) */}
            <div className="rounded-2xl border-l-4 border-[#e05328] bg-white p-5 shadow-sm sm:p-6">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#e05328]">
                {article.type === "transactional"
                  ? "Veredicto Rápido y Puntos Clave"
                  : "Respuesta Directa y Resumen Técnico"}
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#142634]">
                {article.directAnswer}
              </p>
            </div>

            {/* Mobile/Inline Table of Contents */}
            {tocItems.length > 0 && (
              <nav
                aria-label="Tabla de contenidos"
                className="rounded-2xl border border-[#dbe4ea] bg-white p-5 lg:hidden"
              >
                <p className="font-display text-sm font-extrabold text-[#071b2c]">
                  Contenido de esta guía
                </p>
                <ol className="mt-3 space-y-1.5 text-sm text-[#00668c]">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:underline">
                        {idx + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Above-the-fold Comparison Table for Transactional */}
            {article.comparisonTable && (
              <section id="tabla-comparativa" className="scroll-mt-24 space-y-3">
                <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
                  {article.comparisonTable.caption || "Comparativa técnica rápida"}
                </h2>
                <div className="spec-table-wrap">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        {article.comparisonTable.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {article.comparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={cIdx === 0 ? "font-bold text-[#071b2c]" : ""}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Detailed Amazon Products Analysis (for Transactional) */}
            {article.type === "transactional" && article.products && article.products.length > 0 && (
              <section id="analisis-modelos" className="scroll-mt-24 space-y-6">
                <h2 className="font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
                  {article.transactionalSubtype === "single-product"
                    ? "Ficha técnica, análisis y alternativas en Amazon"
                    : "Análisis individual de los modelos seleccionados en Amazon"}
                </h2>
                <div className="space-y-6">
                  {article.products.map((prod, idx) => (
                    <div
                      key={`${prod.name}-${idx}`}
                      className="spot rounded-2xl border border-[#d6e3ec] bg-white p-5 shadow-sm sm:p-7"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-[#071b2c] px-3 py-1 font-mono text-xs font-bold text-[#b8e635]">
                          {prod.badge || `#${idx + 1} Seleccionado`}
                        </span>
                        {prod.priceRange && (
                          <span className="font-mono text-xs font-semibold text-[#4b5e6d]">
                            Rango orientativo: {prod.priceRange}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-xl font-extrabold text-[#071b2c] sm:text-2xl">
                        {prod.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[#00668c]">
                        Ideal para: {prod.bestFor}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {prod.gearType && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Tipo: {prod.gearType}
                          </span>
                        )}
                        {prod.diameterOrWeight && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Peso/Calibre: {prod.diameterOrWeight}
                          </span>
                        )}
                        {prod.capacityOrSpec && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Capacidad/Spec: {prod.capacityOrSpec}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#223544] sm:text-[0.97rem]">
                        {prod.analysis}
                      </p>

                      {prod.keySpecs && prod.keySpecs.length > 0 && (
                        <ul className="mt-4 grid gap-1.5 text-sm text-[#1b3142] sm:grid-cols-2">
                          {prod.keySpecs.map((spec) => (
                            <li key={spec} className="flex items-start gap-2">
                              <span className="text-[#0088b8]">•</span>
                              <span>{spec}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                          <p className="font-display text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            Puntos Fuertes
                          </p>
                          <ul className="mt-2 space-y-1 text-xs text-emerald-950 sm:text-sm">
                            {prod.pros.map((p) => (
                              <li key={p} className="flex items-start gap-1.5">
                                <span className="font-bold text-emerald-600">✓</span>
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                          <p className="font-display text-xs font-extrabold uppercase tracking-wider text-amber-800">
                            A Tener en Cuenta
                          </p>
                          <ul className="mt-2 space-y-1 text-xs text-amber-950 sm:text-sm">
                            {prod.cons.map((c) => (
                              <li key={c} className="flex items-start gap-1.5">
                                <span className="font-bold text-amber-600">!</span>
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="mt-5">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={prod.asinES}
                          asinUS={prod.asinUS}
                          label={`Ver ${prod.name} en Amazon`}
                          articleSlug={article.slug}
                          productTitle={prod.name}
                          cluster={article.cluster}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Main Structured Content Sections */}
            {article.sections.map((section, sIdx) => {
              const secId = section.id || slugifyHeading(section.heading);
              const isH3 = section.level === 3;
              return (
                <section key={`${secId}-${sIdx}`} id={secId} className="scroll-mt-24 space-y-4">
                  {isH3 ? (
                    <h3 className="font-display text-xl font-extrabold text-[#071b2c]">
                      {section.heading}
                    </h3>
                  ) : (
                    <h2 className="font-display text-2xl font-extrabold text-[#071b2c] sm:text-[1.7rem]">
                      {section.heading}
                    </h2>
                  )}

                  {section.paragraphs?.map((p, pIdx) => (
                    <p key={pIdx} className="text-[0.98rem] leading-relaxed text-[#1f3342]">
                      {p}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-2xl border border-[#e3ecf2] bg-white p-5 text-sm text-[#1f3342]">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 font-bold text-[#0088b8]">▸</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.callout && (
                    <div className="rounded-2xl border border-[#0088b8]/30 bg-[#eef7fb] p-5">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#00668c]">
                        💡 {section.callout.label}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#071b2c]">
                        {section.callout.text}
                      </p>
                    </div>
                  )}

                  {section.table && (
                    <div className="spec-table-wrap">
                      <table className="spec-table">
                        <thead>
                          <tr>
                            {section.table.headers.map((h) => (
                              <th key={h}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className={cIdx === 0 ? "font-semibold text-[#071b2c]" : ""}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              );
            })}

            {/* Contextual Amazon Recommendation on Informational Articles */}
            {article.type === "informational" && (
              <section className="space-y-4">
                <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
                  Equipamiento recomendado en Amazon para aplicar esta guía
                </h2>
                {article.products && article.products.length > 0 ? (
                  <div className="space-y-4">
                    {article.products.slice(0, 2).map((prod) => (
                      <div
                        key={prod.name}
                        className="spot rounded-2xl border border-[#cde0ec] bg-white p-5 shadow-sm"
                      >
                        <span className="inline-block rounded-full bg-[#071b2c] px-3 py-1 font-mono text-[11px] font-bold text-[#b8e635]">
                          {prod.badge || "Recomendación Técnica"}
                        </span>
                        <h3 className="mt-2.5 font-display text-lg font-extrabold text-[#071b2c]">
                          {prod.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#4b5e6d]">
                          {prod.analysis}
                        </p>
                        <div className="mt-4">
                          <AmazonButton
                            queryES={prod.queryES}
                            queryUS={prod.queryUS}
                            asinES={prod.asinES}
                            asinUS={prod.asinUS}
                            label={`Ver ${prod.name} en Amazon`}
                            articleSlug={article.slug}
                            productTitle={prod.name}
                            cluster={article.cluster}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <AmazonProductCard
                    product={clusterAmazonFallback}
                    articleSlug={article.slug}
                    cluster={article.cluster}
                  />
                )}
              </section>
            )}

            {/* Buyer's Guide */}
            {article.buyersGuide && (
              <section
                id="guia-de-compra"
                className="scroll-mt-24 space-y-4 rounded-3xl border border-[#cde0ec] bg-white p-6 sm:p-8"
              >
                <span className="eyebrow">Criterios de Compra</span>
                <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
                  {article.buyersGuide.heading}
                </h2>
                {article.buyersGuide.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[0.97rem] leading-relaxed text-[#1f3342]">
                    {p}
                  </p>
                ))}
              </section>
            )}

            {/* Interactive Calculator CTA */}
            <div className="rounded-3xl bg-[#071b2c] p-6 text-white sm:p-8">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#b8e635]">
                Herramienta gratuita de {SITE_DOMAIN}
              </p>
              <h3 className="mt-1 font-display text-2xl font-extrabold">
                ¿Necesitas saber cuántos metros de hilo o relleno caben en tu carrete?
              </h3>
              <p className="mt-2 text-sm text-white/80">
                Introduce la capacidad grabada en tu bobina y compara al instante monofilamento,
                fluorocarbono y trenzado PE 4x/8x con nuestra calculadora técnica.
              </p>
              <div className="mt-4">
                <Link
                  href="/calculadora/"
                  className="shine inline-flex items-center gap-2 rounded-full bg-[#e05328] px-5 py-2.5 font-display text-sm font-bold text-white transition hover:bg-[#b83d19]"
                >
                  🧮 Usar la Calculadora de Hilo y Backing →
                </Link>
              </div>
            </div>

            {/* FAQs Accordion */}
            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="scroll-mt-24 space-y-4">
                <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
                  Preguntas frecuentes
                </h2>
                <div className="space-y-3">
                  {article.faqs.map((f, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="group rounded-2xl border border-[#dbe4ea] bg-white p-5"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-bold text-[#071b2c]">
                        <span>{f.question}</span>
                        <span className="font-mono text-lg text-[#0088b8] transition group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[#4b5e6d]">{f.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Editorial Authority Box */}
            <aside className="rounded-2xl border border-[#dbe4ea] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-sm font-extrabold text-[#071b2c]">
                  Equipo Editorial Técnico de {SITE_DOMAIN}
                </p>
                <Link href="/sobre-nosotros/" className="text-xs font-bold text-[#00668c] underline">
                  Cómo evaluamos los equipos →
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4b5e6d]">
                Analizamos fichas oficiales de fabricantes (Shimano, Daiwa, Penn, Abu Garcia,
                PowerPro, Seaguar, Rapala, Garmin y Deeper), equivalencias de diámetro real PE/mm,
                capacidades de bobina y opiniones verificadas de pescadores en España y Latinoamérica.
                Portal gestionado por {LEGAL_OWNER.name}.
              </p>
            </aside>
          </article>

          {/* Sticky Desktop Sidebar */}
          <aside className="hidden space-y-6 lg:sticky lg:top-20 lg:block">
            {tocItems.length > 0 && (
              <div className="rounded-2xl border border-[#dbe4ea] bg-white p-5 shadow-xs">
                <p className="font-display text-sm font-extrabold text-[#071b2c]">
                  En esta guía
                </p>
                <ol className="mt-3 space-y-2 text-xs font-medium text-[#4b5e6d]">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="transition hover:text-[#0088b8]">
                        {idx + 1}. {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="rounded-2xl border border-[#0088b8]/25 bg-[#071b2c] p-5 text-white">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b8e635]">
                Calculadora de Carrete
              </p>
              <p className="mt-1.5 font-display text-base font-extrabold">
                ¿Cuánto hilo cabe en tu bobina?
              </p>
              <p className="mt-1.5 text-xs text-white/75">
                Calcula metros exactos de trenzado, fluorocarbono, monofilamento y relleno de nylon.
              </p>
              <Link
                href="/calculadora/"
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#e05328] px-4 py-2.5 font-display text-xs font-bold text-white transition hover:bg-[#b83d19]"
              >
                Abrir Calculadora →
              </Link>
            </div>

            {related.length > 0 && (
              <div className="rounded-2xl border border-[#dbe4ea] bg-white p-5">
                <p className="font-display text-sm font-extrabold text-[#071b2c]">
                  Guías Relacionadas
                </p>
                <ul className="mt-3 space-y-3 text-xs">
                  {related.slice(0, 5).map((r) => (
                    <li key={r.slug} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                      <Link
                        href={`/${r.slug}/`}
                        className="font-semibold text-[#071b2c] transition hover:text-[#0088b8]"
                      >
                        {r.title}
                      </Link>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {r.type === "transactional" ? "Comparativa / Análisis" : "Guía Técnica"} · {r.readTime}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {/* Bottom Dynamic Related Articles Grid (Always filtered by isArticlePublished) */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-[#dbe4ea] pt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow">Sigue leyendo en {clusterName}</span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#071b2c]">
                  Guías y comparativas relacionadas
                </h2>
              </div>
              <Link href={clusterHref} className="font-display text-sm font-bold text-[#00668c] hover:underline">
                Ver todo en {clusterName} →
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/${r.slug}/`}
                  className="spot group flex flex-col justify-between rounded-2xl border border-[#dbe4ea] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#0088b8]/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      <span className="font-bold text-[#00668c]">
                        {r.type === "transactional" && r.transactionalSubtype
                          ? SUBTYPE_LABELS[r.transactionalSubtype]
                          : "Guía Técnica"}
                      </span>
                      <span>{r.readTime}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-extrabold text-[#071b2c] transition group-hover:text-[#0088b8]">
                      {r.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4b5e6d]">
                      {r.metaDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center text-xs font-bold text-[#e05328]">
                    Leer artículo →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
