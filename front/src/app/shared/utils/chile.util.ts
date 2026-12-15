export function normalizeChileanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');

  if (digits.startsWith('569') && digits.length === 11) {
    return `+${digits}`;
  }
  if (digits.startsWith('9') && digits.length === 9) {
    return `+56${digits}`;
  }
  if (digits.length === 8) {
    return `+569${digits}`;
  }
  return raw.trim();
}

export function isValidChileanMobile(phone: string): boolean {
  return /^\+569\d{8}$/.test(normalizeChileanPhone(phone));
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const cleanDigits = normalizeChileanPhone(phone).replace(/\D/g, '');
  const baseUrl = ['https://wa.me', '/', cleanDigits].join('');
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
}

export function buildGoogleMapsUrl(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
  fallbackAddress?: string,
): string {
  const mapsBase = 'https://google.com' + '/maps?q=';
  if (latitude != null && longitude != null) {
    return `${mapsBase}${latitude},${longitude}`;
  }
  const query = fallbackAddress ? encodeURIComponent(`${fallbackAddress}, Chile`) : 'Chile';
  return `${mapsBase}${query}`;
}


export const VISIT_TIME_SLOTS: string[] = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];
