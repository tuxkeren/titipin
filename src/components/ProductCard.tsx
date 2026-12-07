import Link from "next/link";
import type { Product } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { formatForeign } from "@/lib/currency";

export function ProductCard({ product, featured = false }: { product: Product; featured?: boolean }) {
  return (
    <article className="group card flex flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1">
      <Link
        href={`/titip?p=${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-sand"
        aria-label={`Titip ${product.name}`}
      >
        <img
          src={product.image}
          alt={product.name}
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm backdrop-blur">
          {product.store}
        </span>
        {featured ? (
          <span className="absolute right-3 top-3 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            Favorit
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-[15px] font-extrabold leading-snug text-ink sm:text-base">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted sm:text-[13px]">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            <p className="whitespace-nowrap text-[15px] font-extrabold tracking-tight text-ink sm:text-lg">
              {formatRupiah(product.priceIdr)}
            </p>
            <p className="text-[10px] font-medium text-muted sm:text-[11px]">
              dari {formatForeign(product.priceForeign, product.currency)}
            </p>
          </div>
          <Link
            href={`/titip?p=${product.id}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1.5 text-[11px] font-extrabold text-brand-700 transition-colors hover:bg-brand-600 hover:text-white sm:px-3.5 sm:py-2 sm:text-xs"
          >
            <svg viewBox="0 0 24 24" className="hidden size-3.5 sm:block" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Titip
          </Link>
        </div>
      </div>
    </article>
  );
}
