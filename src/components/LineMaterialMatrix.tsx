"use client";

import { useState } from "react";

const MATERIALS = [
  {
    id: "mono",
    name: "Monofilamento de Nylon",
    short: "Monofilamento",
    factor: "1.00× (referencia)",
    stretch: "Alta (18–25%)",
    visibility: "Media-Baja",
    abrasion: "Buena",
    memory: "Media-Alta (se riza con el tiempo)",
    bestFor: "Principiantes, surfcasting de playa, carpfishing, trucha en corriente y cama de relleno (backing).",
    pros: [
      "Absorbe cabezazos bruscos evitando desgarros en peces de boca blanda.",
      "Muy económico por metro y fácil de anudar (Clinch Mejorado, Palomar).",
      "Imprescindible como relleno base para que el trenzado no patine en la bobina.",
    ],
    models: "Berkley Trilene Big Game · Shimano Technium · Sufix XL Strong",
  },
  {
    id: "fluoro",
    name: "Fluorocarbono 100%",
    short: "Fluorocarbono",
    factor: "0.98× (ligeramente rígido)",
    stretch: "Baja-Media (10–14%)",
    visibility: "Muy Baja (índice refracción cercano al agua)",
    abrasion: "Excelente contra rocas, dientes y mejillones",
    memory: "Alta en diámetros > 0,30 mm",
    bestFor: "Bajos de línea (líderes) invisibles en aguas claras, pesca entre rocas y línea principal en baitcasting.",
    pros: [
      "Mayor densidad que el agua: se hunde más rápido que el nylon y mantiene el señuelo en su capa.",
      "Resiste roces con piedras y estructuras donde un trenzado se cortaría al instante.",
      "No absorbe agua ni pierde resistencia tras horas de exposición al sol UV.",
    ],
    models: "Seaguar InvizX · Seaguar Red Label · Seaguar FXR · Berkley Vanish",
  },
  {
    id: "braid4",
    name: "Trenzado PE 4 Hebras",
    short: "Trenzado 4x",
    factor: "0.90× (perfil más áspero)",
    stretch: "Casi nula (< 2%)",
    visibility: "Alta (requiere bajo de fluorocarbono)",
    abrasion: "Muy alta entre trenzados",
    memory: "Nula (sin rizos)",
    bestFor: "Baitcasting en coberturas densas, vegetación sumergida, rocas, pesca pesada de mar y grandes depredadores.",
    pros: [
      "Fibras más gruesas individualmente: aguanta mejor el roce y corta algas o hierbas.",
      "Diámetro hasta un 50% menor a igual resistencia que un nylon tradicional.",
      "Transmisión inmediata de la picada a grandes distancias.",
    ],
    models: "PowerPro Spectra Original · Daiwa J-Braid X4 · Sufix Fuse",
  },
  {
    id: "braid8",
    name: "Trenzado PE 8 / 9 Hebras",
    short: "Trenzado 8x / 9x",
    factor: "0.94× (tejido redondo compacto)",
    stretch: "Casi nula (< 2%)",
    visibility: "Alta (combinar con bajo FC)",
    abrasion: "Media-Alta (más sensible al corte lateral)",
    memory: "Nula",
    bestFor: "Spinning de lance largo, rockfishing, eging (calamar), shore jigging y pesca embarcada profunda.",
    pros: [
      "Perfil redondo ultrasilencioso al pasar por las anillas Fuji, ganando metros en cada lance.",
      "Bobinado compacto que permite meter más metros útiles en carretes pequeños.",
      "Menor resistencia al viento lateral y a la deriva por corriente marina.",
    ],
    models: "Daiwa J-Braid Grand X8 · PowerPro Super 8 Slick V2 · Shimano Kairiki 8 · Sufix 832 · Berkley X9",
  },
];

export default function LineMaterialMatrix() {
  const [selected, setSelected] = useState(MATERIALS[3].id);
  const current = MATERIALS.find((m) => m.id === selected) || MATERIALS[0];

  return (
    <div className="rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Ingeniería de Líneas de Pesca</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#071b2c] sm:text-3xl">
            Monofilamento vs Fluorocarbono vs Trenzado 4x y 8x
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {MATERIALS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m.id)}
              className={`cursor-pointer rounded-full px-3.5 py-2 font-display text-xs font-bold transition ${
                selected === m.id
                  ? "bg-[#071b2c] text-[#b8e635] shadow-sm"
                  : "border border-slate-200 bg-[#f6f5f0] text-[#0f1d28] hover:border-[#0088b8]"
              }`}
            >
              {m.short}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-[#e3ecf2] bg-[#f8fbfd] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-[#071b2c]">{current.name}</h3>
            <span className="rounded-lg bg-[#0088b8]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#00668c]">
              Factor bobinado: {current.factor}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5e6d]">
            <strong className="text-[#071b2c]">Ideal para:</strong> {current.bestFor}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[#1b3142]">
            {current.pros.map((p) => (
              <li key={p} className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-[#e05328]">→</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-white px-3.5 py-2.5 font-mono text-xs text-[#071b2c] border border-slate-200">
            Modelos de referencia: <strong>{current.models}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Elasticidad</p>
            <p className="mt-1.5 font-display text-base font-extrabold text-[#071b2c]">{current.stretch}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Visibilidad</p>
            <p className="mt-1.5 font-display text-base font-extrabold text-[#071b2c]">{current.visibility}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Abrasión</p>
            <p className="mt-1.5 font-display text-base font-extrabold text-[#071b2c]">{current.abrasion}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Memoria</p>
            <p className="mt-1.5 font-display text-base font-extrabold text-[#071b2c]">{current.memory}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
