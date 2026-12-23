import { Check, MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  buildSingleWhatsAppUrl,
  type IllustrationId,
  type Product,
  type StoreConfig,
} from '../data/catalog';
import { PRODUCT_SVG_MARKUP } from '../data/illustrations';

interface ProductCardProps {
  product: Product;
  storeConfig: StoreConfig;
  cartQty: number;
  onAddToCart: (productId: string) => void;
}

function isImageUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://');
}

export function ProductCard({
  product,
  storeConfig,
  cartQty,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const rawIcon = String(product.svgId || '');
  const hasPhoto = isImageUrl(rawIcon);

  const handleAdd = () => {
    if (!product.inStock) return;
    onAddToCart(product.id);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4DDD0] bg-white transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-[#D3C7B2] hover:shadow-[0_10px_24px_rgba(20,35,60,0.06)]">
      {/* Uniform 4:3 product image or SVG illustration canvas */}
      <div
        className={`flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-[#E4DDD0] bg-[#F2ECE1] ${
          hasPhoto ? 'p-0' : 'p-6'
        }`}
      >
        {hasPhoto ? (
          <img
            src={rawIcon}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-150 ease-out ${
              product.inStock
                ? 'group-hover:scale-[1.03]'
                : 'opacity-50 grayscale-[35%]'
            }`}
          />
        ) : (
          <div
            className={`h-full w-full max-h-[150px] max-w-[200px] transition-transform duration-150 ease-out ${
              product.inStock
                ? 'group-hover:scale-[1.03]'
                : 'opacity-50 grayscale-[35%]'
            }`}
            dangerouslySetInnerHTML={{
              __html: PRODUCT_SVG_MARKUP[product.svgId as IllustrationId] || '',
            }}
          />
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-bold">
          <span className="text-[#966D28]">{product.categoryLabel}</span>
          {!product.inStock && (
            <>
              <span aria-hidden="true" className="text-[#D4C8B4]">
                ·
              </span>
              <span className="text-red-700">نفد من المخزون</span>
            </>
          )}
        </div>

        <h3 className="mb-2 text-base font-extrabold leading-snug text-[#14233C]">
          {product.name}
        </h3>

        <p className="mb-5 flex-1 text-sm leading-relaxed text-[#526075]">
          {product.specs}
        </p>

        {/* Price Baseline */}
        <div className="mb-4 flex items-baseline justify-between border-t border-[#E4DDD0] pt-3.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-extrabold tabular-nums text-[#14233C]">
              {product.price}
            </span>
            <span className="text-xs font-bold text-[#526075]">
              {storeConfig.currencyLabel}
            </span>
          </div>
          {product.inStock && cartQty > 0 && (
            <span className="text-xs font-bold tabular-nums text-[#966D28]">
              في السلة: {cartQty}
            </span>
          )}
        </div>

        {/* Actions */}
        {product.inStock ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <a
              href={buildSingleWhatsAppUrl(product, storeConfig)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>اطلب عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A3E] whitespace-nowrap ${
                justAdded
                  ? 'border-[#14233C] bg-[#14233C] text-white'
                  : 'border-[#E4DDD0] bg-[#F2ECE1] text-[#14233C] hover:border-[#14233C] hover:bg-[#14233C] hover:text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>تمت الإضافة</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>أضف للسلة</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#E4DDD0] bg-[#F2ECE1] px-4 py-2.5 text-sm font-bold text-[#526075]">
            غير متوفر حالياً
          </div>
        )}
      </div>
    </article>
  );
}