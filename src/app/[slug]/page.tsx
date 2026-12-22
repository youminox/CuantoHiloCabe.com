import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import ClusterHubView from "@/components/ClusterHubView";
import {
  getAllRenderableSlugs,
  getArticleBySlug,
  getPublishedArticlesByCluster,
  getRelatedPublishedArticles,
  isArticlePublished,
} from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  const clusterParams = CLUSTERS.map((c) => ({ slug: c.id }));
  const articleParams = getAllRenderableSlugs().map((slug) => ({ slug }));
  return [...clusterParams, ...articleParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const cluster = getClusterById(slug);
  if (cluster) {
    return {
      title: cluster.seoTitle,
      description: cluster.seoDescription,
      alternates: { canonical: `${SITE_URL}/${cluster.id}/` },
      robots: { index: true, follow: true },
      openGraph: {
        type: "website",
        url: `${SITE_URL}/${cluster.id}/`,
        title: cluster.seoTitle,
        description: cluster.seoDescription,
      },
    };
  }

  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: "Página no encontrada", robots: { index: false, follow: false } };
  }

  const publishedNow = isArticlePublished(article);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical: canonicalUrl },
    robots: publishedNow ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: article.title,
      description: article.metaDescription,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      ...(article.requiresImage && article.image
        ? {
            images: [
              {
                url: `${SITE_URL}${article.image}`,
                width: article.imageWidth || 840,
                height: article.imageHeight || 560,
                alt: article.imageAlt || article.title,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function DynamicSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const cluster = getClusterById(slug);
  if (cluster) {
    const published = getPublishedArticlesByCluster(cluster.id);
    return <ClusterHubView cluster={cluster} articles={published} page={1} />;
  }

  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const related = getRelatedPublishedArticles(article, 6);
  return <ArticleLayout article={article} related={related} />;
}
