import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";

export const revalidate = 86400;
const PER_PAGE = 24;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Pesca | ${SITE_DOMAIN}`,
  description:
    "Explora todas las guías técnicas de pesca deportiva, cálculo de bobinas, nudos y comparativas reales de cañas, carretes, hilos, señuelos y sondas en Amazon.",
  alternates: { canonical: `${SITE_URL}/guias/` },
  robots: { index: true, follow: true },
};

export default function GuiasPage() {
  const all = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const slice = all.slice(0, PER_PAGE);

  return (
    <div>
      <section className="hero-nautical py-12 text-white">
        <div className="hero-grid" aria-hidden="true" />
        <div className="wrap relative z-10">
          <h1 className="font-display text-3xl font-extrabold sm:text-5xl">
            Directorio de Guías y Comparativas de Pesca
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/80">
            {all.length} artículos técnicos y reseñas verificadas en Amazon disponibles hoy en{" "}
            {SITE_DOMAIN}.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/${c.id}/`}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#0088b8]"
              >
                {c.icon} {c.shortName}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((a) => (
            <Link
              key={a.slug}
              href={`/${a.slug}/`}
              className="spot group flex flex-col justify-between rounded-2xl border border-[#dbe4ea] bg-white p-5 transition hover:border-[#0088b8]/50 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                  <span className="font-bold text-[#00668c]">
                    {a.type === "transactional" && a.transactionalSubtype
                      ? SUBTYPE_LABELS[a.transactionalSubtype]
                      : "Guía Técnica"}
                  </span>
                  <span className="text-slate-500">{a.readTime}</span>
                </div>
                <h2 className="mt-2 font-display text-base font-extrabold text-[#071b2c] group-hover:text-[#0088b8]">
                  {a.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-xs text-[#4b5e6d]">{a.metaDescription}</p>
              </div>
              <span className="mt-4 text-xs font-bold text-[#e05328]">Leer artículo →</span>
            </Link>
          ))}
        </div>

        {totalPages > 1 && (
          <nav aria-label="Paginación de guías" className="mt-10 flex flex-wrap justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={p === 1 ? "/guias/" : `/guias/pagina/${p}/`}
                className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold ${
                  p === 1
                    ? "bg-[#071b2c] text-[#b8e635]"
                    : "border border-slate-300 bg-white text-[#071b2c] hover:border-[#0088b8]"
                }`}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
