import Link from "next/link";
import AmazonProductCard from "@/components/AmazonProductCard";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import { SITE_URL, type ClusterConfig } from "@/lib/site";
import { SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";

export const ITEMS_PER_HUB_PAGE = 24;

interface ClusterHubViewProps {
  cluster: ClusterConfig;
  articles: ArticleCardDTO[];
  page: number;
}

export default function ClusterHubView({ cluster, articles, page }: ClusterHubViewProps) {
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const slice = articles.slice(
    (safePage - 1) * ITEMS_PER_HUB_PAGE,
    safePage * ITEMS_PER_HUB_PAGE
  );

  const featuredAmazon = FEATURED_AMAZON_CATALOG[cluster.id];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: cluster.shortName, item: `${SITE_URL}/${cluster.id}/` },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="hero-nautical py-12 text-white sm:py-16">
        <div className="hero-grid" aria-hidden="true" />
        <div className="wrap relative z-10">
          <nav aria-label="Migas de pan" className="mb-4 flex items-center gap-2 text-xs text-white/70">
            <Link href="/" className="hover:text-[#b8e635]">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-white">{cluster.shortName}</span>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold text-[#b8e635]">
            {cluster.icon} {cluster.badge}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">{cluster.name}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80">{cluster.intro}</p>
          <p className="mt-3 font-mono text-xs text-white/65">
            {articles.length} artículos publicados en esta categoría · Página {safePage} de{" "}
            {totalPages}
          </p>
        </div>
      </section>

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((a) => (
            <Link
              key={a.slug}
              href={`/${a.slug}/`}
              className="spot group flex flex-col overflow-hidden rounded-2xl border border-[#dbe4ea] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#0088b8]/50 hover:shadow-md"
            >
              {a.requiresImage && a.image && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#071b2c]">
                  <img
                    src={a.image}
                    width={a.imageWidth || 840}
                    height={a.imageHeight || 560}
                    alt={a.imageAlt || a.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        a.type === "transactional"
                          ? "bg-[#e05328]/15 text-[#b83d19]"
                          : "bg-[#0088b8]/15 text-[#00668c]"
                      }`}
                    >
                      {a.type === "transactional" && a.transactionalSubtype
                        ? SUBTYPE_LABELS[a.transactionalSubtype]
                        : "Guía Técnica"}
                    </span>
                    <span className="text-slate-500">{a.readTime}</span>
                  </div>
                  <h2 className="mt-2.5 font-display text-lg font-extrabold text-[#071b2c] transition group-hover:text-[#0088b8]">
                    {a.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4b5e6d]">
                    {a.metaDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center text-xs font-bold text-[#e05328]">
                  Ver análisis completo →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Real Crawlable HTML Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Paginación de categoría"
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            {safePage > 1 && (
              <Link
                href={safePage === 2 ? `/${cluster.id}/` : `/${cluster.id}/pagina/${safePage - 1}/`}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#071b2c] hover:border-[#0088b8]"
              >
                ← Anterior
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={p === 1 ? `/${cluster.id}/` : `/${cluster.id}/pagina/${p}/`}
                className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold ${
                  p === safePage
                    ? "bg-[#071b2c] text-[#b8e635]"
                    : "border border-slate-300 bg-white text-[#071b2c] hover:border-[#0088b8]"
                }`}
              >
                {p}
              </Link>
            ))}
            {safePage < totalPages && (
              <Link
                href={`/${cluster.id}/pagina/${safePage + 1}/`}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#071b2c] hover:border-[#0088b8]"
              >
                Siguiente →
              </Link>
            )}
          </nav>
        )}

        {featuredAmazon && (
          <div className="mt-12">
            <AmazonProductCard product={featuredAmazon} cluster={cluster.id} />
          </div>
        )}
      </div>
    </div>
  );
}
