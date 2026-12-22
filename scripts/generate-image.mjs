#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for CuantoHiloCabe.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `cuantohilocabe-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) and logs distinct visual specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/cuantohilocabe-images";
const TOKEN = process.env.CHC_IMG_TOKEN || "chc-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level coastal editorial angling photography",
  "50mm shallow depth-of-field close-up highlighting machined aluminum spool lip and tight line lay",
  "three-quarter wide shoreline perspective with soft ocean bokeh",
  "clean 45-degree diagonal tackle workshop workbench composition",
  "85mm crisp macro detail focusing on woven braided fiber and stainless steel hardware",
  "overhead flat-lay sport fishing gear kit arranged neatly on weathered timber",
  "low-angle dynamic framing looking along the water edge and coastal rock",
  "side-profile editorial shot emphasizing carbon rod blank, ceramic guides, and EVA handle",
  "relaxed candid three-quarter boat deck view",
  "tight horizontal framing beside tackle boxes and coiled fluorocarbon leader",
];

const LIGHTINGS = [
  "crisp golden dawn light over calm Atlantic coast",
  "neutral 5200K daylight inside a professional coastal tackle shop",
  "warm late-afternoon Mediterranean sunlight raking across a wooden pier",
  "soft diffused overcast river morning light bringing out rich metallic sheen",
  "bright clean midday skylight reflections over turquoise shallow bay water",
  "directional side-lighting revealing translucent fluorocarbon strands and lure scales",
  "atmospheric blue-hour harbor twilight with warm pier ambient glow",
];

const SETTINGS = [
  "weathered cedar planks of a quiet coastal fishing pier",
  "wet dark volcanic rocks along a rocky sea jetty",
  "sunlit golden sand shoreline with gentle surf foam in bokeh",
  "clear pebbled mountain trout riverbank surrounded by river stones",
  "modern angler rigging workbench with cork mat and line spooler",
  "calm freshwater reservoir bank beside a wooden dock",
  "sleek fishing kayak deck floating over deep blue lake water",
  "clean fiberglass console of a coastal sport fishing boat",
  "harbor breakwater stone ledge overlooking calm marina water",
  "mossy lakeside timber bench with tackle boxes and landing net",
];

const PALETTES = [
  "deep marine navy, ocean teal, burnt coral orange, brushed silver aluminum",
  "slate coastal gray, sunlit sand beige, chartreuse braid accent, matte carbon black",
  "warm cedar wood, crystal turquoise water, anodized gunmetal, subtle crimson",
  "midnight ocean blue, golden hour amber, pearl white, polished stainless steel",
  "moss river green, wet charcoal slate, translucent fluorocarbon, muted brass",
  "cool Atlantic blue, crisp foam white, matte graphite, vibrant hi-vis yellow",
  "earthy cork tan, deep abyssal blue, metallic copper, olive khaki",
  "steel harbor gray, twilight indigo, electric glow accent, clean silver",
  "warm dawn apricot, deep navy shadow, forest moss, anodized titanium",
  "emerald lake water, natural driftwood, dark matte carbon, bright coral",
];

export function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

export function countExistingImagesOnDisk() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, index, usedPrompts) {
  const usedSignatures = new Set(usedPrompts.map((u) => u.signature));
  let chosen = null;

  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (index + offset) % CAMERA_ANGLES.length;
    const lIdx = (index * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (index * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (index * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSignatures.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.title;
  const action = "authentically staged for realistic editorial sport fishing equipment review photography";
  const prompt = `${subject}, ${chosen.angle}, set on ${chosen.setting}, ${chosen.lighting}, color palette of ${chosen.palette}`;

  return {
    slug: item.slug,
    subject,
    action,
    setting: chosen.setting,
    lighting: chosen.lighting,
    palette: chosen.palette,
    angle: chosen.angle,
    signature: chosen.signature,
    prompt,
  };
}

async function optimizeWebpUnder100KB(buffer) {
  let width = 840;
  let quality = 74;
  let out = await sharp(buffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (out.length >= MAX_BYTES && quality > 26) {
    quality -= 8;
    if (quality <= 46 && width > 680) width = 680;
    out = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (out.length >= MAX_BYTES) {
    out = await sharp(buffer)
      .resize({ width: 560, withoutEnlargement: true })
      .webp({ quality: 26, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(out).metadata();
  return {
    buffer: out,
    bytes: out.length,
    width: meta.width || width,
    height: meta.height || Math.round((width * 2) / 3),
  };
}

function syncImageIntoArticleJson(slug, info, altText) {
  const artPath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(artPath)) return;
  try {
    const art = JSON.parse(fs.readFileSync(artPath, "utf8"));
    art.requiresImage = true;
    art.image = info.imagePath;
    art.imageWidth = info.width;
    art.imageHeight = info.height;
    art.imageAlt = art.imageAlt || altText;
    fs.writeFileSync(artPath, JSON.stringify(art, null, 2) + "\n", "utf8");
  } catch {
    // ignore if article not written yet
  }
}

export async function generateImageForItem(item, index, usedPrompts) {
  if (!item || item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(
      `FORBIDDEN: Image generation prohibited unless type==="transactional" && requiresImage===true (${item?.slug})`
    );
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const stat = fs.statSync(outPath);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outPath).metadata();
      const info = {
        slug: item.slug,
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: stat.size,
        width: meta.width || 840,
        height: meta.height || 560,
        cached: true,
      };
      syncImageIntoArticleJson(item.slug, info, item.title);
      return info;
    }
  }

  const existingDiskCount = countExistingImagesOnDisk();
  const existingLoggedSlugs = new Set(usedPrompts.map((u) => u.slug));
  if (
    existingDiskCount >= MAX_TOTAL_IMAGES ||
    (!existingLoggedSlugs.has(item.slug) && existingLoggedSlugs.size >= MAX_TOTAL_IMAGES)
  ) {
    throw new Error(
      `STRICT IMAGE CAP REACHED (${existingDiskCount}/${MAX_TOTAL_IMAGES} on disk, ${existingLoggedSlugs.size}/${MAX_TOTAL_IMAGES} logged): Blocking API call for ${item.slug}`
    );
  }

  const parts = buildUniquePromptParts(item, index, usedPrompts);

  let data = null;
  let lastErr = null;
  const delays = [3000, 8000, 15000, 25000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-chc-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt: parts.prompt,
          size: "landscape",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.b64_json) {
        data = json;
        break;
      }
      const errText = String(json.error || res.status);
      lastErr = new Error(`Image API failed for ${item.slug}: ${errText}`);
      if (/billing|insufficient_quota|invalid_api_key|model_not_found/i.test(errText)) {
        throw lastErr;
      }
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      lastErr = err;
      if (/billing|insufficient_quota|invalid_api_key|model_not_found/i.test(String(err))) throw err;
    }
    if (attempt < delays.length) {
      await new Promise((r) => setTimeout(r, delays[attempt]));
    }
  }

  if (!data?.b64_json) {
    throw lastErr || new Error(`Image API failed for ${item.slug}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const opt = await optimizeWebpUnder100KB(rawBuf);
  if (opt.bytes >= MAX_BYTES) {
    throw new Error(`Optimized image still >= 100 KB (${opt.bytes} bytes) for ${item.slug}`);
  }

  fs.writeFileSync(outPath, opt.buffer);

  const record = {
    slug: item.slug,
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    signature: parts.signature,
    prompt: parts.prompt,
    model: data.model || "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedPrompts.findIndex((u) => u.slug === item.slug);
  if (existingIdx >= 0) usedPrompts[existingIdx] = record;
  else usedPrompts.push(record);
  saveUsedPrompts(usedPrompts);

  const info = {
    slug: item.slug,
    imagePath: `/images/articles/${item.slug}.webp`,
    bytes: opt.bytes,
    width: opt.width,
    height: opt.height,
    cached: false,
  };
  syncImageIntoArticleJson(item.slug, info, item.title);
  return info;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const imageItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (imageItems.length > MAX_TOTAL_IMAGES) {
    console.error(`Plan has ${imageItems.length} requiresImage items > cap ${MAX_TOTAL_IMAGES}`);
    process.exit(1);
  }

  const targets = args.includes("--all")
    ? imageItems
    : imageItems.filter((p) => args.includes(p.slug));

  if (targets.length === 0) {
    console.log("Usage: node scripts/generate-image.mjs --all | <slug1> [slug2 ...]");
    process.exit(0);
  }

  const used = loadUsedPrompts();
  for (let i = 0; i < targets.length; i++) {
    const item = targets[i];
    const planIdx = imageItems.findIndex((x) => x.slug === item.slug);
    const res = await generateImageForItem(item, planIdx >= 0 ? planIdx : i, used);
    console.log(
      `[${res.cached ? "CACHED" : "GENERATED"}] ${res.slug} -> ${res.imagePath} (${(
        res.bytes / 1024
      ).toFixed(1)} KB, ${res.width}x${res.height})`
    );
  }
}
