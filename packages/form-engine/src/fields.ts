import type { FormField } from './types';
import { enDigits } from './bn';

/** ঘরটি এখন দেখানো হবে কি না (অন্য ঘরের উত্তরের ওপর নির্ভর) */
export function fieldVisible(f: FormField, data: Record<string, unknown>): boolean {
  if (!f.showIf) return true;
  const conds = Array.isArray(f.showIf) ? f.showIf : [f.showIf];
  return conds.every((c) => c.in.includes(data[c.key] as string | boolean | number));
}

/** নাগরিকের ফরমে যে ঘরগুলো দেখানো হবে (অফিসের ঘর ও লুকানো ঘর বাদ) */
export function visibleFields(fields: FormField[], data: Record<string, unknown>): FormField[] {
  return fields.filter((f) => !f.internal && fieldVisible(f, data));
}

/**
 * একাধিক উত্তরের ঘরে বাছাই বদল ('; ' দিয়ে জোড়া)।
 * প্রথম বিকল্পটি ("কোনোটি নয়" ধরনের) অন্যগুলোর সাথে একসাথে থাকে না।
 */
export function toggleMulti(f: FormField, value: unknown, option: string): string {
  const picked = String(value ?? '').split('; ').filter(Boolean);
  const none = f.options?.[0];
  if (picked.includes(option)) return picked.filter((x) => x !== option).join('; ');
  if (option === none) return option;
  return [...picked.filter((x) => x !== none), option].join('; ');
}

const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || v === false;

/** বাংলাদেশের মোবাইল নম্বর: ০১ দিয়ে শুরু, ১১ অঙ্ক (বাংলা বা ইংরেজি অঙ্কে) */
export function validPhone(v: string): boolean {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(enDigits(v).replace(/[\s-]/g, ''));
}

/** ফরম যাচাই: দেখানো ঘরগুলোর ভুল (ঘরের key → বার্তা) */
export function validate(fields: FormField[], data: Record<string, unknown>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of visibleFields(fields, data)) {
    const v = data[f.key];
    if (isEmpty(v)) {
      if (f.required) errors[f.key] = f.type === 'checkbox' ? `"${f.label}" নিশ্চিত করুন` : `"${f.label}" পূরণ করুন`;
      continue;
    }
    if (f.type === 'number' && isNaN(Number(enDigits(String(v))))) errors[f.key] = `"${f.label}" ঘরে শুধু সংখ্যা লিখুন`;
    else if (f.type === 'phone' && !validPhone(String(v))) errors[f.key] = 'সঠিক মোবাইল নম্বর লিখুন (০১ দিয়ে শুরু, ১১ অঙ্ক)';
    else if (f.type === 'date' && isNaN(new Date(String(v)).getTime())) errors[f.key] = `"${f.label}" ঘরে সঠিক তারিখ দিন`;
    else if (f.type === 'select' && f.options && !f.options.includes(String(v))) errors[f.key] = `"${f.label}" তালিকা থেকে নির্বাচন করুন`;
    else if (f.type === 'multi' && f.options && String(v).split('; ').some((x) => !f.options!.includes(x)))
      errors[f.key] = `"${f.label}" তালিকা থেকে নির্বাচন করুন`;
  }
  return errors;
}
