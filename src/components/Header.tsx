"use client";

import Link from "next/link";
import { useState } from "react";
import { CLUSTERS, SITE_DOMAIN } from "@/lib/site";
import { openChat } from "@/lib/chat-constants";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071b2c]/95 text-white backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0088b8] to-[#0b253c] ring-1 ring-white/20 text-base">
            🎣
          </span>
          <span>
            Cuanto<span className="text-[#b8e635]">HiloCabe</span>
            <span className="text-xs font-semibold text-white/60">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-white/85 lg:flex" aria-label="Navegación principal">
          <Link href="/calculadora/" className="transition-colors hover:text-[#b8e635]">
            Calculadora de Hilo
          </Link>
          <Link href="/hilos-y-lineas-de-pesca/" className="transition-colors hover:text-[#b8e635]">
            Hilos y Líneas
          </Link>
          <Link href="/carretes-de-pesca/" className="transition-colors hover:text-[#b8e635]">
            Carretes
          </Link>
          <Link href="/canas-de-pesca/" className="transition-colors hover:text-[#b8e635]">
            Cañas
          </Link>
          <Link href="/senuelos-de-pesca/" className="transition-colors hover:text-[#b8e635]">
            Señuelos
          </Link>
          <Link href="/detectores-de-peces-y-sondas/" className="transition-colors hover:text-[#b8e635]">
            Sondas
          </Link>
          <Link href="/guias/" className="transition-colors hover:text-[#b8e635]">
            Todas las Guías
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openChat()}
            data-magnetic
            className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20 sm:inline-flex"
          >
            <span>💬</span> Asesor Pesca IA
          </button>
          <Link
            href="/calculadora/"
            data-magnetic
            className="shine rounded-full bg-[#e05328] px-4 py-2 font-display text-xs font-bold text-white shadow-sm transition hover:bg-[#b83d19]"
          >
            Calcular Hilo
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Abrir menú de navegación"
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#061523] px-4 py-4 lg:hidden">
          <div className="grid gap-2 text-sm">
            <Link
              href="/calculadora/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg bg-[#0b253c] px-3 py-2 font-bold text-[#b8e635]"
            >
              🧮 Calculadora de Capacidad de Hilo y Backing
            </Link>
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/${c.id}/`}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-white/85 hover:bg-white/5"
              >
                {c.icon} {c.shortName}
              </Link>
            ))}
            <Link
              href="/guias/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-white/85 hover:bg-white/5"
            >
              📚 Todas las Guías de {SITE_DOMAIN}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
