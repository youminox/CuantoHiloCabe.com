import { NextResponse } from "next/server";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const groups = [
    { loc: `${SITE_URL}/sitemaps/pages.xml`, lastmod: LAUNCH_DATE_ISO },
    ...CLUSTERS.map((c) => {
      const arts = getPublishedArticlesByCluster(c.id);
      const latest = arts.reduce(
        (acc, a) => (a.updatedAt > acc ? a.updatedAt : acc),
        LAUNCH_DATE_ISO
      );
      return {
        loc: `${SITE_URL}/sitemaps/${c.id}.xml`,
        lastmod: latest,
        count: arts.length,
      };
    }).filter((g) => g.count > 0),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${groups
  .map(
    (g) => `  <sitemap>
    <loc>${g.loc}</loc>
    <lastmod>${g.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>
`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
