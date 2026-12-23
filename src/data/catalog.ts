export type CategoryKey =
  | 'all'
  | 'notebooks'
  | 'pens'
  | 'geometry_bags'
  | 'art';

export interface StoreConfig {
  storeName: string;
  tagline: string;
  whatsappPhone: string;
  currencyLabel: string;
  currencyShort: string;
  address: string;
  phoneDisplay: string;
  email: string;
  workingHours: string;
}

export interface CategoryItem {
  key: CategoryKey;
  label: string;
}

export type IllustrationId =
  | 'spiral_notebook'
  | 'school_copybooks'
  | 'leather_journal'
  | 'ballpoint_pack'
  | 'pastel_highlighters'
  | 'mechanical_pencil'
  | 'geometry_set'
  | 'school_backpack'
  | 'canvas_pencil_case'
  | 'colored_pencils'
  | 'sketchbook_pad'
  | 'watercolor_palette';

export interface Product {
  id: string;
  name: string;
  specs: string;
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  price: number;
  inStock: boolean;
  svgId: IllustrationId;
}

export const ILLUSTRATION_OPTIONS: { id: IllustrationId; label: string }[] = [
  { id: 'spiral_notebook', label: 'كشكول سلك' },
  { id: 'school_copybooks', label: 'مجموعة كراريس' },
  { id: 'leather_journal', label: 'دفتر جلدي' },
  { id: 'ballpoint_pack', label: 'أقلام جاف' },
  { id: 'pastel_highlighters', label: 'أقلام هايلايتر' },
  { id: 'mechanical_pencil', label: 'قلم رصاص ميكانيكي' },
  { id: 'geometry_set', label: 'أدوات هندسية' },
  { id: 'school_backpack', label: 'شنطة ظهر' },
  { id: 'canvas_pencil_case', label: 'مقلمة كانفاس' },
  { id: 'colored_pencils', label: 'ألوان خشب' },
  { id: 'sketchbook_pad', label: 'اسكتش رسم' },
  { id: 'watercolor_palette', label: 'ألوان مائية' },
];

/* ============================================================================
   منطقة تعديل بيانات المكتبة الافتراضية ورقم الواتساب ومعلومات التواصل
   Edit default store info, WhatsApp number (international format without +), & contact
   ============================================================================ */
export const STORE_CONFIG: StoreConfig = {
  storeName: 'مكتبة مسك',
  tagline: 'كل ما تحتاجه لدراستك ومكتبك في مكان واحد',
  // ضع رقم الواتساب بصيغة دولية بدون علامة + (مثال مصر: 201000000000)
  whatsappPhone: '201000000000',
  currencyLabel: 'جنيه مصري',
  currencyShort: 'ج.م',
  address: '١٥ شارع التحرير، وسط البلد، القاهرة (مثال — عدّل العنوان هنا)',
  phoneDisplay: '0100 000 0000',
  email: 'orders@misk-stationery.example',
  workingHours: 'يومياً من ١٠:٠٠ صباحاً حتى ١٠:٠٠ مساءً (ما عدا الجمعة من ٢ ظهراً)',
};

export const CATEGORIES: CategoryItem[] = [
  { key: 'all', label: 'الكل' },
  { key: 'notebooks', label: 'كراريس وكشاكيل' },
  { key: 'pens', label: 'أقلام وأدوات كتابة' },
  { key: 'geometry_bags', label: 'أدوات هندسية وشنط' },
  { key: 'art', label: 'أدوات فنية ورسم' },
];

/* ============================================================================
   منطقة تعديل المنتجات الافتراضية والأسعار والمواصفات (12 منتجاً)
   Edit default products, specs, categories, stock status, and EGP prices below
   ============================================================================ */
export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'كشكول سلك مسطر 100 ورقة',
    specs: 'غلاف مقوى مقاوم للرطوبة · ورق أبيض 70 جم · مقاس A4',
    category: 'notebooks',
    categoryLabel: 'كراريس وكشاكيل',
    price: 65,
    inStock: true,
    svgId: 'spiral_notebook',
  },
  {
    id: 'prod-2',
    name: 'مجموعة 5 كراريس مدرسية 60 ورقة',
    specs: 'تسطير عربي واضح · غلاف كرتون لامع · مثالية للاستخدام اليومي',
    category: 'notebooks',
    categoryLabel: 'كراريس وكشاكيل',
    price: 85,
    inStock: true,
    svgId: 'school_copybooks',
  },
  {
    id: 'prod-3',
    name: 'دفتر ملاحظات جلدي فاخر A5',
    specs: '160 ورقة كريمية مسطرة · شريط فاصل قماشي · غلاف صلب أنيق',
    category: 'notebooks',
    categoryLabel: 'كراريس وكشاكيل',
    price: 145,
    inStock: true,
    svgId: 'leather_journal',
  },
  {
    id: 'prod-4',
    name: 'طقم أقلام جاف أزرق (12 قلم)',
    specs: 'سن معدني 0.7 مم · حبر سريع الجفاف · قبضة مريحة للكتابة الطويلة',
    category: 'pens',
    categoryLabel: 'أقلام وأدوات كتابة',
    price: 95,
    inStock: true,
    svgId: 'ballpoint_pack',
  },
  {
    id: 'prod-5',
    name: 'طقم أقلام تحديد هايلايتر (6 ألوان)',
    specs: 'ألوان باستيل مريحة للعين · سن مشطوف للخطوط العريضة والدقيقة',
    category: 'pens',
    categoryLabel: 'أقلام وأدوات كتابة',
    price: 110,
    inStock: true,
    svgId: 'pastel_highlighters',
  },
  {
    id: 'prod-6',
    name: 'قلم رصاص ميكانيكي مع عبوة سنون',
    specs: 'جسم معدني متوازن 0.5 مم · ممحاة مدمجة · 24 سن جرافيت HB',
    category: 'pens',
    categoryLabel: 'أقلام وأدوات كتابة',
    price: 75,
    inStock: true,
    svgId: 'mechanical_pencil',
  },
  {
    id: 'prod-7',
    name: 'علبة أدوات هندسية معدنية 8 قطع',
    specs: 'برجل معدني دقيق · مسطرة ومنقلة ومثلثات · حافظة حماية صلبة',
    category: 'geometry_bags',
    categoryLabel: 'أدوات هندسية وشنط',
    price: 130,
    inStock: true,
    svgId: 'geometry_set',
  },
  {
    id: 'prod-8',
    name: 'شنطة ظهر مدرسية مبطنة مقاومة للماء',
    specs: 'جيب مخصص للابتوب 15.6 بوصة · أحزمة كتف مريحة · سعة 28 لتر',
    category: 'geometry_bags',
    categoryLabel: 'أدوات هندسية وشنط',
    price: 690,
    inStock: true,
    svgId: 'school_backpack',
  },
  {
    id: 'prod-9',
    name: 'مقلمة كانفاس متعددة الجيوب بسحاب',
    specs: 'سحاب معدني متين · تتسع لأكثر من 35 قلم · تصميم عملي أنيق',
    category: 'geometry_bags',
    categoryLabel: 'أدوات هندسية وشنط',
    price: 120,
    inStock: true,
    svgId: 'canvas_pencil_case',
  },
  {
    id: 'prod-10',
    name: 'علبة ألوان خشب فاخرة (24 لون)',
    specs: 'درجات لونية غنية وسهلة الدمج · خشب طبيعي · علبة معدنية حافظة',
    category: 'art',
    categoryLabel: 'أدوات فنية ورسم',
    price: 210,
    inStock: true,
    svgId: 'colored_pencils',
  },
  {
    id: 'prod-11',
    name: 'اسكتش رسم كانسون أبيض A4',
    specs: '30 ورقة سميكة 180 جم · مناسب للرصاص والفحم والألوان الجافة',
    category: 'art',
    categoryLabel: 'أدوات فنية ورسم',
    price: 90,
    inStock: true,
    svgId: 'sketchbook_pad',
  },
  {
    id: 'prod-12',
    name: 'طقم ألوان مائية 18 لون مع فرشاة',
    specs: 'أقراص ألوان مركزة سريعة الذوبان · باليت خلط مدمج بالغطاء',
    category: 'art',
    categoryLabel: 'أدوات فنية ورسم',
    price: 175,
    inStock: true,
    svgId: 'watercolor_palette',
  },
];

export function sanitizeWhatsappPhone(rawPhone: string): string {
  return rawPhone.replace(/[^\d]/g, '');
}

export function buildSingleWhatsAppUrl(
  product: Product,
  config: StoreConfig = STORE_CONFIG
): string {
  const safePhone = sanitizeWhatsappPhone(config.whatsappPhone);
  const message = [
    `السلام عليكم ${config.storeName}،`,
    `أرغب في طلب المنتج التالي:`,
    `- المنتج: ${product.name}`,
    `- السعر: ${product.price} ${config.currencyLabel}`,
    `برجاء تأكيد التوفر وتفاصيل التوصيل.`,
  ].join('\n');
  return `https://wa.me/${safePhone}?text=${encodeURIComponent(message)}`;
}
