import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { getAnalyticsConsent, setAnalyticsConsent } from '../utils/consent';

/**
 * Minimal, editorial RTL consent banner.
 * Only renders when admin enables `consentRequired` AND the visitor has not yet decided.
 */
export const AnalyticsConsentBanner: React.FC = () => {
  const { settings } = useCms();
  const required = Boolean(settings.analyticsConfig?.consentRequired);
  const [status, setStatus] = useState(() => getAnalyticsConsent());

  useEffect(() => {
    const onChange = () => setStatus(getAnalyticsConsent());
    window.addEventListener('mj-consent-change', onChange);
    return () => window.removeEventListener('mj-consent-change', onChange);
  }, []);

  if (!required || status !== 'unset') return null;

  return (
    <div
      role="dialog"
      aria-label="تنظیمات حریم خصوصی و آنالیز"
      className="fixed inset-x-4 bottom-4 z-[90] mx-auto max-w-2xl rounded-2xl border border-gold/40 bg-[#17191C]/95 p-4 text-ivory shadow-2xl backdrop-blur-md sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <div className="text-xs leading-6 text-ivory/90">
            <strong className="text-gold">حریم خصوصی شما محفوظ است.</strong> این وب‌سایت از آمارگیری
            سبک و بدون ذخیره IP یا اطلاعات شخصی برای بهبود کیفیت صفحات و نمونه‌کارها استفاده می‌کند.
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setAnalyticsConsent('granted')}
            className="rounded-xl bg-gold px-4 py-2 text-xs font-bold text-charcoal transition hover:bg-gold-light"
          >
            موافقم
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsConsent('denied')}
            className="inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-ivory/80 transition hover:border-white/40 hover:text-ivory"
          >
            <X className="h-3.5 w-3.5" /> رد کردن
          </button>
        </div>
      </div>
    </div>
  );
};
