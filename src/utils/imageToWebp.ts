export interface WebpConvertResult {
  blob: Blob;
  dataUrl: string;
  originalBytes: number;
  webpBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  filename: string;
}

export interface WebpOptions {
  quality?: number; // 0.1 to 1.0
  maxWidth?: number; // default 1600px
}

/**
 * Converts any image file (JPG, PNG, etc.) into a lightweight optimized WebP
 * right inside the browser using HTML5 Canvas.
 */
export async function convertFileToWebp(
  file: File,
  options: WebpOptions = {}
): Promise<WebpConvertResult> {
  const quality = options.quality ?? 0.82;
  const maxWidth = options.maxWidth ?? 1600;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });

    let width = img.naturalWidth;
    let height = img.naturalHeight;
    if (width > maxWidth) {
      const ratio = maxWidth / width;
      width = maxWidth;
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('WebP conversion failed'))),
        'image/webp',
        quality
      );
    });

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase() || 'render';
    const originalBytes = file.size;
    const webpBytes = blob.size;
    const savedPercent = originalBytes > 0 ? Math.max(0, Math.round((1 - webpBytes / originalBytes) * 100)) : 0;

    return {
      blob,
      dataUrl,
      originalBytes,
      webpBytes,
      savedPercent,
      width,
      height,
      filename: `${baseName}.webp`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Attempts to save the converted WebP directly into public/my-projects/<folder>/
 * via the local Vite dev server endpoint so it lives right inside the Git folder.
 */
export async function saveWebpToLocalGitFolder(
  folder: string,
  filename: string,
  dataUrl: string
): Promise<{ ok: boolean; url?: string; error?: string }> {
  try {
    const res = await fetch('/__admin/save-webp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder, filename, dataUrl }),
    });
    if (!res.ok) {
      return { ok: false, error: 'ذخیره مستقیم روی دیسک فقط هنگام اجرای محلی (npm run dev) فعال است.' };
    }
    const json = (await res.json()) as { ok: boolean; url?: string; error?: string };
    return json;
  } catch {
    return { ok: false, error: 'سرور محلی در دسترس نیست؛ می‌توانید فایل WebP را دانلود کنید.' };
  }
}

export function triggerWebpDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
