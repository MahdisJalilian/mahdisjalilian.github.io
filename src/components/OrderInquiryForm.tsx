import React, { useState, useRef } from 'react';
import {
  Send,
  Upload,
  X,
  FileText,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Info,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  MAX_INQUIRY_FILES,
  sanitizeFilename,
  validateInquiryFile,
  isValidPhone,
  isValidEmail,
} from '../utils/security';

interface OrderFormData {
  fullName: string;
  phone: string;
  email: string;
  projectType: string;
  area: string;
  city: string;
  serviceType: string;
  designStyle: string;
  budget: string;
  description: string;
}

const INITIAL_DATA: OrderFormData = {
  fullName: '',
  phone: '',
  email: '',
  projectType: 'طراحی داخلی آپارتمان مسکونی',
  area: '',
  city: 'تهران',
  serviceType: 'طراحی داخلی از صفر تا صد',
  designStyle: 'مدرن لوکس',
  budget: 'متوسط به بالا (قابل توافق)',
  description: '',
};

export const OrderInquiryForm: React.FC = () => {
  const [form, setForm] = useState<OrderFormData>(INITIAL_DATA);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderFormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof OrderFormData, string>> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'لطفاً نام و نام خانوادگی معتبر وارد کنید (حداقل ۲ حرف).';
    }
    if (!isValidPhone(form.phone)) {
      nextErrors.phone = 'لطفاً شماره تماس معتبر (۷ تا ۱۵ رقم) وارد کنید.';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'ساختار ایمیل وارد شده معتبر نیست.';
    }
    const areaNum = Number(form.area);
    if (!form.area.trim() || Number.isNaN(areaNum) || areaNum <= 0 || areaNum > 100000) {
      nextErrors.area = 'متراژ تقریبی پروژه را بین ۱ تا ۱۰۰٬۰۰۰ مترمربع وارد کنید.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'نام شهر پروژه الزامی است.';
    }
    setErrors(nextErrors);
    const valid = Object.keys(nextErrors).length === 0;
    if (!valid) {
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    }
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    if (supabase) {
      setSubmitting(true);
      const { error } = await supabase.from('project_inquiries').insert({
        full_name: form.fullName.trim().slice(0, 120),
        phone: form.phone.trim().slice(0, 24),
        email: form.email.trim().slice(0, 180) || null,
        project_type: form.projectType.slice(0, 120),
        area_sqm: Number(form.area) || null,
        city: form.city.trim().slice(0, 80),
        service_type: form.serviceType.slice(0, 120),
        design_style: form.designStyle.slice(0, 80),
        budget: form.budget.slice(0, 80),
        description: form.description.trim().slice(0, 3000) || null,
        attachment_names: files.slice(0, MAX_INQUIRY_FILES).map((f) => sanitizeFilename(f.name)),
      });
      setSubmitting(false);
      if (error) {
        setSubmitError(`ارسال درخواست به دیتابیس با خطا مواجه شد: ${error.message}`);
        return;
      }
      setSavedToCloud(true);
    } else {
      setSavedToCloud(false);
    }

    setSubmitted(true);
  };

  const handleFiles = (selected: FileList | null) => {
    setFileError(null);
    if (!selected) return;
    const accepted: File[] = [];
    const rejectedMessages: string[] = [];

    for (const file of Array.from(selected)) {
      const check = validateInquiryFile(file);
      if (check.ok) {
        accepted.push(file);
      } else if (check.reason) {
        rejectedMessages.push(`${sanitizeFilename(file.name)}: ${check.reason}`);
      }
    }

    if (rejectedMessages.length > 0) {
      setFileError(rejectedMessages[0]);
    }
    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted].slice(0, MAX_INQUIRY_FILES));
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-gold/50 bg-charcoal-soft p-8 text-center shadow-editorial sm:p-12">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/15 text-gold">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-ivory">
          {savedToCloud
            ? 'درخواست شما با موفقیت در دیتابیس ثبت شد'
            : 'اطلاعات فرم آماده ارسال شد (حالت نمایشی فرانت‌اند)'}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-concrete">
          {form.fullName} عزیز، {savedToCloud ? 'درخواست' : 'اعتبارسنجی درخواست'} شما برای پروژه{' '}
          <strong className="text-ivory">{form.projectType}</strong> در شهر{' '}
          <strong className="text-ivory">{form.city}</strong> به متراژ{' '}
          <strong className="text-gold">{form.area} مترمربع</strong>{' '}
          {savedToCloud ? 'در پایگاه داده Supabase ثبت شد و به‌زودی بررسی می‌شود.' : 'انجام شد.'}
        </p>

        {files.length > 0 && (
          <div className="mx-auto mt-5 max-w-md rounded-lg border border-charcoal-border bg-charcoal-deep p-3 text-xs text-concrete">
            تعداد {files.length} فایل پیوست در مرورگر انتخاب شده است:{' '}
            {files.map((f) => f.name).join('، ')}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              setSubmitted(false);
              setForm(INITIAL_DATA);
              setFiles([]);
            }}
            className="btn-gold"
          >
            ثبت درخواست جدید
          </button>
          <a
            href={`https://wa.me/989000000000?text=${encodeURIComponent(
              `سلام، درخواست مشاوره طراحی داخلی دارم.\nنام: ${form.fullName}\nنوع پروژه: ${form.projectType}\nمتراژ: ${form.area} مترمربع\nشهر: ${form.city}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold"
          >
            <MessageCircle className="h-4 w-4" />
            ارسال سریع در واتساپ
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-charcoal-border bg-charcoal-soft/75 p-6 shadow-editorial sm:p-8 lg:p-10"
    >
      {!isSupabaseConfigured ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-6 text-ivory/90">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>
            کلاینت <strong>Supabase</strong> آماده اتصال است؛ با تنظیم{' '}
            <code className="text-gold">VITE_SUPABASE_URL</code> و{' '}
            <code className="text-gold">VITE_SUPABASE_ANON_KEY</code> در فایل <code>.env</code>{' '}
            (یا Secrets گیت‌هاب)، تمام درخواست‌ها مستقیماً در دیتابیس ذخیره می‌شوند.
          </span>
        </div>
      ) : null}

      {submitError && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-500/45 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Focusable Accessible Error Summary (WCAG 2.2 AA) */}
      {Object.keys(errors).length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="inquiry-error-summary-title"
          className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs text-red-200 outline-none focus:ring-2 focus:ring-red-400"
        >
          <p id="inquiry-error-summary-title" className="font-bold">
            لطفاً موارد زیر را پیش از ارسال بررسی کنید:
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pr-5">
            {Object.entries(errors).map(([field, msg]) => (
              <li key={field}>
                <a href={`#inquiry-${field}`} className="underline underline-offset-2 hover:text-white">
                  {msg}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Name */}
        <div>
          <label htmlFor="inquiry-fullName" className="mb-2 block text-xs font-semibold text-ivory/90">
            نام و نام خانوادگی <span className="text-gold">*</span>
          </label>
          <input
            id="inquiry-fullName"
            type="text"
            maxLength={120}
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'inquiry-fullName-err' : undefined}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="مثلاً: آرش رضایی"
            className={`w-full rounded-lg border bg-charcoal-deep px-4 py-3 text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold ${
              errors.fullName ? 'border-red-500/80' : 'border-charcoal-border'
            }`}
          />
          {errors.fullName && (
            <p id="inquiry-fullName-err" role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {errors.fullName}
            </p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="inquiry-phone" className="mb-2 block text-xs font-semibold text-ivory/90">
            شماره تماس <span className="text-gold">*</span>
          </label>
          <input
            id="inquiry-phone"
            type="tel"
            dir="ltr"
            maxLength={24}
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'inquiry-phone-err' : undefined}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="0912 000 0000"
            className={`w-full rounded-lg border bg-charcoal-deep px-4 py-3 text-left text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold ${
              errors.phone ? 'border-red-500/80' : 'border-charcoal-border'
            }`}
          />
          {errors.phone && (
            <p id="inquiry-phone-err" role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {errors.phone}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">ایمیل (اختیاری)</label>
          <input
            type="email"
            dir="ltr"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@example.com"
            className={`w-full rounded-lg border bg-charcoal-deep px-4 py-3 text-left text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold ${
              errors.email ? 'border-red-500/80' : 'border-charcoal-border'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
              <AlertCircle className="h-3.5 w-3.5" /> {errors.email}
            </p>
          )}
        </div>

        {/* Project Type */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">نوع پروژه</label>
          <select
            value={form.projectType}
            onChange={(e) => setForm({ ...form, projectType: e.target.value })}
            className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-4 py-3 text-sm text-ivory outline-none transition focus:border-gold"
          >
            <option>طراحی داخلی آپارتمان مسکونی</option>
            <option>طراحی ویلای لوکس</option>
            <option>طراحی آشپزخانه</option>
            <option>طراحی اتاق خواب و مستر</option>
            <option>طراحی فضاهای تجاری و شوروم</option>
            <option>طراحی رستوران و کافه</option>
            <option>طراحی اداری و دفتر مدیریت</option>
          </select>
        </div>

        {/* Area */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">
            متراژ تقریبی (مترمربع) <span className="text-gold">*</span>
          </label>
          <input
            type="number"
            min="1"
            value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })}
            placeholder="مثلاً: 180"
            className={`w-full rounded-lg border bg-charcoal-deep px-4 py-3 text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold ${
              errors.area ? 'border-red-500/80' : 'border-charcoal-border'
            }`}
          />
          {errors.area && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
              <AlertCircle className="h-3.5 w-3.5" /> {errors.area}
            </p>
          )}
        </div>

        {/* City */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">
            شهر پروژه <span className="text-gold">*</span>
          </label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="تهران، اصفهان، شیراز..."
            className={`w-full rounded-lg border bg-charcoal-deep px-4 py-3 text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold ${
              errors.city ? 'border-red-500/80' : 'border-charcoal-border'
            }`}
          />
          {errors.city && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
              <AlertCircle className="h-3.5 w-3.5" /> {errors.city}
            </p>
          )}
        </div>

        {/* Service Type */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">
            نوع خدمات موردنیاز
          </label>
          <select
            value={form.serviceType}
            onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
            className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-4 py-3 text-sm text-ivory outline-none transition focus:border-gold"
          >
            <option>طراحی داخلی از صفر تا صد</option>
            <option>طراحی پلان و چیدمان مبلمان</option>
            <option>نقشه‌کشی تخصصی AutoCAD</option>
            <option>مدلسازی سه‌بعدی و رندرینگ V-Ray</option>
            <option>انتخاب متریال و پالت رنگی</option>
            <option>طراحی نورپردازی معماری</option>
            <option>تهیه شیت‌های ارائه معماری</option>
          </select>
        </div>

        {/* Design Style */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-ivory/90">
            سبک طراحی موردعلاقه
          </label>
          <select
            value={form.designStyle}
            onChange={(e) => setForm({ ...form, designStyle: e.target.value })}
            className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-4 py-3 text-sm text-ivory outline-none transition focus:border-gold"
          >
            <option>مدرن لوکس</option>
            <option>مینیمال گرم</option>
            <option>نئومدرن</option>
            <option>جاپاندی</option>
            <option>اسکاندیناوی</option>
            <option>دارک مدرن</option>
            <option>مدیترانه‌ای</option>
            <option>صنعتی مدرن</option>
          </select>
        </div>
      </div>

      {/* Budget */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-ivory/90">بودجه تقریبی</label>
        <div className="grid gap-2.5 sm:grid-cols-4">
          {['اقتصادی و هوشمند', 'متوسط', 'متوسط به بالا (قابل توافق)', 'لوکس و اختصاصی'].map((b) => (
            <button
              type="button"
              key={b}
              onClick={() => setForm({ ...form, budget: b })}
              className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition ${
                form.budget === b
                  ? 'border-gold bg-gold/15 text-gold'
                  : 'border-charcoal-border bg-charcoal-deep text-concrete hover:border-gold/40'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-ivory/90">توضیحات تکمیلی</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="درباره نیازهای فضا، زمان‌بندی مدنظر یا نکات خاص پروژه بنویسید..."
          className="w-full rounded-lg border border-charcoal-border bg-charcoal-deep px-4 py-3 text-sm text-ivory placeholder:text-concrete/45 outline-none transition focus:border-gold"
        />
      </div>

      {/* File Upload Dropzone */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-ivory/90">
          بارگذاری فایل‌ها (نقشه CAD، پلان معماری، تصاویر الهام‌بخش یا اسناد پروژه)
        </label>
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gold/45 bg-charcoal-deep/70 px-6 py-8 text-center transition hover:border-gold hover:bg-gold/5"
        >
          <Upload className="mb-2.5 h-7 w-7 text-gold" />
          <p className="text-sm font-medium text-ivory">
            برای انتخاب فایل کلیک کنید یا فایل‌ها را اینجا رها کنید
          </p>
          <p className="mt-1 text-xs text-concrete">
            فرمت‌های مجاز: DWG, DXF, PDF, JPG, PNG, WebP (حداکثر ۶ فایل، هرکدام تا ۱۰ مگابایت)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".dwg,.dxf,.pdf,.jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {fileError && (
          <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{fileError}</span>
          </p>
        )}

        {files.length > 0 && (
          <div className="mt-3 space-y-2">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between rounded-lg border border-charcoal-border bg-charcoal-deep px-3.5 py-2 text-xs"
              >
                <div className="flex items-center gap-2 text-ivory/90">
                  <FileText className="h-4 w-4 text-gold" />
                  <span className="truncate max-w-[260px] sm:max-w-md">{file.name}</span>
                  <span className="text-concrete">
                    ({Math.max(1, Math.round(file.size / 1024))} KB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-concrete transition hover:text-red-400"
                  aria-label="حذف فایل"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={submitting} className="btn-gold px-8 py-3.5 disabled:opacity-60">
          <Send className="h-4 w-4" />
          <span>{submitting ? 'در حال ثبت درخواست...' : 'ثبت درخواست مشاوره و برآورد هزینه'}</span>
        </button>
        <a
          href="https://wa.me/989000000000"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-gold py-3.5"
        >
          <MessageCircle className="h-4 w-4" />
          <span>ارتباط سریع در واتساپ</span>
        </a>
      </div>
    </form>
  );
};
