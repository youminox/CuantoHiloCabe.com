import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";

export const revalidate = 86400;
const PER_PAGE = 24;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const num = Number(page);
  return {
    title: `Guías y Comparativas de Pesca — Página ${num} | ${SITE_DOMAIN}`,
    description: `Página ${num} del archivo de guías técnicas y comparativas de equipamiento de pesca deportiva en ${SITE_DOMAIN}.`,
    alternates: { canonical: `${SITE_URL}/guias/pagina/${num}/` },
    robots: { index: true, follow: true },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const num = Number(page);
  const all = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  if (!Number.isInteger(num) || num < 2 || num > totalPages) {
    notFound();
  }
  const slice = all.slice((num - 1) * PER_PAGE, num * PER_PAGE);

  return (
    <div className="wrap py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c]">
          Guías de Pesca — Página {num} de {totalPages}
        </h1>
        <Link href="/guias/" className="text-sm font-bold text-[#00668c] hover:underline">
          ← Volver a página 1
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      <nav aria-label="Paginación de guías" className="mt-10 flex flex-wrap justify-center gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <Link
            key={p}
            href={p === 1 ? "/guias/" : `/guias/pagina/${p}/`}
            className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold ${
              p === num
                ? "bg-[#071b2c] text-[#b8e635]"
                : "border border-slate-300 bg-white text-[#071b2c] hover:border-[#0088b8]"
            }`}
          >
            {p}
          </Link>
        ))}
      </nav>
    </div>
  );
}
