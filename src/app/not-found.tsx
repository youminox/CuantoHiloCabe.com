import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#e05328]">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#071b2c] sm:text-4xl">
        No encontramos esa guía de pesca
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-[#4b5e6d]">
        La página que buscas puede haber cambiado de ubicación o aún no estar disponible. Usa nuestra
        calculadora de capacidad de hilo o explora el directorio completo de guías.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#071b2c] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#0b253c]"
        >
          Volver al Inicio
        </Link>
        <Link
          href="/calculadora/"
          className="rounded-full bg-[#e05328] px-6 py-3 font-display text-sm font-bold text-white hover:bg-[#b83d19]"
        >
          Abrir Calculadora de Hilo
        </Link>
      </div>
    </div>
  );
}
