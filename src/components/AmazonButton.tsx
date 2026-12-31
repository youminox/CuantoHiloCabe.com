"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_REGION_EVENT,
  AMAZON_TAG_ES,
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

interface AmazonButtonProps {
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
  liveUrl?: string | null;
  label?: string;
  articleSlug?: string;
  productTitle?: string;
  cluster?: string;
  compact?: boolean;
  regionOverride?: AmazonStoreRegion;
  onRegionChange?: (region: AmazonStoreRegion) => void;
  hideRegionToggle?: boolean;
}

function ensureEsTag(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.get("tag")) {
      parsed.searchParams.set("tag", AMAZON_TAG_ES);
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export default function AmazonButton({
  queryES,
  queryUS,
  asinES,
  asinUS,
  liveUrl,
  label = "Ver en Amazon",
  articleSlug,
  productTitle,
  cluster,
  compact = false,
  regionOverride,
  onRegionChange,
  hideRegionToggle = false,
}: AmazonButtonProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setInternalRegion(detectUserAmazonRegion());
    const onGlobalChange = (ev: Event) => {
      const next = (ev as CustomEvent<{ region?: AmazonStoreRegion }>).detail?.region;
      if (next === "ES" || next === "US") {
        setInternalRegion(next);
      }
    };
    window.addEventListener(AMAZON_REGION_EVENT, onGlobalChange);
    return () => window.removeEventListener(AMAZON_REGION_EVENT, onGlobalChange);
  }, []);

  const region = regionOverride ?? internalRegion;

  const toggleRegion = () => {
    const next: AmazonStoreRegion = region === "ES" ? "US" : "ES";
    setInternalRegion(next);
    if (onRegionChange) {
      onRegionChange(next);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(AMAZON_REGION_EVENT, { detail: { region: next } })
      );
    }
  };

  const href =
    region === "ES" && liveUrl
      ? ensureEsTag(liveUrl)
      : buildAmazonUrl({ queryES, queryUS, asinES, asinUS }, region);

  const trackClick = () => {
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
          article_title: productTitle || label,
          category: cluster || "amazon",
          target_url: href,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <a
        href={href}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        onClick={trackClick}
        className={`shine inline-flex items-center justify-center gap-2 rounded-xl bg-[#e05328] font-display font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#b83d19] ${
          compact ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm"
        }`}
      >
        <span>{label}</span>
        <span className="rounded bg-black/20 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#b8e635]">
          {region === "ES" ? "Amazon.es" : "Amazon.com"} ↗
        </span>
      </a>

      {!hideRegionToggle && (
        <button
          type="button"
          onClick={toggleRegion}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-[10px] font-semibold text-slate-600 transition-colors hover:border-[#0088b8] hover:text-[#071b2c]"
          title="Cambiar tienda de Amazon entre España y USA/Latinoamérica"
        >
          {region === "ES" ? "🌎 USA / LatAm" : "🇪🇸 España"}
        </button>
      )}
    </div>
  );
}
