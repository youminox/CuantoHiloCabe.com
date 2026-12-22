export type TransactionalSubtype =
  | "single-product"
  | "brand"
  | "product-type"
  | "top-ranking"
  | "vs-comparison";

export type SeoStatus = "indexed" | "vault";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  bestFor: string;
  gearType?: string;
  diameterOrWeight?: string;
  capacityOrSpec?: string;
  priceRange?: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  analysis: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
}

export interface ArticleSection {
  id?: string;
  heading: string;
  level?: 2 | 3;
  paragraphs?: string[];
  bullets?: string[];
  callout?: {
    label: string;
    text: string;
  };
  table?: ArticleTable;
}

export interface FishingSpecBadge {
  lineOrGearType?: string;
  diameterOrSize?: string;
  capacityOrAction?: string;
  environment?: string;
  modality?: string;
}

export interface ArticleData {
  id?: number | string;
  slug: string;
  type: "informational" | "transactional";
  transactionalSubtype: TransactionalSubtype | null;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords?: string[];
  searchIntentSummary?: string;
  amazonBrandsModels?: string[];
  fishingSpecBadge?: FishingSpecBadge;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  directAnswer: string;
  comparisonTable?: ArticleTable;
  products?: ArticleProduct[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  relatedSlugs?: string[];
}

export interface ArticleCardDTO {
  slug: string;
  type: "informational" | "transactional";
  transactionalSubtype: TransactionalSubtype | null;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageAlt: string | null;
  readTime: string;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
}

export const SUBTYPE_LABELS: Record<TransactionalSubtype, string> = {
  "top-ranking": "Ranking & Top",
  "single-product": "Análisis de Modelo",
  "product-type": "Guía por Tipo",
  "vs-comparison": "Comparativa VS",
  brand: "Guía de Marca",
};

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}
