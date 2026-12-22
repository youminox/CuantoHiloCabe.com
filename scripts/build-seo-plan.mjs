#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (340 articles: 170 transactional + 170 informational)
 * - Day-1 Active Wave (20% = 68 articles): seoStatus="indexed", releaseAt="2026-12-21"
 *   - Includes 100% of the 20 requiresImage=true transactional articles
 *   - 34 transactional + 34 informational distributed across all 7 clusters (7 to 14 active Day-1 per cluster)
 * - Drip Vault (80% = 272 articles): seoStatus="vault"
 *   - 20% monthly = 68 articles per 30-day month across 120 consecutive days (2026-12-22 to 2027-04-20)
 *   - 22 days * 2 articles + 8 evenly-spaced days * 3 articles = 68/month (2-3/day, zero spikes)
 *   - Strict Round-Robin rotating the 7 clusters and alternating transactional <-> informational
 * - Zero links to future vault pages: relatedClusterSlugs strictly enforces target.releaseAt <= item.releaseAt
 */
import fs from "node:fs";
import path from "node:path";
import { TRANSACTIONAL_ITEMS } from "./seo-data-transactional.mjs";
import { INFORMATIONAL_ITEMS } from "./seo-data-informational.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-22";

// Preserve completed statuses if re-running after partial progress
const existingStatus = new Map();
if (fs.existsSync(PLAN_PATH)) {
  try {
    const oldPlan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
    for (const it of oldPlan) {
      if (it?.slug && it?.status) existingStatus.set(it.slug, it.status);
    }
  } catch {
    // ignore
  }
}

const CLUSTER_SECONDARY_KWS = {
  "hilos-y-lineas-de-pesca": ["capacidad bobina carrete", "hilo trenzado pe mm", "fluorocarbono bajo linea", "comprar amazon opiniones"],
  "carretes-de-pesca": ["carrete spinning surfcasting", "capacidad hilo bobina", "freno agua salada", "comprar amazon opiniones"],
  "canas-de-pesca": ["cana pesca carbono", "accion lance gramos", "anillas trenzado", "comprar amazon opiniones"],
  "senuelos-de-pesca": ["senuelos pesca mar rio", "minnows vinilos eging", "pesca depredadores", "comprar amazon opiniones"],
  "anzuelos-y-terminales": ["anzuelos pesca afilado", "montaje texas carolina", "numeracion anzuelos", "comprar amazon opiniones"],
  "detectores-de-peces-y-sondas": ["sonda pesca gps chirp", "detector peces orilla kayak", "transductor batimetria", "comprar amazon opiniones"],
  "mochilas-y-accesorios-de-pesca": ["mochila pesca cajas 3600", "alicates anticorrosion", "accesorios pesca deportiva", "comprar amazon opiniones"],
};

// Target Day-1 counts per cluster (sum = 68: 34 tx + 34 info)
// Cluster 1: 11 (5 tx + 6 info)
// Cluster 2: 14 (8 tx + 6 info)
// Cluster 3: 11 (5 tx + 6 info)
// Cluster 4: 10 (5 tx + 5 info)
// Cluster 5: 8  (4 tx + 4 info)
// Cluster 6: 7  (3 tx + 4 info)
// Cluster 7: 7  (4 tx + 3 info)
// Total tx = 5+8+5+5+4+3+4 = 34; Total info = 6+6+6+5+4+4+3 = 34; Grand Day-1 = 68!
const DAY1_QUOTA = {
  "hilos-y-lineas-de-pesca": { tx: 5, info: 6 },
  "carretes-de-pesca": { tx: 8, info: 6 },
  "canas-de-pesca": { tx: 5, info: 6 },
  "senuelos-de-pesca": { tx: 5, info: 5 },
  "anzuelos-y-terminales": { tx: 4, info: 4 },
  "detectores-de-peces-y-sondas": { tx: 3, info: 4 },
  "mochilas-y-accesorios-de-pesca": { tx: 4, info: 3 },
};

const CLUSTERS_ORDER = Object.keys(DAY1_QUOTA);

function addDaysIso(baseIso, days) {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Normalize items
const txList = TRANSACTIONAL_ITEMS.map((item) => ({
  type: "transactional",
  transactionalSubtype: item.transactionalSubtype,
  cluster: item.cluster,
  slug: item.slug,
  primaryKeyword: item.primaryKeyword,
  secondaryKeywords: CLUSTER_SECONDARY_KWS[item.cluster] || [],
  searchIntentSummary: `Intención comercial (${item.transactionalSubtype}) para ${item.primaryKeyword} comparando modelos reales en Amazon España y USA/LatAm.`,
  title: item.title,
  metaDescription: item.metaDescription,
  relatedClusterSlugs: [],
  amazonBrandsModels: item.amazonBrandsModels || [],
  targetWords: "1200-1800",
  minWords: 1100,
  requiresImage: Boolean(item.requiresImage),
  uniqueVisualBrief: item.requiresImage ? item.uniqueVisualBrief : null,
  seoStatus: "vault",
  releaseAt: LAUNCH_DATE,
  status: existingStatus.get(item.slug) || "pending",
}));

const infoList = INFORMATIONAL_ITEMS.map((item) => ({
  type: "informational",
  transactionalSubtype: null,
  cluster: item.cluster,
  slug: item.slug,
  primaryKeyword: item.primaryKeyword,
  secondaryKeywords: CLUSTER_SECONDARY_KWS[item.cluster] || [],
  searchIntentSummary: `Intención informativa y técnica para ${item.primaryKeyword} orientada a pescadores de España y Latinoamérica.`,
  title: item.title,
  metaDescription: item.metaDescription,
  relatedClusterSlugs: [],
  amazonBrandsModels: item.amazonBrandsModels || [],
  targetWords: "900-1300",
  minWords: 850,
  requiresImage: false,
  uniqueVisualBrief: null,
  seoStatus: "vault",
  releaseAt: LAUNCH_DATE,
  status: existingStatus.get(item.slug) || "pending",
}));

const day1Items = [];
const vaultTxByCluster = new Map(CLUSTERS_ORDER.map((c) => [c, []]));
const vaultInfoByCluster = new Map(CLUSTERS_ORDER.map((c) => [c, []]));

// Assign Day-1 indexed items per cluster (ALL requiresImage=true items MUST go first into Day-1)
for (const c of CLUSTERS_ORDER) {
  const quota = DAY1_QUOTA[c];
  const cTx = txList.filter((x) => x.cluster === c);
  // Put requiresImage first, then top-ranking, then single-product
  cTx.sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    const rank = (s) => (s === "top-ranking" ? 0 : s === "single-product" ? 1 : s === "brand" ? 2 : 3);
    return rank(a.transactionalSubtype) - rank(b.transactionalSubtype);
  });

  const pickedTx = cTx.slice(0, quota.tx);
  const restTx = cTx.slice(quota.tx);
  for (const it of pickedTx) {
    it.seoStatus = "indexed";
    it.releaseAt = LAUNCH_DATE;
    day1Items.push(it);
  }
  vaultTxByCluster.set(c, restTx);

  const cInfo = infoList.filter((x) => x.cluster === c);
  const pickedInfo = cInfo.slice(0, quota.info);
  const restInfo = cInfo.slice(quota.info);
  for (const it of pickedInfo) {
    it.seoStatus = "indexed";
    it.releaseAt = LAUNCH_DATE;
    day1Items.push(it);
  }
  vaultInfoByCluster.set(c, restInfo);
}

// Build strict Round-Robin queue of all 272 vault items alternating tx <-> info and rotating clusters
const vaultQueue = [];
let clusterCursorTx = 0;
let clusterCursorInfo = 0;
let wantTx = true;

function popNextFrom(map, startCursor) {
  for (let i = 0; i < CLUSTERS_ORDER.length; i++) {
    const idx = (startCursor + i) % CLUSTERS_ORDER.length;
    const c = CLUSTERS_ORDER[idx];
    const arr = map.get(c);
    if (arr.length > 0) {
      return { item: arr.shift(), nextCursor: (idx + 1) % CLUSTERS_ORDER.length };
    }
  }
  return null;
}

while (true) {
  let picked = null;
  if (wantTx) {
    picked = popNextFrom(vaultTxByCluster, clusterCursorTx);
    if (picked) clusterCursorTx = picked.nextCursor;
    else {
      picked = popNextFrom(vaultInfoByCluster, clusterCursorInfo);
      if (picked) clusterCursorInfo = picked.nextCursor;
    }
  } else {
    picked = popNextFrom(vaultInfoByCluster, clusterCursorInfo);
    if (picked) clusterCursorInfo = picked.nextCursor;
    else {
      picked = popNextFrom(vaultTxByCluster, clusterCursorTx);
      if (picked) clusterCursorTx = picked.nextCursor;
    }
  }
  if (!picked) break;
  vaultQueue.push(picked.item);
  wantTx = !wantTx;
}

// Schedule vaultQueue across 120 consecutive days (4 months * 30 days = 120 days; 68/month = 272 total)
// Inside each 30-day block: 8 evenly-spaced days get 3 articles, 22 days get 2 articles => 8*3 + 22*2 = 68!
const THREE_ARTICLE_DAY_OFFSETS = new Set([2, 6, 10, 14, 18, 22, 26, 29]); // 8 days per 30-day block
const dailySlots = [];
for (let m = 0; m < 4; m++) {
  for (let d = 0; d < 30; d++) {
    const dayNumber = m * 30 + d + 1; // Day 1 = 2026-12-22 .. Day 120 = 2027-04-20
    const count = THREE_ARTICLE_DAY_OFFSETS.has(d) ? 3 : 2;
    const dateIso = addDaysIso(LAUNCH_DATE, dayNumber);
    for (let k = 0; k < count; k++) {
      dailySlots.push(dateIso);
    }
  }
}

if (dailySlots.length !== vaultQueue.length) {
  throw new Error(`Daily slot mismatch: slots=${dailySlots.length}, vault=${vaultQueue.length}`);
}

for (let i = 0; i < vaultQueue.length; i++) {
  vaultQueue[i].seoStatus = "vault";
  vaultQueue[i].releaseAt = dailySlots[i];
}

// Order final plan:
// 1. All 20 requiresImage=true Day-1 items first (IDs 1..20)
// 2. Remaining Day-1 transactional items
// 3. Day-1 informational items
// 4. All vault items in chronological releaseAt order
const day1WithImg = day1Items.filter((x) => x.requiresImage);
const day1TxNoImg = day1Items.filter((x) => x.type === "transactional" && !x.requiresImage);
const day1Info = day1Items.filter((x) => x.type === "informational");

const allItems = [...day1WithImg, ...day1TxNoImg, ...day1Info, ...vaultQueue];

// Assign IDs and safe relatedClusterSlugs (strictly target.releaseAt <= item.releaseAt)
for (let i = 0; i < allItems.length; i++) {
  allItems[i].id = i + 1;
}

for (const item of allItems) {
  const candidates = allItems.filter(
    (other) =>
      other.slug !== item.slug &&
      other.cluster === item.cluster &&
      other.releaseAt <= item.releaseAt
  );
  // Prefer opposite funnel type + Day-1 pillars first for strong silo authority
  const opposite = candidates.filter((c) => c.type !== item.type);
  const same = candidates.filter((c) => c.type === item.type);
  const ordered = [...opposite, ...same];
  const picked = ordered.slice(0, 4).map((c) => c.slug);
  item.relatedClusterSlugs = picked;
}

fs.mkdirSync(path.dirname(PLAN_PATH), { recursive: true });
const compactLines = [
  "[",
  ...allItems.map((it, idx) => `  ${JSON.stringify(it)}${idx < allItems.length - 1 ? "," : ""}`),
  "]",
];
fs.writeFileSync(PLAN_PATH, compactLines.join("\n") + "\n", "utf8");

console.log(`Generated ${PLAN_PATH}`);
console.log({
  total: allItems.length,
  transactional: allItems.filter((x) => x.type === "transactional").length,
  informational: allItems.filter((x) => x.type === "informational").length,
  requiresImage: allItems.filter((x) => x.requiresImage).length,
  day1Indexed: allItems.filter((x) => x.seoStatus === "indexed").length,
  vaultScheduled: allItems.filter((x) => x.seoStatus === "vault").length,
  firstVaultDate: vaultQueue[0]?.releaseAt,
  lastVaultDate: vaultQueue[vaultQueue.length - 1]?.releaseAt,
});
