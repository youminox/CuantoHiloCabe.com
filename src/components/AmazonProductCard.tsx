"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_REGION_EVENT,
  detectUserAmazonRegion,
  type AmazonProductRecommendation,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonLiveBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  resolveLiveMatchForProduct,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

interface AmazonProductCardProps {
  product: AmazonProductRecommendation;
  articleSlug?: string;
  cluster?: string;
  preloadedItem?: AmazonLiveProduct | null;
  preloadedAlternatives?: AmazonLiveProduct[];
  preloadedVariations?: AmazonLiveVariation[];
  regionOverride?: AmazonStoreRegion;
  onRegionChange?: (region: AmazonStoreRegion) => void;
  hideRegionToggle?: boolean;
}

export default function AmazonProductCard({
  product,
  articleSlug,
  cluster,
  preloadedItem,
  preloadedAlternatives,
  preloadedVariations,
  regionOverride,
  onRegionChange,
  hideRegionToggle = false,
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonStoreRegion>("ES");
  const [liveItem, setLiveItem] = useState<AmazonLiveProduct | null>(preloadedItem ?? null);
  const [alternatives, setAlternatives] = useState<AmazonLiveProduct[]>(
    preloadedAlternatives ?? []
  );
  const [variations, setVariations] = useState<AmazonLiveVariation[]>(preloadedVariations ?? []);
  const [selectedVariation, setSelectedVariation] = useState<AmazonLiveVariation | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const region = regionOverride ?? internalRegion;

  useEffect(() => {
    setInternalRegion(detectUserAmazonRegion());
    const onGlobal = (ev: Event) => {
      const next = (ev as CustomEvent<{ region?: AmazonStoreRegion }>).detail?.region;
      if (next === "ES" || next === "US") setInternalRegion(next);
    };
    window.addEventListener(AMAZON_REGION_EVENT, onGlobal);
    return () => window.removeEventListener(AMAZON_REGION_EVENT, onGlobal);
  }, []);

  useEffect(() => {
    if (preloadedItem !== undefined) {
      setLiveItem(preloadedItem);
    }
    if (preloadedAlternatives !== undefined) {
      setAlternatives(preloadedAlternatives);
    }
    if (preloadedVariations !== undefined) {
      setVariations(preloadedVariations);
    }
  }, [preloadedItem, preloadedAlternatives, preloadedVariations]);

  useEffect(() => {
    if (region !== "ES" || preloadedItem !== undefined) return;
    let active = true;
    fetchAmazonLiveBundle({
      country: "ES",
      asins: product.asinES ? [product.asinES] : [],
      searchQueries: [product.queryES],
      variationAsin: product.asinES,
    }).then((bundle) => {
      if (!active) return;
      const match = resolveLiveMatchForProduct(product, bundle);
      setLiveItem(match.item);
      setAlternatives(match.alternatives);
      if (bundle.variations.length > 1) {
        setVariations(bundle.variations);
      } else if (match.item?.asin && !product.asinES) {
        fetchAmazonVariations(match.item.asin, "ES").then((vRes) => {
          if (active && vRes.variations.length > 1) {
            setVariations(vRes.variations);
          }
        });
      }
    });
    return () => {
      active = false;
    };
  }, [region, product, preloadedItem]);

  useEffect(() => {
    setImgFailed(false);
  }, [selectedVariation?.image_url, liveItem?.image_large_url, region]);

  const isEsLive = region === "ES" && Boolean(liveItem);
  const activeImage =
    isEsLive
      ? selectedVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null
      : null;
  const activePrice = isEsLive
    ? selectedVariation?.price_display ?? liveItem?.price_display ?? null
    : null;
  const activeListPrice = isEsLive
    ? selectedVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;
  const activeSavings = isEsLive
    ? selectedVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const activeInStock = isEsLive
    ? selectedVariation
      ? selectedVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;
  const activeOutOfStock = isEsLive
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;
  const activeLiveUrl = isEsLive
    ? selectedVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;
  const fetchedLabel = isEsLive && activePrice ? formatAmazonFetchedAt(liveItem?.fetched_at) : null;

  const trackAltClick = (alt: AmazonLiveProduct) => {
    try {
      const visitorId = localStorage.getItem("chc_visitor_id") || "chc-anon";
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          visitor_id: visitorId,
          article_slug: articleSlug || null,
          article_title: alt.title || product.title,
          category: cluster || "amazon-alt",
          target_url: alt.detail_page_url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  };

  return (
    <div className="spot flex flex-col justify-between rounded-2xl border border-[#cde0ec] bg-white p-5 shadow-sm transition hover:border-[#0088b8]/60 hover:shadow-md sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#071b2c] px-3 py-1 font-mono text-[11px] font-bold text-[#b8e635]">
            {product.badge}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            {isEsLive ? "Amazon.es en vivo" : "Enlace de afiliado Amazon"}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          {activeImage && !imgFailed ? (
            <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3 sm:h-32 sm:w-32">
              <img
                src={activeImage}
                alt={liveItem?.title || product.title}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ) : null}

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg font-extrabold text-[#071b2c] sm:text-xl">
              {product.title}
            </h3>

            {/* Strict Hybrid Mode: ONLY show EUR price/discount/stock when ES + live + price_display */}
            {isEsLive && activePrice && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-display text-xl font-extrabold text-[#071b2c]">
                  {activePrice}
                </span>
                {activeListPrice && activeListPrice !== activePrice && (
                  <span className="font-mono text-xs text-slate-400 line-through">
                    {activeListPrice}
                  </span>
                )}
                {typeof activeSavings === "number" && activeSavings > 0 && (
                  <span className="rounded-md bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    -{activeSavings}%
                  </span>
                )}
                {activeInStock && (
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    ✓ En stock
                  </span>
                )}
              </div>
            )}

            {/* Amber out-of-stock alert + automatic in-stock alternatives */}
            {isEsLive && activeOutOfStock && (
              <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                <p className="font-bold text-amber-900">
                  ⚠️ Temporalmente sin stock en Amazon.es
                </p>
                {alternatives.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                      Alternativas disponibles ahora en stock:
                    </p>
                    {alternatives.map((alt) => (
                      <a
                        key={alt.asin}
                        href={alt.detail_page_url || "#"}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        onClick={() => trackAltClick(alt)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 transition hover:border-[#0088b8]"
                      >
                        <span className="line-clamp-1 font-semibold text-[#071b2c]">
                          {alt.title || alt.asin}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-emerald-700">
                          {alt.price_display ? `${alt.price_display} · ` : ""}Ver ↗
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            <p className="mt-2 text-sm leading-relaxed text-[#4b5e6d]">{product.subtitle}</p>
          </div>
        </div>

        {/* Interactive Variations Selector (GetVariations) when variations.length > 1 */}
        {isEsLive && variations.length > 1 && (
          <div className="mt-3.5 rounded-xl border border-[#dbe4ea] bg-[#f8fbfd] p-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00668c]">
              Opciones / Calibres en Amazon.es:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {variations.slice(0, 6).map((v) => {
                const isSelected = selectedVariation?.asin === v.asin;
                return (
                  <button
                    key={v.asin}
                    type="button"
                    onClick={() => setSelectedVariation(isSelected ? null : v)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                      isSelected
                        ? "border-[#0088b8] bg-[#071b2c] text-[#b8e635]"
                        : "border-slate-200 bg-white text-[#071b2c] hover:border-[#0088b8]"
                    }`}
                  >
                    {v.label}
                    {v.price_display ? ` · ${v.price_display}` : ""}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <ul className="mt-3 space-y-1.5 text-sm text-[#1c3242]">
          {product.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span className="mt-0.5 text-[#0088b8]">✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={selectedVariation?.asin || liveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={activeLiveUrl}
          label={product.ctaLabel}
          articleSlug={articleSlug}
          productTitle={liveItem?.title || product.title}
          cluster={cluster}
          regionOverride={region}
          onRegionChange={(next) => {
            setInternalRegion(next);
            if (onRegionChange) onRegionChange(next);
          }}
          hideRegionToggle={hideRegionToggle}
        />

        {fetchedLabel && (
          <p className="mt-2.5 font-mono text-[10px] text-slate-400">
            Precio y disponibilidad en Amazon.es a fecha de {fetchedLabel} (sujetos a cambios).
          </p>
        )}
      </div>
    </div>
  );
}
