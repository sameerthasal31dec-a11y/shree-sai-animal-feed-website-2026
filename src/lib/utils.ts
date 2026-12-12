export const PRIMARY_WHATSAPP = '9370589002';
export const CONTACT_NUMBERS = [
  { number: '7588606075', isPrimaryWhatsApp: false },
  { number: '9420948884', isPrimaryWhatsApp: false },
  { number: '9370589002', isPrimaryWhatsApp: true },
] as const;

export const FIELD_LIMITS = {
  stockName: 120,
  stockQuantity: 80,
  stockPacking: 80,
  imageUrl: 200000,
  ownerName: 120,
  ownerRole: 160,
  ownerIntro: 1500,
  ownerLocation: 160,
  phone: 24,
  enquiryName: 120,
  enquiryProduct: 120,
  enquiryQuantity: 80,
  enquiryCity: 120,
  enquiryMessage: 1000,
} as const;

export const PHONE_REGEX = /^[0-9+\-\s]+$/;
export const OPTIONAL_PHONE_REGEX = /^[0-9+\-\s]*$/;

export function sanitizeDigits(raw: string): string {
  return raw.replace(/[^0-9]/g, '');
}

export function buildWhatsAppUrl(phoneNumber: string, message?: string): string {
  const digits = sanitizeDigits(phoneNumber);
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  if (!fullNumber) return 'https://wa.me/919370589002';
  const base = `https://wa.me/${fullNumber}`;
  if (message && message.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }
  return base;
}

export function buildTelUrl(phoneNumber: string): string {
  const digits = sanitizeDigits(phoneNumber);
  const fullNumber = digits.length === 10 ? `+91${digits}` : `+${digits}`;
  return `tel:${fullNumber || '+919370589002'}`;
}

export function buildMapsExternalUrl(): string {
  return 'https://www.google.com/maps/search/?api=1&query=Sangamner%2C+Maharashtra+422605%2C+India';
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/')) return true;
  if (trimmed.startsWith('https://')) return true;
  if (trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/webp;base64,') || trimmed.startsWith('data:image/png;base64,')) {
    return trimmed.length <= FIELD_LIMITS.imageUrl;
  }
  return false;
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function generateSafeDocId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'doc';
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${safePrefix}-${randomPart}`;
}

/**
 * Compresses an admin-selected image file on the client using HTML canvas
 * so it fits comfortably under Firestore's 200KB imageUrl cap while staying crisp.
 */
export async function compressImageFile(file: File, maxWidth = 720): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid JPG, PNG, or WebP image file.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to decode selected image.'));
    image.src = dataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetWidth = Math.max(1, Math.round(img.width * scale));
  const targetHeight = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image processing is unavailable.');
  }
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let quality = 0.78;
  let result = canvas.toDataURL('image/jpeg', quality);
  while (result.length > FIELD_LIMITS.imageUrl - 4000 && quality > 0.35) {
    quality -= 0.1;
    result = canvas.toDataURL('image/jpeg', quality);
  }

  if (result.length > FIELD_LIMITS.imageUrl) {
    throw new Error('Image is still too large after compression. Please choose a smaller photograph.');
  }
  return result;
}
