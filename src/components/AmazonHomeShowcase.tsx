"use client";

import { useEffect, useState } from "react";
import AmazonProductCard from "@/components/AmazonProductCard";
import {
  AMAZON_REGION_EVENT,
  detectUserAmazonRegion,
  HOME_STAR_PRODUCTS,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonLiveBundle,
  resolveLiveMatchForProduct,
  type AmazonBundleResult,
} from "@/lib/amazon-creators-client";

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundle, setBundle] = useState<AmazonBundleResult | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onGlobal = (ev: Event) => {
      const next = (ev as CustomEvent<{ region?: AmazonStoreRegion }>).detail?.region;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener(AMAZON_REGION_EVENT, onGlobal);
    return () => window.removeEventListener(AMAZON_REGION_EVENT, onGlobal);
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let active = true;
    fetchAmazonLiveBundle({
      country: "ES",
      searchQueries: HOME_STAR_PRODUCTS.map((p) => p.queryES),
    }).then((res) => {
      if (active) setBundle(res);
    });
    return () => {
      active = false;
    };
  }, [region]);

  const switchRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(AMAZON_REGION_EVENT, { detail: { region: next } }));
    }
  };

  return (
    <section className="wrap py-10 sm:py-14" data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Equipamiento Verificado en Amazon</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
            Productos estrella de pesca para tu carrete y línea
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4b5e6d]">
            Selección directa de los trenzados, fluorocarbonos y carretes mejor valorados en Amazon{" "}
            {region === "ES" ? "España (datos en vivo)" : "USA / Latinoamérica"}.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#cde0ec] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => switchRegion("ES")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
              region === "ES"
                ? "bg-[#071b2c] text-[#b8e635]"
                : "text-slate-600 hover:text-[#071b2c]"
            }`}
          >
            🇪🇸 Amazon.es
          </button>
          <button
            type="button"
            onClick={() => switchRegion("US")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
              region === "US"
                ? "bg-[#071b2c] text-[#b8e635]"
                : "text-slate-600 hover:text-[#071b2c]"
            }`}
          >
            🌎 Amazon.com
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {HOME_STAR_PRODUCTS.map((product) => {
          const match =
            region === "ES"
              ? resolveLiveMatchForProduct(product, bundle)
              : { item: null, alternatives: [] };
          return (
            <AmazonProductCard
              key={product.id}
              product={product}
              cluster={
                product.id.includes("stradic")
                  ? "carretes-de-pesca"
                  : "hilos-y-lineas-de-pesca"
              }
              preloadedItem={match.item}
              preloadedAlternatives={match.alternatives}
              regionOverride={region}
              onRegionChange={switchRegion}
              hideRegionToggle
            />
          );
        })}
      </div>
    </section>
  );
}
