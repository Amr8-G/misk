/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowRight,
  Clock,
  Download,
  Eye,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  type FormEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { ProductCard } from './components/ProductCard';
import {
  CATEGORIES,
  type CategoryKey,
  PRODUCTS,
  type Product,
  STORE_CONFIG,
  type StoreConfig,
} from './data/catalog';
import {
  ADMIN_URL_HASH,
  PRODUCTS_STORAGE_KEY,
  STORE_CONFIG_STORAGE_KEY,
  clearAdminHashFromUrl,
} from './utils/adminAuth';
import { downloadSingleHtmlFile } from './utils/exportSingleHtml';
import {
  fetchProductsFromSupabase,
  saveProductsToSupabase,
  supabase,
} from './lib/supabase';

const CART_STORAGE_KEY = 'misk_stationery_cart_v1';

function loadStoredStoreConfig(): StoreConfig {
  try {
    const raw = localStorage.getItem(STORE_CONFIG_STORAGE_KEY);
    if (!raw) return STORE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<StoreConfig>;
    return {
      ...STORE_CONFIG,
      ...parsed,
    };
  } catch {
    return STORE_CONFIG;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(loadStoredStoreConfig);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [supabaseProductsEmpty, setSupabaseProductsEmpty] = useState<boolean>(false);
  const [isUploadingDefaults, setIsUploadingDefaults] = useState(false);

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Hidden Admin states (held strictly in memory — never persisted to localStorage)
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const logoTapTimestampsRef = useRef<number[]>([]);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isAdminLoggingIn, setIsAdminLoggingIn] = useState(false);

  const [cart, setCart] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Fetch products from Supabase on mount, with fallback to defaults
  useEffect(() => {
    let mounted = true;

    const initApp = async () => {
      setIsLoadingProducts(true);
      try {
        const fetchedProducts = await fetchProductsFromSupabase();
        if (mounted) {
          if (fetchedProducts && fetchedProducts.length > 0) {
            setProducts(fetchedProducts);
            setSupabaseProductsEmpty(false);
          } else {
            setProducts(PRODUCTS);
            setSupabaseProductsEmpty(true);
          }
        }
      } catch {
        if (mounted) {
          setProducts(PRODUCTS);
        }
      } finally {
        if (mounted) {
          setIsLoadingProducts(false);
        }
      }
    };

    initApp();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      try {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    document.title = `${storeConfig.storeName} | كتالوج الأدوات المكتبية والمدرسية`;
  }, [storeConfig.storeName]);

  // Trigger 1: Hidden URL hash (#misk-admin-2026)
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === ADMIN_URL_HASH) {
        if (!isAdminUnlocked) {
          setShowAdminLogin(true);
        }
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [isAdminUnlocked]);

  // Trigger 2: 5 consecutive quick taps on the store logo/name within 3 seconds
  const handleBrandTap = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      const now = Date.now();
      const recent = logoTapTimestampsRef.current.filter((t) => now - t <= 3000);
      recent.push(now);
      logoTapTimestampsRef.current = recent;

      if (recent.length >= 5) {
        e.preventDefault();
        logoTapTimestampsRef.current = [];
        if (!isAdminUnlocked) {
          setShowAdminLogin(true);
        }
      }
    },
    [isAdminUnlocked]
  );

  const handleSaveProducts = useCallback(async (nextProducts: Product[]) => {
    setProducts(nextProducts);
    setSupabaseProductsEmpty(nextProducts.length === 0);
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(nextProducts));
    } catch {
      // Ignore storage quota errors
    }
    try {
      await saveProductsToSupabase(nextProducts);
    } catch {
      // Ignore sync errors - local data is still saved
    }
    // Remove deleted or out-of-stock products from active cart
    setCart((prev) => {
      const validIds = new Set(
        nextProducts.filter((p) => p.inStock).map((p) => p.id)
      );
      const next: Record<string, number> = {};
      Object.entries(prev).forEach(([id, qty]) => {
        if (validIds.has(id) && qty > 0) {
          next[id] = qty;
        }
      });
      return next;
    });
  }, []);

  const handleUploadDefaultProducts = useCallback(async () => {
    setIsUploadingDefaults(true);
    try {
      await handleSaveProducts(PRODUCTS);
      setSupabaseProductsEmpty(false);
    } finally {
      setIsUploadingDefaults(false);
    }
  }, [handleSaveProducts]);

  const handleSaveStoreConfig = useCallback((nextConfig: StoreConfig) => {
    setStoreConfig(nextConfig);
    try {
      localStorage.setItem(STORE_CONFIG_STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleResetDefaults = useCallback(() => {
    setProducts(PRODUCTS);
    setStoreConfig(STORE_CONFIG);
    try {
      localStorage.removeItem(PRODUCTS_STORAGE_KEY);
      localStorage.removeItem(STORE_CONFIG_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleExportHtml = useCallback(() => {
    downloadSingleHtmlFile(products, storeConfig);
  }, [products, storeConfig]);

  const handleAdminLogout = useCallback(async () => {
    setIsAdminUnlocked(false);
    setShowAdminLogin(false);
    clearAdminHashFromUrl();
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign out errors
    }
  }, []);

  const handleCancelAdminLogin = useCallback(() => {
    setShowAdminLogin(false);
    setAdminError('');
    clearAdminHashFromUrl();
  }, []);

  const handleAdminLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isAdminLoggingIn) return;
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setAdminError('برجاء ملء جميع الحقول.');
      return;
    }
    setIsAdminLoggingIn(true);
    setAdminError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword,
      });
      if (error) {
        setAdminError(error.message || 'بيانات الدخول غير صحيحة.');
        setIsAdminLoggingIn(false);
        return;
      }
      setShowAdminLogin(false);
      setIsAdminUnlocked(true);
      setAdminEmail('');
      setAdminPassword('');
    } catch {
      setAdminError('تعذّر الاتصال بخدمة الدخول. تأكد من الاتصال بالإنترنت.');
    } finally {
      setIsAdminLoggingIn(false);
    }
  };

  const totalCartItems = useMemo(() => {
    const validIds = new Set(
      products.filter((p) => p.inStock).map((p) => p.id)
    );
    return Object.entries(cart).reduce(
      (sum, [id, qty]) => (validIds.has(id) ? sum + qty : sum),
      0
    );
  }, [cart, products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === 'all' || product.category === activeCategory;
      const matchesSearch =
        normalizedQuery.length === 0 ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.specs.toLowerCase().includes(normalizedQuery) ||
        product.categoryLabel.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, searchQuery]);

  const handleAddToCart = (productId: string) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  const handleClearCart = () => {
    setCart({});
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
  };

  // Render Admin Panel exclusively when authenticated in memory
  if (isAdminUnlocked) {
    return (
      <>
        {supabaseProductsEmpty && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233C]/80 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-[#E4DDD0] bg-[#FAF7F2] p-6 shadow-2xl"
              dir="rtl"
            >
              <h2 className="mb-3 text-center text-lg font-extrabold text-[#14233C]">
                رفع المنتجات الافتراضية
              </h2>
              <p className="mb-5 text-center text-sm text-[#526075]">
                جدول المنتجات في قاعدة البيانات فارغ. يمكنك رفع المنتجات الافتراضية دفعة واحدة أو متابعة التعديل يدوياً.
              </p>
              <button
                type="button"
                disabled={isUploadingDefaults}
                onClick={handleUploadDefaultProducts}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#14233C] px-4 py-3 text-base font-extrabold text-white transition-colors hover:bg-[#1E3356] disabled:opacity-60"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isUploadingDefaults ? 'جارٍ الرفع...' : 'رفع المنتجات الافتراضية'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSupabaseProductsEmpty(false)}
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E4DDD0] bg-white px-4 py-2.5 text-sm font-bold text-[#526075] transition-colors hover:border-[#14233C]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>الدخول للوحة التحكم</span>
              </button>
            </div>
          </div>
        )}

        <AdminPanel
          products={products}
          storeConfig={storeConfig}
          onSaveProducts={handleSaveProducts}
          onSaveStoreConfig={handleSaveStoreConfig}
          onResetDefaults={handleResetDefaults}
          onExportHtml={handleExportHtml}
          onLogout={handleAdminLogout}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#14233C]">
      {/* 1. Top Navigation Bar (Strict 3-Zone Contract — Zero admin hints) */}
      <header className="sticky top-0 z-40 border-b border-[#E4DDD0] bg-[#FAF7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#top"
            onClick={handleBrandTap}
            className="shrink-0 select-none whitespace-nowrap text-xl font-extrabold tracking-tight text-[#14233C]"
          >
            {storeConfig.storeName}
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-bold text-[#526075] md:flex"
            aria-label="التنقل الرئيسي"
          >
            <a
              href="#catalog"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#14233C]"
            >
              الكتالوج
            </a>
            <a
              href="#categories"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#14233C]"
            >
              التصنيفات
            </a>
            <a
              href="#highlights"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#14233C]"
            >
              عن المكتبة
            </a>
            <a
              href="#contact"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#14233C]"
            >
              تواصل معنا
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#14233C] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#1E3356] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A3E]"
            >
              <ShoppingBag className="h-4 w-4 text-[#C99D4E]" aria-hidden="true" />
              <span>سلة الطلبات</span>
              <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded bg-[#B88A3E] px-1.5 text-xs font-extrabold tabular-nums text-white">
                {totalCartItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero & Live Search Section */}
      <section
        id="top"
        className="border-b border-[#E4DDD0] bg-gradient-to-b from-[#F4EDE1] to-[#FAF7F2] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="mb-2.5 text-xs font-bold tracking-wide text-[#966D28] sm:text-sm">
            كشاكيل وكراريس · أقلام ومستلزمات مكتب · أدوات هندسية وفنية
          </p>

          <h1 className="mb-3 text-3xl font-extrabold leading-tight text-[#14233C] sm:text-5xl">
            {storeConfig.storeName}
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-[#526075] sm:text-lg">
            {storeConfig.tagline}
          </p>

          {/* Live Search Bar */}
          <div className="mx-auto max-w-xl">
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#526075]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم المنتج أو المواصفات (مثل: كشكول، قلم، ألوان)..."
                aria-label="ابحث في منتجات مكتبة مسك"
                className="h-13 w-full rounded-xl border border-[#E4DDD0] bg-white pr-12 pl-20 text-sm text-[#14233C] shadow-xs placeholder:text-[#526075]/75 focus:border-[#B88A3E] focus:ring-3 focus:ring-[#B88A3E]/15 focus:outline-none sm:text-base"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md bg-[#F2ECE1] px-2.5 py-1 text-xs font-bold text-[#14233C] transition-colors hover:bg-[#E4DDD0]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مسح</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Category Filter Bar & Product Grid */}
      <main id="catalog" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div
          id="categories"
          className="mb-8 flex flex-col gap-4 border-b border-[#E4DDD0] pb-6 lg:flex-row lg:items-center lg:justify-between"
        >
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="تصنيفات منتجات مكتبة مسك"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.key;
              return (
                <button
                  key={category.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category.key)}
                  className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A3E] ${
                    isActive
                      ? 'border-[#14233C] bg-[#14233C] text-white'
                      : 'border-[#E4DDD0] bg-white text-[#526075] hover:border-[#B88A3E] hover:text-[#14233C]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <p className="text-sm font-semibold tabular-nums text-[#526075]">
            عرض {filteredProducts.length} من أصل {products.length} منتج
          </p>
        </div>

        {/* Product Grid */}
        {isLoadingProducts ? (
          <div className="py-16 text-center text-sm font-bold text-[#526075]">
            جارٍ تحميل المنتجات...
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                storeConfig={storeConfig}
                cartQty={cart[product.id] || 0}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E4DDD0] bg-white px-6 py-14 text-center">
            <h2 className="mb-2 text-lg font-extrabold text-[#14233C]">
              لم يتم العثور على منتجات مطابقة
            </h2>
            <p className="mx-auto mb-6 max-w-md text-sm text-[#526075]">
              لا توجد نتائج مطابقة لبحثك الحالي. جرّب كتابة كلمة بحث أخرى أو استعرض جميع منتجات المكتبة.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#14233C] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1E3356]"
            >
              عرض جميع المنتجات
            </button>
          </div>
        )}
      </main>

      {/* 4. Store Pillars / Highlights */}
      <section
        id="highlights"
        className="border-t border-[#E4DDD0] bg-[#F2ECE1]/65 py-12"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
              <p className="mb-1 text-xs font-bold text-[#966D28]">01 · جودة مختارة</p>
              <h3 className="mb-2 text-base font-extrabold text-[#14233C]">
                ورق وأدوات تتحمل الاستخدام اليومي
              </h3>
              <p className="text-sm leading-relaxed text-[#526075]">
                نختار الكراريس والأقلام والأدوات الهندسية بعناية لتناسب طلاب المدارس والجامعات والمكاتب طوال العام الدراسي.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
              <p className="mb-1 text-xs font-bold text-[#966D28]">02 · طلب مباشر</p>
              <h3 className="mb-2 text-base font-extrabold text-[#14233C]">
                اطلب منتجاً واحداً أو قائمة كاملة عبر واتساب
              </h3>
              <p className="text-sm leading-relaxed text-[#526075]">
                سواء كنت تحتاج كشكولاً واحداً أو تجهيز قائمة المدرسة بالكامل، يمكنك إرسال طلبك برسالة جاهزة خلال ثوانٍ.
              </p>
            </div>

            <div className="rounded-xl border border-[#E4DDD0] bg-white p-6">
              <p className="mb-1 text-xs font-bold text-[#966D28]">03 · أسعار واضحة</p>
              <h3 className="mb-2 text-base font-extrabold text-[#14233C]">
                شفافية كاملة بالجنيه المصري
              </h3>
              <p className="text-sm leading-relaxed text-[#526075]">
                جميع المنتجات معروضة بمواصفاتها الدقيقة وسعرها المحدث بالجنيه المصري لتجهيز ميزانيتك بسهولة قبل الشراء.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Footer Section */}
      <footer
        id="contact"
        className="border-t-[3px] border-[#B88A3E] bg-[#14233C] py-12 text-[#E7E2D8]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-10 md:grid-cols-3">
            <div>
              <h2 className="mb-3 text-lg font-extrabold text-white">
                {storeConfig.storeName}
              </h2>
              <p className="mb-4 text-sm leading-relaxed text-[#CBD3DF]">
                {storeConfig.tagline}. وجهتك الأولى للأدوات المدرسية والمكتبية والهندسية والفنية.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-[#C99D4E]">
                {CATEGORIES.filter((c) => c.key !== 'all').map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.key);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:underline"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-base font-extrabold text-white">
                العنوان ومواعيد العمل
              </h3>
              <ul className="space-y-3 text-sm text-[#CBD3DF]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C99D4E]" aria-hidden="true" />
                  <span>{storeConfig.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C99D4E]" aria-hidden="true" />
                  <span>{storeConfig.workingHours}</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-base font-extrabold text-white">
                بيانات التواصل والطلبات
              </h3>
              <ul className="space-y-3 text-sm text-[#CBD3DF]">
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#C99D4E]" aria-hidden="true" />
                  <span dir="ltr" className="tabular-nums">
                    {storeConfig.phoneDisplay}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#C99D4E]" aria-hidden="true" />
                  <span dir="ltr">{storeConfig.email}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-xs text-[#9AA7BC] sm:flex-row">
            <p>
              جميع الحقوق محفوظة &copy; {new Date().getFullYear()} {storeConfig.storeName}
            </p>
            <p>الأسعار المعروضة بالجنيه المصري ({storeConfig.currencyLabel})</p>
          </div>
        </div>
      </footer>

      {/* Slide-Over Multi-Item WhatsApp Basket Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        products={products}
        storeConfig={storeConfig}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Hidden Admin Login Modal */}
      {showAdminLogin && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14233C]/95 p-4"
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="تسجيل دخول الإدارة"
        >
          <div className="w-full max-w-sm rounded-3xl border border-[#E4DDD0] bg-[#FAF7F2] p-6 shadow-2xl sm:p-8">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#B88A3E]/30 bg-[#14233C] text-[#C99D4E]">
                <Lock className="h-7 w-7" aria-hidden="true" />
              </div>
              <h1 className="text-xl font-extrabold text-[#14233C]">تسجيل دخول الإدارة</h1>
              <p className="mt-1.5 text-sm text-[#526075]">
                أدخل إيميلك وكلمة المرور للمتابعة إلى إدارة الكتالوج
              </p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="adminEmailInput"
                  className="mb-2 block text-center text-xs font-bold text-[#14233C]"
                >
                  الإيميل
                </label>
                <input
                  id="adminEmailInput"
                  type="email"
                  dir="ltr"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="h-14 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-center text-sm text-[#14233C] focus:border-[#B88A3E] focus:ring-3 focus:ring-[#B88A3E]/20 focus:outline-none"
                  placeholder="misk11@misk.com"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="adminPasswordInput"
                  className="mb-2 block text-center text-xs font-bold text-[#14233C]"
                >
                  كلمة المرور
                </label>
                <input
                  id="adminPasswordInput"
                  type="password"
                  dir="ltr"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="h-14 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-center text-sm font-bold tabular-nums text-[#14233C] focus:border-[#B88A3E] focus:ring-3 focus:ring-[#B88A3E]/20 focus:outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              {adminError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-xs font-bold text-red-800"
                >
                  {adminError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={
                    isAdminLoggingIn ||
                    adminEmail.trim().length === 0 ||
                    adminPassword.trim().length === 0
                  }
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#14233C] px-4 py-3 text-base font-extrabold text-white transition-colors hover:bg-[#1E3356] disabled:opacity-60"
                >
                  {isAdminLoggingIn ? 'جارٍ الدخول...' : 'دخول'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelAdminLogin}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E4DDD0] bg-white px-4 py-2.5 text-sm font-bold text-[#526075] transition-colors hover:border-[#14233C] hover:text-[#14233C]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  <span>العودة للكتالوج</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}