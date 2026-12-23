import {
  CATEGORIES,
  ILLUSTRATION_OPTIONS,
  PRODUCTS,
  type Product,
  STORE_CONFIG,
  type StoreConfig,
} from '../data/catalog';
import { PRODUCT_SVG_MARKUP } from '../data/illustrations';
import {
  ADMIN_LOCKOUT_MS,
  ADMIN_MAX_ATTEMPTS,
  ADMIN_PIN_SHA256,
  ADMIN_URL_HASH,
} from './adminAuth';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/**
 * Generates a complete, self-contained single-file HTML catalog for مكتبة مسك
 * including:
 * - Embedded CSS, Cairo font, RTL layout, navy/ivory/gold identity
 * - Embedded crisp SVG stationery illustrations
 * - Live search, category filter, single & multi-item WhatsApp ordering
 * - Hidden Mobile-First Admin Panel (#misk-admin-2026 or 5 quick taps on logo)
 *   with SHA-256 PIN login (default 2026), 1-minute lockout, compact mobile cards,
 *   add/edit/delete modals, store settings tab, localStorage persistence, and
 *   self-updating HTML export button.
 */
export function generateSingleHtmlCatalog(
  products: Product[] = PRODUCTS,
  storeConfig: StoreConfig = STORE_CONFIG
): string {
  const safeStoreName = escapeHtml(storeConfig.storeName);
  const safeTagline = escapeHtml(storeConfig.tagline);
  const safeAddress = escapeHtml(storeConfig.address);
  const safeWorkingHours = escapeHtml(storeConfig.workingHours);
  const safePhoneDisplay = escapeHtml(storeConfig.phoneDisplay);
  const safeEmail = escapeHtml(storeConfig.email);
  const safeCurrencyLabel = escapeHtml(storeConfig.currencyLabel);

  const serializedStoreConfig = safeJsonForScript({
    storeName: storeConfig.storeName,
    tagline: storeConfig.tagline,
    whatsappPhone: storeConfig.whatsappPhone,
    currencyLabel: storeConfig.currencyLabel,
    currencyShort: storeConfig.currencyShort,
    address: storeConfig.address,
    phoneDisplay: storeConfig.phoneDisplay,
    email: storeConfig.email,
    workingHours: storeConfig.workingHours,
  });

  const serializedProducts = safeJsonForScript(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      specs: p.specs,
      category: p.category,
      categoryLabel: p.categoryLabel,
      price: p.price,
      inStock: p.inStock !== false,
      svgId: p.svgId,
    }))
  );

  const serializedCategories = safeJsonForScript(CATEGORIES);
  const serializedIllustrations = safeJsonForScript(ILLUSTRATION_OPTIONS);
  const serializedSvgs = safeJsonForScript(PRODUCT_SVG_MARKUP);

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeStoreName} | كتالوج الأدوات المكتبية والمدرسية</title>
  <meta name="description" content="${safeTagline}" />

  <!-- استيراد خط القاهرة (Cairo) من Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />

  <style>
    /* ========================================================================
       1. المتغيرات اللونية والهوية البصرية (أزرق كحلي، عاجي دافئ، ذهبي مطفي)
       ======================================================================== */
    :root {
      --navy: #14233C;
      --navy-soft: #1E3356;
      --ivory: #FAF7F2;
      --sand: #F2ECE1;
      --surface: #FFFFFF;
      --border: #E4DDD0;
      --border-strong: #D4C8B4;
      --gold: #B88A3E;
      --gold-deep: #966D28;
      --muted: #526075;
      --whatsapp: #15803D;
      --whatsapp-hover: #166534;
      --danger: #B91C1C;
      --danger-hover: #991B1B;
      --danger-bg: #FEF2F2;
      --danger-border: #FECACA;
      --radius-xl: 18px;
      --radius-lg: 14px;
      --radius-md: 10px;
      --radius-sm: 8px;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { font-family: 'Cairo', system-ui, -apple-system, sans-serif; scroll-behavior: smooth; }
    body { background: var(--ivory); color: var(--navy); line-height: 1.65; -webkit-font-smoothing: antialiased; }
    a { color: inherit; text-decoration: none; }
    button, input, select, textarea { font-family: inherit; }
    button { cursor: pointer; }
    .hidden { display: none !important; }
    .container { width: 100%; max-width: 1152px; margin: 0 auto; padding: 0 18px; }

    /* ========================================================================
       2. الشريط العلوي (واجهة العملاء)
       ======================================================================== */
    .topbar {
      position: sticky; top: 0; z-index: 40;
      background: rgba(250, 247, 242, 0.95);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; height: 64px; }
    .brand {
      font-size: 1.28rem; font-weight: 800; color: var(--navy);
      white-space: nowrap; flex-shrink: 0; user-select: none; -webkit-user-select: none;
    }
    .nav-links { display: flex; align-items: center; gap: 24px; font-size: 0.92rem; font-weight: 700; color: var(--muted); }
    .nav-links a { white-space: nowrap; transition: color 150ms ease; }
    .nav-links a:hover { color: var(--navy); }
    .cart-trigger {
      display: inline-flex; align-items: center; gap: 8px;
      background: var(--navy); color: #FFF; border: none; border-radius: var(--radius-sm);
      padding: 8px 14px; min-height: 40px; font-size: 0.88rem; font-weight: 700; white-space: nowrap;
    }
    .cart-trigger:hover { background: var(--navy-soft); }
    .cart-count {
      font-variant-numeric: tabular-nums; background: var(--gold); color: #FFF;
      min-width: 22px; height: 22px; padding: 0 6px; border-radius: 5px;
      display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 800;
    }

    /* ========================================================================
       3. قسم الترحيب والبحث الفوري
       ======================================================================== */
    .hero {
      padding: 48px 0 38px; border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, #F4EDE1 0%, var(--ivory) 100%);
    }
    .hero-box { max-width: 720px; margin: 0 auto; text-align: center; }
    .hero-kicker { font-size: 0.82rem; font-weight: 700; color: var(--gold-deep); margin-bottom: 10px; }
    .hero h1 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; line-height: 1.25; margin-bottom: 10px; }
    .hero-tagline { font-size: 1.05rem; color: var(--muted); margin-bottom: 26px; }
    .search-wrap { position: relative; max-width: 560px; margin: 0 auto; }
    .search-input {
      width: 100%; height: 52px; padding: 0 46px 0 64px;
      font-size: 0.96rem; color: var(--navy); background: var(--surface);
      border: 1px solid var(--border); border-radius: 12px; outline: none;
    }
    .search-input:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(184, 138, 62, 0.16); }
    .search-icon { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; display: flex; }
    .search-clear {
      position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
      border: none; background: var(--sand); color: var(--navy); border-radius: 6px;
      padding: 5px 10px; font-size: 0.78rem; font-weight: 700; display: none;
    }
    .search-clear.visible { display: inline-block; }

    /* ========================================================================
       4. التصنيفات وشبكة المنتجات
       ======================================================================== */
    .catalog-section { padding: 36px 0 56px; }
    .filter-header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 14px; padding-bottom: 20px; margin-bottom: 26px; border-bottom: 1px solid var(--border);
    }
    .filter-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .filter-btn {
      min-height: 42px; padding: 8px 16px; border-radius: var(--radius-sm);
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      font-size: 0.88rem; font-weight: 700; white-space: nowrap;
    }
    .filter-btn.active { background: var(--navy); border-color: var(--navy); color: #FFF; }
    .results-count { font-size: 0.88rem; font-weight: 600; color: var(--muted); font-variant-numeric: tabular-nums; }

    .product-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
    .product-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      overflow: hidden; display: flex; flex-direction: column;
      transition: transform 150ms ease, box-shadow 150ms ease;
    }
    .product-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(20, 35, 60, 0.06); }
    .card-illustration {
      aspect-ratio: 4 / 3; background: var(--sand); border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .card-illustration.out-of-stock { opacity: 0.5; filter: grayscale(35%); }
    .card-illustration svg { width: 100%; height: 100%; max-width: 190px; max-height: 142px; }
    .card-body { padding: 18px; display: flex; flex-direction: column; flex: 1; }
    .card-meta { display: flex; align-items: center; gap: 8px; font-size: 0.78rem; font-weight: 700; margin-bottom: 6px; }
    .card-category { color: var(--gold-deep); }
    .card-out-text { color: var(--danger); }
    .card-title { font-size: 1rem; font-weight: 800; line-height: 1.4; margin-bottom: 6px; }
    .card-specs { font-size: 0.85rem; color: var(--muted); line-height: 1.55; margin-bottom: 16px; flex: 1; }
    .card-price-row {
      display: flex; align-items: baseline; justify-content: space-between;
      padding-top: 12px; border-top: 1px solid var(--border); margin-bottom: 12px;
    }
    .price-value { font-size: 1.25rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .price-currency { font-size: 0.82rem; font-weight: 700; color: var(--muted); margin-right: 4px; }
    .card-actions { display: grid; grid-template-columns: 1fr auto; gap: 8px; }
    .btn-whatsapp {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      min-height: 44px; background: var(--whatsapp); color: #FFF; border: none;
      border-radius: var(--radius-sm); padding: 10px 14px; font-size: 0.88rem; font-weight: 700; white-space: nowrap;
    }
    .btn-whatsapp:hover { background: var(--whatsapp-hover); }
    .btn-add-cart {
      display: inline-flex; align-items: center; justify-content: center;
      min-height: 44px; background: var(--sand); color: var(--navy); border: 1px solid var(--border);
      border-radius: var(--radius-sm); padding: 10px 14px; font-size: 0.86rem; font-weight: 700; white-space: nowrap;
    }
    .btn-unavailable {
      display: inline-flex; align-items: center; justify-content: center; width: 100%;
      min-height: 44px; background: var(--sand); color: var(--muted); border: 1px solid var(--border);
      border-radius: var(--radius-sm); font-size: 0.88rem; font-weight: 700;
    }
    .empty-state {
      text-align: center; padding: 48px 20px; background: var(--surface);
      border: 1px solid var(--border); border-radius: 16px; display: none;
    }
    .empty-state.visible { display: block; }
    .btn-reset {
      margin-top: 14px; background: var(--navy); color: #FFF; border: none;
      border-radius: var(--radius-sm); min-height: 44px; padding: 10px 20px; font-weight: 700;
    }

    /* ========================================================================
       5. التذييل (Footer)
       ======================================================================== */
    .footer { background: var(--navy); color: #E7E2D8; padding: 44px 0 26px; border-top: 3px solid var(--gold); }
    .footer-grid { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 28px; padding-bottom: 28px; border-bottom: 1px solid rgba(255,255,255,0.12); }
    .footer h3 { color: #FFF; font-size: 1.05rem; font-weight: 800; margin-bottom: 10px; }
    .footer p, .footer li { font-size: 0.9rem; color: #CBD3DF; line-height: 1.8; }
    .footer ul { list-style: none; }
    .footer-bottom { padding-top: 18px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; font-size: 0.82rem; color: #9AA7BC; }

    /* ========================================================================
       6. سلة الطلبات الجانبية
       ======================================================================== */
    .drawer-backdrop { position: fixed; inset: 0; background: rgba(20, 35, 60, 0.45); z-index: 60; display: none; }
    .drawer-backdrop.open { display: block; }
    .cart-drawer {
      position: fixed; top: 0; bottom: 0; left: 0; width: min(420px, 100%);
      background: var(--ivory); z-index: 70; display: flex; flex-direction: column;
      border-right: 1px solid var(--border); transform: translateX(-100%); transition: transform 180ms ease;
    }
    .cart-drawer.open { transform: translateX(0); }
    .drawer-head { padding: 16px 18px; background: var(--surface); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
    .drawer-close { background: var(--sand); border: 1px solid var(--border); border-radius: var(--radius-sm); min-height: 40px; padding: 6px 14px; font-weight: 700; color: var(--navy); }
    .drawer-items { flex: 1; overflow-y: auto; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px; }
    .cart-item { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .cart-item-info h4 { font-size: 0.92rem; font-weight: 700; margin-bottom: 2px; }
    .cart-item-info span { font-size: 0.82rem; color: var(--muted); font-variant-numeric: tabular-nums; }
    .qty-controls { display: flex; align-items: center; gap: 6px; }
    .qty-btn { width: 32px; height: 32px; border: 1px solid var(--border); background: var(--sand); border-radius: 6px; font-weight: 800; color: var(--navy); }
    .qty-val { min-width: 24px; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
    .drawer-footer { padding: 16px 18px; background: var(--surface); border-top: 1px solid var(--border); }
    .total-row { display: flex; justify-content: space-between; font-size: 1.08rem; font-weight: 800; margin-bottom: 12px; font-variant-numeric: tabular-nums; }

    /* ========================================================================
       7. لوحة الإدارة المخفية (Mobile-First)
       ======================================================================== */
    .admin-overlay { position: fixed; inset: 0; z-index: 100; background: rgba(20, 35, 60, 0.96); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .admin-login-card { width: 100%; max-width: 360px; background: var(--ivory); border: 1px solid var(--border); border-radius: 22px; padding: 26px 22px; text-align: center; }
    .admin-login-icon { width: 54px; height: 54px; margin: 0 auto 14px; border-radius: 14px; background: var(--navy); color: #C99D4E; display: flex; align-items: center; justify-content: center; }
    .admin-pin-input {
      width: 100%; height: 56px; border: 1px solid var(--border-strong); border-radius: 12px;
      background: #FFF; text-align: center; font-size: 1.5rem; font-weight: 800;
      letter-spacing: 0.45em; font-variant-numeric: tabular-nums; margin: 14px 0 12px;
    }
    .admin-alert { background: var(--danger-bg); border: 1px solid var(--danger-border); color: var(--danger); border-radius: 10px; padding: 10px 12px; font-size: 0.82rem; font-weight: 700; margin-bottom: 12px; }
    .admin-shell { min-height: 100vh; background: var(--ivory); padding-bottom: 64px; }
    .admin-topbar { position: sticky; top: 0; z-index: 50; background: var(--navy); color: #FFF; border-bottom: 2px solid var(--gold); }
    .admin-topbar-inner { max-width: 820px; margin: 0 auto; padding: 0 16px; height: 58px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .admin-topbar h1 { font-size: 1rem; font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .admin-logout-btn { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.22); color: #FFF; border-radius: 8px; min-height: 40px; padding: 6px 12px; font-size: 0.82rem; font-weight: 700; white-space: nowrap; }
    .admin-main { max-width: 820px; margin: 0 auto; padding: 18px 16px; }
    .admin-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; background: var(--sand); border: 1px solid var(--border); border-radius: 12px; padding: 6px; margin-bottom: 16px; }
    .admin-tab { min-height: 44px; border: none; border-radius: 8px; background: transparent; color: var(--muted); font-size: 0.9rem; font-weight: 800; }
    .admin-tab.active { background: var(--navy); color: #FFF; }
    .admin-export-box { background: #FFF; border: 1px solid rgba(184, 138, 62, 0.45); border-radius: 14px; padding: 14px; margin-bottom: 16px; }
    .admin-export-box p { font-size: 0.8rem; color: var(--muted); margin-bottom: 10px; line-height: 1.6; }
    .btn-block { width: 100%; min-height: 48px; border-radius: 12px; border: none; font-size: 0.95rem; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
    .btn-gold { background: var(--gold); color: #FFF; }
    .btn-navy { background: var(--navy); color: #FFF; }
    .btn-outline { background: #FFF; border: 1px solid var(--border-strong); color: var(--navy); }
    .btn-danger { background: var(--danger); color: #FFF; }
    .admin-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; text-align: center; }
    .admin-stat { background: #FFF; border: 1px solid var(--border); border-radius: 12px; padding: 10px 6px; }
    .admin-stat strong { display: block; font-size: 1.15rem; font-variant-numeric: tabular-nums; }
    .admin-stat span { font-size: 0.72rem; font-weight: 700; color: var(--muted); }
    .admin-card-list { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 14px; }
    .admin-card { background: #FFF; border: 1px solid var(--border); border-radius: 14px; padding: 14px; }
    .admin-card-top { display: flex; gap: 12px; align-items: flex-start; }
    .admin-thumb { width: 62px; height: 62px; flex-shrink: 0; border-radius: 10px; background: var(--sand); border: 1px solid var(--border); padding: 6px; display: flex; align-items: center; justify-content: center; }
    .admin-thumb svg { width: 100%; height: 100%; }
    .admin-thumb.out { opacity: 0.5; }
    .admin-card-meta { font-size: 0.75rem; font-weight: 700; margin-bottom: 3px; }
    .admin-card-name { font-size: 0.94rem; font-weight: 800; line-height: 1.4; }
    .admin-card-price { font-size: 1rem; font-weight: 800; margin-top: 4px; font-variant-numeric: tabular-nums; }
    .admin-card-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); }
    .admin-card-actions button { min-height: 44px; border-radius: 10px; font-size: 0.88rem; font-weight: 700; }
    .btn-edit-sm { background: var(--sand); border: 1px solid var(--border-strong); color: var(--navy); }
    .btn-del-sm { background: var(--danger-bg); border: 1px solid var(--danger-border); color: var(--danger); }
    .admin-form-card { background: #FFF; border: 1px solid var(--border); border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
    .field label { display: block; font-size: 0.85rem; font-weight: 800; margin-bottom: 6px; }
    .field input, .field select, .field textarea { width: 100%; border: 1px solid var(--border-strong); border-radius: 10px; background: var(--ivory); padding: 11px 14px; font-size: 0.92rem; color: var(--navy); }
    .field input, .field select { min-height: 46px; }
    .admin-modal-bg { position: fixed; inset: 0; z-index: 120; background: rgba(20, 35, 60, 0.55); display: flex; align-items: flex-end; justify-content: center; }
    .admin-sheet { width: 100%; max-width: 520px; max-height: 92vh; background: var(--ivory); border-radius: 22px 22px 0 0; display: flex; flex-direction: column; overflow: hidden; }
    .admin-sheet-head { background: #FFF; border-bottom: 1px solid var(--border); padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; }
    .admin-sheet-body { flex: 1; overflow-y: auto; padding: 16px 18px; display: flex; flex-direction: column; gap: 13px; }
    .stock-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .stock-btn { min-height: 46px; border-radius: 10px; border: 1px solid var(--border); background: #FFF; font-weight: 800; color: var(--muted); }
    .stock-btn.active-in { background: var(--whatsapp); border-color: var(--whatsapp); color: #FFF; }
    .stock-btn.active-out { background: var(--danger); border-color: var(--danger); color: #FFF; }
    .icon-picker { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .icon-opt { border: 1px solid var(--border); border-radius: 10px; background: #FFF; padding: 6px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 0.65rem; font-weight: 700; color: var(--muted); }
    .icon-opt.active { border-color: var(--gold); background: var(--sand); color: var(--navy); }
    .icon-opt svg { width: 42px; height: 32px; }
    .admin-confirm-bg { position: fixed; inset: 0; z-index: 130; background: rgba(20, 35, 60, 0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .admin-confirm-box { width: 100%; max-width: 360px; background: var(--ivory); border-radius: 16px; padding: 20px; border: 1px solid var(--border); }
    .toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 150; background: var(--navy); color: #FFF; padding: 10px 20px; border-radius: 10px; font-size: 0.85rem; font-weight: 700; }

    @media (min-width: 640px) {
      .admin-card-list { grid-template-columns: 1fr 1fr; }
      .admin-modal-bg { align-items: center; padding: 16px; }
      .admin-sheet { border-radius: 18px; }
    }
    @media (max-width: 960px) {
      .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .footer-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 640px) {
      .nav-links { display: none; }
      .product-grid { grid-template-columns: 1fr; }
      .footer-grid { grid-template-columns: 1fr; }
      .card-actions { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>

  <!-- ============================= واجهة العملاء ============================= -->
  <div id="storefrontView">
    <header class="topbar">
      <div class="container topbar-inner">
        <a href="#top" class="brand" id="storeBrandLogo">${safeStoreName}</a>
        <nav class="nav-links" aria-label="التنقل الرئيسي">
          <a href="#catalog">الكتالوج</a>
          <a href="#categories">التصنيفات</a>
          <a href="#contact">تواصل معنا</a>
        </nav>
        <button type="button" class="cart-trigger" id="openCartBtn">
          <span>سلة الطلبات</span>
          <span class="cart-count" id="cartCount">0</span>
        </button>
      </div>
    </header>

    <section class="hero" id="top">
      <div class="container">
        <div class="hero-box">
          <p class="hero-kicker">كشاكيل وكراريس · أقلام ومستلزمات مكتب · أدوات هندسية وفنية</p>
          <h1 id="heroStoreName">${safeStoreName}</h1>
          <p class="hero-tagline" id="heroTagline">${safeTagline}</p>

          <div class="search-wrap">
            <span class="search-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </span>
            <input type="search" id="searchInput" class="search-input" placeholder="ابحث باسم المنتج أو المواصفات (مثل: كشكول، قلم، ألوان)..." aria-label="ابحث في المنتجات" />
            <button type="button" class="search-clear" id="clearSearchBtn">مسح</button>
          </div>
        </div>
      </div>
    </section>

    <main class="catalog-section" id="catalog">
      <div class="container">
        <div class="filter-header" id="categories">
          <div class="filter-tabs" id="categoryTabs" role="tablist" aria-label="تصنيفات المنتجات"></div>
          <div class="results-count" id="resultsCount"></div>
        </div>

        <div class="product-grid" id="productGrid"></div>

        <div class="empty-state" id="emptyState">
          <h3>لم يتم العثور على منتجات مطابقة</h3>
          <p>جرّب البحث بكلمة أخرى أو اختر «الكل» لعرض جميع المنتجات.</p>
          <button type="button" class="btn-reset" id="resetFiltersBtn">عرض كل المنتجات</button>
        </div>
      </div>
    </main>

    <footer class="footer" id="contact">
      <div class="container">
        <div class="footer-grid">
          <div>
            <h3 id="footerStoreName">${safeStoreName}</h3>
            <p id="footerTagline">${safeTagline}</p>
          </div>
          <div>
            <h3>العنوان ومواعيد العمل</h3>
            <ul>
              <li id="footerAddress">${safeAddress}</li>
              <li id="footerHours">${safeWorkingHours}</li>
            </ul>
          </div>
          <div>
            <h3>بيانات التواصل والطلبات</h3>
            <ul>
              <li dir="ltr" id="footerPhone" style="text-align:right">${safePhoneDisplay}</li>
              <li dir="ltr" id="footerEmail" style="text-align:right">${safeEmail}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span id="footerCopy">جميع الحقوق محفوظة &copy; ${safeStoreName}</span>
          <span>الأسعار بالجنيه المصري (${safeCurrencyLabel})</span>
        </div>
      </div>
    </footer>

    <div class="drawer-backdrop" id="drawerBackdrop"></div>
    <aside class="cart-drawer" id="cartDrawer" aria-label="سلة الطلبات">
      <div class="drawer-head">
        <h2>سلة طلباتك</h2>
        <button type="button" class="drawer-close" id="closeCartBtn">إغلاق</button>
      </div>
      <div class="drawer-items" id="cartItems"></div>
      <div class="drawer-footer">
        <div class="total-row">
          <span>الإجمالي التقريبي</span>
          <span id="cartTotal">0 ${safeCurrencyLabel}</span>
        </div>
        <button type="button" class="btn-whatsapp" id="sendCartWhatsappBtn" style="width:100%;padding:12px;">
          إرسال الطلب كاملاً عبر واتساب
        </button>
      </div>
    </aside>
  </div>

  <!-- ============================= شاشة دخول الإدارة المخفية ============================= -->
  <div id="adminLoginOverlay" class="admin-overlay hidden" role="dialog" aria-modal="true" aria-label="تسجيل دخول الإدارة">
    <div class="admin-login-card">
      <div class="admin-login-icon" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h2>تسجيل دخول الإدارة</h2>
      <p style="font-size:0.85rem;color:var(--muted);margin-top:4px;">أدخل رمز المرور الرقمي للمتابعة</p>
      <form id="adminLoginForm">
        <input id="adminPinInput" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="12" autocomplete="one-time-code" class="admin-pin-input" placeholder="••••" dir="ltr" />
        <div id="adminLoginMsg" class="admin-alert hidden"></div>
        <button type="submit" id="adminLoginSubmit" class="btn-block btn-navy" style="margin-bottom:8px;">دخول</button>
        <button type="button" id="adminLoginCancel" class="btn-block btn-outline">العودة للكتالوج</button>
      </form>
    </div>
  </div>

  <!-- ============================= لوحة تحكم الإدارة (Mobile-First) ============================= -->
  <div id="adminShell" class="admin-shell hidden">
    <header class="admin-topbar">
      <div class="admin-topbar-inner">
        <h1 id="adminHeaderTitle">إدارة ${safeStoreName}</h1>
        <button type="button" id="adminLogoutBtn" class="admin-logout-btn">تسجيل الخروج</button>
      </div>
    </header>
    <main class="admin-main">
      <div class="admin-tabs">
        <button type="button" class="admin-tab active" data-admin-tab="products" id="adminTabProducts">المنتجات</button>
        <button type="button" class="admin-tab" data-admin-tab="settings" id="adminTabSettings">إعدادات المتجر</button>
      </div>

      <div class="admin-export-box">
        <p>تُحفظ تعديلاتك تلقائياً على هذا الجهاز. لنشر التحديثات لجميع العملاء، اضغط بالأسفل لتحميل نسخة HTML المحدّثة.</p>
        <button type="button" id="adminExportHtmlBtn" class="btn-block btn-gold">حفظ وتحميل النسخة المحدّثة (HTML)</button>
      </div>

      <div id="adminProductsPane">
        <div class="admin-stats">
          <div class="admin-stat"><strong id="statTotal">0</strong><span>إجمالي</span></div>
          <div class="admin-stat"><strong id="statInStock" style="color:var(--whatsapp)">0</strong><span>متوفر</span></div>
          <div class="admin-stat"><strong id="statOut" style="color:var(--danger)">0</strong><span>نفد</span></div>
        </div>
        <button type="button" id="adminAddProductBtn" class="btn-block btn-navy">+ إضافة منتج جديد</button>
        <div class="admin-card-list" id="adminProductList"></div>
      </div>

      <form id="adminSettingsPane" class="admin-form-card hidden">
        <div class="field"><label for="setStoreName">اسم المتجر</label><input id="setStoreName" type="text" /></div>
        <div class="field"><label for="setWhatsapp">رقم الواتساب (صيغة دولية بدون +)</label><input id="setWhatsapp" type="tel" inputmode="numeric" dir="ltr" /></div>
        <div class="field"><label for="setPhoneDisplay">رقم الهاتف للعرض</label><input id="setPhoneDisplay" type="text" dir="ltr" /></div>
        <div class="field"><label for="setAddress">العنوان</label><textarea id="setAddress" rows="2"></textarea></div>
        <div class="field"><label for="setHours">مواعيد العمل</label><textarea id="setHours" rows="2"></textarea></div>
        <div class="field"><label for="setTagline">الشعار الوصفي</label><input id="setTagline" type="text" /></div>
        <div class="field"><label for="setEmail">البريد الإلكتروني</label><input id="setEmail" type="email" dir="ltr" /></div>
        <div id="adminSettingsError" class="admin-alert hidden"></div>
        <button type="submit" class="btn-block btn-navy">حفظ الإعدادات</button>
      </form>
    </main>
  </div>

  <!-- نافذة إضافة / تعديل منتج -->
  <div id="adminProductModal" class="admin-modal-bg hidden" role="dialog" aria-modal="true">
    <div class="admin-sheet">
      <div class="admin-sheet-head">
        <h2 id="productModalTitle">إضافة منتج جديد</h2>
        <button type="button" id="productModalClose" class="drawer-close">إغلاق</button>
      </div>
      <form id="productModalForm" class="admin-sheet-body">
        <div class="field"><label for="fName">اسم المنتج</label><input id="fName" type="text" /></div>
        <div class="field"><label for="fCategory">الفئة</label><select id="fCategory"></select></div>
        <div class="field"><label for="fPrice">السعر (جنيه مصري)</label><input id="fPrice" type="text" inputmode="decimal" dir="ltr" /></div>
        <div class="field"><label for="fSpecs">الوصف / المواصفات</label><textarea id="fSpecs" rows="2"></textarea></div>
        <div class="field">
          <label>حالة التوفر</label>
          <div class="stock-toggle">
            <button type="button" id="fStockIn" class="stock-btn active-in">متوفر</button>
            <button type="button" id="fStockOut" class="stock-btn">نفد</button>
          </div>
        </div>
        <div class="field">
          <label>الأيقونة</label>
          <div id="fIconPicker" class="icon-picker"></div>
        </div>
        <div id="productModalError" class="admin-alert hidden"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:6px;">
          <button type="submit" class="btn-block btn-navy">حفظ</button>
          <button type="button" id="productModalCancel" class="btn-block btn-outline">إلغاء</button>
        </div>
      </form>
    </div>
  </div>

  <!-- نافذة تأكيد الحذف -->
  <div id="adminDeleteModal" class="admin-confirm-bg hidden" role="dialog" aria-modal="true">
    <div class="admin-confirm-box">
      <h3 style="margin-bottom:8px;">تأكيد حذف المنتج</h3>
      <p id="deleteConfirmText" style="font-size:0.88rem;color:var(--muted);margin-bottom:16px;"></p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" id="confirmDeleteBtn" class="btn-block btn-danger">نعم، احذف</button>
        <button type="button" id="cancelDeleteBtn" class="btn-block btn-outline">إلغاء</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast hidden" role="status"></div>

  <script>
    /* ========================================================================
       إعدادات الدخول السري للوحة الإدارة
       ========================================================================
       - الرابط السري: ${ADMIN_URL_HASH}
       - أو الضغط 5 مرات متتالية على شعار "مكتبة مسك" خلال 3 ثوانٍ
       - الرمز الافتراضي (PIN): 2026
       - لتغيير رمز المرور، ولّد بصمة SHA-256 للرمز الجديد عبر Console المتصفح:
         crypto.subtle.digest('SHA-256', new TextEncoder().encode('رمزك_الجديد'))
           .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('')))
         ثم استبدل قيمة ADMIN_PIN_SHA256 بالأسفل.
       ======================================================================== */
    const ADMIN_URL_HASH = ${JSON.stringify(ADMIN_URL_HASH)};
    const ADMIN_PIN_SHA256 = ${JSON.stringify(ADMIN_PIN_SHA256)};
    const ADMIN_MAX_ATTEMPTS = ${ADMIN_MAX_ATTEMPTS};
    const ADMIN_LOCKOUT_MS = ${ADMIN_LOCKOUT_MS};

    /* البيانات الافتراضية لمتجر مكتبة مسك (يمكن تعديلها مباشرة أو عبر لوحة الإدارة) */
    const DEFAULT_STORE_CONFIG = ${serializedStoreConfig};
    const CATEGORIES = ${serializedCategories};
    const ILLUSTRATIONS = ${serializedIllustrations};
    const DEFAULT_PRODUCTS = ${serializedProducts};
    const PRODUCT_SVGS = ${serializedSvgs};

    const LS_PRODUCTS = 'misk_catalog_products_v1';
    const LS_CONFIG = 'misk_catalog_store_config_v1';
    const LS_LOCKOUT = 'misk_admin_lockout_v1';

    function loadJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    }
    function sanitizePhone(p) { return String(p || '').replace(/[^\\d]/g, ''); }
    function escapeHtmlStr(s) {
      return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    }

    let storeConfig = Object.assign({}, DEFAULT_STORE_CONFIG, loadJson(LS_CONFIG, {}));
    let products = Array.isArray(loadJson(LS_PRODUCTS, null)) ? loadJson(LS_PRODUCTS, DEFAULT_PRODUCTS) : DEFAULT_PRODUCTS.slice();
    let activeCategory = 'all';
    let searchQuery = '';
    const cart = {};
    let adminUnlocked = false;
    let editingProductId = null;
    let formInStock = true;
    let formSvgId = 'spiral_notebook';
    let deletingProductId = null;
    let lockTimer = null;

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.remove('hidden');
      setTimeout(function () { t.classList.add('hidden'); }, 2400);
    }

    function applyStoreTexts() {
      document.title = storeConfig.storeName + ' | كتالوج الأدوات المكتبية والمدرسية';
      document.getElementById('storeBrandLogo').textContent = storeConfig.storeName;
      document.getElementById('heroStoreName').textContent = storeConfig.storeName;
      document.getElementById('heroTagline').textContent = storeConfig.tagline;
      document.getElementById('footerStoreName').textContent = storeConfig.storeName;
      document.getElementById('footerTagline').textContent = storeConfig.tagline;
      document.getElementById('footerAddress').textContent = storeConfig.address;
      document.getElementById('footerHours').textContent = storeConfig.workingHours;
      document.getElementById('footerPhone').textContent = storeConfig.phoneDisplay;
      document.getElementById('footerEmail').textContent = storeConfig.email;
      document.getElementById('footerCopy').textContent = 'جميع الحقوق محفوظة © ' + storeConfig.storeName;
      document.getElementById('adminHeaderTitle').textContent = 'إدارة ' + storeConfig.storeName;
    }

    function buildSingleWhatsappLink(product) {
      const msg = [
        'السلام عليكم ' + storeConfig.storeName + '،',
        'أرغب في طلب المنتج التالي:',
        '- المنتج: ' + product.name,
        '- السعر: ' + product.price + ' ' + storeConfig.currencyLabel,
        'برجاء تأكيد التوفر وتفاصيل التوصيل.'
      ].join('\\n');
      return 'https://wa.me/' + sanitizePhone(storeConfig.whatsappPhone) + '?text=' + encodeURIComponent(msg);
    }

    function renderCategories() {
      const wrap = document.getElementById('categoryTabs');
      wrap.innerHTML = '';
      CATEGORIES.forEach(function (cat) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-btn' + (activeCategory === cat.key ? ' active' : '');
        btn.textContent = cat.label;
        btn.addEventListener('click', function () {
          activeCategory = cat.key;
          renderCategories();
          renderProducts();
        });
        wrap.appendChild(btn);
      });
    }

    function renderProducts() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = products.filter(function (item) {
        const matchesCat = activeCategory === 'all' || item.category === activeCategory;
        const matchesQ = !q ||
          String(item.name).toLowerCase().includes(q) ||
          String(item.specs).toLowerCase().includes(q) ||
          String(item.categoryLabel).toLowerCase().includes(q);
        return matchesCat && matchesQ;
      });

      document.getElementById('resultsCount').textContent = 'عرض ' + filtered.length + ' من أصل ' + products.length + ' منتج';
      const grid = document.getElementById('productGrid');
      const empty = document.getElementById('emptyState');
      grid.innerHTML = '';
      if (filtered.length === 0) { empty.classList.add('visible'); return; }
      empty.classList.remove('visible');

      filtered.forEach(function (product) {
        const inStock = product.inStock !== false;
        const card = document.createElement('article');
        card.className = 'product-card';

        const ill = document.createElement('div');
        ill.className = 'card-illustration' + (inStock ? '' : ' out-of-stock');
        ill.innerHTML = PRODUCT_SVGS[product.svgId] || '';
        card.appendChild(ill);

        const body = document.createElement('div');
        body.className = 'card-body';

        const meta = document.createElement('div');
        meta.className = 'card-meta';
        const catSpan = document.createElement('span');
        catSpan.className = 'card-category';
        catSpan.textContent = product.categoryLabel;
        meta.appendChild(catSpan);
        if (!inStock) {
          const sep = document.createElement('span');
          sep.textContent = '·';
          sep.style.color = '#D4C8B4';
          const outSpan = document.createElement('span');
          outSpan.className = 'card-out-text';
          outSpan.textContent = 'نفد من المخزون';
          meta.appendChild(sep);
          meta.appendChild(outSpan);
        }
        body.appendChild(meta);

        const title = document.createElement('h3');
        title.className = 'card-title';
        title.textContent = product.name;
        body.appendChild(title);

        const specs = document.createElement('p');
        specs.className = 'card-specs';
        specs.textContent = product.specs;
        body.appendChild(specs);

        const priceRow = document.createElement('div');
        priceRow.className = 'card-price-row';
        const priceDiv = document.createElement('div');
        const pVal = document.createElement('span');
        pVal.className = 'price-value';
        pVal.textContent = String(product.price);
        const pCur = document.createElement('span');
        pCur.className = 'price-currency';
        pCur.textContent = storeConfig.currencyLabel;
        priceDiv.appendChild(pVal);
        priceDiv.appendChild(pCur);
        priceRow.appendChild(priceDiv);
        body.appendChild(priceRow);

        if (inStock) {
          const actions = document.createElement('div');
          actions.className = 'card-actions';
          const wa = document.createElement('a');
          wa.className = 'btn-whatsapp';
          wa.href = buildSingleWhatsappLink(product);
          wa.target = '_blank';
          wa.rel = 'noopener noreferrer';
          wa.textContent = 'اطلب عبر واتساب';
          const addBtn = document.createElement('button');
          addBtn.type = 'button';
          addBtn.className = 'btn-add-cart';
          addBtn.textContent = 'أضف للسلة';
          addBtn.addEventListener('click', function () {
            cart[product.id] = (cart[product.id] || 0) + 1;
            updateCartUI();
            addBtn.textContent = 'تمت الإضافة';
            setTimeout(function () { addBtn.textContent = 'أضف للسلة'; }, 900);
          });
          actions.appendChild(wa);
          actions.appendChild(addBtn);
          body.appendChild(actions);
        } else {
          const unavail = document.createElement('div');
          unavail.className = 'btn-unavailable';
          unavail.textContent = 'غير متوفر حالياً';
          body.appendChild(unavail);
        }

        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    function updateCartUI() {
      const entries = Object.keys(cart).filter(function (id) {
        return cart[id] > 0 && products.some(function (p) { return p.id === id && p.inStock !== false; });
      });
      let totalQty = 0; let totalPrice = 0;
      const list = document.getElementById('cartItems');
      list.innerHTML = '';

      if (entries.length === 0) {
        const p = document.createElement('p');
        p.style.cssText = 'text-align:center;color:var(--muted);padding:32px 0;font-size:0.9rem;';
        p.textContent = 'السلة فارغة حالياً.';
        list.appendChild(p);
      } else {
        entries.forEach(function (id) {
          const product = products.find(function (x) { return x.id === id; });
          const qty = cart[id];
          totalQty += qty; totalPrice += product.price * qty;

          const row = document.createElement('div');
          row.className = 'cart-item';
          const info = document.createElement('div');
          info.className = 'cart-item-info';
          const h4 = document.createElement('h4');
          h4.textContent = product.name;
          const sp = document.createElement('span');
          sp.textContent = product.price + ' ' + storeConfig.currencyShort + ' × ' + qty;
          info.appendChild(h4); info.appendChild(sp);

          const ctrls = document.createElement('div');
          ctrls.className = 'qty-controls';
          const dec = document.createElement('button');
          dec.type = 'button'; dec.className = 'qty-btn'; dec.textContent = '-';
          dec.addEventListener('click', function () {
            cart[id] = Math.max(0, cart[id] - 1);
            if (cart[id] === 0) delete cart[id];
            updateCartUI();
          });
          const val = document.createElement('span');
          val.className = 'qty-val'; val.textContent = String(qty);
          const inc = document.createElement('button');
          inc.type = 'button'; inc.className = 'qty-btn'; inc.textContent = '+';
          inc.addEventListener('click', function () { cart[id] += 1; updateCartUI(); });
          ctrls.appendChild(dec); ctrls.appendChild(val); ctrls.appendChild(inc);

          row.appendChild(info); row.appendChild(ctrls);
          list.appendChild(row);
        });
      }

      document.getElementById('cartCount').textContent = String(totalQty);
      document.getElementById('cartTotal').textContent = totalPrice + ' ' + storeConfig.currencyLabel;
    }

    function toggleCart(open) {
      document.getElementById('cartDrawer').classList.toggle('open', open);
      document.getElementById('drawerBackdrop').classList.toggle('open', open);
    }

    /* ==================== منطق لوحة الإدارة المخفية ==================== */
    function getLockState() {
      const st = loadJson(LS_LOCKOUT, { failedAttempts: 0, lockedUntil: 0 });
      if (st.lockedUntil && Date.now() >= st.lockedUntil) {
        try { localStorage.removeItem(LS_LOCKOUT); } catch (e) {}
        return { failedAttempts: 0, lockedUntil: 0 };
      }
      return st;
    }

    async function hashPin(pin) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    function timingSafeEq(a, b) {
      if (a.length !== b.length) return false;
      let diff = 0;
      for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
      return diff === 0;
    }

    function updateLockDisplay() {
      const msg = document.getElementById('adminLoginMsg');
      const input = document.getElementById('adminPinInput');
      const submit = document.getElementById('adminLoginSubmit');
      const st = getLockState();
      if (st.lockedUntil > Date.now()) {
        const secs = Math.ceil((st.lockedUntil - Date.now()) / 1000);
        msg.textContent = 'تم قفل الدخول مؤقتاً. انتظر ' + secs + ' ثانية.';
        msg.classList.remove('hidden');
        input.disabled = true; submit.disabled = true;
      } else {
        input.disabled = false; submit.disabled = false;
        if (lockTimer) { clearInterval(lockTimer); lockTimer = null; }
      }
    }

    function openAdminLogin() {
      if (adminUnlocked) { showAdminDashboard(); return; }
      document.getElementById('adminLoginOverlay').classList.remove('hidden');
      document.getElementById('adminPinInput').value = '';
      document.getElementById('adminLoginMsg').classList.add('hidden');
      updateLockDisplay();
      const st = getLockState();
      if (st.lockedUntil > Date.now() && !lockTimer) {
        lockTimer = setInterval(updateLockDisplay, 500);
      } else {
        document.getElementById('adminPinInput').focus();
      }
    }

    function clearAdminHash() {
      if (window.location.hash === ADMIN_URL_HASH) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    function showAdminDashboard() {
      document.getElementById('adminLoginOverlay').classList.add('hidden');
      document.getElementById('storefrontView').classList.add('hidden');
      document.getElementById('adminShell').classList.remove('hidden');
      renderAdminProducts();
      fillAdminSettings();
    }

    function logoutAdmin() {
      adminUnlocked = false;
      clearAdminHash();
      document.getElementById('adminShell').classList.add('hidden');
      document.getElementById('adminLoginOverlay').classList.add('hidden');
      document.getElementById('storefrontView').classList.remove('hidden');
      applyStoreTexts();
      renderCategories();
      renderProducts();
      updateCartUI();
    }

    function renderAdminProducts() {
      document.getElementById('statTotal').textContent = String(products.length);
      const inCnt = products.filter(function (p) { return p.inStock !== false; }).length;
      document.getElementById('statInStock').textContent = String(inCnt);
      document.getElementById('statOut').textContent = String(products.length - inCnt);

      const list = document.getElementById('adminProductList');
      list.innerHTML = '';
      products.forEach(function (product) {
        const inStock = product.inStock !== false;
        const card = document.createElement('div');
        card.className = 'admin-card';

        const top = document.createElement('div');
        top.className = 'admin-card-top';
        const thumb = document.createElement('div');
        thumb.className = 'admin-thumb' + (inStock ? '' : ' out');
        thumb.innerHTML = PRODUCT_SVGS[product.svgId] || '';

        const info = document.createElement('div');
        info.style.flex = '1';
        info.style.minWidth = '0';
        const meta = document.createElement('div');
        meta.className = 'admin-card-meta';
        meta.innerHTML = '<span style="color:var(--gold-deep)">' + escapeHtmlStr(product.categoryLabel) + '</span> · <span style="color:' + (inStock ? 'var(--whatsapp)' : 'var(--danger)') + '">' + (inStock ? 'متوفر' : 'نفد') + '</span>';
        const name = document.createElement('div');
        name.className = 'admin-card-name';
        name.textContent = product.name;
        const price = document.createElement('div');
        price.className = 'admin-card-price';
        price.textContent = product.price + ' ' + storeConfig.currencyLabel;
        info.appendChild(meta); info.appendChild(name); info.appendChild(price);
        top.appendChild(thumb); top.appendChild(info);

        const acts = document.createElement('div');
        acts.className = 'admin-card-actions';
        const editBtn = document.createElement('button');
        editBtn.type = 'button'; editBtn.className = 'btn-edit-sm'; editBtn.textContent = 'تعديل';
        editBtn.addEventListener('click', function () { openProductModal(product); });
        const delBtn = document.createElement('button');
        delBtn.type = 'button'; delBtn.className = 'btn-del-sm'; delBtn.textContent = 'حذف';
        delBtn.addEventListener('click', function () {
          deletingProductId = product.id;
          document.getElementById('deleteConfirmText').textContent = 'هل أنت متأكد من حذف «' + product.name + '»؟';
          document.getElementById('adminDeleteModal').classList.remove('hidden');
        });
        acts.appendChild(editBtn); acts.appendChild(delBtn);

        card.appendChild(top); card.appendChild(acts);
        list.appendChild(card);
      });
    }

    function openProductModal(product) {
      editingProductId = product ? product.id : null;
      document.getElementById('productModalTitle').textContent = product ? 'تعديل المنتج' : 'إضافة منتج جديد';
      const catSel = document.getElementById('fCategory');
      catSel.innerHTML = '';
      CATEGORIES.filter(function (c) { return c.key !== 'all'; }).forEach(function (c) {
        const opt = document.createElement('option');
        opt.value = c.key; opt.textContent = c.label;
        catSel.appendChild(opt);
      });

      document.getElementById('fName').value = product ? product.name : '';
      catSel.value = product ? product.category : 'notebooks';
      document.getElementById('fPrice').value = product ? String(product.price) : '';
      document.getElementById('fSpecs').value = product ? product.specs : '';
      formInStock = product ? product.inStock !== false : true;
      formSvgId = product ? product.svgId : 'spiral_notebook';
      updateStockButtons();
      renderIconPicker();
      document.getElementById('productModalError').classList.add('hidden');
      document.getElementById('adminProductModal').classList.remove('hidden');
    }

    function updateStockButtons() {
      document.getElementById('fStockIn').className = 'stock-btn' + (formInStock ? ' active-in' : '');
      document.getElementById('fStockOut').className = 'stock-btn' + (!formInStock ? ' active-out' : '');
    }

    function renderIconPicker() {
      const wrap = document.getElementById('fIconPicker');
      wrap.innerHTML = '';
      ILLUSTRATIONS.forEach(function (opt) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'icon-opt' + (formSvgId === opt.id ? ' active' : '');
        btn.innerHTML = (PRODUCT_SVGS[opt.id] || '') + '<span>' + escapeHtmlStr(opt.label) + '</span>';
        btn.addEventListener('click', function () {
          formSvgId = opt.id;
          renderIconPicker();
        });
        wrap.appendChild(btn);
      });
    }

    function fillAdminSettings() {
      document.getElementById('setStoreName').value = storeConfig.storeName;
      document.getElementById('setWhatsapp').value = storeConfig.whatsappPhone;
      document.getElementById('setPhoneDisplay').value = storeConfig.phoneDisplay;
      document.getElementById('setAddress').value = storeConfig.address;
      document.getElementById('setHours').value = storeConfig.workingHours;
      document.getElementById('setTagline').value = storeConfig.tagline;
      document.getElementById('setEmail').value = storeConfig.email;
    }

    function exportUpdatedHtmlFile() {
      const clone = document.documentElement.cloneNode(true);
      const scripts = clone.querySelectorAll('script');
      if (scripts.length > 0) {
        const lastScript = scripts[scripts.length - 1];
        const safeCfg = JSON.stringify(storeConfig, null, 2).replace(/</g, '\\\\u003c').replace(/>/g, '\\\\u003e');
        const safeProds = JSON.stringify(products, null, 2).replace(/</g, '\\\\u003c').replace(/>/g, '\\\\u003e');
        let code = lastScript.textContent || '';
        code = code.replace(
          /const DEFAULT_STORE_CONFIG = [\\s\\S]*?\\n    const CATEGORIES =/,
          function () { return 'const DEFAULT_STORE_CONFIG = ' + safeCfg + ';\\n    const CATEGORIES ='; }
        );
        code = code.replace(
          /const DEFAULT_PRODUCTS = [\\s\\S]*?\\n    const PRODUCT_SVGS =/,
          function () { return 'const DEFAULT_PRODUCTS = ' + safeProds + ';\\n    const PRODUCT_SVGS ='; }
        );
        lastScript.textContent = code;
      }
      clone.querySelector('#storefrontView').classList.remove('hidden');
      clone.querySelector('#adminShell').classList.add('hidden');
      clone.querySelector('#adminLoginOverlay').classList.add('hidden');
      const html = '<!DOCTYPE html>\\n' + clone.outerHTML;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'misk-stationery-catalog.html';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('تم تحميل النسخة المحدّثة (HTML)');
    }

    /* ==================== ربط الأحداث ==================== */
    document.getElementById('searchInput').addEventListener('input', function (e) {
      searchQuery = e.target.value;
      document.getElementById('clearSearchBtn').classList.toggle('visible', searchQuery.trim().length > 0);
      renderProducts();
    });
    document.getElementById('clearSearchBtn').addEventListener('click', function () {
      searchQuery = '';
      document.getElementById('searchInput').value = '';
      document.getElementById('clearSearchBtn').classList.remove('visible');
      renderProducts();
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', function () {
      activeCategory = 'all'; searchQuery = '';
      document.getElementById('searchInput').value = '';
      document.getElementById('clearSearchBtn').classList.remove('visible');
      renderCategories(); renderProducts();
    });
    document.getElementById('openCartBtn').addEventListener('click', function () { toggleCart(true); });
    document.getElementById('closeCartBtn').addEventListener('click', function () { toggleCart(false); });
    document.getElementById('drawerBackdrop').addEventListener('click', function () { toggleCart(false); });
    document.getElementById('sendCartWhatsappBtn').addEventListener('click', function () {
      const entries = Object.keys(cart).filter(function (id) { return cart[id] > 0; });
      if (!entries.length) return;
      let total = 0;
      const lines = ['السلام عليكم ' + storeConfig.storeName + '،', 'أرغب في طلب المنتجات التالية:'];
      entries.forEach(function (id, i) {
        const p = products.find(function (x) { return x.id === id && x.inStock !== false; });
        if (!p) return;
        const sub = p.price * cart[id]; total += sub;
        lines.push((i + 1) + '. ' + p.name + ' (الكمية: ' + cart[id] + ') — ' + sub + ' ' + storeConfig.currencyLabel);
      });
      lines.push('الإجمالي: ' + total + ' ' + storeConfig.currencyLabel);
      window.open('https://wa.me/' + sanitizePhone(storeConfig.whatsappPhone) + '?text=' + encodeURIComponent(lines.join('\\n')), '_blank', 'noopener,noreferrer');
    });

    /* فتح الإدارة: 5 ضغطات متتالية على الشعار خلال 3 ثوانٍ */
    let tapTimes = [];
    document.getElementById('storeBrandLogo').addEventListener('click', function (e) {
      const now = Date.now();
      tapTimes = tapTimes.filter(function (t) { return now - t <= 3000; });
      tapTimes.push(now);
      if (tapTimes.length >= 5) {
        e.preventDefault();
        tapTimes = [];
        openAdminLogin();
      }
    });

    /* فتح الإدارة: Hash سري في الرابط */
    function checkHashTrigger() {
      if (window.location.hash === ADMIN_URL_HASH) openAdminLogin();
    }
    window.addEventListener('hashchange', checkHashTrigger);

    document.getElementById('adminLoginForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const st = getLockState();
      if (st.lockedUntil > Date.now()) { updateLockDisplay(); return; }
      const pin = document.getElementById('adminPinInput').value.trim();
      const msg = document.getElementById('adminLoginMsg');
      if (!pin) { msg.textContent = 'برجاء إدخال رمز المرور.'; msg.classList.remove('hidden'); return; }
      try {
        const h = await hashPin(pin);
        if (timingSafeEq(h, ADMIN_PIN_SHA256)) {
          try { localStorage.removeItem(LS_LOCKOUT); } catch (err) {}
          adminUnlocked = true;
          showAdminDashboard();
        } else {
          const nextAttempts = st.failedAttempts + 1;
          const nextState = nextAttempts >= ADMIN_MAX_ATTEMPTS
            ? { failedAttempts: nextAttempts, lockedUntil: Date.now() + ADMIN_LOCKOUT_MS }
            : { failedAttempts: nextAttempts, lockedUntil: 0 };
          try { localStorage.setItem(LS_LOCKOUT, JSON.stringify(nextState)); } catch (err) {}
          document.getElementById('adminPinInput').value = '';
          if (nextState.lockedUntil > Date.now()) {
            updateLockDisplay();
            if (!lockTimer) lockTimer = setInterval(updateLockDisplay, 500);
          } else {
            msg.textContent = 'رمز المرور غير صحيح. متبقي ' + (ADMIN_MAX_ATTEMPTS - nextAttempts) + ' محاولات.';
            msg.classList.remove('hidden');
          }
        }
      } catch (err) {
        msg.textContent = 'تعذّر التحقق الآمن في هذا المتصفح (يتطلب HTTPS).';
        msg.classList.remove('hidden');
      }
    });

    document.getElementById('adminLoginCancel').addEventListener('click', function () {
      document.getElementById('adminLoginOverlay').classList.add('hidden');
      clearAdminHash();
    });
    document.getElementById('adminLogoutBtn').addEventListener('click', logoutAdmin);
    document.getElementById('adminExportHtmlBtn').addEventListener('click', exportUpdatedHtmlFile);
    document.getElementById('adminAddProductBtn').addEventListener('click', function () { openProductModal(null); });

    document.getElementById('adminTabProducts').addEventListener('click', function () {
      document.getElementById('adminTabProducts').classList.add('active');
      document.getElementById('adminTabSettings').classList.remove('active');
      document.getElementById('adminProductsPane').classList.remove('hidden');
      document.getElementById('adminSettingsPane').classList.add('hidden');
    });
    document.getElementById('adminTabSettings').addEventListener('click', function () {
      document.getElementById('adminTabSettings').classList.add('active');
      document.getElementById('adminTabProducts').classList.remove('active');
      document.getElementById('adminSettingsPane').classList.remove('hidden');
      document.getElementById('adminProductsPane').classList.add('hidden');
      fillAdminSettings();
    });

    document.getElementById('fStockIn').addEventListener('click', function () { formInStock = true; updateStockButtons(); });
    document.getElementById('fStockOut').addEventListener('click', function () { formInStock = false; updateStockButtons(); });
    document.getElementById('productModalClose').addEventListener('click', function () { document.getElementById('adminProductModal').classList.add('hidden'); });
    document.getElementById('productModalCancel').addEventListener('click', function () { document.getElementById('adminProductModal').classList.add('hidden'); });

    document.getElementById('productModalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      const catKey = document.getElementById('fCategory').value;
      const catObj = CATEGORIES.find(function (c) { return c.key === catKey; }) || CATEGORIES[1];
      const price = Number(document.getElementById('fPrice').value.replace(/[^\\d.]/g, ''));
      const specs = document.getElementById('fSpecs').value.trim() || 'منتج عالي الجودة متوفر في المكتبة';
      const err = document.getElementById('productModalError');
      if (!name) { err.textContent = 'برجاء كتابة اسم المنتج.'; err.classList.remove('hidden'); return; }
      if (!Number.isFinite(price) || price <= 0) { err.textContent = 'برجاء إدخال سعر صحيح أكبر من صفر.'; err.classList.remove('hidden'); return; }

      if (editingProductId) {
        products = products.map(function (p) {
          return p.id === editingProductId
            ? { id: p.id, name: name, specs: specs, category: catObj.key, categoryLabel: catObj.label, price: Math.round(price * 100) / 100, inStock: formInStock, svgId: formSvgId }
            : p;
        });
        showToast('تم تعديل المنتج');
      } else {
        products.unshift({ id: 'prod-' + Date.now(), name: name, specs: specs, category: catObj.key, categoryLabel: catObj.label, price: Math.round(price * 100) / 100, inStock: formInStock, svgId: formSvgId });
        showToast('تمت إضافة المنتج');
      }
      try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(products)); } catch (ex) {}
      document.getElementById('adminProductModal').classList.add('hidden');
      renderAdminProducts();
    });

    document.getElementById('confirmDeleteBtn').addEventListener('click', function () {
      products = products.filter(function (p) { return p.id !== deletingProductId; });
      try { localStorage.setItem(LS_PRODUCTS, JSON.stringify(products)); } catch (ex) {}
      deletingProductId = null;
      document.getElementById('adminDeleteModal').classList.add('hidden');
      renderAdminProducts();
      showToast('تم حذف المنتج');
    });
    document.getElementById('cancelDeleteBtn').addEventListener('click', function () {
      deletingProductId = null;
      document.getElementById('adminDeleteModal').classList.add('hidden');
    });

    document.getElementById('adminSettingsPane').addEventListener('submit', function (e) {
      e.preventDefault();
      const sName = document.getElementById('setStoreName').value.trim();
      const wa = sanitizePhone(document.getElementById('setWhatsapp').value);
      const err = document.getElementById('adminSettingsError');
      if (!sName || wa.length < 8) {
        err.textContent = 'برجاء إدخال اسم المتجر ورقم واتساب دولي صحيح.';
        err.classList.remove('hidden'); return;
      }
      err.classList.add('hidden');
      storeConfig = Object.assign({}, storeConfig, {
        storeName: sName,
        whatsappPhone: wa,
        phoneDisplay: document.getElementById('setPhoneDisplay').value.trim() || wa,
        address: document.getElementById('setAddress').value.trim(),
        workingHours: document.getElementById('setHours').value.trim(),
        tagline: document.getElementById('setTagline').value.trim() || storeConfig.tagline,
        email: document.getElementById('setEmail').value.trim()
      });
      try { localStorage.setItem(LS_CONFIG, JSON.stringify(storeConfig)); } catch (ex) {}
      applyStoreTexts();
      showToast('تم حفظ الإعدادات');
    });

    applyStoreTexts();
    renderCategories();
    renderProducts();
    updateCartUI();
    checkHashTrigger();
  </script>
</body>
</html>`;
}

export function downloadSingleHtmlFile(
  products: Product[] = PRODUCTS,
  storeConfig: StoreConfig = STORE_CONFIG
): void {
  const htmlContent = generateSingleHtmlCatalog(products, storeConfig);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'misk-stationery-catalog.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
