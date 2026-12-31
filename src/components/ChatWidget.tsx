"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AMAZON_REGION_EVENT,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

export interface ChatRecommendedProduct {
  asin?: string | null;
  title: string;
  badge?: string | null;
  query?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico de pesca de CuantoHiloCabe.com. Dime qué carrete tienes, su capacidad grabada o qué modalidad practicas (spinning, surfcasting, baitcasting o mar), y te calculo cuántos metros de hilo o relleno (backing) caben y qué equipo real en Amazon te conviene.";

const INITIAL_SUGGESTIONS = [
  "¿Cuánto trenzado 0,16 mm cabe en un carrete 4000?",
  "¿Cuánto nylon de relleno pongo bajo 150 m de trenzado?",
  "¿Mejor carrete Shimano o Daiwa calidad-precio para spinning?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("chc-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    try {
      let vid = localStorage.getItem("chc_visitor_id");
      if (!vid) {
        vid = `chc-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("chc_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore storage restrictions
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    const onRegionEvent = (ev: Event) => {
      const next = (ev as CustomEvent<{ region?: AmazonStoreRegion }>).detail?.region;
      if (next === "ES" || next === "US") setRegion(next);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    window.addEventListener(AMAZON_REGION_EVENT, onRegionEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(AMAZON_REGION_EVENT, onRegionEvent);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(product: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: "chat-ai",
          article_title: product.title,
          category: "chat-product",
          target_url: product.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore tracking errors
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          message: clean,
          region,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recommendedProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recommendedProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este momento. Intenta de nuevo en unos segundos o usa nuestra Calculadora de Capacidad de Hilo en la portada.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Hubo un problema de conexión temporal. Puedes usar directamente la Calculadora de Hilo y Backing en /calculadora/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div
          data-lenis-prevent
          className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-2xl border border-[#0b253c]/20 bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#071b2c] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0088b8]/30 text-base">
                🎣
              </span>
              <div>
                <p className="font-display text-sm font-bold leading-tight">
                  Asesor de Pesca IA
                </p>
                <p className="text-[11px] text-[#b8e635]">
                  CuantoHiloCabe.com · {region === "ES" ? "Amazon.es" : "Amazon.com"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRegion((r) => (r === "ES" ? "US" : "ES"))}
                title="Cambiar tienda Amazon"
                className="cursor-pointer rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-white/90 hover:bg-white/20"
              >
                {region === "ES" ? "🇪🇸 ES" : "🌎 US"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar chat"
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-white/80 hover:bg-white/10"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6f5f0] p-3.5 text-sm">
            {messages.map((m, i) => {
              const products = m.recommended_products || [];
              const hasAnyLivePrice = products.some(
                (p) => (p.region || region) === "ES" && p.live === true && Boolean(p.price_display)
              );
              return (
                <div key={i} className="space-y-2">
                  <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                        m.role === "user"
                          ? "bg-[#0088b8] text-white"
                          : "border border-slate-200 bg-white text-[#0f1d28] shadow-xs"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>

                  {m.role === "assistant" && products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#00668c]">
                        Equipo recomendado en Amazon
                      </p>
                      {products.map((prod, pIdx) => {
                        const prodRegion = prod.region || region;
                        const showLivePrice =
                          prodRegion === "ES" && prod.live === true && Boolean(prod.price_display);
                        const imgKey = `chat:${i}:${pIdx}:${prod.image_url || ""}`;
                        const showImg = Boolean(prod.image_url && !failedImages[imgKey]);

                        return (
                          <div
                            key={`${prod.asin || prod.title}-${pIdx}`}
                            className="flex items-start gap-2.5 rounded-xl border border-[#cde0ec] bg-white p-2.5 shadow-xs"
                          >
                            {showImg && prod.image_url ? (
                              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5">
                                <img
                                  src={prod.image_url}
                                  alt={prod.title}
                                  loading="lazy"
                                  onError={() =>
                                    setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                                  }
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            ) : null}

                            <div className="min-w-0 flex-1">
                              {prod.badge && (
                                <span className="inline-block rounded bg-[#071b2c] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#b8e635]">
                                  {prod.badge}
                                </span>
                              )}
                              <p className="mt-1 line-clamp-2 font-display text-xs font-extrabold leading-snug text-[#071b2c]">
                                {prod.title}
                              </p>

                              {showLivePrice && (
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className="font-display text-sm font-extrabold text-[#071b2c]">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="font-mono text-[10px] text-slate-400 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  {typeof prod.savings_percentage === "number" &&
                                    prod.savings_percentage > 0 && (
                                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                  {prod.in_stock && (
                                    <span className="font-mono text-[10px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )}
                                </div>
                              )}

                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod)}
                                className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#e05328] px-2.5 py-1 font-display text-[11px] font-bold text-white transition hover:bg-[#b83d19]"
                              >
                                <span>
                                  Ver en {prodRegion === "ES" ? "Amazon.es" : "Amazon.com"}
                                </span>
                                <span>↗</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                      {hasAnyLivePrice && (
                        <p className="font-mono text-[9px] text-slate-400">
                          Precios de Amazon.es sujetos a cambios. Enlaces de afiliado.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-500">
                  Calculando capacidad y buscando equipo en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && !loading && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-200 bg-white px-3 py-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="cursor-pointer rounded-full border border-[#0088b8]/30 bg-[#eef7fb] px-2.5 py-1 text-left text-[11px] font-medium text-[#071b2c] transition hover:bg-[#0088b8] hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: Carrete 4000 con trenzado 0,18 mm..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0f1d28] focus:border-[#0088b8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-xl bg-[#e05328] px-3.5 py-2 font-display text-xs font-bold text-white transition hover:bg-[#b83d19] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-magnetic
          className="shine flex cursor-pointer items-center gap-2.5 rounded-full bg-[#071b2c] px-4 py-3 font-display text-sm font-bold text-white shadow-xl ring-2 ring-[#b8e635]/60 transition hover:bg-[#0b253c]"
        >
          <span className="text-base">🎣</span>
          <span>¿Dudas con tu hilo o carrete?</span>
        </button>
      )}
    </div>
  );
}
