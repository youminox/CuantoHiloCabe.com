export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";
export const AMAZON_REGION_EVENT = "chc-amazon-region-change";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate URL with automatic region support:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  product: Pick<AmazonProductRecommendation, "asinES" | "asinUS" | "queryES" | "queryUS">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(product.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(product.queryUS)}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the visitor is in Spain/Europe or Americas/Latam
 * based on browser timezone and locale.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export const FEATURED_AMAZON_CATALOG: Record<string, AmazonProductRecommendation> = {
  "hilos-y-lineas-de-pesca": {
    id: "daiwa-j-braid-grand-x8",
    badge: "🧵 Trenzado 8 Hebras de Referencia",
    title: "Daiwa J-Braid Grand X8 / PowerPro Super 8 Slick V2 — Bobinas 135 m y 300 m",
    subtitle:
      "Fibras IZANAS trenzadas en 8 hebras de perfil redondo que reducen el rozamiento en las anillas, aumentan la distancia de lance y mejoran el bobinado uniforme.",
    features: [
      "Perfil redondo ultrasuave ideal para carretes de spinning de tamaño 2500 a 5000",
      "Alta resistencia lineal con diámetro fino (PE #0.8 a #3.0 / 0,10 a 0,28 mm)",
      "Excelente resistencia a la abrasión en agua dulce y salada sin perder flexibilidad",
    ],
    queryES: "Daiwa J-Braid Grand X8 hilo trenzado pesca",
    queryUS: "Daiwa J-Braid Grand X8 braided fishing line",
    ctaLabel: "Ver calibres en Amazon",
  },
  "carretes-de-pesca": {
    id: "daiwa-ninja-lt-shimano-sedona",
    badge: "⚙️ Carrete Spinning Calidad-Precio #1",
    title: "Daiwa Ninja LT / Shimano Sedona FJ — Spinning Ligero y Freno Progresivo",
    subtitle:
      "Dos referentes absolutos en relación calidad-precio en Amazon: cuerpos compactos y ligeros, bobinado cruzado sin pelucas y frenos suaves para trucha, bass y lubina.",
    features: [
      "Tallas desde 1000 (ultraligero) hasta 4000 y 5000 (spinning medio-pesado costero)",
      "Bobina de aluminio mecanizado apta para monofilamento y trenzado PE",
      "Freno delantero micrométrico de 5 a 12 kg según talla para combates seguros",
    ],
    queryES: "Daiwa Ninja LT carrete pesca spinning",
    queryUS: "Shimano Sedona FJ spinning fishing reel",
    ctaLabel: "Ver tamaños en Amazon",
  },
  "canas-de-pesca": {
    id: "ugly-stik-gx2-shimano-catana",
    badge: "🎣 Resistencia y Tacto en Cada Lance",
    title: "Ugly Stik GX2 / Shimano Catana FX — Cañas Polivalentes de Spinning",
    subtitle:
      "Tanto si priorizas la durabilidad casi indestructible de Ugly Stik Tech como la ligereza y sensibilidad del carbono Geofibre de Shimano Catana, ambas lideran las ventas en Amazon.",
    features: [
      "Disponibles en longitudes de 1,80 m a 2,70 m y acciones UL, M y MH",
      "Anillas resistentes aptas para trabajar con líneas trenzadas sin sobrecalentamiento",
      "Empuñadura ergonómica de EVA / corcho pensada para jornadas largas desde orilla o bote",
    ],
    queryES: "Shimano Catana FX cana pesca spinning",
    queryUS: "Ugly Stik GX2 spinning fishing rod",
    ctaLabel: "Ver medidas en Amazon",
  },
  "senuelos-de-pesca": {
    id: "rapala-x-rap-saltwater",
    badge: "🐟 Señuelo Todoterreno de Alta Captura",
    title: "Rapala X-Rap / Original Floating — Minnows Clásicos de Acción Errática",
    subtitle:
      "Sistema interno de transferencia de peso para lances precisos contra el viento, natación errática tipo *slashbait* y triples VMC resistentes para depredadores de mar y río.",
    features: [
      "Efectivo con lubina, robalo, anjova, black bass, lucio y trucha grande",
      "Acabados holográficos y colores naturales (Sardina, Glass Ghost, Payaso, Perch)",
      "Disponible en versiones suspendidas, flotantes y de agua salada (Saltwater)",
    ],
    queryES: "Rapala X-Rap senuelo pesca",
    queryUS: "Rapala X-Rap fishing lure",
    ctaLabel: "Ver colores en Amazon",
  },
  "anzuelos-y-terminales": {
    id: "owner-st-36-gamakatsu-ewg",
    badge: "🪝 Afilado Químico de Máxima Penetración",
    title: "Owner ST-36 / Gamakatsu Offset EWG — Anzuelos de Referencia en Amazon",
    subtitle:
      "Acero forjado de alto carbono con puntas afiladas químicamente que clavan con mínima presión y mantienen la resistencia sin abrirse frente a piezas combativas.",
    features: [
      "Versiones triples de recambio para señuelos duros y offset EWG para montaje Texas",
      "Recubrimiento resistente a la corrosión marina y al desgaste contra fondos rocosos",
      "Numeración precisa del #10 al 5/0 para adaptar al tamaño exacto de tu cebo o vinilo",
    ],
    queryES: "anzuelos Owner Gamakatsu pesca",
    queryUS: "Owner Gamakatsu fishing hooks",
    ctaLabel: "Ver tallas en Amazon",
  },
  "detectores-de-peces-y-sondas": {
    id: "garmin-striker-vivid-4cv-deeper",
    badge: "📡 Sonda GPS y CHIRP Superventas",
    title: "Garmin Striker Vivid 4cv / Deeper PRO+ 2 — Localización Real de Peces",
    subtitle:
      "Desde la pantalla fija CHIRP + ClearVü con GPS Quickdraw para kayak y embarcación hasta la esfera lanzable Wi-Fi para orilla, el estándar de precisión en Amazon.",
    features: [
      "Lectura nítida de arcos de peces, relieve de fondo, rocas y vegetación sumergida",
      "GPS integrado para guardar waypoints y crear mapas batimétricos propios",
      "Opciones portátiles sin cables para pesca desde orilla, espigón o pato",
    ],
    queryES: "Garmin Striker Vivid 4cv sonda pesca",
    queryUS: "Garmin Striker Vivid 4cv fishfinder",
    ctaLabel: "Ver precio en Amazon",
  },
  "mochilas-y-accesorios-de-pesca": {
    id: "piscifun-backpack-plano-3600",
    badge: "🎒 Organización Impermeable de Orilla",
    title: "Piscifun Tackle Backpack / Cajas Plano StowAway 3600 y 3700",
    subtitle:
      "Mochila resistente al agua con soporte lateral para dos cañas, bolsillo para alicates y compartimento modular compatible con bandejas organizadoras estándar 3600/3700.",
    features: [
      "Tejido hidrofóbico de alta densidad con cremalleras anticorrosión y funda de lluvia",
      "Capacidad organizada para 4 cajas de señuelos, bobinas de fluorocarbono y herramientas",
      "Espalda acolchada transpirable pensada para rutas largas de spinning y rockfishing",
    ],
    queryES: "Piscifun mochila pesca cajas organizadoras",
    queryUS: "Piscifun fishing tackle backpack Plano 3600",
    ctaLabel: "Ver modelos en Amazon",
  },
};

export const HOME_STAR_PRODUCTS: AmazonProductRecommendation[] = [
  {
    id: "star-daiwa-j-braid-x8",
    badge: "🧵 Trenzado 8x Top Ventas",
    title: "Daiwa J-Braid Grand X8 — Trenzado 8 Hebras",
    subtitle:
      "Perfil redondo ultrasuave en fibras IZANAS para máximo lance en carretes spinning 2500 a 5000 y bobinado sin memoria.",
    features: [
      "Disponible en bobinas de 135 m y 300 m (PE #0.6 a #3.0)",
      "Factor de empaquetamiento 0.94× de gran precisión en bobina",
      "Alta resistencia a la abrasión en agua dulce y salada",
    ],
    queryES: "Daiwa J-Braid Grand X8 hilo trenzado pesca",
    queryUS: "Daiwa J-Braid Grand X8 braided fishing line",
    ctaLabel: "Ver calibres en Amazon",
  },
  {
    id: "star-powerpro-spectra",
    badge: "💪 Trenzado Todoterreno",
    title: "PowerPro Spectra / Super 8 Slick V2",
    subtitle:
      "Referencia mundial en durabilidad frente a rocas, espigones y vegetación densa con relación resistencia/diámetro contrastada.",
    features: [
      "Fibras Spectra de altísima tenacidad para spinning, jigging y mar",
      "Mínima elasticidad para clavadas firmes a larga distancia",
      "Bobinas comerciales de 135 m, 275 m y 455 m",
    ],
    queryES: "PowerPro hilo trenzado pesca",
    queryUS: "PowerPro Spectra braided fishing line",
    ctaLabel: "Ver bobinas en Amazon",
  },
  {
    id: "star-seaguar-fluorocarbono",
    badge: "💎 Fluorocarbono 100%",
    title: "Seaguar Fluorocarbono 100% — Bajo de Línea",
    subtitle:
      "Índice de refracción cercano al agua para invisibilidad real frente a lubina, dorada, trucha y black bass recelosos.",
    features: [
      "Hundimiento rápido y alta resistencia a la abrasión en rocas",
      "Ideal para unir con nudo FG o Albright a tu trenzado principal",
      "Calibres desde 0,18 mm (finesse) hasta 0,50 mm (spinning pesado)",
    ],
    queryES: "Seaguar fluorocarbono hilo pesca",
    queryUS: "Seaguar InvizX fluorocarbon fishing line",
    ctaLabel: "Ver diámetros en Amazon",
  },
  {
    id: "star-shimano-stradic",
    badge: "⚙️ Carrete Spinning Pro",
    title: "Shimano Stradic FM / Vanford — Spinning de Precisión",
    subtitle:
      "Engranajes Hagane y bobinado oscilante uniforme que evita pelucas con trenzados finos en jornadas exigentes de costa y embalse.",
    features: [
      "Bobina AR-C optimizada para lances largos con trenzado PE",
      "Sellado X-Protect contra salitre para uso intensivo en mar",
      "Tallas 2500, 3000, 4000 y 5000 con freno suave y progresivo",
    ],
    queryES: "Shimano Stradic carrete pesca spinning",
    queryUS: "Shimano Stradic spinning fishing reel",
    ctaLabel: "Ver tallas en Amazon",
  },
];
