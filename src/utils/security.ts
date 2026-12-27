export const ALLOWED_INQUIRY_EXTENSIONS = new Set([
  '.dwg',
  '.dxf',
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

export const MAX_INQUIRY_FILES = 6;
export const MAX_INQUIRY_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() || 'file';
  return base.replace(/[^\w.\-\u0600-\u06FF]/g, '_').slice(0, 120);
}

export function validateInquiryFile(file: { name: string; size: number }): {
  ok: boolean;
  reason?: string;
} {
  const lower = file.name.toLowerCase();
  const dotIdx = lower.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : '';

  if (!ALLOWED_INQUIRY_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      reason: `فرمت «${ext || 'نامشخص'}» مجاز نیست. فرمت‌های مجاز: DWG, DXF, PDF, JPG, PNG, WebP`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, reason: 'فایل انتخاب‌شده خالی است.' };
  }
  if (file.size > MAX_INQUIRY_FILE_BYTES) {
    return { ok: false, reason: 'حداکثر حجم مجاز برای هر فایل ۱۰ مگابایت است.' };
  }
  return { ok: true };
}

export function sanitizeSafeImageUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/webp;base64,')) return trimmed;
  if (trimmed.startsWith('data:image/jpeg;base64,')) return trimmed;
  if (trimmed.startsWith('data:image/png;base64,')) return trimmed;
  if (trimmed.startsWith('./') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function sanitizeSafeExternalUrl(url: string | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizeDigitsForPhone(raw: string): string {
  return raw.replace(/[^0-9]/g, '').slice(0, 16);
}

export function isValidPhone(raw: string): boolean {
  const digits = normalizeDigitsForPhone(raw);
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true; // optional
  return trimmed.length <= 180 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
