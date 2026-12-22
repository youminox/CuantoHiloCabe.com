#!/usr/bin/env node
/**
 * Validates written Spanish articles in src/content/articles/, syncs status="completed" in data/seo-plan.json,
 * enforces word-count & Spanish anti-cliché gates, computes wordCount/readTime, and rebuilds data/article-index.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

const BANNED_CLICHES = [
  /\ben el mundo actual\b/i,
  /\ben la era digital actual\b/i,
  /\ben la era digital\b/i,
  /\bsum[eé]rgete en\b/i,
  /\bya seas un experto o un principiante\b/i,
  /\ben conclusi[oó]n\b/i,
  /\bes crucial destacar que\b/i,
];

function countWords(article) {
  const parts = [article.title, article.metaDescription, article.directAnswer];
  if (article.comparisonTable) {
    parts.push(...(article.comparisonTable.headers || []));
    for (const r of article.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of article.products || []) {
    parts.push(
      p.name,
      p.bestFor,
      p.gearType,
      p.diameterOrWeight,
      p.capacityOrSpec,
      p.analysis,
      ...(p.keySpecs || []),
      ...(p.pros || []),
      ...(p.cons || [])
    );
  }
  for (const s of article.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  if (article.buyersGuide) {
    parts.push(article.buyersGuide.heading, ...(article.buyersGuide.paragraphs || []));
  }
  for (const f of article.faqs || []) {
    parts.push(f.question, f.answer);
  }
  const text = parts.filter(Boolean).join(" ");
  return {
    words: text.trim().split(/\s+/).filter(Boolean).length,
    text,
  };
}

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const bySlug = new Map(plan.map((p) => [p.slug, p]));
const filterSlugs = process.argv.slice(2).filter((a) => !a.startsWith("--"));

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const targetSlugs = filterSlugs.length > 0 ? filterSlugs : files.map((f) => f.replace(/\.json$/, ""));
const failures = [];
let passed = 0;

for (const slug of targetSlugs) {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  const item = bySlug.get(slug);
  if (!item) {
    failures.push(`${slug}: not found in data/seo-plan.json`);
    continue;
  }
  if (!fs.existsSync(filePath)) {
    failures.push(`${slug}: missing JSON file on disk`);
    continue;
  }
  let art;
  try {
    art = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    failures.push(`${slug}: invalid JSON (${err.message})`);
    continue;
  }

  // Enforce plan-aligned metadata strictly
  art.id = item.id;
  art.slug = item.slug;
  art.type = item.type;
  art.transactionalSubtype = item.type === "transactional" ? item.transactionalSubtype : null;
  art.cluster = item.cluster;
  art.title = item.title;
  art.metaDescription = item.metaDescription;
  art.primaryKeyword = item.primaryKeyword;
  art.seoStatus = item.seoStatus;
  art.releaseAt = item.releaseAt;
  art.publishedAt = item.releaseAt;
  art.updatedAt = item.releaseAt;
  art.requiresImage = item.requiresImage;
  if (!item.requiresImage) {
    art.image = null;
    art.imageAlt = null;
    art.imageWidth = null;
    art.imageHeight = null;
  } else {
    const expectedPath = `/images/articles/${slug}.webp`;
    const abs = path.join(PUBLIC_DIR, expectedPath.replace(/^\/+/, ""));
    if (fs.existsSync(abs) && fs.statSync(abs).size < MAX_IMAGE_BYTES) {
      art.image = expectedPath;
      art.imageWidth = art.imageWidth || 840;
      art.imageHeight = art.imageHeight || 560;
      art.imageAlt = art.imageAlt || item.title;
    }
  }

  // Sanitize relatedSlugs to guarantee releaseAt <= item.releaseAt
  const validRelated = (Array.isArray(art.relatedSlugs) && art.relatedSlugs.length > 0
    ? art.relatedSlugs
    : item.relatedClusterSlugs || []
  ).filter((rs) => {
    const t = bySlug.get(rs);
    return t && rs !== slug && t.releaseAt <= item.releaseAt;
  });
  art.relatedSlugs = validRelated.length > 0 ? validRelated : (item.relatedClusterSlugs || []);

  const { words, text } = countWords(art);
  art.wordCount = words;
  art.readTime = `${Math.max(4, Math.ceil(words / 210))} min de lectura`;

  const itemErrs = [];
  const minW = item.type === "transactional" ? 1100 : 850;
  if (words < minW) itemErrs.push(`wordCount=${words} < min ${minW}`);
  if (!art.directAnswer || art.directAnswer.split(/\s+/).length < 25) itemErrs.push("weak directAnswer");
  if (!Array.isArray(art.faqs) || art.faqs.length < 3) itemErrs.push("needs >=3 FAQs");
  if (!Array.isArray(art.sections) || art.sections.length < 3) itemErrs.push("needs >=3 sections");
  if (item.type === "transactional" && (!Array.isArray(art.products) || art.products.length < 2)) {
    itemErrs.push("transactional needs >=2 products");
  }

  for (const rx of BANNED_CLICHES) {
    if (rx.test(text)) itemErrs.push(`contains banned Spanish AI cliché (${rx.source})`);
  }

  fs.writeFileSync(filePath, JSON.stringify(art, null, 2) + "\n", "utf8");

  if (itemErrs.length > 0) {
    failures.push(`${slug} (${item.type}, ${words}w): ${itemErrs.join("; ")}`);
    item.status = "pending";
  } else {
    item.status = "completed";
    passed++;
  }
}

// Save updated data/seo-plan.json compactly
const compactLines = [
  "[",
  ...plan.map((it, i) => `  ${JSON.stringify(it)}${i < plan.length - 1 ? "," : ""}`),
  "]",
];
fs.writeFileSync(PLAN_PATH, compactLines.join("\n") + "\n", "utf8");

// Rebuild lightweight data/article-index.json from all written articles
const allFiles = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];
const indexEntries = [];
for (const f of allFiles) {
  try {
    const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
    const imgAbs =
      a.type === "transactional" && a.requiresImage && a.image
        ? path.join(PUBLIC_DIR, a.image.replace(/^\/+/, ""))
        : null;
    const validImg = Boolean(
      imgAbs && fs.existsSync(imgAbs) && fs.statSync(imgAbs).size < MAX_IMAGE_BYTES
    );
    indexEntries.push({
      slug: a.slug,
      type: a.type,
      transactionalSubtype: a.type === "transactional" ? a.transactionalSubtype || "top-ranking" : null,
      cluster: a.cluster,
      title: a.title,
      metaDescription: a.metaDescription,
      primaryKeyword: a.primaryKeyword,
      wordCount: a.wordCount,
      requiresImage: validImg,
      image: validImg ? a.image : null,
      imageWidth: validImg ? a.imageWidth || 840 : null,
      imageHeight: validImg ? a.imageHeight || 560 : null,
      imageAlt: validImg ? a.imageAlt || a.title : null,
      readTime: a.readTime,
      seoStatus: a.seoStatus || "indexed",
      releaseAt: a.releaseAt || "2026-12-21",
      publishedAt: a.publishedAt || a.releaseAt || "2026-12-21",
      updatedAt: a.updatedAt || a.releaseAt || "2026-12-21",
    });
  } catch {
    // skip invalid file
  }
}
fs.writeFileSync(INDEX_PATH, JSON.stringify(indexEntries), "utf8");

const totalCompleted = plan.filter((p) => p.status === "completed").length;
console.log(
  `Validated ${targetSlugs.length} article(s): ${passed} passed, ${failures.length} failed | Overall plan: ${totalCompleted}/${plan.length} completed | Index entries: ${indexEntries.length}`
);

if (failures.length > 0) {
  console.error("\nFAILURES:");
  for (const f of failures) console.error("  -", f);
  process.exit(1);
}
