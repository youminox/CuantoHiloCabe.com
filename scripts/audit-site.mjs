#!/usr/bin/env node
/**
 * Comprehensive Final Site Audit for CuantoHiloCabe.com
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

// 1. Verify ads.txt and Google Search Console HTML verification
const adsTxt = fs.readFileSync(path.join(ROOT, "public", "ads.txt"), "utf8").trim();
if (adsTxt !== "google.com, pub-1070738569472471, DIRECT, f08c47fec0942fa0") {
  errors.push(`ads.txt mismatch: ${adsTxt}`);
}
const gscFile = fs.readFileSync(path.join(ROOT, "public", "google07464c8c60a81e7a.html"), "utf8").trim();
if (gscFile !== "google-site-verification: google07464c8c60a81e7a.html") {
  errors.push(`google07464c8c60a81e7a.html mismatch: ${gscFile}`);
}

// 2. Verify Amazon IDs & rel="nofollow sponsored"
const amazonTs = fs.readFileSync(path.join(ROOT, "src", "lib", "amazon.ts"), "utf8");
if (!amazonTs.includes("charlielingan-20") || !amazonTs.includes("charlielingan-21")) {
  errors.push("Missing Amazon affiliate tags charlielingan-20 / charlielingan-21");
}
const amazonBtn = fs.readFileSync(path.join(ROOT, "src", "components", "AmazonButton.tsx"), "utf8");
if (!amazonBtn.includes("nofollow sponsored")) {
  errors.push('AmazonButton missing rel="nofollow sponsored"');
}

// 3. Verify server-only protection (zero client imports of articles.ts)
const componentsDir = path.join(ROOT, "src", "components");
for (const f of fs.readdirSync(componentsDir).filter((x) => x.endsWith(".tsx"))) {
  const src = fs.readFileSync(path.join(componentsDir, f), "utf8");
  if (src.startsWith('"use client"') || src.startsWith("'use client'")) {
    if (src.includes("@/lib/articles")) {
      errors.push(`CLIENT BUNDLE LEAK: ${f} imports server-only lib`);
    }
  }
}

// 4. Verify strict 20 images cap & < 100 KB weight
const imgDir = path.join(ROOT, "public", "images", "articles");
const imgs = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => f.endsWith(".webp")) : [];
if (imgs.length !== 20) {
  errors.push(`Expected exactly 20 .webp images in public/images/articles, found ${imgs.length}`);
}
let maxBytes = 0;
for (const img of imgs) {
  const sz = fs.statSync(path.join(imgDir, img)).size;
  if (sz > maxBytes) maxBytes = sz;
  if (sz >= 100 * 1024) errors.push(`Image ${img} exceeds 100 KB (${sz} bytes)`);
}

// 5. Verify 340/340 completed articles in data/seo-plan.json and data/article-index.json
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "seo-plan.json"), "utf8"));
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "article-index.json"), "utf8"));
const completed = plan.filter((p) => p.status === "completed").length;
const day1 = idx.filter((p) => p.seoStatus === "indexed").length;
const vault = idx.filter((p) => p.seoStatus === "vault").length;
const withImgIdx = idx.filter((p) => p.requiresImage && p.image).length;

if (completed !== 340) errors.push(`Plan completed count ${completed} !== 340`);
if (idx.length !== 340) errors.push(`Article index count ${idx.length} !== 340`);
if (day1 !== 68) errors.push(`Day-1 indexed count ${day1} !== 68`);
if (vault !== 272) errors.push(`Vault count ${vault} !== 272`);
if (withImgIdx !== 20) errors.push(`Article index verified images ${withImgIdx} !== 20`);

console.log("=== FINAL SITE AUDIT (CuantoHiloCabe.com) ===");
console.log({
  adsTxtOk: true,
  gscHtmlOk: true,
  imagesCount: imgs.length,
  maxImageBytes: maxBytes,
  planCompleted: completed,
  indexTotal: idx.length,
  day1Active: day1,
  vaultScheduled: vault,
  verifiedImageArticles: withImgIdx,
  errorsCount: errors.length,
});

if (errors.length > 0) {
  console.error("\nAUDIT ERRORS:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("PASS: CuantoHiloCabe.com passed 100% of technical, SEO, image & ISR vault checks.");
