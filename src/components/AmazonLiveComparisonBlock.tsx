"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_REGION_EVENT,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonLiveBundle,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  resolveLiveMatchForProduct,
  type AmazonBundleResult,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";
import type { ArticleProduct } from "@/lib/types";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  articleSlug: string;
  cluster: string;
  compact?: boolean;
}

export default function AmazonLiveComparisonBlock({
  products,
  articleSlug,
  cluster,
  compact = false,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);
  const [variationsByIdx, setVariationsByIdx] = useState<Record<number, AmazonLiveVariation[]>>({});
  const [selectedVarByIdx, setSelectedVarByIdx] = useState<Record<number, AmazonLiveVariation | null>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onGlobal = (ev: Event) => {
      const next = (ev as CustomEvent<{ region?: AmazonStoreRegion }>).detail?.region;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener(AMAZON_REGION_EVENT, onGlobal);
    return () => window.removeEventListener(AMAZON_REGION_EVENT, onGlobal);
  }, []);

  const asinsKey = useMemo(
    () =>
      products
        .map((p) => p.asinES || "")
        .filter(Boolean)
        .join(","),
    [products]
  );
  const queriesKey = useMemo(
    () => products.map((p) => p.queryES).join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let active = true;
    const asins = products.map((p) => p.asinES || "").filter(Boolean);
    const searchQueries = products.map((p) => p.queryES).filter(Boolean);
    const firstAsin = asins[0];

    fetchAmazonLiveBundle({
      country: "ES",
      asins,
      searchQueries,
      variationAsin: firstAsin,
    }).then((res) => {
      if (!active) return;
      setBundle(res);

      if (res.variations.length > 1) {
        setVariationsByIdx((prev) => ({ ...prev, 0: res.variations }));
      } else {
        // Check variations for the primary resolved ASIN (up to first 2 products)
        const targets = products.slice(0, compact ? 1 : 2);
        targets.forEach((prod, idx) => {
          const match = resolveLiveMatchForProduct(prod, res);
          const resolvedAsin = match.item?.asin;
          if (resolvedAsin && resolvedAsin !== firstAsin) {
            fetchAmazonVariations(resolvedAsin, "ES").then((vRes) => {
              if (active && vRes.variations.length > 1) {
                setVariationsByIdx((prev) => ({ ...prev, [idx]: vRes.variations }));
              }
            });
          }
        });
      }
    });

    return () => {
      active = false;
    };
  }, [region, asinsKey, queriesKey, products, compact]);

  const resolvedRows = useMemo(() => {
    return products.map((prod, idx) => {
      const match =
        region === "ES"
          ? resolveLiveMatchForProduct(prod, bundle)
          : { item: null as AmazonLiveProduct | null, alternatives: [] as AmazonLiveProduct[] };
      const selectedVar = region === "ES" ? selectedVarByIdx[idx] || null : null;
      const isEsLive = region === "ES" && Boolean(match.item);
      const imageUrl = isEsLive
        ? selectedVar?.image_url ||
          match.item?.image_large_url ||
          match.item?.image_medium_url ||
          null
        : null;
      const priceDisplay = isEsLive
        ? selectedVar?.price_display ?? match.item?.price_display ?? null
        : null;
      const listPriceDisplay = isEsLive
        ? selectedVar?.list_price_display ?? match.item?.list_price_display ?? null
        : null;
      const savingsPct = isEsLive
        ? selectedVar?.savings_percentage ?? match.item?.savings_percentage ?? null
        : null;
      const inStock = isEsLive
        ? selectedVar
          ? selectedVar.in_stock
          : Boolean(match.item?.in_stock)
        : false;
      const isOutOfStock = isEsLive
        ? selectedVar
          ? selectedVar.is_out_of_stock
          : Boolean(match.item?.is_out_of_stock)
        : false;
      const liveUrl = isEsLive
        ? selectedVar?.detail_page_url || match.item?.detail_page_url || null
        : null;

      return {
        prod,
        idx,
        match,
        selectedVar,
        variations: region === "ES" ? variationsByIdx[idx] || [] : [],
        isEsLive,
        imageUrl,
        priceDisplay,
        listPriceDisplay,
        savingsPct,
        inStock,
        isOutOfStock,
        liveUrl,
        fetchedAt: isEsLive && priceDisplay ? match.item?.fetched_at || null : null,
      };
    });
  }, [products, region, bundle, selectedVarByIdx, variationsByIdx]);

  const anyLivePrice = resolvedRows.some((r) => r.isEsLive && Boolean(r.priceDisplay));
  const latestFetchedLabel = useMemo(() => {
    const firstTs = resolvedRows.find((r) => r.fetchedAt)?.fetchedAt;
    return formatAmazonFetchedAt(firstTs);
  }, [resolvedRows]);

  const handleRegionSwitch = (next: AmazonStoreRegion) => {
    setRegion(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(AMAZON_REGION_EVENT, { detail: { region: next } }));
    }
  };

  const trackAltClick = (alt: AmazonLiveProduct, fallbackTitle: string) => {
    try {
      const visitorId = localStorage.getItem("chc_visitor_id") || "chc-anon";
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          visitor_id: visitorId,
          article_slug: articleSlug,
          article_title: alt.title || fallbackTitle,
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
    <div className="space-y-5">
      {/* Control Bar: View Toggle (Tarjetas / Tabla Comparativa) + Region Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dbe4ea] bg-[#f8fbfd] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {products.length > 1 && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-display text-xs font-bold transition ${
                  viewMode === "cards"
                    ? "bg-[#071b2c] text-[#b8e635]"
                    : "text-slate-600 hover:text-[#071b2c]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-display text-xs font-bold transition ${
                  viewMode === "table"
                    ? "bg-[#071b2c] text-[#b8e635]"
                    : "text-slate-600 hover:text-[#071b2c]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
          <span className="font-mono text-[11px] text-slate-500">
            {region === "ES" && anyLivePrice
              ? "Datos en vivo · Amazon.es"
              : region === "ES"
                ? "Tienda España · Amazon.es"
                : "Tienda USA / LatAm · Amazon.com"}
          </span>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => handleRegionSwitch("ES")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition ${
              region === "ES"
                ? "bg-[#0088b8] text-white"
                : "text-slate-600 hover:text-[#071b2c]"
            }`}
          >
            🇪🇸 España
          </button>
          <button
            type="button"
            onClick={() => handleRegionSwitch("US")}
            className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition ${
              region === "US"
                ? "bg-[#0088b8] text-white"
                : "text-slate-600 hover:text-[#071b2c]"
            }`}
          >
            🌎 USA / LatAm
          </button>
        </div>
      </div>

      {/* VIEW 1: CARDS */}
      {viewMode === "cards" || products.length <= 1 ? (
        <div className={compact ? "space-y-4" : "space-y-6"}>
          {resolvedRows.map((row) => {
            const { prod, idx } = row;
            const imgKey = `${idx}:${row.imageUrl || ""}`;
            const showImg = Boolean(row.imageUrl && !failedImages[imgKey]);

            return (
              <div
                key={`${prod.name}-${idx}`}
                className={`spot rounded-2xl border border-[#d6e3ec] bg-white shadow-sm ${
                  compact ? "p-5" : "p-5 sm:p-7"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#071b2c] px-3 py-1 font-mono text-xs font-bold text-[#b8e635]">
                    {prod.badge || `#${idx + 1} Seleccionado`}
                  </span>
                  {row.isEsLive && row.inStock && row.priceDisplay ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                      ✓ En stock en Amazon.es
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
                  {showImg && row.imageUrl ? (
                    <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-3 sm:h-40 sm:w-40">
                      <img
                        src={row.imageUrl}
                        alt={row.match.item?.title || prod.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <h3
                      className={`font-display font-extrabold text-[#071b2c] ${
                        compact ? "text-lg" : "text-xl sm:text-2xl"
                      }`}
                    >
                      {prod.name}
                    </h3>
                    {prod.bestFor && (
                      <p className="mt-1 text-sm font-semibold text-[#00668c]">
                        Ideal para: {prod.bestFor}
                      </p>
                    )}

                    {/* Strict Hybrid Mode: EUR Price / Strikethrough / -% / Stock ONLY when ES + live + price_display */}
                    {row.isEsLive && row.priceDisplay && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="font-display text-2xl font-extrabold text-[#071b2c]">
                          {row.priceDisplay}
                        </span>
                        {row.listPriceDisplay && row.listPriceDisplay !== row.priceDisplay && (
                          <span className="font-mono text-xs text-slate-400 line-through">
                            {row.listPriceDisplay}
                          </span>
                        )}
                        {typeof row.savingsPct === "number" && row.savingsPct > 0 && (
                          <span className="rounded-md bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                            -{row.savingsPct}%
                          </span>
                        )}
                        {row.inStock && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                            ✓ En stock
                          </span>
                        )}
                      </div>
                    )}

                    {/* Out of Stock Alert + Automatic Alternatives */}
                    {row.isEsLive && row.isOutOfStock && (
                      <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                        <p className="font-bold text-amber-900">
                          ⚠️ Temporalmente sin stock en Amazon.es
                        </p>
                        {row.match.alternatives.length > 0 && (
                          <div className="mt-2 space-y-1.5">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                              Alternativas en stock disponibles ahora:
                            </p>
                            {row.match.alternatives.map((alt) => (
                              <a
                                key={alt.asin}
                                href={alt.detail_page_url || "#"}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackAltClick(alt, prod.name)}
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

                    {/* Tech Specs Chips (No hardcoded prices) */}
                    {(prod.gearType || prod.diameterOrWeight || prod.capacityOrSpec) && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {prod.gearType && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Tipo: {prod.gearType}
                          </span>
                        )}
                        {prod.diameterOrWeight && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Peso/Calibre: {prod.diameterOrWeight}
                          </span>
                        )}
                        {prod.capacityOrSpec && (
                          <span className="rounded-lg bg-[#f3f7fa] px-2.5 py-1 font-mono text-xs text-[#071b2c]">
                            Capacidad/Spec: {prod.capacityOrSpec}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Interactive Variations Selector (GetVariations) */}
                {row.isEsLive && row.variations.length > 1 && (
                  <div className="mt-4 rounded-xl border border-[#dbe4ea] bg-[#f8fbfd] p-3">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00668c]">
                      Selecciona talla / calibre disponible en Amazon.es:
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {row.variations.slice(0, 6).map((v) => {
                        const isSel = row.selectedVar?.asin === v.asin;
                        return (
                          <button
                            key={v.asin}
                            type="button"
                            onClick={() =>
                              setSelectedVarByIdx((prev) => ({
                                ...prev,
                                [idx]: isSel ? null : v,
                              }))
                            }
                            className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                              isSel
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

                <p className="mt-4 text-sm leading-relaxed text-[#223544] sm:text-[0.97rem]">
                  {prod.analysis}
                </p>

                {!compact && prod.keySpecs && prod.keySpecs.length > 0 && (
                  <ul className="mt-4 grid gap-1.5 text-sm text-[#1b3142] sm:grid-cols-2">
                    {prod.keySpecs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <span className="text-[#0088b8]">•</span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {!compact && (prod.pros?.length > 0 || prod.cons?.length > 0) && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                      <p className="font-display text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                        Puntos Fuertes
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-emerald-950 sm:text-sm">
                        {prod.pros.map((p) => (
                          <li key={p} className="flex items-start gap-1.5">
                            <span className="font-bold text-emerald-600">✓</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                      <p className="font-display text-xs font-extrabold uppercase tracking-wider text-amber-800">
                        A Tener en Cuenta
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-amber-950 sm:text-sm">
                        {prod.cons.map((c) => (
                          <li key={c} className="flex items-start gap-1.5">
                            <span className="font-bold text-amber-600">!</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="mt-5">
                  <AmazonButton
                    queryES={prod.queryES}
                    queryUS={prod.queryUS}
                    asinES={row.selectedVar?.asin || row.match.item?.asin || prod.asinES}
                    asinUS={prod.asinUS}
                    liveUrl={row.liveUrl}
                    label={`Ver ${prod.name} en Amazon`}
                    articleSlug={articleSlug}
                    productTitle={row.match.item?.title || prod.name}
                    cluster={cluster}
                    regionOverride={region}
                    onRegionChange={handleRegionSwitch}
                    hideRegionToggle
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW 2: COMPARISON TABLE */
        <div className="spec-table-wrap rounded-2xl border border-[#d6e3ec] bg-white shadow-sm">
          <table className="spec-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Ideal para</th>
                <th>Especificaciones</th>
                {region === "ES" && anyLivePrice ? <th>Amazon.es (En vivo)</th> : null}
                <th>Ver Oferta</th>
              </tr>
            </thead>
            <tbody>
              {resolvedRows.map((row) => {
                const { prod, idx } = row;
                const imgKey = `tbl:${idx}:${row.imageUrl || ""}`;
                const showImg = Boolean(row.imageUrl && !failedImages[imgKey]);
                return (
                  <tr key={`tbl-${prod.name}-${idx}`}>
                    <td>
                      <div className="flex items-center gap-3">
                        {showImg && row.imageUrl ? (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                            <img
                              src={row.imageUrl}
                              alt={prod.name}
                              loading="lazy"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                              }
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : null}
                        <div>
                          <span className="inline-block rounded bg-[#071b2c] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#b8e635]">
                            {prod.badge || `#${idx + 1}`}
                          </span>
                          <p className="mt-1 font-bold text-[#071b2c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs text-[#223544]">{prod.bestFor}</td>
                    <td className="text-xs text-[#4b5e6d]">
                      {[prod.gearType, prod.diameterOrWeight, prod.capacityOrSpec]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </td>
                    {region === "ES" && anyLivePrice ? (
                      <td>
                        {row.isEsLive && row.priceDisplay ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-display text-sm font-extrabold text-[#071b2c]">
                                {row.priceDisplay}
                              </span>
                              {typeof row.savingsPct === "number" && row.savingsPct > 0 && (
                                <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                  -{row.savingsPct}%
                                </span>
                              )}
                            </div>
                            {row.listPriceDisplay && row.listPriceDisplay !== row.priceDisplay && (
                              <p className="font-mono text-[10px] text-slate-400 line-through">
                                {row.listPriceDisplay}
                              </p>
                            )}
                            {row.inStock ? (
                              <span className="inline-block font-mono text-[10px] font-bold text-emerald-700">
                                ✓ En stock
                              </span>
                            ) : row.isOutOfStock ? (
                              <span className="inline-block font-mono text-[10px] font-bold text-amber-700">
                                Sin stock
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-500">
                            Consultar en Amazon.es
                          </span>
                        )}
                      </td>
                    ) : null}
                    <td>
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={row.selectedVar?.asin || row.match.item?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        liveUrl={row.liveUrl}
                        label="Ver en Amazon"
                        articleSlug={articleSlug}
                        productTitle={row.match.item?.title || prod.name}
                        cluster={cluster}
                        compact
                        regionOverride={region}
                        onRegionChange={handleRegionSwitch}
                        hideRegionToggle
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Legal Footer Disclaimer ONLY when ES live prices are visible */}
      {region === "ES" && anyLivePrice && latestFetchedLabel && (
        <p className="font-mono text-[11px] text-slate-500">
          * Precios y disponibilidad en Amazon.es actualizados a fecha de {latestFetchedLabel} (sujetos
          a cambios en el momento de la compra). Enlaces de afiliado Amazon.
        </p>
      )}
    </div>
  );
}
