/* ============================================================================
   Supabase Client — مكتبة مسك (Misk Library)
   ============================================================================ */

import { createClient } from '@supabase/supabase-js';
import { CATEGORIES, type IllustrationId, type Product } from '../data/catalog';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const getCategoryLabel = (key: string) =>
  CATEGORIES.find((c) => c.key === key)?.label || key;

// تحويل من صف Supabase إلى Product داخل الكود
function fromDbRow(row: Record<string, unknown>): Product {
  const category = String(row.category || 'notebooks') as Product['category'];
  return {
    id: String(row.id),
    name: String(row.name || ''),
    category,
    categoryLabel: getCategoryLabel(category),
    specs: String(row.description || ''),
    price: Number(row.price || 0),
    inStock: row.available !== false,
    svgId: String(row.icon || 'spiral_notebook') as IllustrationId,
  };
}

// تحويل من Product داخل الكود إلى صف Supabase
function toDbRow(product: Product) {
  const numericId = Number(String(product.id).replace(/\D/g, ''));
  return {
    ...(Number.isFinite(numericId) && numericId > 0 ? { id: numericId } : {}),
    name: product.name,
    category: product.category,
    description: product.specs,
    price: product.price,
    available: product.inStock,
    icon: String(product.svgId || 'spiral_notebook'),
  };
}

export async function fetchProductsFromSupabase(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('Supabase fetch error:', error);
    return [];
  }
  return (data ?? []).map((row) => fromDbRow(row as Record<string, unknown>));
}

export async function saveProductsToSupabase(products: Product[]): Promise<boolean> {
  const rows = products.map(toDbRow);
  const { error } = await supabase.from('products').upsert(rows, {
    onConflict: 'id',
  });
  if (error) {
    console.error('Supabase error saving products:', error);
    return false;
  }
  return true;
}