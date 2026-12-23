export const SITE_DOMAIN = "CuantoHiloCabe.com";
export const SITE_NAME = "CuantoHiloCabe";
export const SITE_URL = "https://cuantohilocabe.com";
export const SITE_TAGLINE =
  "Calculadora de Capacidad de Hilo en Carrete, Backing y Guías de Pesca Deportiva";
export const LAUNCH_DATE_ISO = "2026-12-22";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
};

export interface ClusterConfig {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  icon: string;
  description: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterConfig[] = [
  {
    id: "hilos-y-lineas-de-pesca",
    name: "Hilos, Trenzados, Fluorocarbono y Bobinado",
    shortName: "Hilos y Líneas",
    badge: "Trenzado PE · Fluorocarbono · Nylon",
    icon: "🧵",
    description:
      "Análisis de hilos trenzados 4x/8x/9x, fluorocarbono 100%, monofilamento, bobinadoras, nudos FG/Albright y cálculo exacto de capacidad de carrete.",
    intro:
      "Elegir el diámetro y material exacto de línea —monofilamento de nylon, fluorocarbono 100% o trenzado PE multifilamento— decide cuántos metros caben en tu bobina, la distancia de lance y la resistencia real en combate. Aquí comparamos líneas líderes en Amazon como PowerPro, Daiwa J-Braid, Shimano Kairiki, Seaguar, Berkley y Sufix junto con guías de bobinado, relleno (backing) y nudos de unión.",
    seoTitle: "Hilos de Pesca: Trenzado, Fluorocarbono y Monofilamento | CuantoHiloCabe.com",
    seoDescription:
      "Comparativas y guías técnicas de hilos de pesca trenzados, fluorocarbono y nylon en Amazon (PowerPro, Daiwa J-Braid, Seaguar, Berkley) y cálculo de bobina.",
  },
  {
    id: "carretes-de-pesca",
    name: "Carretes de Pesca (Spinning, Surfcasting y Baitcasting)",
    shortName: "Carretes de Pesca",
    badge: "Spinning · Surfcasting · Baitcasting",
    icon: "⚙️",
    description:
      "Reseñas y rankings de carretes Shimano, Daiwa, Penn, Abu Garcia y Okuma con tablas reales de capacidad de hilo, freno, sellado contra salitre y mantenimiento.",
    intro:
      "Cada tamaño de carrete (1000, 2500, 4000, 8000 o 14000 surfcasting) responde a una capacidad de bobina, freno y resistencia a la corrosión distintas. Evaluamos los modelos más fiables en Amazon —Shimano FX, Sienna, Sedona, Nasci, Stradic y Ultegra; Daiwa Crossfire, Ninja LT, Fuego LT y BG; Penn Pursuit IV, Battle IV y Spinfisher VII— junto con guías de ajuste de freno y engrase.",
    seoTitle: "Carretes de Pesca Shimano, Daiwa, Penn y Abu Garcia | CuantoHiloCabe.com",
    seoDescription:
      "Análisis y comparativas de carretes de spinning, surfcasting, baitcasting y mar en Amazon con capacidades reales de hilo y guías de mantenimiento.",
  },
  {
    id: "canas-de-pesca",
    name: "Cañas de Pesca y Combos por Modalidad",
    shortName: "Cañas y Combos",
    badge: "Spinning · Surfcasting · Rockfishing",
    icon: "🎣",
    description:
      "Comparativas de cañas de carbono, fibra y telescópicas (Ugly Stik, Shimano, Daiwa, Penn, Abu Garcia), acciones de lance, anillas Fuji y combos equilibrados.",
    intro:
      "Equilibrar la potencia y acción de tu caña con el tamaño del carrete y el diámetro del sedal evita roturas en el lance y mejora la sensibilidad en cada picada. Reunimos análisis de cañas Ugly Stik GX2, Shimano FX/Catana/Vengeance, Daiwa Ninja X y equipos de surfcasting, rockfishing, eging y viaje disponibles en Amazon España y USA/LatAm.",
    seoTitle: "Cañas de Pesca y Combos: Spinning, Surfcasting y Viaje | CuantoHiloCabe.com",
    seoDescription:
      "Rankings y análisis técnicos de cañas de pesca Shimano, Daiwa, Ugly Stik, Penn y Abu Garcia en Amazon más guías de acción, punteras y anillas.",
  },
  {
    id: "senuelos-de-pesca",
    name: "Señuelos, Vinilos, Jigs y Eging",
    shortName: "Señuelos y Eging",
    badge: "Minnows · Vinilos · Jibioneras",
    icon: "🐟",
    description:
      "Guías y rankings de señuelos duros, paseantes de superficie, vinilos antienganches, jigs metálicos y jibioneras de Rapala, Yo-Zuri, Fiiish, Mepps y Savage Gear.",
    intro:
      "Desde minnows clásicos como Rapala Original Floating y X-Rap hasta vinilos Fiiish Black Minnow, paseantes topwater, jigs de shore jigging y pajaritos de eging para calamar y sepia, cada señuelo exige un grosor de bajo de fluorocarbono y una acción de recogida precisa. Aquí comparamos los artificiales con mejor tasa de capturas en agua dulce y mar.",
    seoTitle: "Señuelos de Pesca: Minnows, Vinilos, Jigs y Eging | CuantoHiloCabe.com",
    seoDescription:
      "Mejores señuelos de spinning, black bass, trucha y eging en Amazon (Rapala, Yo-Zuri, Fiiish, Savage Gear, Mepps) con técnicas de recogida y colores.",
  },
  {
    id: "anzuelos-y-terminales",
    name: "Anzuelos, Plomos y Terminales de Montaje",
    shortName: "Anzuelos y Montajes",
    badge: "Owner · Gamakatsu · Mustad · BKK",
    icon: "🪝",
    description:
      "Comparativas de anzuelos simples, circulares, triples y offset EWG, cabezas plomadas, emerillones, plomos y montajes Texas, Carolina, Drop Shot y Surfcasting.",
    intro:
      "El punto más crítico de todo el equipo es el contacto directo con el pez: un anzuelo mal afilado o un emerillón de baja carga arruinan una jornada entera. Analizamos las gamas de Owner, Gamakatsu, Mustad UltraPoint, BKK y VMC en Amazon, además de explicar la numeración de anzuelos y los montajes paso a paso para río, embalse y costa.",
    seoTitle: "Anzuelos de Pesca, Plomos y Montajes Terminales | CuantoHiloCabe.com",
    seoDescription:
      "Guía de compra de anzuelos Owner, Gamakatsu, Mustad y BKK en Amazon, cabezas plomadas, grapas rápidas y tutoriales de montajes paso a paso.",
  },
  {
    id: "detectores-de-peces-y-sondas",
    name: "Detectores de Peces y Sondas GPS/CHIRP",
    shortName: "Sondas y Detectores",
    badge: "Garmin · Deeper · Lowrance · Lucky",
    icon: "📡",
    description:
      "Reseñas de sondas lanzables Wi-Fi para orilla y pato, equipos CHIRP/ClearVü con GPS para kayak y barco, interpretación de arcos de peces y soportes.",
    intro:
      "Localizar estructuras sumergidas, cambios de profundidad, termoclinas y bancos de pasto ahorra horas de lances al vacío. Comparamos las sondas más vendidas en Amazon —Garmin Striker Vivid 4cv/5cv/7sv, Garmin Striker Cast, Deeper PRO+ 2, Deeper CHIRP+ 2, Lowrance Eagle y Lucky— y explicamos cómo interpretar sus pantallas y qué trenzado usar al lanzar sondas portátiles.",
    seoTitle: "Detectores de Peces y Sondas de Pesca Garmin y Deeper | CuantoHiloCabe.com",
    seoDescription:
      "Comparativa de sondas de pesca portátiles lanzables y equipos GPS/CHIRP en Amazon (Garmin Striker Vivid, Deeper PRO+ 2, CHIRP+ 2, Lowrance y Lucky).",
  },
  {
    id: "mochilas-y-accesorios-de-pesca",
    name: "Mochilas, Cajas, Alicates y Accesorios",
    shortName: "Mochilas y Accesorios",
    badge: "Plano · Piscifun · KastKing · Rapala",
    icon: "🎒",
    description:
      "Rankings de mochilas portacañas, cajas estancas 3600/3700, alicates anticorrosión, básculas digitales, sacaderas engomadas, gafas polarizadas y vadeadores.",
    intro:
      "Un buen sistema de organización protege tus señuelos contra el óxido, mantiene accesibles los alicates de anillas y corta-trenzados, y facilita desplazarte ligero por espigones, playas o ríos. Evaluamos mochilas Piscifun y KastKing, cajas Plano StowAway y Meiho, básculas Rapala y accesorios esenciales con alta durabilidad real.",
    seoTitle: "Mochilas, Cajas, Alicates y Accesorios de Pesca | CuantoHiloCabe.com",
    seoDescription:
      "Mejores mochilas de pesca, cajas Plano 3600/3700, alicates anticorrosión, básculas digitales, sacaderas engomadas y gafas polarizadas en Amazon.",
  },
];

export function getClusterById(id: string): ClusterConfig | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
