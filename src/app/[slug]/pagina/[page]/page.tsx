import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView, { ITEMS_PER_HUB_PAGE } from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; page: string }>;
}): Promise<Metadata> {
  const { slug, page } = await params;
  const cluster = getClusterById(slug);
  if (!cluster) return { title: "No encontrada", robots: { index: false, follow: false } };
  const num = Number(page);
  return {
    title: `${cluster.shortName} — Página ${num} | ${cluster.seoTitle}`,
    description: cluster.seoDescription,
    alternates: { canonical: `${SITE_URL}/${cluster.id}/pagina/${num}/` },
    robots: { index: true, follow: true },
  };
}

export default async function ClusterPaginatedPage({
  params,
}: {
  params: Promise<{ slug: string; page: string }>;
}) {
  const { slug, page } = await params;
  const cluster = getClusterById(slug);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  const num = Number(page);
  if (!Number.isInteger(num) || num < 2 || num > totalPages) notFound();

  return <ClusterHubView cluster={cluster} articles={articles} page={num} />;
}
