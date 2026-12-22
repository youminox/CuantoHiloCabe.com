"use client";

import { useState } from "react";
import Link from "next/link";
import { openChat, scrollToCalculator } from "@/lib/chat-constants";

type EnvMode = "saltwater" | "freshwater";

const ENV_DATA: Record<
  EnvMode,
  {
    badge: string;
    headline: string;
    summary: string;
    presetReel: string;
    presetLine: string;
    presetDia: number;
    specs: Array<{ label: string; value: string }>;
    ctaPrompt: string;
  }
> = {
  saltwater: {
    badge: "🌊 Mar · Spinning Costero y Surfcasting",
    headline: "Calcula al milímetro cuánto hilo cabe en tu carrete de mar",
    summary:
      "Llenar la bobina a 1,5 mm del labio te da entre 12 y 20 metros extra de lance contra el viento y evita pelucas con trenzado PE en espigones, playas y rocas.",
    presetReel: "4000",
    presetLine: "braid8x",
    presetDia: 0.16,
    specs: [
      { label: "Spinning Lubina / Robalo", value: "Carrete 3000–4000 · PE #1.2 (0,18 mm)" },
      { label: "Surfcasting Playa", value: "Bobina 14000 · Mono 0,18–0,22 mm + Cola" },
      { label: "Bajo Fluorocarbono", value: "0,30–0,40 mm (100% FC invisible)" },
      { label: "Nudo Recomendado", value: "FG Knot o Albright + Arbor al eje" },
    ],
    ctaPrompt: "Quiero configurar mi carrete 4000 para spinning de mar con trenzado 0,16 mm",
  },
  freshwater: {
    badge: "🏞️ Agua Dulce · Río, Embalse y Black Bass",
    headline: "Equilibra diámetro, bobina y resistencia sin perder sensibilidad",
    summary:
      "Desde trucha ultraligera con carrete 1000 hasta black bass en coberturas densas o carpfishing: estima metros reales y cama de nylon (backing) antes de comprar tu bobina.",
    presetReel: "2500",
    presetLine: "braid8x",
    presetDia: 0.12,
    specs: [
      { label: "Trucha / Ultraligero", value: "Carrete 1000–2000 · Mono 0,16 o PE #0.4" },
      { label: "Black Bass / Lucio", value: "2500–3000 o Baitcast · PE #1.5 / FC 12 lb" },
      { label: "Carpfishing / Feeder", value: "Carrete 5000–8000 · Mono 0,30–0,35 mm" },
      { label: "Relleno (Backing)", value: "Nylon 0,25 mm para aprovechar 150 m de PE" },
    ],
    ctaPrompt: "Busco qué hilo y cuántos metros caben en un carrete 2500 para río y embalse",
  },
};

export default function FishingHero({ publishedCount }: { publishedCount: number }) {
  const [mode, setMode] = useState<EnvMode>("saltwater");
  const current = ENV_DATA[mode];

  return (
    <section className="hero-nautical relative py-14 text-white sm:py-20">
      <div className="hero-aurora" aria-hidden="true" />
      <div className="hero-grid" aria-hidden="true" />

      <div className="wrap relative z-10 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#b8e635]/40 bg-[#b8e635]/15 px-3 py-1 font-mono text-xs font-bold text-[#b8e635]">
              GUÍA DE PESCA ESPAÑA Y LATINOAMÉRICA
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs text-white/80">
              {publishedCount} guías técnicas activas
            </span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
            {current.headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {current.summary}
          </p>

          {/* Interactive Environment Toggle (inspired by prunex1.com DayNightSlider) */}
          <div className="mt-6 inline-flex rounded-2xl border border-white/15 bg-white/10 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMode("saltwater")}
              className={`cursor-pointer rounded-xl px-4 py-2 font-display text-xs font-bold transition sm:text-sm ${
                mode === "saltwater"
                  ? "bg-[#0088b8] text-white shadow-md"
                  : "text-white/75 hover:text-white"
              }`}
            >
              🌊 Mar / Costa y Surfcasting
            </button>
            <button
              type="button"
              onClick={() => setMode("freshwater")}
              className={`cursor-pointer rounded-xl px-4 py-2 font-display text-xs font-bold transition sm:text-sm ${
                mode === "freshwater"
                  ? "bg-[#b8e635] text-[#071b2c] shadow-md"
                  : "text-white/75 hover:text-white"
              }`}
            >
              🏞️ Agua Dulce / Río y Embalse
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                scrollToCalculator({
                  reelSize: current.presetReel,
                  lineType: current.presetLine,
                  diameter: current.presetDia,
                  tab: "capacity",
                })
              }
              data-magnetic
              className="shine cursor-pointer rounded-full bg-[#e05328] px-6 py-3.5 font-display text-sm font-extrabold text-white shadow-lg transition hover:bg-[#b83d19]"
            >
              🧮 Abrir Calculadora de Capacidad
            </button>
            <Link
              href="/hilos-y-lineas-de-pesca/"
              data-magnetic
              className="rounded-full border border-white/25 bg-white/10 px-5 py-3.5 font-display text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Ver Rankings de Hilos y Carretes →
            </Link>
          </div>
        </div>

        <div className="spot rounded-3xl border border-white/15 bg-[#041320]/75 p-6 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#b8e635]">
              {current.badge}
            </span>
            <span className="font-mono text-[11px] text-white/60">Referencia rápida</span>
          </div>
          <div className="mt-4 space-y-3">
            {current.specs.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-0.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-xs font-semibold text-white/70">{item.label}</span>
                <span className="font-mono text-xs font-bold text-white">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => openChat(current.ctaPrompt)}
              className="cursor-pointer text-xs font-bold text-[#b8e635] underline decoration-[#b8e635]/50 underline-offset-4 hover:text-white"
            >
              💬 Consultar este montaje en el Chat IA →
            </button>
            <span className="font-mono text-[10px] text-white/50">Fórmula L₂ = L₁·(d₁/d₂)²·k</span>
          </div>
        </div>
      </div>
    </section>
  );
}
