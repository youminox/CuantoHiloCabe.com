import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#071b2c] text-white/80">
      <div className="wrap py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-display text-xl font-extrabold text-white">
              Cuanto<span className="text-[#b8e635]">HiloCabe</span>.com
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Guía técnica en español de pesca deportiva para España y Latinoamérica: calculadora de
              capacidad de hilo y cama de nylon (backing), equivalencias PE/mm/lb y comparativas
              independientes de equipos reales en Amazon.
            </p>
            <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/65">
              En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que
              cumplen los requisitos aplicables sin coste extra para ti.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Categorías Principales
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {CLUSTERS.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link href={`/${c.id}/`} className="transition hover:text-[#b8e635]">
                    {c.icon} {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Equipamiento y Herramientas
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {CLUSTERS.slice(4).map((c) => (
                <li key={c.id}>
                  <Link href={`/${c.id}/`} className="transition hover:text-[#b8e635]">
                    {c.icon} {c.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/calculadora/" className="font-semibold text-[#b8e635] hover:underline">
                  🧮 Calculadora de Hilo y Backing
                </Link>
              </li>
              <li>
                <Link href="/guias/" className="transition hover:text-[#b8e635]">
                  📚 Directorio de Guías
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Confianza y Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/sobre-nosotros/" className="transition hover:text-[#b8e635]">
                  Sobre Nosotros y Metodología
                </Link>
              </li>
              <li>
                <Link href="/aviso-de-afiliados/" className="transition hover:text-[#b8e635]">
                  Aviso de Afiliados de Amazon
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="transition hover:text-[#b8e635]">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="transition hover:text-[#b8e635]">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/carlos-eden-lingan-borja/" className="transition hover:text-[#b8e635]">
                  Titular y Dirección Editorial
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="transition hover:text-[#b8e635]">
                  Aviso Legal y Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_DOMAIN}. Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-[#b8e635] underline-offset-4 hover:text-[#b8e635]"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>Amazon.es (España) · Amazon.com (USA y Latinoamérica)</p>
        </div>
      </div>
    </footer>
  );
}
