"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import { PREFILL_CALC_EVENT } from "@/lib/chat-constants";

type CalcTab = "capacity" | "backing" | "converter";
type LineTypeKey = "mono" | "fluoro" | "braid4x" | "braid8x";

interface ReelPreset {
  id: string;
  label: string;
  desc: string;
  refDiaMm: number;
  refMeters: number;
  tmvCm: number;
}

const REEL_PRESETS: ReelPreset[] = [
  { id: "1000", label: "1000 · Ultraligero / Trucha", desc: "Ej. Shimano FX 1000 / Daiwa Ninja 1000", refDiaMm: 0.2, refMeters: 140, tmvCm: 66 },
  { id: "2500", label: "2500 · Spinning Ligero / Bass", desc: "Ej. Shimano Sienna 2500 / Daiwa Legalis 2500", refDiaMm: 0.25, refMeters: 160, tmvCm: 75 },
  { id: "3000", label: "3000 · Spinning Polivalente", desc: "Ej. Shimano Sedona 3000 / Daiwa Ninja 3000", refDiaMm: 0.25, refMeters: 210, tmvCm: 80 },
  { id: "4000", label: "4000 · Spinning Mar / Lubina", desc: "Ej. Shimano Nasci 4000 / Penn Battle IV 4000", refDiaMm: 0.3, refMeters: 180, tmvCm: 87 },
  { id: "5000", label: "5000 · Spinning Pesado / Costa", desc: "Ej. Shimano Stradic 5000 / Daiwa Fuego 5000", refDiaMm: 0.35, refMeters: 175, tmvCm: 95 },
  { id: "8000", label: "6000–8000 · Jigging / Embarcación", desc: "Ej. Daiwa BG 6500 / Penn Spinfisher VII 6500", refDiaMm: 0.4, refMeters: 250, tmvCm: 105 },
  { id: "14000", label: "14000 · Surfcasting Bobina Cónica", desc: "Ej. Shimano Ultegra XTE 14000 / Daiwa Emblem", refDiaMm: 0.35, refMeters: 550, tmvCm: 103 },
];

const LINE_TYPES: Record<
  LineTypeKey,
  {
    name: string;
    factor: number;
    note: string;
    queryES: string;
    queryUS: string;
    recommendedBrand: string;
  }
> = {
  mono: {
    name: "Monofilamento Nylon",
    factor: 1.0,
    note: "Factor 1.00× (diámetro redondo real de referencia en las bobinas de fábrica).",
    queryES: "Berkley Trilene Big Game hilo monofilamento pesca",
    queryUS: "Berkley Trilene Big Game monofilament fishing line",
    recommendedBrand: "Berkley Trilene Big Game / Shimano Technium Mono",
  },
  fluoro: {
    name: "Fluorocarbono 100%",
    factor: 0.98,
    note: "Factor 0.98× (ligeramente más rígido al asentarse en espiras paralelas).",
    queryES: "Seaguar InvizX Red Label fluorocarbono pesca",
    queryUS: "Seaguar InvizX fluorocarbon fishing line",
    recommendedBrand: "Seaguar InvizX / Seaguar Red Label 100% FC",
  },
  braid4x: {
    name: "Trenzado PE 4 Hebras",
    factor: 0.9,
    note: "Factor 0.90× (el tejido 4x es menos redondo y suele medir un 8–10% más que el nominal).",
    queryES: "PowerPro Spectra hilo trenzado pesca",
    queryUS: "PowerPro Spectra braided fishing line",
    recommendedBrand: "PowerPro Spectra Original 4x",
  },
  braid8x: {
    name: "Trenzado PE 8 / 9 Hebras",
    factor: 0.94,
    note: "Factor 0.94× (tejido redondo más compacto; máximo lance y menor rozamiento).",
    queryES: "Daiwa J-Braid Grand X8 hilo trenzado pesca",
    queryUS: "Daiwa J-Braid Grand X8 braided fishing line",
    recommendedBrand: "Daiwa J-Braid Grand X8 / PowerPro Super 8 Slick V2 / Shimano Kairiki 8",
  },
};

const PE_TABLE = [
  { pe: "#0.4", mm: "0,104 mm", lb: "6–8 lb", kg: "2,7–3,6 kg", use: "Rockfishing, ajing y trucha ultraligera" },
  { pe: "#0.6", mm: "0,128 mm", lb: "10–12 lb", kg: "4,5–5,5 kg", use: "Eging ligero (calamar), trucha y spinning L" },
  { pe: "#0.8", mm: "0,148 mm", lb: "14–16 lb", kg: "6,3–7,2 kg", use: "Eging estándar, black bass finesse y lubina ligera" },
  { pe: "#1.0", mm: "0,165 mm", lb: "18–20 lb", kg: "8,1–9,0 kg", use: "Spinning polivalente en costa y embalse" },
  { pe: "#1.2", mm: "0,185 mm", lb: "22–25 lb", kg: "10,0–11,3 kg", use: "Spinning lubina/robalo, espigón y playa" },
  { pe: "#1.5", mm: "0,205 mm", lb: "25–30 lb", kg: "11,3–13,6 kg", use: "Spinning medio-pesado, lucio y shore jigging" },
  { pe: "#2.0", mm: "0,235 mm", lb: "30–35 lb", kg: "13,6–15,8 kg", use: "Spinning pesado, anjova, palometa y jigging ligero" },
  { pe: "#3.0", mm: "0,285 mm", lb: "45–50 lb", kg: "20,4–22,6 kg", use: "Jigging medio, embarcación y grandes depredadores" },
  { pe: "#4.0", mm: "0,330 mm", lb: "60–65 lb", kg: "27,2–29,5 kg", use: "Jigging pesado, popping y pesca de fondo profunda" },
  { pe: "#6.0", mm: "0,405 mm", lb: "80–90 lb", kg: "36,2–40,8 kg", use: "Popping extremo, atún ligero y curricán costero" },
];

export default function LineCapacityCalculator() {
  const [tab, setTab] = useState<CalcTab>("capacity");

  // Shared reel reference state
  const [presetId, setPresetId] = useState<string>("4000");
  const [refDiaMm, setRefDiaMm] = useState<number>(0.3);
  const [refMeters, setRefMeters] = useState<number>(180);
  const [tmvCm, setTmvCm] = useState<number>(87);

  // Tab 1: Target line capacity
  const [lineType, setLineType] = useState<LineTypeKey>("braid8x");
  const [targetDiaMm, setTargetDiaMm] = useState<number>(0.16);
  const [safeMargin, setSafeMargin] = useState<boolean>(true);

  // Tab 2: Backing calculator
  const [braidLength, setBraidLength] = useState<number>(150);
  const [braidDiaMm, setBraidDiaMm] = useState<number>(0.16);
  const [braidKind, setBraidKind] = useState<"braid4x" | "braid8x">("braid8x");
  const [backingDiaMm, setBackingDiaMm] = useState<number>(0.25);

  // Tab 3: Quick diameter converter
  const [convMm, setConvMm] = useState<number>(0.18);

  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent).detail || {};
      if (detail.tab) setTab(detail.tab);
      if (detail.reelSize) {
        const found = REEL_PRESETS.find((r) => r.id === detail.reelSize);
        if (found) {
          setPresetId(found.id);
          setRefDiaMm(found.refDiaMm);
          setRefMeters(found.refMeters);
          setTmvCm(found.tmvCm);
        }
      }
      if (detail.lineType && detail.lineType in LINE_TYPES) {
        setLineType(detail.lineType as LineTypeKey);
      }
      if (typeof detail.diameter === "number") {
        setTargetDiaMm(detail.diameter);
      }
    };
    window.addEventListener(PREFILL_CALC_EVENT, handler);
    return () => window.removeEventListener(PREFILL_CALC_EVENT, handler);
  }, []);

  const applyPreset = (id: string) => {
    setPresetId(id);
    const found = REEL_PRESETS.find((r) => r.id === id);
    if (found) {
      setRefDiaMm(found.refDiaMm);
      setRefMeters(found.refMeters);
      setTmvCm(found.tmvCm);
    }
  };

  // Tab 1 Calculation
  const capacityResult = useMemo(() => {
    const d1 = Math.max(0.05, Number(refDiaMm) || 0.3);
    const l1 = Math.max(10, Number(refMeters) || 150);
    const d2 = Math.max(0.05, Number(targetDiaMm) || 0.16);
    const k = LINE_TYPES[lineType].factor;
    const margin = safeMargin ? 0.94 : 1.0;

    const theoretical = l1 * Math.pow(d1 / d2, 2) * k;
    const meters = Math.round(theoretical * margin);
    const yards = Math.round(meters * 1.09361);

    let spoolSuggestion = "Bobina de 150 m (necesitarás cama de nylon/backing si sobra espacio)";
    if (meters <= 135) spoolSuggestion = "1 bobina comercial de 135 m o 150 m llena el carrete completo";
    else if (meters <= 165) spoolSuggestion = "1 bobina comercial de 150 m ajusta casi perfecto al labio";
    else if (meters <= 315) spoolSuggestion = "1 bobina de 300 m (o 150 m + cama de nylon económico de relleno)";
    else if (meters <= 520) spoolSuggestion = "Bobina de 300 m con cama de nylon, o bobina grande de 500 m";
    else spoolSuggestion = "Bobina grande de 500–1000 m, o usa 300 m + relleno (backing) en el fondo";

    return { meters, yards, theoretical: Math.round(theoretical), spoolSuggestion };
  }, [refDiaMm, refMeters, targetDiaMm, lineType, safeMargin]);

  // Tab 2 Backing Calculation
  const backingResult = useMemo(() => {
    const dRef = Math.max(0.05, Number(refDiaMm) || 0.3);
    const lRef = Math.max(10, Number(refMeters) || 180);
    const dBraid = Math.max(0.05, Number(braidDiaMm) || 0.16);
    const lBraid = Math.max(10, Number(braidLength) || 150);
    const dBack = Math.max(0.1, Number(backingDiaMm) || 0.25);
    const kPe = LINE_TYPES[braidKind].factor;

    const totalSpoolVol = lRef * dRef * dRef * 0.94; // Optimal 94% fill leaving 1.5-2mm lip
    const braidVol = (lBraid * dBraid * dBraid) / kPe;
    const remainingVol = totalSpoolVol - braidVol;

    if (remainingVol <= 0) {
      const fitsMeters = Math.round((totalSpoolVol * kPe) / (dBraid * dBraid));
      return {
        needsBacking: false,
        overflow: true,
        backingMeters: 0,
        backingYards: 0,
        handleTurns: 0,
        braidPct: 100,
        fitsMeters,
      };
    }

    const backingMeters = Math.round(remainingVol / (dBack * dBack));
    const backingYards = Math.round(backingMeters * 1.09361);
    const handleTurns = Math.round((backingMeters * 100) / Math.max(40, tmvCm));
    const braidPct = Math.min(100, Math.max(5, Math.round((braidVol / totalSpoolVol) * 100)));

    return {
      needsBacking: backingMeters >= 8,
      overflow: false,
      backingMeters,
      backingYards,
      handleTurns,
      braidPct,
      fitsMeters: lBraid,
    };
  }, [refDiaMm, refMeters, braidDiaMm, braidLength, braidKind, backingDiaMm, tmvCm]);

  // Tab 3 Quick PE Converter
  const convertedPe = useMemo(() => {
    const d = Math.max(0.06, Math.min(0.65, Number(convMm) || 0.18));
    // Japanese Gou (PE) formula: diameter(mm) ≈ 0.165 * sqrt(PE) => PE ≈ (d / 0.165)^2
    const peNum = Math.pow(d / 0.165, 2);
    const approxBraidLb = Math.round(peNum * 16);
    const approxBraidKg = (approxBraidLb * 0.4536).toFixed(1);
    const approxMonoLb = Math.round(Math.pow(d / 0.125, 2) * 2.2);
    const approxMonoKg = (approxMonoLb * 0.4536).toFixed(1);
    return {
      pe: peNum < 0.2 ? "0.2" : peNum.toFixed(1),
      approxBraidLb: Math.max(4, approxBraidLb),
      approxBraidKg,
      approxMonoLb: Math.max(2, approxMonoLb),
      approxMonoKg,
    };
  }, [convMm]);

  const currentLineInfo = LINE_TYPES[lineType];

  return (
    <div
      id="calculadora"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-[#cde0ec] bg-white shadow-lg"
    >
      <div className="bg-[#071b2c] px-5 py-5 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#b8e635]">
              Herramienta Interactiva · CuantoHiloCabe.com
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
              Calculadora de Capacidad de Hilo y Relleno (Backing)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-white/10 p-1">
            <button
              type="button"
              onClick={() => setTab("capacity")}
              className={`cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-bold transition ${
                tab === "capacity" ? "bg-[#e05328] text-white shadow" : "text-white/80 hover:text-white"
              }`}
            >
              1. ¿Cuánto Hilo Cabe?
            </button>
            <button
              type="button"
              onClick={() => setTab("backing")}
              className={`cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-bold transition ${
                tab === "backing" ? "bg-[#0088b8] text-white shadow" : "text-white/80 hover:text-white"
              }`}
            >
              2. Cama de Nylon (Backing)
            </button>
            <button
              type="button"
              onClick={() => setTab("converter")}
              className={`cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-bold transition ${
                tab === "converter" ? "bg-[#b8e635] text-[#071b2c] shadow" : "text-white/80 hover:text-white"
              }`}
            >
              3. Conversor mm ↔ PE ↔ lb
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-8">
        {tab !== "converter" && (
          <div className="mb-6 rounded-2xl border border-[#e2ebf1] bg-[#f8fbfd] p-4">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-[#00668c]">
              Paso 1 · Selecciona tamaño rápido de carrete o escribe el dato grabado en tu bobina
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {REEL_PRESETS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => applyPreset(r.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition ${
                    presetId === r.id
                      ? "border-[#0088b8] bg-[#071b2c] text-[#b8e635]"
                      : "border-slate-200 bg-white text-[#0f1d28] hover:border-[#0088b8]"
                  }`}
                >
                  {r.id}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-xs font-bold text-[#071b2c]">
                  Diámetro grabado en bobina (mm)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.06"
                  max="1.0"
                  value={refDiaMm}
                  onChange={(e) => {
                    setPresetId("custom");
                    setRefDiaMm(parseFloat(e.target.value) || 0.25);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c] focus:border-[#0088b8] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#071b2c]">
                  Metros grabados para ese diámetro (m)
                </span>
                <input
                  type="number"
                  step="5"
                  min="20"
                  max="2000"
                  value={refMeters}
                  onChange={(e) => {
                    setPresetId("custom");
                    setRefMeters(parseInt(e.target.value, 10) || 150);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c] focus:border-[#0088b8] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#071b2c]">
                  Recogida por vuelta / TMV (cm)
                </span>
                <input
                  type="number"
                  step="1"
                  min="40"
                  max="140"
                  value={tmvCm}
                  onChange={(e) => setTmvCm(parseInt(e.target.value, 10) || 80)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c] focus:border-[#0088b8] focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {tab === "capacity" && (
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00668c]">
                  Paso 2 · Tipo de línea nueva que quieres bobinar
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(Object.keys(LINE_TYPES) as LineTypeKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLineType(key)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                        lineType === key
                          ? "border-[#0088b8] bg-[#eef7fb] text-[#071b2c] ring-2 ring-[#0088b8]/30"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {LINE_TYPES[key].name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#4b5e6d]">{currentLineInfo.note}</p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="target-dia-range" className="text-xs font-bold text-[#071b2c]">
                    Diámetro del nuevo hilo (mm)
                  </label>
                  <span className="rounded-lg bg-[#071b2c] px-2.5 py-1 font-mono text-sm font-extrabold text-[#b8e635]">
                    {targetDiaMm.toFixed(2)} mm
                  </span>
                </div>
                <input
                  id="target-dia-range"
                  type="range"
                  min="0.06"
                  max="0.65"
                  step="0.01"
                  value={targetDiaMm}
                  onChange={(e) => setTargetDiaMm(parseFloat(e.target.value))}
                  className="mt-2 w-full accent-[#e05328]"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500">
                  <span>0.06 mm (Rockfishing)</span>
                  <span>0.16–0.22 mm (Spinning)</span>
                  <span>0.35–0.65 mm (Mar/Fondo)</span>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8fbfd] px-3.5 py-2.5 text-xs font-semibold text-[#071b2c]">
                <input
                  type="checkbox"
                  checked={safeMargin}
                  onChange={(e) => setSafeMargin(e.target.checked)}
                  className="h-4 w-4 accent-[#0088b8]"
                />
                <span>
                  Aplicar margen óptimo de seguridad (94% · deja 1,5–2 mm libres al labio para evitar pelucas)
                </span>
              </label>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#0088b8]/30 bg-gradient-to-br from-[#071b2c] to-[#0d2e4a] p-6 text-white">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#b8e635]">
                  Capacidad Estimada en tu Carrete
                </span>
                <div className="mt-2 flex items-baseline gap-3">
                  <p className="font-display text-5xl font-extrabold tracking-tight text-white">
                    {capacityResult.meters} <span className="text-2xl text-[#b8e635]">m</span>
                  </p>
                  <span className="font-mono text-sm text-white/75">
                    ({capacityResult.yards} yd)
                  </span>
                </div>
                <p className="mt-2 text-xs text-white/70">
                  Llenado teórico al ras (100%): <strong>{capacityResult.theoretical} m</strong> de{" "}
                  {currentLineInfo.name} de {targetDiaMm.toFixed(2)} mm.
                </p>

                <div className="mt-4 rounded-xl border border-white/15 bg-white/10 p-3.5 text-xs leading-relaxed text-white/90">
                  <strong className="text-[#b8e635]">Recomendación de bobina:</strong>{" "}
                  {capacityResult.spoolSuggestion}.
                </div>
              </div>

              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="mb-2.5 text-xs text-white/80">
                  Línea recomendada: <strong className="text-white">{currentLineInfo.recommendedBrand}</strong>
                </p>
                <AmazonButton
                  queryES={currentLineInfo.queryES}
                  queryUS={currentLineInfo.queryUS}
                  label={`Ver ${currentLineInfo.name} en Amazon`}
                  cluster="hilos-y-lineas-de-pesca"
                  productTitle={currentLineInfo.recommendedBrand}
                  compact
                />
              </div>
            </div>
          </div>
        )}

        {tab === "backing" && (
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#00668c]">
                Paso 2 · Configura tu bobina comercial de trenzado y el nylon de relleno
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-bold text-[#071b2c]">
                    Metros de trenzado a instalar (m)
                  </span>
                  <select
                    value={braidLength}
                    onChange={(e) => setBraidLength(parseInt(e.target.value, 10))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c]"
                  >
                    <option value={100}>100 m</option>
                    <option value={135}>135 m (estándar 150 yd)</option>
                    <option value={150}>150 m (bobina estándar)</option>
                    <option value={200}>200 m</option>
                    <option value={270}>270 m (300 yd)</option>
                    <option value={300}>300 m (bobina grande)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#071b2c]">
                    Diámetro de tu trenzado (mm)
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.06"
                    max="0.45"
                    value={braidDiaMm}
                    onChange={(e) => setBraidDiaMm(parseFloat(e.target.value) || 0.16)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#071b2c]">Tipo de trenzado PE</span>
                  <select
                    value={braidKind}
                    onChange={(e) => setBraidKind(e.target.value as "braid4x" | "braid8x")}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#071b2c]"
                  >
                    <option value="braid8x">Trenzado 8 / 9 hebras (k=0.94)</option>
                    <option value="braid4x">Trenzado 4 hebras (k=0.90)</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-bold text-[#071b2c]">
                    Diámetro del nylon de relleno (mm)
                  </span>
                  <select
                    value={backingDiaMm}
                    onChange={(e) => setBackingDiaMm(parseFloat(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-[#071b2c]"
                  >
                    <option value={0.2}>0,20 mm (carretes 1000–2500)</option>
                    <option value={0.25}>0,25 mm (estándar 2500–4000)</option>
                    <option value={0.3}>0,30 mm (carretes 4000–6000)</option>
                    <option value={0.35}>0,35 mm (surfcasting / 8000+)</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#0088b8]/30 bg-gradient-to-br from-[#071b2c] to-[#0b2a42] p-6 text-white">
              {backingResult.overflow ? (
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-[#e05328]">
                    ⚠️ La bobina de {braidLength} m supera la capacidad del carrete
                  </span>
                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    En tu carrete solo caben aproximadamente{" "}
                    <strong className="text-[#b8e635]">{backingResult.fitsMeters} m</strong> de
                    trenzado de {braidDiaMm.toFixed(2)} mm dejando el margen de seguridad. Pon solo
                    5–8 vueltas de nylon al eje para que el trenzado no patine y corta al llegar a
                    1,5 mm del borde.
                  </p>
                </div>
              ) : (
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#b8e635]">
                    Relleno (Cama de Nylon) Necesario Debajo
                  </span>
                  <div className="mt-2 flex items-baseline gap-3">
                    <p className="font-display text-5xl font-extrabold text-white">
                      {backingResult.backingMeters} <span className="text-2xl text-[#b8e635]">m</span>
                    </p>
                    <span className="font-mono text-sm text-white/75">
                      (~{backingResult.handleTurns} vueltas de manivela)
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-white/75">
                    Con <strong>{backingResult.backingMeters} m</strong> de nylon económico{" "}
                    {backingDiaMm.toFixed(2)} mm en el fondo + <strong>{braidLength} m</strong> de
                    trenzado encima, la bobina queda llena al 94% óptimo (1,5–2 mm del borde).
                  </p>

                  {/* Spool Cross-Section Visual Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between font-mono text-[10px] text-white/70">
                      <span>Cama Nylon ({100 - backingResult.braidPct}%)</span>
                      <span>Trenzado PE ({backingResult.braidPct}%)</span>
                    </div>
                    <div className="mt-1 flex h-3.5 overflow-hidden rounded-full bg-white/15">
                      <div
                        className="bg-slate-400 transition-all"
                        style={{ width: `${100 - backingResult.braidPct}%` }}
                      />
                      <div
                        className="bg-[#b8e635] transition-all"
                        style={{ width: `${backingResult.braidPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 border-t border-white/15 pt-4">
                <p className="mb-2 text-xs text-white/80">
                  Nudo al eje: <strong>Arbor Knot</strong> · Unión relleno-trenzado:{" "}
                  <strong>Uni-to-Uni (6+8 vueltas)</strong> o <strong>Albright</strong>.
                </p>
                <AmazonButton
                  queryES="Piscifun Speed X bobinador hilo carrete pesca"
                  queryUS="Piscifun Speed X fishing line spooler"
                  label="Ver bobinadora sin torsión en Amazon"
                  cluster="hilos-y-lineas-de-pesca"
                  productTitle="Piscifun Speed X Line Spooler"
                  compact
                />
              </div>
            </div>
          </div>
        )}

        {tab === "converter" && (
          <div className="space-y-6">
            <div className="grid items-center gap-5 rounded-2xl border border-[#e2ebf1] bg-[#f8fbfd] p-5 md:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="conv-mm" className="text-xs font-bold text-[#071b2c]">
                    Ajusta diámetro en milímetros (mm)
                  </label>
                  <span className="rounded-lg bg-[#071b2c] px-2.5 py-1 font-mono text-sm font-extrabold text-[#b8e635]">
                    {convMm.toFixed(2)} mm
                  </span>
                </div>
                <input
                  id="conv-mm"
                  type="range"
                  min="0.08"
                  max="0.50"
                  step="0.01"
                  value={convMm}
                  onChange={(e) => setConvMm(parseFloat(e.target.value))}
                  className="mt-3 w-full accent-[#0088b8]"
                />
                <p className="mt-2 text-xs text-[#4b5e6d]">
                  La numeración japonesa <strong>PE (#)</strong> mide masa lineal constante; en
                  trenzado de calidad equivale aproximadamente a{" "}
                  <code>d(mm) ≈ 0,165 × √PE</code>.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#071b2c] p-3 text-white">
                  <p className="font-mono text-[10px] uppercase text-[#b8e635]">PE Japonés</p>
                  <p className="mt-1 font-display text-xl font-extrabold">#{convertedPe.pe}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="font-mono text-[10px] uppercase text-slate-500">Trenzado</p>
                  <p className="mt-1 font-display text-base font-extrabold text-[#071b2c]">
                    ~{convertedPe.approxBraidLb} lb
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">({convertedPe.approxBraidKg} kg)</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="font-mono text-[10px] uppercase text-slate-500">Mono / FC</p>
                  <p className="mt-1 font-display text-base font-extrabold text-[#071b2c]">
                    ~{convertedPe.approxMonoLb} lb
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">({convertedPe.approxMonoKg} kg)</p>
                </div>
              </div>
            </div>

            <div className="spec-table-wrap">
              <table className="spec-table">
                <thead>
                  <tr>
                    <th>PE Japonés</th>
                    <th>Diámetro Orientativo</th>
                    <th>Resistencia (lb)</th>
                    <th>Resistencia (kg)</th>
                    <th>Uso Principal</th>
                  </tr>
                </thead>
                <tbody>
                  {PE_TABLE.map((row) => (
                    <tr key={row.pe}>
                      <td className="font-mono font-bold text-[#071b2c]">{row.pe}</td>
                      <td className="font-mono">{row.mm}</td>
                      <td className="font-mono">{row.lb}</td>
                      <td className="font-mono">{row.kg}</td>
                      <td>{row.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
