import {
  Check,
  Download,
  ImagePlus,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useMemo, useState } from 'react';
import {
  CATEGORIES,
  type CategoryKey,
  ILLUSTRATION_OPTIONS,
  type IllustrationId,
  type Product,
  type StoreConfig,
  sanitizeWhatsappPhone,
} from '../data/catalog';
import { PRODUCT_SVG_MARKUP } from '../data/illustrations';
import { supabase } from '../lib/supabase';

interface AdminPanelProps {
  products: Product[];
  storeConfig: StoreConfig;
  onSaveProducts: (nextProducts: Product[]) => void;
  onSaveStoreConfig: (nextConfig: StoreConfig) => void;
  onResetDefaults: () => void;
  onExportHtml: () => void;
  onLogout: () => void;
}

type AdminTab = 'products' | 'settings';

interface ProductFormState {
  id: string | null;
  name: string;
  category: Exclude<CategoryKey, 'all'>;
  specs: string;
  price: string;
  inStock: boolean;
  svgId: IllustrationId | string;
}

const EDITABLE_CATEGORIES = CATEGORIES.filter(
  (c): c is { key: Exclude<CategoryKey, 'all'>; label: string } => c.key !== 'all'
);

const DEFAULT_FORM: ProductFormState = {
  id: null,
  name: '',
  category: 'notebooks',
  specs: '',
  price: '',
  inStock: true,
  svgId: 'spiral_notebook',
};

function isImageUrl(value: string): boolean {
  return value.startsWith('http://') || value.startsWith('https://');
}

export function AdminPanel({
  products,
  storeConfig,
  onSaveProducts,
  onSaveStoreConfig,
  onResetDefaults,
  onExportHtml,
  onLogout,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Add / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Delete & reset confirmation modal states
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Store settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreConfig>(storeConfig);
  const [settingsError, setSettingsError] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.specs.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  const openAddModal = () => {
    setFormState(DEFAULT_FORM);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormState({
      id: product.id,
      name: product.name,
      category: product.category,
      specs: product.specs,
      price: String(product.price),
      inStock: product.inStock,
      svgId: product.svgId,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('برجاء اختيار ملف صورة صالح (JPG, PNG, WebP...).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت.');
      return;
    }

    setFormError('');
    setIsUploadingImage(true);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      setFormState((prev) => ({ ...prev, svgId: data.publicUrl }));
      showToast('تم رفع الصورة بنجاح');
    } catch (err) {
      console.error('Image upload error:', err);
      setFormError(
        'تعذّر رفع الصورة. تأكد من إنشاء bucket باسم product-images وتفعيل صلاحياته في Supabase.'
      );
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmitProduct = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = formState.name.trim();
    const cleanSpecs = formState.specs.trim();
    const parsedPrice = Number(formState.price.replace(/[^\d.]/g, ''));

    if (!cleanName) {
      setFormError('برجاء كتابة اسم المنتج.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('برجاء إدخال سعر صحيح أكبر من صفر.');
      return;
    }

    const categoryObj =
      EDITABLE_CATEGORIES.find((c) => c.key === formState.category) ||
      EDITABLE_CATEGORIES[0];

    if (formState.id) {
      const updated = products.map((p) =>
        p.id === formState.id
          ? {
              ...p,
              name: cleanName,
              specs: cleanSpecs || 'منتج عالي الجودة متوفر في المكتبة',
              category: categoryObj.key,
              categoryLabel: categoryObj.label,
              price: Math.round(parsedPrice * 100) / 100,
              inStock: formState.inStock,
              svgId: formState.svgId as IllustrationId,
            }
          : p
      );
      onSaveProducts(updated);
      showToast('تم تعديل المنتج وحفظه');
    } else {
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        name: cleanName,
        specs: cleanSpecs || 'منتج عالي الجودة متوفر في المكتبة',
        category: categoryObj.key,
        categoryLabel: categoryObj.label,
        price: Math.round(parsedPrice * 100) / 100,
        inStock: formState.inStock,
        svgId: formState.svgId as IllustrationId,
      };
      onSaveProducts([newProduct, ...products]);
      showToast('تمت إضافة المنتج الجديد بنجاح');
    }

    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingProduct) return;
    const updated = products.filter((p) => p.id !== deletingProduct.id);
    onSaveProducts(updated);
    setDeletingProduct(null);
    showToast('تم حذف المنتج');
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = settingsDraft.storeName.trim();
    const cleanPhone = sanitizeWhatsappPhone(settingsDraft.whatsappPhone);

    if (!cleanName) {
      setSettingsError('برجاء كتابة اسم المتجر.');
      return;
    }
    if (cleanPhone.length < 8) {
      setSettingsError('برجاء إدخال رقم واتساب دولي صحيح (أرقام فقط بدون علامة +).');
      return;
    }

    setSettingsError('');
    const nextConfig: StoreConfig = {
      ...settingsDraft,
      storeName: cleanName,
      whatsappPhone: cleanPhone,
      address: settingsDraft.address.trim(),
      workingHours: settingsDraft.workingHours.trim(),
      phoneDisplay: settingsDraft.phoneDisplay.trim() || cleanPhone,
      email: settingsDraft.email.trim(),
      tagline: settingsDraft.tagline.trim() || storeConfig.tagline,
    };
    setSettingsDraft(nextConfig);
    onSaveStoreConfig(nextConfig);
    showToast('تم حفظ إعدادات المتجر');
  };

  const handleExportClick = () => {
    onExportHtml();
    showToast('جارٍ تحميل النسخة المحدّثة (HTML)');
  };

  const handleConfirmReset = () => {
    onResetDefaults();
    setIsResetConfirmOpen(false);
    showToast('تمت استعادة البيانات الافتراضية');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-24 text-[#14233C]" dir="rtl">
      {/* Compact Sticky Navy Header */}
      <header className="sticky top-0 z-40 border-b border-[#B88A3E]/40 bg-[#14233C] text-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold leading-tight">
              إدارة {storeConfig.storeName}
            </h1>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 text-[#C99D4E]" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-5">
        {/* Top Tab Switcher */}
        <div
          className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-[#E4DDD0] bg-[#F2ECE1] p-1.5"
          role="tablist"
          aria-label="أقسام لوحة الإدارة"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-extrabold transition-colors ${
              activeTab === 'products'
                ? 'bg-[#14233C] text-white shadow-xs'
                : 'text-[#526075] hover:text-[#14233C]'
            }`}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>المنتجات ({products.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            onClick={() => {
              setSettingsDraft(storeConfig);
              setSettingsError('');
              setActiveTab('settings');
            }}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-extrabold transition-colors ${
              activeTab === 'settings'
                ? 'bg-[#14233C] text-white shadow-xs'
                : 'text-[#526075] hover:text-[#14233C]'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>إعدادات المتجر</span>
          </button>
        </div>

        {/* Save & Export HTML Banner Button */}
        <div className="mb-5 rounded-2xl border border-[#B88A3E]/35 bg-white p-4">
          <p className="mb-3 text-xs leading-relaxed text-[#526075]">
            تُحفظ تعديلاتك تلقائياً على قاعدة البيانات. يمكنك أيضاً تحميل نسخة HTML احتياطية من الكتالوج.
          </p>
          <button
            type="button"
            onClick={handleExportClick}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#B88A3E] px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#966D28] active:scale-[0.99]"
          >
            <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>حفظ وتحميل النسخة المحدّثة (HTML)</span>
          </button>
        </div>

        {/* Tab 1: Products Management (Compact Mobile Cards) */}
        {activeTab === 'products' ? (
          <div className="space-y-4">
            {/* Compact Summary Row */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[#E4DDD0] bg-white px-2 py-3">
                <div className="text-lg font-extrabold tabular-nums text-[#14233C]">
                  {products.length}
                </div>
                <div className="text-[11px] font-bold text-[#526075]">إجمالي</div>
              </div>
              <div className="rounded-xl border border-[#E4DDD0] bg-white px-2 py-3">
                <div className="text-lg font-extrabold tabular-nums text-[#15803D]">
                  {inStockCount}
                </div>
                <div className="text-[11px] font-bold text-[#526075]">متوفر</div>
              </div>
              <div className="rounded-xl border border-[#E4DDD0] bg-white px-2 py-3">
                <div className="text-lg font-extrabold tabular-nums text-red-700">
                  {products.length - inStockCount}
                </div>
                <div className="text-[11px] font-bold text-[#526075]">نفد</div>
              </div>
            </div>

            {/* Primary Add Button + Quick Search */}
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#14233C] px-4 py-3 text-base font-extrabold text-white transition-colors hover:bg-[#1E3356] active:scale-[0.99]"
            >
              <Plus className="h-5 w-5 text-[#C99D4E]" aria-hidden="true" />
              <span>إضافة منتج جديد</span>
            </button>

            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526075]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث داخل المنتجات..."
                className="h-12 w-full rounded-xl border border-[#E4DDD0] bg-white pr-10 pl-10 text-sm text-[#14233C] placeholder:text-[#526075]/75 focus:border-[#B88A3E] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute left-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#526075] hover:bg-[#F2ECE1]"
                  aria-label="مسح البحث"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Vertical Compact Product Cards (NO Horizontal Tables) */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E4DDD0] bg-white px-5 py-10 text-center">
                <p className="text-sm font-bold text-[#526075]">
                  لا توجد منتجات مطابقة للبحث.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredProducts.map((product) => {
                  const hasPhoto = isImageUrl(String(product.svgId || ''));
                  return (
                    <article
                      key={product.id}
                      className="rounded-2xl border border-[#E4DDD0] bg-white p-4"
                    >
                      <div className="flex items-start gap-3">
                        {hasPhoto ? (
                          <img
                            src={String(product.svgId)}
                            alt={product.name}
                            className={`h-16 w-16 shrink-0 rounded-xl border border-[#E4DDD0] bg-[#F2ECE1] object-cover ${
                              product.inStock ? '' : 'opacity-50'
                            }`}
                          />
                        ) : (
                          <div
                            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#E4DDD0] bg-[#F2ECE1] p-1.5 ${
                              product.inStock ? '' : 'opacity-50'
                            }`}
                            dangerouslySetInnerHTML={{
                              __html:
                                PRODUCT_SVG_MARKUP[product.svgId as IllustrationId] || '',
                            }}
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold">
                            <span className="text-[#966D28]">
                              {product.categoryLabel}
                            </span>
                            <span aria-hidden="true" className="text-[#D4C8B4]">
                              ·
                            </span>
                            <span
                              className={
                                product.inStock ? 'text-[#15803D]' : 'text-red-700'
                              }
                            >
                              {product.inStock ? 'متوفر' : 'نفد'}
                            </span>
                          </div>

                          <h2 className="text-sm font-extrabold leading-snug text-[#14233C]">
                            {product.name}
                          </h2>

                          <p className="mt-1.5 text-base font-extrabold tabular-nums text-[#14233C]">
                            {product.price}{' '}
                            <span className="text-xs font-bold text-[#526075]">
                              {storeConfig.currencyLabel}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Large Touch-Friendly Action Buttons */}
                      <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#E4DDD0] pt-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4C8B4] bg-[#F2ECE1] px-3 py-2 text-sm font-bold text-[#14233C] transition-colors hover:border-[#14233C] hover:bg-[#14233C] hover:text-white"
                        >
                          <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>تعديل</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingProduct(product)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-700 transition-colors hover:bg-red-700 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Reset Defaults Action */}
            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-[#526075] transition-colors hover:text-[#14233C]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>استعادة المنتجات والإعدادات الافتراضية</span>
              </button>
            </div>
          </div>
        ) : (
          /* Tab 2: Store Settings */
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-2xl border border-[#E4DDD0] bg-white p-5"
          >
            <div>
              <label
                htmlFor="settingStoreName"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                اسم المتجر
              </label>
              <input
                id="settingStoreName"
                type="text"
                value={settingsDraft.storeName}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    storeName: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settingWhatsapp"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                رقم الواتساب (صيغة دولية بدون +)
              </label>
              <input
                id="settingWhatsapp"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                value={settingsDraft.whatsappPhone}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    whatsappPhone: e.target.value.replace(/[^\d]/g, ''),
                  }))
                }
                placeholder="201000000000"
                className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 text-left text-sm font-bold tabular-nums text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
              <p className="mt-1 text-xs text-[#526075]">
                مثال لمصر: 201012345678
              </p>
            </div>

            <div>
              <label
                htmlFor="settingPhoneDisplay"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                رقم الهاتف للعرض في التذييل
              </label>
              <input
                id="settingPhoneDisplay"
                type="text"
                dir="ltr"
                value={settingsDraft.phoneDisplay}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    phoneDisplay: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 text-left text-sm tabular-nums text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settingAddress"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                العنوان
              </label>
              <textarea
                id="settingAddress"
                rows={2}
                value={settingsDraft.address}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    address: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 py-3 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settingHours"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                مواعيد العمل
              </label>
              <textarea
                id="settingHours"
                rows={2}
                value={settingsDraft.workingHours}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    workingHours: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 py-3 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settingTagline"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                الشعار الوصفي
              </label>
              <input
                id="settingTagline"
                type="text"
                value={settingsDraft.tagline}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    tagline: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settingEmail"
                className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
              >
                البريد الإلكتروني (اختياري)
              </label>
              <input
                id="settingEmail"
                type="email"
                dir="ltr"
                value={settingsDraft.email}
                onChange={(e) =>
                  setSettingsDraft((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-[#FAF7F2] px-4 text-left text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
              />
            </div>

            {settingsError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-800"
              >
                {settingsError}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#14233C] px-4 py-3 text-base font-extrabold text-white transition-colors hover:bg-[#1E3356]"
            >
              <Check className="h-5 w-5 text-[#C99D4E]" aria-hidden="true" />
              <span>حفظ الإعدادات</span>
            </button>
          </form>
        )}
      </main>

      {/* Mobile Bottom Sheet / Modal for Add & Edit Product */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#14233C]/55 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'تعديل منتج' : 'إضافة منتج جديد'}
        >
          <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#E4DDD0] bg-[#FAF7F2] shadow-2xl sm:max-w-lg sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-[#E4DDD0] bg-white px-5 py-4">
              <h2 className="text-lg font-extrabold text-[#14233C]">
                {formState.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4DDD0] bg-[#FAF7F2] text-[#14233C]"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitProduct}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
            >
              <div>
                <label
                  htmlFor="prodNameInput"
                  className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
                >
                  اسم المنتج
                </label>
                <input
                  id="prodNameInput"
                  type="text"
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="مثال: كشكول سلك 120 ورقة مسطر"
                  className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prodCategorySelect"
                  className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
                >
                  الفئة
                </label>
                <select
                  id="prodCategorySelect"
                  value={formState.category}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      category: e.target.value as Exclude<CategoryKey, 'all'>,
                    }))
                  }
                  className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-sm font-bold text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
                >
                  {EDITABLE_CATEGORIES.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prodPriceInput"
                  className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
                >
                  السعر ({storeConfig.currencyLabel})
                </label>
                <input
                  id="prodPriceInput"
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={formState.price}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      price: e.target.value.replace(/[^\d.]/g, ''),
                    }))
                  }
                  placeholder="0"
                  className="h-12 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-left text-base font-extrabold tabular-nums text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prodSpecsInput"
                  className="mb-1.5 block text-sm font-extrabold text-[#14233C]"
                >
                  الوصف / المواصفات
                </label>
                <textarea
                  id="prodSpecsInput"
                  rows={3}
                  value={formState.specs}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, specs: e.target.value }))
                  }
                  placeholder="مثال: ورق أبيض 70 جم · غلاف مقوى · مقاس A4"
                  className="w-full rounded-xl border border-[#D4C8B4] bg-white px-4 py-3 text-sm text-[#14233C] focus:border-[#B88A3E] focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-2 block text-sm font-extrabold text-[#14233C]">
                  حالة التوفر
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, inStock: true }))
                    }
                    className={`min-h-[46px] rounded-xl border text-sm font-extrabold transition-colors ${
                      formState.inStock
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#E4DDD0] bg-white text-[#526075]'
                    }`}
                  >
                    متوفر
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, inStock: false }))
                    }
                    className={`min-h-[46px] rounded-xl border text-sm font-extrabold transition-colors ${
                      !formState.inStock
                        ? 'border-red-700 bg-red-700 text-white'
                        : 'border-[#E4DDD0] bg-white text-[#526075]'
                    }`}
                  >
                    نفد
                  </button>
                </div>
              </div>

              {/* Upload Real Product Image (Mobile Camera / Gallery / Desktop) */}
              <div>
                <span className="mb-2 block text-sm font-extrabold text-[#14233C]">
                  صورة المنتج (من الموبايل أو الكمبيوتر)
                </span>

                <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#B88A3E] bg-white p-3">
                  {isImageUrl(String(formState.svgId)) ? (
                    <div className="relative h-16 w-16 shrink-0">
                      <img
                        src={String(formState.svgId)}
                        alt="معاينة الصورة"
                        className="h-16 w-16 rounded-lg border border-[#E4DDD0] object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            svgId: 'spiral_notebook',
                          }))
                        }
                        title="إزالة الصورة"
                        className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}

                  <label className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F2ECE1] px-4 py-2 text-xs font-extrabold text-[#14233C] transition-colors hover:bg-[#E4DDD0]">
                    {isUploadingImage ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#B88A3E]" />
                        <span>جارٍ رفع الصورة...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-4 w-4 text-[#B88A3E]" />
                        <span>
                          {isImageUrl(String(formState.svgId))
                            ? 'تغيير الصورة'
                            : 'اختر صورة أو التقط بالكاميرا'}
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingImage}
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-[#526075]">
                  إذا لم ترفع صورة، سيتم عرض الأيقونة التوضيحية المختارة بالأسفل.
                </p>
              </div>

              <div>
                <span className="mb-2 block text-sm font-extrabold text-[#14233C]">
                  الأيقونة التوضيحية (احتياطي)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {ILLUSTRATION_OPTIONS.map((opt) => {
                    const selected = formState.svgId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({ ...prev, svgId: opt.id }))
                        }
                        title={opt.label}
                        className={`flex flex-col items-center justify-center rounded-xl border p-2 transition-colors ${
                          selected
                            ? 'border-[#B88A3E] bg-[#F2ECE1] ring-2 ring-[#B88A3E]/30'
                            : 'border-[#E4DDD0] bg-white'
                        }`}
                      >
                        <div
                          className="h-10 w-12"
                          dangerouslySetInnerHTML={{
                            __html: PRODUCT_SVG_MARKUP[opt.id],
                          }}
                        />
                        <span className="mt-1 truncate max-w-full text-[10px] font-bold text-[#526075]">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-800"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={isUploadingImage}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#14233C] px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#1E3356] disabled:opacity-60"
                >
                  {formState.id ? 'حفظ التعديل' : 'إضافة المنتج'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#D4C8B4] bg-white px-4 py-3 text-sm font-bold text-[#526075]"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233C]/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد حذف المنتج"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E4DDD0] bg-[#FAF7F2] p-6 shadow-2xl">
            <h2 className="mb-2 text-lg font-extrabold text-[#14233C]">
              تأكيد حذف المنتج
            </h2>
            <p className="mb-5 text-sm leading-relaxed text-[#526075]">
              هل أنت متأكد من حذف «
              <span className="font-bold text-[#14233C]">
                {deletingProduct.name}
              </span>
              » من الكتالوج؟
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-red-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-red-800"
              >
                نعم، احذف
              </button>
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#D4C8B4] bg-white px-4 py-2.5 text-sm font-bold text-[#14233C]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restore Defaults Confirmation Modal */}
      {isResetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233C]/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد استعادة البيانات الافتراضية"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E4DDD0] bg-[#FAF7F2] p-6 shadow-2xl">
            <h2 className="mb-2 text-lg font-extrabold text-[#14233C]">
              استعادة البيانات الافتراضية
            </h2>
            <p className="mb-5 text-sm leading-relaxed text-[#526075]">
              سيؤدي هذا إلى استبدال جميع تعديلاتك الحالية بالمنتجات والإعدادات الأصلية الافتراضية.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#14233C] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1E3356]"
              >
                استعادة
              </button>
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#D4C8B4] bg-white px-4 py-2.5 text-sm font-bold text-[#14233C]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#14233C] px-5 py-3 text-sm font-bold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}