import type { LocalDateTime } from '@/api/types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → backend'in beklediği saat dilimsiz LocalDateTime metni. */
export function toLocalDateTime(d: Date): LocalDateTime {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}:00`;
}

export function formatDateTime(value?: LocalDateTime | null): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatPrice(value?: number | null, currency = 'TRY'): string {
  if (value == null) return '-';
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency }).format(value);
}

export function formatKg(value?: number | null): string {
  return value == null ? '-' : `${value.toLocaleString('tr-TR')} kg`;
}

export function formatM3(value?: number | null): string {
  return value == null ? '-' : `${value.toLocaleString('tr-TR')} m³`;
}

/** "2026-12-03 09:00" biçimindeki form metnini LocalDateTime'a çevirir. */
export function parseFormDateTime(text: string): LocalDateTime | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(text.trim());
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:00` : null;
}

/** Form için varsayılan tarih: yarın 09:00 */
export function tomorrowAt9(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} 09:00`;
}

/** Virgüllü ondalıkları da kabul eden sayı çevirici */
export const toNumber = (s: string) => Number(s.replace(',', '.'));
