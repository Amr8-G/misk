import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  type Product,
  sanitizeWhatsappPhone,
  type StoreConfig,
} from '../data/catalog';
import { PRODUCT_SVG_MARKUP } from '../data/illustrations';

export interface CartItem {
  productId: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  storeConfig: StoreConfig;
  cart: Record<string, number>;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  products,
  storeConfig,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerNote, setCustomerNote] = useState('');

  if (!isOpen) return null;

  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([productId, quantity]) => {
      const product = products.find((p) => p.id === productId && p.inStock);
      return product ? { product, quantity } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalAmount = cartEntries.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const buildBulkWhatsAppUrl = () => {
    const safePhone = sanitizeWhatsappPhone(storeConfig.whatsappPhone);
    const lines: string[] = [
      `السلام عليكم ${storeConfig.storeName}،`,
      `أرغب في طلب المنتجات التالية:`,
      '',
    ];

    cartEntries.forEach(({ product, quantity }, idx) => {
      const lineTotal = product.price * quantity;
      lines.push(
        `${idx + 1}. ${product.name} — الكمية: ${quantity} (${lineTotal} ${storeConfig.currencyLabel})`
      );
    });

    lines.push('');
    lines.push(`الإجمالي التقريبي: ${totalAmount} ${storeConfig.currencyLabel}`);

    if (customerName.trim()) {
      lines.push(`الاسم: ${customerName.trim()}`);
    }
    if (customerNote.trim()) {
      lines.push(`ملاحظات / العنوان: ${customerNote.trim()}`);
    }

    return `https://wa.me/${safePhone}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="سلة طلبات مكتبة مسك"
    >
      <div
        className="fixed inset-0 bg-[#14233C]/45 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-r border-[#E4DDD0] bg-[#FAF7F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4DDD0] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#B88A3E]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-[#14233C]">سلة الطلبات</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4DDD0] bg-[#FAF7F2] text-[#14233C] transition-colors hover:border-[#14233C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A3E]"
            aria-label="إغلاق السلة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cartEntries.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E4DDD0] bg-[#F2ECE1] text-[#14233C]">
                <ShoppingBag className="h-7 w-7 text-[#966D28]" />
              </div>
              <h3 className="mb-1.5 text-base font-bold text-[#14233C]">
                سلة طلباتك فارغة حالياً
              </h3>
              <p className="max-w-xs text-sm text-[#526075]">
                يمكنك طلب أي منتج مباشرة عبر زر الواتساب أو إضافة عدة منتجات هنا لإرسالها في رسالة واحدة.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cartEntries.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-xl border border-[#E4DDD0] bg-white p-3"
                >
                  <div
                    className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg border border-[#E4DDD0] bg-[#F2ECE1] p-1.5"
                    dangerouslySetInnerHTML={{ __html: PRODUCT_SVG_MARKUP[product.svgId] }}
                  />

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-bold text-[#14233C]">
                      {product.name}
                    </h4>
                    <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#526075]">
                      {product.price} {storeConfig.currencyShort} × {quantity} ={' '}
                      <span className="font-bold text-[#14233C]">
                        {product.price * quantity} {storeConfig.currencyShort}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DDD0] bg-[#FAF7F2] text-[#14233C] transition-colors hover:border-[#14233C]"
                      aria-label={`إنقاص كمية ${product.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums text-[#14233C]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DDD0] bg-[#FAF7F2] text-[#14233C] transition-colors hover:border-[#14233C]"
                      aria-label={`زيادة كمية ${product.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-md text-[#526075] transition-colors hover:bg-red-50 hover:text-red-700"
                      aria-label={`حذف ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="mt-4 space-y-3 rounded-xl border border-[#E4DDD0] bg-white p-4">
                <div>
                  <label
                    htmlFor="cartCustomerName"
                    className="mb-1 block text-xs font-bold text-[#14233C]"
                  >
                    الاسم (اختياري)
                  </label>
                  <input
                    id="cartCustomerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمد"
                    className="w-full rounded-lg border border-[#E4DDD0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#14233C] placeholder:text-[#526075]/70 focus:border-[#B88A3E] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cartCustomerNote"
                    className="mb-1 block text-xs font-bold text-[#14233C]"
                  >
                    العنوان أو ملاحظات إضافية (اختياري)
                  </label>
                  <input
                    id="cartCustomerNote"
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="مثال: المعادي — توصيل بعد الساعة 5 مساءً"
                    className="w-full rounded-lg border border-[#E4DDD0] bg-[#FAF7F2] px-3 py-2 text-sm text-[#14233C] placeholder:text-[#526075]/70 focus:border-[#B88A3E] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {cartEntries.length > 0 && (
          <div className="border-t border-[#E4DDD0] bg-white px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[#526075]">الإجمالي التقديري</span>
              <span className="text-xl font-extrabold tabular-nums text-[#14233C]">
                {totalAmount} <span className="text-sm font-bold text-[#526075]">{storeConfig.currencyLabel}</span>
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={buildBulkWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
              >
                إرسال الطلب كاملاً عبر واتساب
              </a>
              <button
                type="button"
                onClick={onClearCart}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg border border-[#E4DDD0] bg-[#FAF7F2] px-4 py-2 text-xs font-bold text-[#526075] transition-colors hover:border-[#14233C] hover:text-[#14233C]"
              >
                إفراغ السلة
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
