import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_DOMAIN}`,
  description:
    "Conoce al equipo editorial de CuantoHiloCabe.com y nuestra metodología para calcular capacidades de carrete y evaluar hilos, cañas, carretes y sondas de pesca en Amazon.",
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
  robots: { index: true, follow: true },
};

export default function SobreNosotrosPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#dbe4ea] bg-white p-6 shadow-sm sm:p-10">
        <span className="eyebrow">Transparencia y Autoría E-E-A-T</span>
        <h1 className="font-display text-3xl font-extrabold text-[#071b2c] sm:text-4xl">
          Sobre {SITE_DOMAIN} y Cómo Evaluamos los Equipos de Pesca
        </h1>

        <p className="text-sm leading-relaxed text-[#1f3342]">
          <strong>{SITE_DOMAIN}</strong> nace con una misión práctica para pescadores deportivos de
          España y Latinoamérica: resolver con rigor matemático cuánto hilo cabe realmente en
          cualquier carrete al cambiar de diámetro o de tipo de línea (monofilamento, fluorocarbono
          100% y trenzado PE 4x/8x/9x), cuánta cama de nylon (<em>backing</em>) añadir debajo para
          evitar pelucas, y qué equipamiento real disponible en Amazon ofrece el mejor equilibrio
          técnico según modalidad y presupuesto.
        </p>

        <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
          Cómo Investigamos y Evaluamos los Productos
        </h2>
        <ul className="space-y-2.5 text-sm leading-relaxed text-[#1f3342]">
          <li>
            <strong>1. Fichas técnicas verificadas de fabricante:</strong> Contrastamos capacidades
            de bobina oficiales (mm/m, lb/yd y PE/#), ratios de recogida, centímetros por vuelta
            (TMV), freno máximo real (kg) y sellado anticorrosión de Shimano, Daiwa, Penn, Abu
            Garcia, Okuma, PowerPro, Seaguar, Berkley, Rapala, Owner, Gamakatsu, Garmin y Deeper.
          </li>
          <li>
            <strong>2. Equivalencia real de diámetros y materiales:</strong> En lugar de repetir
            cifras optimistas de marketing, aplicamos factores reales de empaquetamiento para
            trenzados de 4 y 8 hebras y dejamos siempre el margen de seguridad de 1,5–2 mm respecto
            al labio de la bobina.
          </li>
          <li>
            <strong>3. Cobertura unificada España y Latinoamérica:</strong> Redactamos cada guía
            integrando nomenclatura en milímetros/kilos y libras/yardas, señalando compatibilidad
            para especies costeras y continentales (lubina/robalo, dorada, black bass, trucha,
            lucio, calamar/eging, corvina y dorado).
          </li>
          <li>
            <strong>4. Independencia editorial:</strong> Participamos en el Programa de Afiliados de
            Amazon (<code>Amazon.es</code> y <code>Amazon.com</code>), lo que financia el
            mantenimiento gratuito de la calculadora y las guías sin que ninguna marca pague por
            modificar nuestros veredictos o puntos débiles.
          </li>
        </ul>

        <h2 className="font-display text-2xl font-extrabold text-[#071b2c]">
          Titularidad y Contacto
        </h2>
        <p className="text-sm leading-relaxed text-[#1f3342]">
          El sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciliado en <strong>{LEGAL_OWNER.address}</strong>.
          Para correcciones técnicas, sugerencias de modelos de carretes o consultas editoriales,
          escríbenos a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#00668c] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>

        <div className="pt-4">
          <Link
            href="/calculadora/"
            className="inline-flex rounded-full bg-[#e05328] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#b83d19]"
          >
            Probar la Calculadora de Capacidad de Hilo →
          </Link>
        </div>
      </div>
    </div>
  );
}
