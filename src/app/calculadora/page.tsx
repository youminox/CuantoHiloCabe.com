import type { Metadata } from "next";
import Link from "next/link";
import LineCapacityCalculator from "@/components/LineCapacityCalculator";
import LineMaterialMatrix from "@/components/LineMaterialMatrix";
import AmazonProductCard from "@/components/AmazonProductCard";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Hilo de Pesca y Backing (Metros, Yardas y PE)`,
  description:
    "Calcula cuántos metros de hilo monofilamento, fluorocarbono o trenzado PE caben en cualquier carrete Shimano, Daiwa o Penn, más el relleno exacto de cama de nylon.",
  alternates: {
    canonical: `${SITE_URL}/calculadora/`,
  },
  robots: { index: true, follow: true },
};

export default function CalculadoraPage() {
  return (
    <div>
      <section className="hero-nautical py-12 text-white">
        <div className="hero-grid" aria-hidden="true" />
        <div className="wrap relative z-10">
          <nav aria-label="Migas de pan" className="mb-3 flex items-center gap-2 text-xs text-white/70">
            <Link href="/" className="hover:text-[#b8e635]">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-white">Calculadora de Hilo y Backing</span>
          </nav>
          <h1 className="font-display text-3xl font-extrabold sm:text-5xl">
            Calculadora de Capacidad de Hilo de Pesca y Cama de Nylon
          </h1>
          <p className="mt-3 max-w-3xl text-base text-white/80">
            Calcula al milímetro cuántos metros o yardas de monofilamento, fluorocarbono o trenzado
            PE 4x/8x admite tu bobina, cuántas vueltas de relleno necesitas y convierte entre mm, PE
            japonés y libras.
          </p>
        </div>
      </section>

      <div className="wrap space-y-12 py-10 sm:py-14">
        <LineCapacityCalculator />
        <LineMaterialMatrix />

        <div className="grid gap-6 lg:grid-cols-2">
          <AmazonProductCard
            product={FEATURED_AMAZON_CATALOG["hilos-y-lineas-de-pesca"]}
            cluster="hilos-y-lineas-de-pesca"
          />
          <AmazonProductCard
            product={FEATURED_AMAZON_CATALOG["carretes-de-pesca"]}
            cluster="carretes-de-pesca"
          />
        </div>

        <section className="rounded-3xl border border-[#dbe4ea] bg-white p-6 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
            Cómo funciona la fórmula de capacidad de bobina de {SITE_DOMAIN}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5e6d]">
            El volumen disponible dentro de la garganta de una bobina es proporcional al cuadrado del
            diámetro del hilo multiplicado por su longitud. Por eso, si tu carrete indica una capacidad
            de fábrica de <code>0,30 mm / 180 m</code> y decides cambiar a un trenzado de{" "}
            <code>0,16 mm</code>, el área de sección de cada espira se reduce casi 3,5 veces. Nuestra
            calculadora aplica además un factor empírico de empaquetamiento (<code>0.90×</code> en
            trenzado 4x y <code>0.94×</code> en 8x/9x) y descuenta un 6% de seguridad para dejar el
            margen ideal de 1,5–2 mm hasta el borde del labio.
          </p>
        </section>
      </div>
    </div>
  );
}
