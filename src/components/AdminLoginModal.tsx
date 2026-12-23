import { ArrowRight, Lock, ShieldAlert } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  ADMIN_MAX_ATTEMPTS,
  clearLockoutState,
  getLockoutState,
  recordFailedAttempt,
  verifyAdminPin,
} from '../utils/adminAuth';

interface AdminLoginModalProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function AdminLoginModal({ onSuccess, onCancel }: AdminLoginModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() => {
    const state = getLockoutState();
    return state.lockedUntil > Date.now()
      ? Math.ceil((state.lockedUntil - Date.now()) / 1000)
      : 0;
  });
  const [failedAttempts, setFailedAttempts] = useState<number>(
    () => getLockoutState().failedAttempts
  );

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (lockoutSeconds === 0) {
      inputRef.current?.focus();
      return;
    }

    const timer = window.setInterval(() => {
      const state = getLockoutState();
      if (state.lockedUntil <= Date.now()) {
        clearLockoutState();
        setLockoutSeconds(0);
        setFailedAttempts(0);
        setError('');
      } else {
        setLockoutSeconds(Math.ceil((state.lockedUntil - Date.now()) / 1000));
      }
    }, 500);

    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const isLocked = lockoutSeconds > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLocked || isVerifying) return;

    const currentLock = getLockoutState();
    if (currentLock.lockedUntil > Date.now()) {
      setLockoutSeconds(Math.ceil((currentLock.lockedUntil - Date.now()) / 1000));
      return;
    }

    const cleanedPin = pin.trim();
    if (!cleanedPin) {
      setError('برجاء إدخال رمز المرور أولاً.');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const valid = await verifyAdminPin(cleanedPin);
      if (valid) {
        clearLockoutState();
        setPin('');
        onSuccess();
        return;
      }

      const nextLock = recordFailedAttempt();
      setFailedAttempts(nextLock.failedAttempts);
      setPin('');

      if (nextLock.lockedUntil > Date.now()) {
        const secs = Math.ceil((nextLock.lockedUntil - Date.now()) / 1000);
        setLockoutSeconds(secs);
        setError(`تم قفل الدخول مؤقتاً لمدة دقيقة بعد ${ADMIN_MAX_ATTEMPTS} محاولات خاطئة.`);
      } else {
        const remaining = Math.max(0, ADMIN_MAX_ATTEMPTS - nextLock.failedAttempts);
        setError(`رمز المرور غير صحيح. متبقي ${remaining} محاولات قبل القفل المؤقت.`);
      }
    } catch {
      setError('تعذّر التحقق الآمن في هذا المتصفح (يتطلب HTTPS أو localhost).');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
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
            {isLocked ? (
              <ShieldAlert className="h-7 w-7" aria-hidden="true" />
            ) : (
              <Lock className="h-7 w-7" aria-hidden="true" />
            )}
          </div>
          <h1 className="text-xl font-extrabold text-[#14233C]">
            تسجيل دخول الإدارة
          </h1>
          <p className="mt-1.5 text-sm text-[#526075]">
            أدخل رمز المرور الرقمي للمتابعة إلى إدارة الكتالوج
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="adminPinInput"
              className="mb-2 block text-center text-xs font-bold text-[#14233C]"
            >
              رمز المرور (PIN)
            </label>
            <input
              ref={inputRef}
              id="adminPinInput"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={12}
              disabled={isLocked || isVerifying}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/[^\d]/g, ''));
                if (error && !isLocked) setError('');
              }}
              placeholder="••••"
              dir="ltr"
              className="h-14 w-full rounded-xl border border-[#D4C8B4] bg-white px-4 text-center text-2xl font-extrabold tracking-[0.45em] tabular-nums text-[#14233C] placeholder:tracking-normal placeholder:text-[#526075]/40 focus:border-[#B88A3E] focus:ring-3 focus:ring-[#B88A3E]/20 focus:outline-none disabled:bg-[#F2ECE1] disabled:opacity-60"
            />
          </div>

          {isLocked ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-800">
              تم إيقاف المحاولات مؤقتاً لحماية الحساب.
              <div className="mt-1 text-base font-extrabold tabular-nums">
                يرجى الانتظار {lockoutSeconds} ثانية
              </div>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-xs font-bold leading-relaxed text-red-800"
            >
              {error}
            </div>
          ) : failedAttempts > 0 ? (
            <p className="text-center text-xs font-semibold tabular-nums text-[#966D28]">
              المحاولات الخاطئة السابقة: {failedAttempts} من {ADMIN_MAX_ATTEMPTS}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isLocked || isVerifying || pin.length === 0}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#14233C] px-5 py-3 text-base font-extrabold text-white transition-colors hover:bg-[#1E3356] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A3E] disabled:opacity-50"
          >
            {isVerifying ? 'جارٍ التحقق...' : 'دخول'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E4DDD0] bg-white px-4 py-2.5 text-sm font-bold text-[#526075] transition-colors hover:border-[#14233C] hover:text-[#14233C]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>العودة للكتالوج</span>
          </button>
        </form>
      </div>
    </div>
  );
}
