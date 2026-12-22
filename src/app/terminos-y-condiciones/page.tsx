import type { Metadata } from "next";
import { LAUNCH_DATE_ISO, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso | ${SITE_DOMAIN}`,
  description: `Condiciones de uso, propiedad intelectual y limitación de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
  robots: { index: true, follow: true },
};

export default function TerminosCondicionesPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-[#dbe4ea] bg-white p-6 text-sm leading-relaxed text-[#1f3342] shadow-sm sm:p-10">
        <span className="eyebrow">Condiciones Generales</span>
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c]">
          Términos y Condiciones — {SITE_DOMAIN}
        </h1>
        <p className="font-mono text-xs text-slate-500">Última actualización: {LAUNCH_DATE_ISO}</p>

        <p>
          El acceso y uso del portal <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <strong>{LEGAL_OWNER.name}</strong> (domiciliado en <strong>{LEGAL_OWNER.address}</strong>,
          correo <strong>{LEGAL_OWNER.email}</strong>), implica la aceptación plena de los presentes
          Términos y Condiciones.
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          1. Finalidad informativa y estimaciones de la calculadora
        </h2>
        <p>
          Las calculadoras de capacidad de hilo en carrete, relleno de cama de nylon (backing) y
          conversión de calibres PE/mm/lb proporcionan estimaciones técnicas basadas en fórmulas
          geométricas y factores medios de empaquetamiento. La capacidad real puede variar
          ligeramente según la tensión aplicada durante el bobinado y las tolerancias reales de
          diámetro de cada fabricante.
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          2. Precios y disponibilidad en Amazon
        </h2>
        <p>
          {SITE_DOMAIN} no vende productos directamente ni procesa pagos. Los precios, ofertas,
          stock, garantías y envíos de todos los productos recomendados dependen exclusivamente de
          Amazon y sus vendedores en el momento de la compra.
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          3. Propiedad intelectual y uso responsable
        </h2>
        <p>
          Todos los textos, tablas comparativas, código de la calculadora y diseño visual de{" "}
          {SITE_DOMAIN} están protegidos por derechos de autor. Queda prohibida la reproducción
          masiva o raspado automatizado sin autorización escrita de {LEGAL_OWNER.name}. Asimismo, el
          usuario se compromete a respetar las normativas locales de licencias, tallas mínimas y
          vedas de pesca deportiva en su país o comunidad autónoma.
        </p>
      </div>
    </div>
  );
}
