/* ============================================================================
   إعدادات الحماية والدخول للوحة تحكم الأدمن المخفية (مكتبة مسك)
   ============================================================================
   1) الرابط السري لفتح شاشة الدخول:
      أضف #misk-admin-2026 إلى نهاية رابط الصفحة، أو اضغط 5 مرات متتالية
      على اسم "مكتبة مسك" في أعلى الصفحة خلال 3 ثوانٍ.

   2) طريقة تغيير رمز المرور (PIN):
      الرمز الافتراضي هو: 2026
      لتغييره إلى رمز جديد، افتح Console المتصفح ونفّذ الأمر التالي (مع استبدال الرمز):
        crypto.subtle.digest('SHA-256', new TextEncoder().encode('رمزك_الجديد'))
          .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
      ثم انسخ الناتج وضعه مكان قيمة ADMIN_PIN_SHA256 بالأسفل.
   ============================================================================ */

export const ADMIN_URL_HASH = '#misk-admin-2026';

// بصمة SHA-256 للرمز الافتراضي (2026)
export const ADMIN_PIN_SHA256 =
  '158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab';

export const ADMIN_MAX_ATTEMPTS = 5;
export const ADMIN_LOCKOUT_MS = 60 * 1000; // دقيقة واحدة

const LOCKOUT_STORAGE_KEY = 'misk_admin_lockout_v1';

export const PRODUCTS_STORAGE_KEY = 'misk_catalog_products_v1';
export const STORE_CONFIG_STORAGE_KEY = 'misk_catalog_store_config_v1';

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number; // timestamp in ms
}

export async function sha256Hex(text: string): Promise<string> {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('SUBTLE_CRYPTO_UNAVAILABLE');
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const cleanPin = pin.trim();
  if (!cleanPin) return false;
  const computed = await sha256Hex(cleanPin);
  return timingSafeEqual(computed, ADMIN_PIN_SHA256);
}

export function getLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const failedAttempts =
      typeof parsed.failedAttempts === 'number' && Number.isFinite(parsed.failedAttempts)
        ? Math.max(0, parsed.failedAttempts)
        : 0;
    const lockedUntil =
      typeof parsed.lockedUntil === 'number' && Number.isFinite(parsed.lockedUntil)
        ? Math.max(0, parsed.lockedUntil)
        : 0;

    if (lockedUntil > 0 && Date.now() >= lockedUntil) {
      clearLockoutState();
      return { failedAttempts: 0, lockedUntil: 0 };
    }
    return { failedAttempts, lockedUntil };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedAttempt(): LockoutState {
  const current = getLockoutState();
  const nextAttempts = current.failedAttempts + 1;
  const nextState: LockoutState =
    nextAttempts >= ADMIN_MAX_ATTEMPTS
      ? {
          failedAttempts: nextAttempts,
          lockedUntil: Date.now() + ADMIN_LOCKOUT_MS,
        }
      : {
          failedAttempts: nextAttempts,
          lockedUntil: 0,
        };

  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors
  }
  return nextState;
}

export function clearLockoutState(): void {
  try {
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearAdminHashFromUrl(): void {
  if (window.location.hash === ADMIN_URL_HASH) {
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );
  }
}
