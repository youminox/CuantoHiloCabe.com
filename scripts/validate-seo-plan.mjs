#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization, Volume, Image-Cap & ISR Vault Auditor for data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const EXPECTED_TOTAL = 340;
const EXPECTED_TX = 170;
const EXPECTED_INFO = 170;
const EXPECTED_IMAGES = 20;
const EXPECTED_DAY1 = 68;
const EXPECTED_VAULT = 272;
const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
const imgs = plan.filter((p) => p.requiresImage === true);
const day1 = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");

if (plan.length !== EXPECTED_TOTAL) errors.push(`Total=${plan.length} !== ${EXPECTED_TOTAL}`);
if (tx.length !== EXPECTED_TX) errors.push(`Transactional=${tx.length} !== ${EXPECTED_TX}`);
if (info.length !== EXPECTED_INFO) errors.push(`Informational=${info.length} !== ${EXPECTED_INFO}`);
if (imgs.length !== EXPECTED_IMAGES) errors.push(`requiresImage=${imgs.length} !== ${EXPECTED_IMAGES}`);
if (day1.length !== EXPECTED_DAY1) errors.push(`Day-1 indexed=${day1.length} !== ${EXPECTED_DAY1}`);
if (vault.length !== EXPECTED_VAULT) errors.push(`Vault=${vault.length} !== ${EXPECTED_VAULT}`);

const bySlug = new Map();
const seenKw = new Set();
const seenTitle = new Set();
const seenMeta = new Set();

for (const item of plan) {
  if (bySlug.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  bySlug.set(item.slug, item);

  const kw = String(item.primaryKeyword || "").toLowerCase().trim();
  if (!kw) errors.push(`Missing primaryKeyword: ${item.slug}`);
  else if (seenKw.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  seenKw.add(kw);

  const title = String(item.title || "").toLowerCase().trim();
  if (seenTitle.has(title)) errors.push(`Duplicate title: ${item.title}`);
  seenTitle.add(title);

  const meta = String(item.metaDescription || "").toLowerCase().trim();
  if (seenMeta.has(meta)) errors.push(`Duplicate metaDescription: ${item.slug}`);
  seenMeta.add(meta);

  if (!/^[a-z0-9-]+$/.test(item.slug)) {
    errors.push(`Invalid non-ASCII/uppercase slug: ${item.slug}`);
  }
  if (/202[4-9]|2030/.test(item.slug)) {
    errors.push(`Non-evergreen year in slug: ${item.slug}`);
  }

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length === 0) {
      errors.push(`Missing amazonBrandsModels on ${item.slug}`);
    }
    if (item.requiresImage && item.seoStatus !== "indexed") {
      errors.push(`Image item ${item.slug} MUST be seoStatus="indexed"`);
    }
    if (item.requiresImage && !item.uniqueVisualBrief) {
      errors.push(`Image item ${item.slug} missing uniqueVisualBrief`);
    }
  } else {
    if (item.requiresImage) errors.push(`FORBIDDEN: Informational item ${item.slug} has requiresImage=true`);
    if (item.transactionalSubtype !== null) errors.push(`Informational item ${item.slug} must have transactionalSubtype=null`);
  }
}

// Verify zero links to future vault releaseAt & >= 3 active Day-1 items per cluster
const day1ByCluster = new Map();
for (const item of day1) {
  day1ByCluster.set(item.cluster, (day1ByCluster.get(item.cluster) || 0) + 1);
}
for (const [c, n] of day1ByCluster.entries()) {
  if (n < 3) errors.push(`Cluster ${c} has only ${n} Day-1 active articles (< 3)`);
}

for (const item of plan) {
  if (!Array.isArray(item.relatedClusterSlugs) || item.relatedClusterSlugs.length === 0) {
    errors.push(`Potential orphan item (no relatedClusterSlugs): ${item.slug}`);
  } else {
    for (const rs of item.relatedClusterSlugs) {
      const target = bySlug.get(rs);
      if (!target) {
        errors.push(`${item.slug} links to non-existent slug ${rs}`);
      } else if (target.releaseAt > item.releaseAt) {
        errors.push(`FUTURE VAULT LINK: ${item.slug} (${item.releaseAt}) -> ${rs} (${target.releaseAt})`);
      }
    }
  }
}

// Verify daily drip smoothness (max 3/day, no monthly spikes)
const byDate = new Map();
for (const item of vault) {
  byDate.set(item.releaseAt, (byDate.get(item.releaseAt) || 0) + 1);
}
for (const [d, count] of byDate.entries()) {
  if (count > 3) errors.push(`Drip spike on ${d}: ${count} articles (> 3)`);
}

// Print summary
const subtypeCounts = {};
for (const t of tx) {
  subtypeCounts[t.transactionalSubtype] = (subtypeCounts[t.transactionalSubtype] || 0) + 1;
}

console.log("=== SEO PLAN AUDIT (CuantoHiloCabe.com) ===");
console.log({
  total: plan.length,
  transactional: tx.length,
  informational: info.length,
  subtypeCounts,
  requiresImage: imgs.length,
  day1Indexed: day1.length,
  day1ByCluster: Object.fromEntries(day1ByCluster),
  vaultScheduled: vault.length,
  uniqueVaultDays: byDate.size,
  errorsCount: errors.length,
});

if (errors.length > 0) {
  console.error("\nERRORS:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("PASS: data/seo-plan.json passed 100% of anti-cannibalization, volume, image-cap & ISR drip checks.");
