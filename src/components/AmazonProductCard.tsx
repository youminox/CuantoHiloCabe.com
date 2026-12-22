import AmazonButton from "@/components/AmazonButton";
import type { AmazonProductRecommendation } from "@/lib/amazon";

interface AmazonProductCardProps {
  product: AmazonProductRecommendation;
  articleSlug?: string;
  cluster?: string;
}

export default function AmazonProductCard({
  product,
  articleSlug,
  cluster,
}: AmazonProductCardProps) {
  return (
    <div className="spot rounded-2xl border border-[#cde0ec] bg-white p-5 shadow-sm transition hover:border-[#0088b8]/60 hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[#071b2c] px-3 py-1 font-mono text-[11px] font-bold text-[#b8e635]">
          {product.badge}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Enlace de afiliado Amazon
        </span>
      </div>
      <h3 className="mt-3 font-display text-lg font-extrabold text-[#071b2c] sm:text-xl">
        {product.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#4b5e6d]">{product.subtitle}</p>
      <ul className="mt-3 space-y-1.5 text-sm text-[#1c3242]">
        {product.features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <span className="mt-0.5 text-[#0088b8]">✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          label={product.ctaLabel}
          articleSlug={articleSlug}
          productTitle={product.title}
          cluster={cluster}
        />
      </div>
    </div>
  );
}
