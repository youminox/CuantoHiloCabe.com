import type { Metadata } from "next";
import { LAUNCH_DATE_ISO, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_DOMAIN}`,
  description: `Política de privacidad y tratamiento de datos personales de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
  robots: { index: true, follow: true },
};

export default function PoliticaPrivacidadPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-[#dbe4ea] bg-white p-6 text-sm leading-relaxed text-[#1f3342] shadow-sm sm:p-10">
        <span className="eyebrow">Protección de Datos</span>
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c]">
          Política de Privacidad — {SITE_DOMAIN}
        </h1>
        <p className="font-mono text-xs text-slate-500">Última actualización: {LAUNCH_DATE_ISO}</p>

        <p>
          La presente Política de Privacidad regula el tratamiento de la información recopilada a
          través del sitio web <strong>{SITE_DOMAIN}</strong>, perteneciente a{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciliado en <strong>{LEGAL_OWNER.address}</strong>,
          con correo electrónico de contacto{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#00668c] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          1. Datos que recopilamos
        </h2>
        <p>
          Puedes utilizar nuestra calculadora interactiva de capacidad de hilo y consultar todas las
          guías de pesca sin registrarte ni proporcionar datos personales identificativos. Únicamente
          procesamos:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Consultas en el Chat Online:</strong> Los mensajes que envíes voluntariamente al
            asistente técnico se almacenan de forma asociada a un identificador anónimo de sesión en
            nuestro servidor (Supabase) para responder tus dudas y mejorar la calidad de las guías.
            No introduzcas datos personales sensibles, bancarios ni contraseñas en el chat.
          </li>
          <li>
            <strong>Preferencias locales del navegador:</strong> Detección local de zona horaria e
            idioma para mostrarte enlaces apropiados de <code>Amazon.es</code> o{" "}
            <code>Amazon.com</code>.
          </li>
          <li>
            <strong>Publicidad y analítica de terceros:</strong> Utilizamos Google AdSense para
            mostrar anuncios. Google y sus socios pueden emplear cookies para personalizar anuncios
            según tus visitas previas. Puedes gestionar tus preferencias en la configuración de
            anuncios de Google.
          </li>
        </ul>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          2. Enlaces de afiliados a Amazon
        </h2>
        <p>
          Al hacer clic en un enlace comercial hacia Amazon España o Amazon Estados Unidos, el
          navegador te redirige a los dominios oficiales de Amazon, donde aplica su propia Política
          de Privacidad y Cookies.
        </p>

        <h2 className="font-display text-xl font-extrabold text-[#071b2c]">
          3. Derechos del usuario
        </h2>
        <p>
          Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por
          correo electrónico o mediante nuestro chat escribiendo a{" "}
          <strong>{LEGAL_OWNER.email}</strong>.
        </p>
      </div>
    </div>
  );
}
