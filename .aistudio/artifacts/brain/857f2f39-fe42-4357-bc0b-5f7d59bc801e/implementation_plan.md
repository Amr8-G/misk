# مكتبة مسك — Arabic RTL Stationery Catalog & Storefront

A responsive, right-to-left (RTL) Arabic digital product catalog for **مكتبة مسك (Misk Stationery)**, built with a tailored navy, warm ivory, and brushed gold editorial aesthetic, custom crisp SVG stationery illustrations, instant search and category filtering, direct and multi-item WhatsApp ordering, and a built-in generator to download the entire catalog as a self-contained single-file HTML document.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core visual, functional, and delivery decisions from Phase 1 have been locked in below. Review before proceeding to implementation.

- **Confirmed Visual Palette**: Navy blue (`#14233C`) paired with warm ivory paper (`#FAF7F2`) and brushed gold (`#B88A3E`) accents.
- **Confirmed Product Illustrations**: Custom, crisp, domain-authentic SVG stationery illustrations framed on warm ivory card canvases.
- **Confirmed Ordering Workflow**: Dual WhatsApp ordering — each product card includes a direct `"اطلب عبر واتساب"` button alongside an `"أضف للسلة"` control connected to a slide-over multi-item WhatsApp order basket.
- **Confirmed Delivery Format**: Full interactive web storefront in the live preview plus a one-click `"تصدير كملف HTML مستقل"` action that downloads a complete, standalone single-file `.html` catalog (with embedded CSS, JS, SVG artwork, and clear inline comments showing where to edit products, prices, and the WhatsApp phone number).

---

## 1. Overview & Core Concept

- **What It Does**: Presents an organized, eye-friendly Arabic product catalog for notebooks, copybooks, pens, geometry sets, school bags, and art supplies. Visitors can search products in real time by name or specification, filter across 5 dedicated categories, order any single item immediately via WhatsApp, or assemble a multi-item order basket and send a single formatted WhatsApp summary. Store owners can also export a self-contained single-file HTML version ready to host anywhere.
- **Target Audience / Persona**: Egyptian students, parents, teachers, artists, and office buyers browsing on mobile or desktop, plus the store owner who needs an easily editable single-file catalog.
- **Key Value**: Frictionless Arabic RTL browsing with zero checkout bloat—going from product discovery to a pre-filled Arabic WhatsApp order in one tap, while preserving effortless portability via single-file HTML export.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Discovery & Search**: Visitor lands on the storefront, sees the `"مكتبة مسك"` hero banner with the tagline `"كل ما تحتاجه لدراستك ومكتبك في مكان واحد"`, and types in the live search bar (`ابحث عن كشكول، قلم، ألوان...`) to filter matching items instantaneously.
  2. **Category Filtering**: Visitor clicks one of the 5 category tabs (`الكل`, `كراريس وكشاكيل`, `أقلام وأدوات كتابة`, `أدوات هندسية وشنط`, `أدوات فنية ورسم`) to narrow the grid; active state and result counts update immediately with a clean empty-state reset button if no match exists.
  3. **Single-Item WhatsApp Order**: Visitor taps `"اطلب عبر واتساب"` on any product card, opening `https://wa.me/<PHONE>?text=...` with a URL-encoded Arabic message containing the product name, specs, and price in EGP.
  4. **Multi-Item Basket Ordering**: Visitor taps `"أضف للسلة"` across multiple items, sees the basket counter update in the top bar, opens the slide-over RTL drawer to adjust quantities (`+`/`-`) or add an optional delivery note, and clicks `"إرسال الطلب عبر واتساب"` to launch a consolidated itemized order message.
  5. **Single-File HTML Export**: Store owner clicks `"تصدير كتالوج HTML"` to download a standalone `.html` file containing embedded CSS, embedded JavaScript, SVG icons, and clearly commented configuration blocks for editing the WhatsApp number, products, and prices.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Refined stationery boutique & editorial paper goods—clean architectural hairline borders, generous breathing room, and crisp vector stationery illustrations rather than generic marketplace clutter.
  - *Color Palette & Mood (60-30-10 Rule)*:
    - **Canvas (`--bg-canvas`, 60%)**: Warm ivory paper (`#FAF7F2`) for comfortable, glare-free reading.
    - **Structural Surfaces (`--bg-surface`, 30%)**: Pure soft white (`#FFFFFF`) and warm sand (`#F2ECE1`) with delicate warm borders (`#E4DDD0`) and deep navy ink (`#14233C`) for headings and primary text, muted slate-navy (`#526075`) for specs.
    - **Accent (`--accent-gold` / `--action-navy`, 10%)**: Deep navy (`#14233C`) for primary interactive focus and brushed gold (`#B88A3E` / `#A37830`) for highlights, active borders, and subtle price/brand accents, paired with crisp emerald (`#15803D`) exclusively for WhatsApp action buttons with clear Arabic labels.
  - *Typography & Hierarchy*:
    - **Font Family**: Google Fonts `Cairo` (`400` Regular, `600` SemiBold, `700` Bold, `800` ExtraBold) across the entire RTL interface (`dir="rtl"`, `lang="ar"`).
    - **Scale & Discipline**: Display hero title (`clamp(2rem, 3.5vw, 3rem)` with `text-wrap: balance`), section headings (`24px`), card titles (`16px` SemiBold), specs (`13px–14px`), and prices in `tabular-nums` (`16px–18px` Bold) with explicit `جنيه مصري` / `ج.م` labels.
    - **Anti-Slop Restraint**: Unboxed text metadata (`التصنيف · المواصفات`) instead of pill badge clusters, zero decorative pulsing dots, zero thick left accent stripes, single-level subtle hover elevation (`-2px` translateY), and clean 3-zone top bar.

- **Interactive Feedback & Motion**:
  - Smooth `150ms` cubic-bezier transitions on hover lifts, category tab switches, and search filtering.
  - Immediate visual feedback when adding items to the basket (button confirmation state + header counter update + accessible slide-over drawer transition).

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Dual Delivery (Live Interactive App + Standalone Single-File HTML Exporter)**
  - *Chosen Approach*: Build the full interactive React/Tailwind storefront for live preview and interaction inside the workspace, powered by a clean catalog data structure and a dedicated single-file HTML serializer that exports a complete, self-contained `.html` file matching the exact design and features.
  - *Why*: Delivers a high-craft interactive preview in the workspace while fulfilling the request for a single-file HTML catalog that can be downloaded, edited with a text editor, and hosted anywhere with zero build tools.
  - *Alternatives Considered*: Putting only a raw static HTML string in a `<pre>` block (poor user experience) or skipping the single-file export (would miss a key user requirement).

- **Decision 2: Custom Handcrafted SVG Product Illustrations**
  - *Chosen Approach*: Create 12 distinct, clean vector SVG illustrations (spiral notebooks, lined copybooks, ballpoint pen packs, gel pens, geometry metal sets, ergonomic backpack, colored pencil tins, watercolor palettes, sketchbooks) rendered inside uniform `4:3` warm-ivory frames.
  - *Why*: Guarantees razor-sharp rendering at every screen density, zero broken external image links, instant page load, and cohesive visual harmony inside both the web app and the exported single-file HTML.
  - *Alternatives Considered*: Generic placeholder boxes or external stock URLs (fragile and visually inconsistent).

- **Decision 3: Direct WhatsApp Order + Multi-Item Basket Drawer**
  - *Chosen Approach*: Keep `"اطلب عبر واتساب"` prominent on every card for single-tap ordering, paired with a secondary `"أضف للسلة"` button and slide-over basket drawer for customers buying full school lists.
  - *Why*: Parents and students frequently purchase multiple stationery items together; supporting both single-item instant messages and consolidated multi-item orders maximizes usability without slowing down single-product buyers.

---

## 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:
```text
┌─────────────────────────────────────────────────────────────────────────┐
│                         Storefront Shell (RTL)                          │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Top Navigation Bar (Brand: مكتبة مسك · 4 Nav Links · Basket CTA) │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                  │                                      │
│  ┌───────────────────────────────▼───────────────────────────────────┐  │
│  │ Hero & Live Search Section (Tagline · Instant Search · HTML Export)│  │
│  └───────────────────────────────┬───────────────────────────────────┘  │
│                                  │                                      │
│  ┌───────────────────────────────▼───────────────────────────────────┐  │
│  │ Category Filter Bar (الكل + 4 Categories) + Active Result Counter  │  │
│  └───────────────────────────────┬───────────────────────────────────┘  │
│                                  │                                      │
│  ┌───────────────────────────────▼───────────────────────────────────┐  │
│  │ Product Grid (12 Items · 3-Col Desktop / 2-Col Tablet / 1-Col Mob) │  │
│  │  └─ Card: Custom SVG · Category · Title & Specs · EGP · Actions   │  │
│  └───────────────┬───────────────────────────────┬───────────────────┘  │
└──────────────────┼───────────────────────────────┼──────────────────────┘
                   │                               │
                   ▼                               ▼
     ┌──────────────────────────┐    ┌─────────────────────────────────┐
     │ Direct WhatsApp Link     │    │ Slide-Over Order Basket Drawer  │
     │ (Pre-filled Single Item) │    │ (Qty +/- · Total · Full Order)  │
     └──────────────────────────┘    └─────────────────────────────────┘
                                                   │
                                                   ▼
                                     ┌─────────────────────────────────┐
                                     │ Single-File HTML Export Engine  │
                                     │ (Embedded CSS, JS, SVGs, Guide) │
                                     └─────────────────────────────────┘
```

- **Data Model & State**:
  - `STORE_CONFIG`: Central editable configuration object holding store name (`مكتبة مسك`), tagline, WhatsApp phone number placeholder (`201000000000`), currency (`جنيه مصري`), address, phone display, and working hours.
  - `CATEGORIES`: Ordered list of the 5 Arabic filter keys and labels (`الكل`, `كراريس وكشاكيل`, `أقلام وأدوات كتابة`, `أدوات هندسية وشنط`, `أدوات فنية ورسم`).
  - `PRODUCTS` (12 realistic Arabic stationery items): Each entry stores `id`, `name`, `specs`, `category`, `price` (numeric EGP), and `svgType` (mapping to its dedicated vector illustration).
  - `UI State`: `searchQuery`, `activeCategory`, `cart` (persisted in `localStorage` so basket items survive refreshes), `isCartOpen`, and `customerNote` for the WhatsApp basket checkout.

- **Interactive Component & State Mapping**:
  - **Search Input**: Filters `PRODUCTS` in real time across both `name` and `specs` (case- and whitespace-normalized), showing live result counts and a quick clear/reset empty state.
  - **Category Filter Buttons**: Single-line accessible `<button>` tabs updating `activeCategory` immediately.
  - **Product Cards**: Render uniform `4:3` SVG illustration stage, unboxed category label, product name, concise specs, `tabular-nums` price in `جنيه مصري`, direct WhatsApp `<a>` link (`target="_blank" rel="noopener noreferrer"`), and `"أضف للسلة"` toggle/increment action.
  - **Basket Drawer**: Slide-over RTL panel calculating total items and total price in EGP, supporting increment, decrement, item removal, clear cart, optional buyer name/note input, and consolidated WhatsApp order dispatch.
  - **Standalone HTML Export Button**: Serializes `STORE_CONFIG`, `CATEGORIES`, `PRODUCTS`, SVG templates, embedded CSS, and vanilla JS into a clean, richly commented `misk-stationery-catalog.html` download (`Blob` + temporary anchor download) with clear Arabic/English comments marking where to customize products, prices, and the WhatsApp number.
