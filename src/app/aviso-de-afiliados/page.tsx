import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_DOMAIN}`,
  description: `Declaración oficial de participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
  robots: { index: true, follow: true },
};

export default function AvisoAfiliadosPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-[#dbe4ea] bg-white p-6 text-sm leading-relaxed text-[#1f3342] shadow-sm sm:p-10">
        <span className="eyebrow">Transparencia Comercial</span>
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c]">
          Aviso de Afiliados de Amazon — {SITE_DOMAIN}
        </h1>

        <div className="rounded-2xl border-l-4 border-[#0088b8] bg-[#eef7fb] p-4 font-semibold text-[#071b2c]">
          En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas
          que cumplen los requisitos aplicables.
        </div>

        <p>
          <strong>{SITE_DOMAIN}</strong>, operado por <strong>{LEGAL_OWNER.name}</strong> (domiciliado
          en <strong>{LEGAL_OWNER.address}</strong>, correo{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#00668c] underline">
            {LEGAL_OWNER.email}
          </a>
          ), participa en el Programa de Afiliados de Amazon EU (<code>Amazon.es</code>) y en el
          Programa de Afiliados de Amazon Services LLC (<code>Amazon.com</code> para Estados Unidos
          y Latinoamérica).
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          ¿Tiene algún coste extra para ti?
        </h2>
        <p>
          <strong>No.</strong> El precio del producto en Amazon es exactamente el mismo accedas desde
          nuestros enlaces o directamente desde la tienda. Todos nuestros enlaces comerciales están
          marcados técnicamente con el atributo <code>rel=&quot;nofollow sponsored&quot;</code> en
          cumplimiento de las políticas de Google y Amazon.
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          Criterio de selección independiente
        </h2>
        <p>
          Recomendamos exclusivamente carretes, cañas, hilos, señuelos, anzuelos, sondas y
          accesorios de fabricantes reconocidos y modelos con trayectoria contrastada. Las comisiones
          de afiliación y los anuncios de Google AdSense permiten mantener gratuitas nuestras
          calculadoras y guías de pesca deportiva.
        </p>
      </div>
    </div>
  );
}
