"use client";

import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  live: boolean;
  country: AmazonStoreRegion;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_ASINS_PER_CALL = 10;
const MAX_QUERIES_PER_CALL = 6;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inflightRequests = new Map<string, Promise<AmazonBundleResult>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function postBundleChunk(payload: {
  country: AmazonStoreRegion;
  partner_tag: string;
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
}): Promise<AmazonBundleResult> {
  const dedupeKey = JSON.stringify(payload);
  const existing = inflightRequests.get(dedupeKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          action: "bundle",
          country: payload.country,
          partner_tag: payload.partner_tag,
          asins: payload.asins || [],
          search_queries: payload.search_queries || [],
          variation_asin: payload.variation_asin || "",
        }),
      });
      if (!res.ok) {
        return {
          live: false,
          country: payload.country,
          items: {},
          searches: {},
          dimensions: [],
          variations: [],
          reason: `http_${res.status}`,
        };
      }
      const data = await res.json();
      const items = (data?.items && typeof data.items === "object" ? data.items : {}) as Record<
        string,
        AmazonLiveProduct
      >;
      const searches = (
        data?.searches && typeof data.searches === "object" ? data.searches : {}
      ) as Record<string, AmazonLiveProduct[]>;
      const dimensions = Array.isArray(data?.dimensions)
        ? (data.dimensions as string[])
        : [];
      const variations = Array.isArray(data?.variations)
        ? (data.variations as AmazonLiveVariation[])
        : [];

      for (const [asin, prod] of Object.entries(items)) {
        if (prod?.asin) setCached(itemCache, `${payload.country}:${asin}`, prod);
      }
      for (const [q, list] of Object.entries(searches)) {
        if (Array.isArray(list)) {
          setCached(searchCache, `${payload.country}:${q}`, list);
          for (const prod of list) {
            if (prod?.asin) setCached(itemCache, `${payload.country}:${prod.asin}`, prod);
          }
        }
      }
      if (payload.variation_asin) {
        setCached(variationCache, `${payload.country}:${payload.variation_asin}`, {
          dimensions,
          variations,
        });
      }

      return {
        live: Boolean(data?.live),
        country: payload.country,
        items,
        searches,
        dimensions,
        variations,
        reason: typeof data?.reason === "string" ? data.reason : undefined,
      };
    } catch {
      return {
        live: false,
        country: payload.country,
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
        reason: "network_error",
      };
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(dedupeKey);
    }
  })();

  inflightRequests.set(dedupeKey, promise);
  return promise;
}

/**
 * Deduplicated, cached client for Amazon Creators API ES via Supabase Edge Function `amazon-products`.
 * Strict Hybrid Mode: only fetches live pricing/stock when country === "ES".
 */
export async function fetchAmazonLiveBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  // Strict Hybrid Mode: US falls back to static affiliate links without live prices
  if (country !== "ES") {
    return {
      live: false,
      country,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set((req.searchQueries || []).map((q) => String(q || "").trim()).filter(Boolean))
  );
  const cleanVarAsin =
    req.variationAsin && ASIN_RE.test(req.variationAsin.trim().toUpperCase())
      ? req.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const a of cleanAsins) {
    const hit = getCached(itemCache, `${country}:${a}`);
    if (hit) items[a] = hit;
    else missingAsins.push(a);
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const hit = getCached(searchCache, `${country}:${q}`);
    if (hit) searches[q] = hit;
    else missingQueries.push(q);
  }

  let needVariations = false;
  if (cleanVarAsin) {
    const hit = getCached(variationCache, `${country}:${cleanVarAsin}`);
    if (hit) {
      dimensions = hit.dimensions;
      variations = hit.variations;
    } else {
      needVariations = true;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVariations) {
    const hasAny =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((list) => list.length > 0) ||
      variations.length > 0;
    return { live: hasAny, country, items, searches, dimensions, variations };
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_CALL);
  const totalChunks = Math.max(asinChunks.length, queryChunks.length, needVariations ? 1 : 0);

  const chunkPromises: Promise<AmazonBundleResult>[] = [];
  for (let i = 0; i < totalChunks; i++) {
    chunkPromises.push(
      postBundleChunk({
        country,
        partner_tag: partnerTag,
        asins: asinChunks[i] || [],
        search_queries: queryChunks[i] || [],
        variation_asin: i === 0 && needVariations ? cleanVarAsin : undefined,
      })
    );
  }

  const results = await Promise.all(chunkPromises);
  let firstReason: string | undefined;
  for (const r of results) {
    Object.assign(items, r.items);
    Object.assign(searches, r.searches);
    if (r.variations.length > 0) {
      variations = r.variations;
      dimensions = r.dimensions;
    }
    if (!firstReason && r.reason) firstReason = r.reason;
  }

  const hasAny =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    live: hasAny,
    country,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAny ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonStoreRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  const clean = String(asin || "").trim().toUpperCase();
  if (country !== "ES" || !ASIN_RE.test(clean)) {
    return { dimensions: [], variations: [] };
  }
  const res = await fetchAmazonLiveBundle({
    country: "ES",
    variationAsin: clean,
  });
  return { dimensions: res.dimensions, variations: res.variations };
}

export function resolveLiveMatchForProduct(
  product: { asinES?: string; queryES: string },
  bundle: AmazonBundleResult | null
): {
  item: AmazonLiveProduct | null;
  alternatives: AmazonLiveProduct[];
} {
  if (!bundle || bundle.country !== "ES") {
    return { item: null, alternatives: [] };
  }

  const asinKey = product.asinES?.trim().toUpperCase();
  const byAsin = asinKey ? bundle.items[asinKey] || null : null;
  const searchList = bundle.searches[product.queryES] || [];

  if (byAsin) {
    const alts = searchList.filter((s) => s.in_stock && s.asin !== byAsin.asin).slice(0, 2);
    return { item: byAsin, alternatives: alts };
  }

  if (searchList.length > 0) {
    const primary = searchList.find((s) => s.in_stock) || searchList[0];
    const alts = searchList.filter((s) => s.in_stock && s.asin !== primary.asin).slice(0, 2);
    return { item: primary, alternatives: alts };
  }

  return { item: null, alternatives: [] };
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
