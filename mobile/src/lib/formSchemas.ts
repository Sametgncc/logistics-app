import { z } from 'zod';
import { parseFormDateTime, toNumber } from './format';

/** Formlarda metin olarak tutulan pozitif sayı */
export const positiveNumber = (msg = 'Sıfırdan büyük bir sayı gir') =>
  z.string().refine((s) => toNumber(s) > 0, msg);

/** "YYYY-AA-GG SS:DD" biçiminde tarih */
export const formDateTime = (msg = 'Tarihi YYYY-AA-GG SS:DD biçiminde gir') =>
  z.string().refine((s) => parseFormDateTime(s) != null, msg);

export const optionalFormDateTime = () =>
  z.string().refine((s) => s.trim() === '' || parseFormDateTime(s) != null, 'Tarihi YYYY-AA-GG SS:DD biçiminde gir');
