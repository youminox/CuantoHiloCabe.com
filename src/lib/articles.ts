import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ArticleCardDTO, ArticleData, SeoStatus, TransactionalSubtype } from "@/lib/types";
import { LAUNCH_DATE_ISO } from "@/lib/site";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Evaluates dynamically whether an article is currently published & indexable.
 * - Day-1 "indexed" articles are always published.
 * - Scheduled "vault" articles unlock automatically once todayIso >= releaseAt
 *   (unless paused via VAULT_DRIP_DISABLED="true" or VAULT_PAUSE_UNTIL="YYYY-MM-DD").
 */
export function isArticlePublished(
  article: { seoStatus?: SeoStatus; releaseAt?: string },
  now: Date | string = new Date()
): boolean {
  const todayIso = typeof now === "string" ? now.slice(0, 10) : getTodayIso(now);
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

function hasValidLocalWebp(imgPath?: string | null): boolean {
  if (!imgPath || typeof imgPath !== "string") return false;
  const clean = imgPath.replace(/^\/+/, "");
  const abs = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) return false;
  try {
    const stat = fs.statSync(abs);
    return stat.size > 0 && stat.size < MAX_IMAGE_BYTES;
  } catch {
    return false;
  }
}

let cachedRawIndex: ArticleCardDTO[] | null = null;

function normalizeIndexEntry(a: Partial<ArticleCardDTO> & { slug: string }): ArticleCardDTO {
  const type = a.type === "transactional" ? "transactional" : "informational";
  const validImage =
    type === "transactional" && a.requiresImage && hasValidLocalWebp(a.image)
      ? a.image || null
      : null;
  const releaseAt = a.releaseAt || a.publishedAt || LAUNCH_DATE_ISO;
  return {
    slug: a.slug,
    type,
    transactionalSubtype:
      type === "transactional"
        ? ((a.transactionalSubtype as TransactionalSubtype) || "top-ranking")
        : null,
    cluster: a.cluster || "hilos-y-lineas-de-pesca",
    title: a.title || a.slug,
    metaDescription: a.metaDescription || "",
    primaryKeyword: a.primaryKeyword || a.title || a.slug,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage && validImage),
    image: validImage,
    imageWidth: validImage ? a.imageWidth || 840 : null,
    imageHeight: validImage ? a.imageHeight || 560 : null,
    imageAlt: validImage ? a.imageAlt || a.title || a.slug : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 900) / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt,
    publishedAt: a.publishedAt || releaseAt,
    updatedAt: a.updatedAt || releaseAt,
  };
}

export function getAllArticleIndex(): ArticleCardDTO[] {
  if (cachedRawIndex) return cachedRawIndex;

  if (fs.existsSync(INDEX_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) as ArticleCardDTO[];
      if (Array.isArray(raw) && raw.length > 0) {
        cachedRawIndex = raw.map(normalizeIndexEntry);
        return cachedRawIndex;
      }
    } catch {
      // fall through to filesystem scan
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const entries: ArticleCardDTO[] = [];
  for (const f of files) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8")) as ArticleData;
      entries.push(normalizeIndexEntry(a));
    } catch {
      // skip invalid file
    }
  }
  cachedRawIndex = entries;
  return entries;
}

export function getPublishedArticleIndex(now: Date | string = new Date()): ArticleCardDTO[] {
  return getAllArticleIndex().filter((a) => isArticlePublished(a, now));
}

export function getAllRenderableSlugs(): string[] {
  const idx = getAllArticleIndex();
  if (idx.length > 0) return idx.map((a) => a.slug);
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
    .sort();
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const safe = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safe || safe !== slug) return null;
  const fp = path.join(ARTICLES_DIR, `${safe}.json`);
  if (!fs.existsSync(fp)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(fp, "utf8")) as ArticleData;
    const validImg =
      raw.type === "transactional" && raw.requiresImage && hasValidLocalWebp(raw.image)
        ? raw.image
        : null;
    return {
      ...raw,
      requiresImage: Boolean(raw.requiresImage && validImg),
      image: validImg,
      imageWidth: validImg ? raw.imageWidth || 840 : null,
      imageHeight: validImg ? raw.imageHeight || 560 : null,
      imageAlt: validImg ? raw.imageAlt || raw.title : null,
    };
  } catch {
    return null;
  }
}

export function getPublishedArticlesByCluster(
  clusterId: string,
  now: Date | string = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.cluster === clusterId)
    .sort((a, b) => {
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
      return b.releaseAt.localeCompare(a.releaseAt) || a.slug.localeCompare(b.slug);
    });
}

export function getFeaturedTransactionalArticlesWithImages(
  limit = 20,
  now: Date | string = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(
  limit = 6,
  now: Date | string = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now).filter((a) => a.type === "informational");
  const picked: ArticleCardDTO[] = [];
  const seenClusters = new Set<string>();
  for (const a of published) {
    if (!seenClusters.has(a.cluster)) {
      picked.push(a);
      seenClusters.add(a.cluster);
      if (picked.length >= limit) return picked;
    }
  }
  for (const a of published) {
    if (picked.length >= limit) break;
    if (!picked.some((p) => p.slug === a.slug)) picked.push(a);
  }
  return picked;
}

export function getRelatedPublishedArticles(
  article: { slug: string; cluster: string; type: string; relatedSlugs?: string[] },
  limit = 6,
  now: Date | string = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now);
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const result: ArticleCardDTO[] = [];
  const used = new Set<string>([article.slug]);

  for (const rs of article.relatedSlugs || []) {
    const found = bySlug.get(rs);
    if (found && !used.has(found.slug)) {
      result.push(found);
      used.add(found.slug);
      if (result.length >= limit) return result;
    }
  }

  const sameCluster = published.filter((a) => a.cluster === article.cluster && !used.has(a.slug));
  const preferredOrder = [
    ...sameCluster.filter((a) => a.type !== article.type),
    ...sameCluster.filter((a) => a.type === article.type),
  ];
  for (const a of preferredOrder) {
    if (result.length >= limit) break;
    result.push(a);
    used.add(a.slug);
  }

  if (result.length < limit) {
    for (const a of published) {
      if (result.length >= limit) break;
      if (!used.has(a.slug)) {
        result.push(a);
        used.add(a.slug);
      }
    }
  }
  return result.slice(0, limit);
}
