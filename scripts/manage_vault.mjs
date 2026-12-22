#!/usr/bin/env node
/**
 * Inspect or manage the SEO ISR drip-feed vault for CuantoHiloCabe.com.
 *
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs status --as-of 2027-02-15
 *   node scripts/manage_vault.mjs release --count 5
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isPublished(item, asOf) {
  const st = item.seoStatus || "indexed";
  if (st === "indexed") return true;
  if (st === "vault" && item.releaseAt) return asOf >= item.releaseAt;
  return false;
}

function loadPlan() {
  if (!fs.existsSync(PLAN_PATH)) {
    console.error("Missing data/seo-plan.json");
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
}

function savePlan(items) {
  const lines = [
    "[",
    ...items.map((it, i) => `  ${JSON.stringify(it)}${i < items.length - 1 ? "," : ""}`),
    "]",
  ];
  fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");
}

function rebuildIndex() {
  if (!fs.existsSync(ARTICLES_DIR)) return;
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const entries = [];
  for (const f of files) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
      const hasImg = Boolean(
        a.type === "transactional" &&
          a.requiresImage === true &&
          a.image &&
          fs.existsSync(path.join(ROOT, "public", a.image.replace(/^\/+/, "")))
      );
      entries.push({
        slug: a.slug,
        type: a.type,
        transactionalSubtype: a.type === "transactional" ? a.transactionalSubtype || "top-ranking" : null,
        cluster: a.cluster,
        title: a.title,
        metaDescription: a.metaDescription,
        primaryKeyword: a.primaryKeyword,
        wordCount: a.wordCount,
        requiresImage: hasImg,
        image: hasImg ? a.image : null,
        imageWidth: hasImg ? a.imageWidth || 840 : null,
        imageHeight: hasImg ? a.imageHeight || 560 : null,
        imageAlt: hasImg ? a.imageAlt || a.title : null,
        readTime: a.readTime,
        seoStatus: a.seoStatus || "indexed",
        releaseAt: a.releaseAt || a.publishedAt || "2026-12-21",
        publishedAt: a.publishedAt || a.releaseAt || "2026-12-21",
        updatedAt: a.updatedAt || a.releaseAt || "2026-12-21",
      });
    } catch {
      // skip invalid file
    }
  }
  fs.writeFileSync(INDEX_PATH, JSON.stringify(entries), "utf8");
}

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === "status") {
  const asOfIdx = args.indexOf("--as-of");
  const asOf = asOfIdx >= 0 && args[asOfIdx + 1] ? args[asOfIdx + 1] : getTodayIso();
  const plan = loadPlan();
  const active = plan.filter((a) => isPublished(a, asOf));
  const day1 = plan.filter((a) => (a.seoStatus || "indexed") === "indexed");
  const unlocked = plan.filter((a) => a.seoStatus === "vault" && a.releaseAt && asOf >= a.releaseAt);
  const pending = plan
    .filter((a) => a.seoStatus === "vault" && a.releaseAt && asOf < a.releaseAt)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt) || Number(a.id) - Number(b.id));
  const written = plan.filter((a) => a.status === "completed").length;

  console.log(`=== CUANTOHILOCABE.COM SEO VAULT STATUS (as of ${asOf}) ===`);
  console.log(`Total planned articles:        ${plan.length} (${written} completed on disk)`);
  console.log(`  Active & indexable now:      ${active.length} (${day1.length} Day-1 + ${unlocked.length} unlocked from vault)`);
  console.log(`  Scheduled in drip vault:     ${pending.length}`);

  const byCluster = new Map();
  for (const a of active) {
    byCluster.set(a.cluster, (byCluster.get(a.cluster) || 0) + 1);
  }
  console.log("\nActive articles by cluster:");
  for (const [c, n] of [...byCluster.entries()].sort()) {
    console.log(`  ${c}: ${n}`);
  }

  if (pending.length > 0) {
    const byMonth = new Map();
    for (const a of pending) {
      const ym = a.releaseAt.slice(0, 7);
      byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
    }
    console.log("\nUpcoming monthly drip schedule:");
    for (const [ym, n] of [...byMonth.entries()].sort()) {
      console.log(`  ${ym}: ${n}`);
    }
    console.log("\nNext 5 vault releases:");
    for (const p of pending.slice(0, 5)) {
      console.log(`  ${p.releaseAt} | ${p.cluster} | ${p.type} | ${p.slug}`);
    }
  }
} else if (cmd === "release") {
  const countIdx = args.indexOf("--count");
  const count = countIdx >= 0 ? Number(args[countIdx + 1]) : 0;
  if (!Number.isInteger(count) || count <= 0) {
    console.error("Usage: node scripts/manage_vault.mjs release --count N");
    process.exit(1);
  }
  const today = getTodayIso();
  const plan = loadPlan();
  const candidates = plan
    .filter((a) => a.seoStatus === "vault" && (!a.releaseAt || a.releaseAt > today))
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt) || Number(a.id) - Number(b.id))
    .slice(0, count);

  for (const c of candidates) {
    c.seoStatus = "indexed";
    c.releaseAt = today;
    const fp = path.join(ARTICLES_DIR, `${c.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = today;
      art.publishedAt = today;
      art.updatedAt = today;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  savePlan(plan);
  rebuildIndex();
  console.log(`Released ${candidates.length} article(s) to active index as of ${today}:`);
  for (const c of candidates) console.log(`  - ${c.slug} (${c.cluster})`);
} else {
  console.log("Usage:\n  node scripts/manage_vault.mjs status [--as-of YYYY-MM-DD]\n  node scripts/manage_vault.mjs release --count N");
}
