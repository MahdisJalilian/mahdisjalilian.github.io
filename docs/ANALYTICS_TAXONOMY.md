# مستندات معماری و تاکسونومی رویدادهای آنالیز — استودیو مهدیس جلیلیان

این پلتفرم یک سیستم **آنالیز و مانیتورینگ First-Party** است که مستقیماً روی Supabase PostgreSQL اجرا می‌شود و هیچ وابستگی اجباری به سرویس‌های تحریم‌شده یا آسیب‌پذیر در برابر مسدودکننده تبلیغات ندارد.

## ۱. جداول پایگاه‌داده (RLS فعال)

| جدول | نقش دسترسی `anon` | نقش دسترسی `authenticated` (Staff) | توضیح |
| --- | --- | --- | --- |
| `public.site_analytics_events` | فقط `INSERT` (با قیود طول/نوع) | `SELECT` برای `cms_is_staff()` و `DELETE` برای `cms_is_super_admin()` | رویدادهای بازدید، انتساب، مسیر حرکت، تصاویر و CTAها (بدون IP و PII) |
| `public.site_health_logs` | فقط `INSERT` | `SELECT` برای `cms_is_staff()` و `DELETE` برای `cms_is_super_admin()` | شاخص‌های Core Web Vitals (`LCP/INP/CLS/FCP/TTFB`) و خطاهای JS/تصاویر خراب |
| `public.analytics_custom_events` | فقط `SELECT` روی قوانین `enabled=true` | مدیریت کامل برای `cms_is_editor_or_admin()` | قوانین رویداد سفارشی با CSS Selector امن (بدون اجرای جاوااسکریپت دلخواه) |
| `public.cms_settings.analytics_config` | `SELECT` عمومی | نوشتن فقط `cms_is_super_admin()` | تنظیمات رضایت کاربر (Consent)، نگهداری داده و شناسه‌های عمومی سرویس‌های خارجی |

## ۲. توابع گزارش‌گیری (`SECURITY INVOKER`)

- `public.cms_intelligence_report(p_start, p_end, p_prev_start, p_prev_end, p_channel, p_device)`
  - دسترسی `anon` و `public` لغو (`REVOKE`) شده و داخل تابع نیز `public.cms_is_staff()` بررسی می‌شود (`ERROR 42501`).
- `public.cms_analytics_report(p_days)` — نمای سریع ۷ روزه در داشبورد اصلی ادمین.

## ۳. تاکسونومی رویدادها (`event_type`)

| دسته | نام رویداد | تریگر |
| --- | --- | --- |
| ناوبری | `page_view`, `page_leave`, `scroll_depth` | تغییر مسیر SPA، خروج/مخفی شدن تب، رسیدن به اسکرول ≥۲۵٪ |
| محتوا | `project_view`, `blog_view`, `section_view` | بازکردن صفحه پروژه/مقاله و ورود بخش به Viewport |
| تصاویر | `image_impression`, `image_click`, `lightbox_open`, `image_zoom`, `image_nav` | `IntersectionObserver` (≥۴۵٪ دیده شدن)، کلیک، بازکردن و زوم Lightbox |
| تبدیل و CTA | `whatsapp_click`, `map_click`, `phone_click`, `email_click`, `address_copy` | کلیک لینک واتساپ/گوگل مپ/تماس/ایمیل و کپی آدرس دفتر |
| تعامل | `button_click`, `nav_click`, `project_card_click`, `external_click`, `search`, `filter_change`, `custom_event`, `share_click` | تعاملات عناصر و قوانین سفارشی ادمین |

## ۴. تفکیک شفاف داده‌های در دسترس و خارج از دسترس

- **در دسترس (۱۰۰٪ واقعی):** تمام ۲۴ رویداد بالا، نرخ پرش و تعامل، انتقال بین صفحات (`LEAD`)، رتبه‌بندی تصاویر با مبدأ فنی (`same-origin` / `supabase-storage`)، Core Web Vitals (`p75`)، خطاهای JS و تصاویر خراب، توزیع Timezone.
- **نیازمند ایمپورت CSV یا اتصال اختیاری خارجی:** Google Search Console، Google Business Profile (مسیریابی/تماس خارج از سایت)، GeoIP دقیق کشور/شهر (بدون ارسال IP سمت کلاینت) و Heatmap/Session Replay (از طریق **Microsoft Clarity** یا **PostHog**).
- **فرم تماس:** وب‌سایت سفارش مستقیم از طریق واتساپ دارد؛ تبدیل‌های واقعی از روی کلیک واتساپ، تماس، ایمیل، نقشه و کپی آدرس سنجیده می‌شوند.

## ۵. تنظیم اتصال‌های اختیاری

از مسیر `/admin` ← **آنالیز و مانیتورینگ** ← **اتصال‌ها**:
1. **GA4:** فقط Measurement ID با فرمت `G-XXXXXXXXXX`.
2. **Microsoft Clarity:** فقط Project ID عمومی.
3. **PostHog:** کلید عمومی `phc_...` و آدرس هاست HTTPS.
4. هیچ اسکریپت خارجی روی `/admin` اجرا نمی‌شود و اگر حالت `consentRequired` فعال باشد، تا پیش از کلیک «موافقم» در بنر حریم خصوصی، هیچ رویدادی ثبت نخواهد شد.
