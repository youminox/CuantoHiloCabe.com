import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto | ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular de ${SITE_DOMAIN} (${LEGAL_OWNER.name}) y vías oficiales de contacto.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
  robots: { index: true, follow: true },
};

export default function AvisoLegalPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-[#dbe4ea] bg-white p-6 text-sm leading-relaxed text-[#1f3342] shadow-sm sm:p-10">
        <span className="eyebrow">Información Legal</span>
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c]">
          Aviso Legal y Contacto — {SITE_DOMAIN}
        </h1>

        <p>
          En cumplimiento de la normativa aplicable sobre servicios de la sociedad de la información
          y comercio electrónico, se informa que el presente sitio web{" "}
          <strong>{SITE_DOMAIN}</strong> es titularidad de:
        </p>

        <div className="rounded-2xl border border-[#dbe4ea] bg-[#f8fbfd] p-5 space-y-2">
          <p>
            <strong>Titular:</strong> {LEGAL_OWNER.name}
          </p>
          <p>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </p>
          <p>
            <strong>Correo electrónico de contacto:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#00668c] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
          <p>
            <strong>Dominio oficial:</strong> {SITE_URL}
          </p>
        </div>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          Contacto Directo
        </h2>
        <p>
          Si detectas algún error técnico en nuestras tablas de capacidades de carretes, deseas
          sugerir el análisis de un modelo concreto disponible en Amazon o tienes cualquier consulta
          legal o comercial sobre {SITE_DOMAIN}, puedes escribirnos directamente a{" "}
          <strong>{LEGAL_OWNER.email}</strong>.
        </p>
      </div>
    </div>
  );
}
