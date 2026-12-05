import { ageOf, type EngineContext, type ServiceDef } from '../src';

// উদাহরণ সেবা: বয়স্ক ভাতার আবেদন ফরম ও শর্ত।
// এখানের বয়সসীমা ও আয়ের সংখ্যা শুধু উদাহরণ; প্রকৃত সেবায় চলতি নীতিমালার মান ব্যবহার করুন।

export const oldAgeAllowance: ServiceDef = {
  code: 'EX01',
  name: 'বয়স্ক ভাতা (উদাহরণ)',
  fields: [
    { key: 'dob', label: 'জন্মতারিখ', type: 'date', required: true, section: 'আবেদনকারীর তথ্য' },
    { key: 'sex', label: 'লিঙ্গ', type: 'select', options: ['নারী', 'পুরুষ', 'তৃতীয় লিঙ্গ'], required: true },
    { key: 'mobile', label: 'মোবাইল নম্বর', type: 'phone', required: true },
    { key: 'income', label: 'মাসিক পারিবারিক আয় (টাকা)', type: 'number', required: true },
    { key: 'livesWith', label: 'কার সাথে থাকেন', type: 'select', options: ['একা', 'স্বামী/স্ত্রী', 'সন্তান', 'আত্মীয়'] },
    { key: 'freedomFighter', label: 'আবেদনকারী মুক্তিযোদ্ধা', type: 'checkbox' },
    { key: 'ffNumber', label: 'মুক্তিযোদ্ধা সনদ নম্বর', type: 'text', required: true, showIf: { key: 'freedomFighter', in: [true] } },
    { key: 'nominee', label: 'নমিনির নাম', type: 'text', required: true, section: 'মনোনীত ব্যক্তি (নমিনি)' },
    { key: 'selfDeclare', label: 'আমি ঘোষণা করছি যে সরকারি অন্য কোনো নগদ ভাতা পাই না', type: 'checkbox', required: true },
    { key: 'fieldNote', label: 'মাঠ পরিদর্শনের মন্তব্য', type: 'textarea', internal: true },
  ],
  gates: [
    { id: 'age', label: 'বয়স ন্যূনতম সীমার সমান বা বেশি', source: 'NID', derived: 'age', op: '>=', ruleId: 'MIN_AGE', hard: true },
    { id: 'income', label: 'মাসিক আয় সীমার মধ্যে', source: 'FORM', field: 'income', op: '<=', ruleId: 'MAX_INCOME', hard: false },
    { id: 'notTwo', label: 'অন্য কোনো নগদ ভাতা চালু নেই', source: 'SELF', field: 'selfDeclare', op: 'truthy', hard: false },
    { id: 'land', label: 'নির্ধারিত সীমার বেশি জমির মালিক নন', source: 'LAND', fallback: 'ইউনিয়ন ভূমি সনদ + মাঠ পরিদর্শন' },
    { id: 'field', label: 'মাঠ পরিদর্শন', source: 'MANUAL', field: 'fieldNote', check: 'সমাজকর্মীর মাঠ পরিদর্শন' },
  ],
  scoring: [
    { label: 'বয়স (বেশি হলে অগ্রাধিকার)', derived: 'ageScore', weight: 40 },
    { label: 'কম আয়', field: 'income', weight: 40 },
    { label: 'একা থাকেন', field: 'livesWith', weight: 20 },
  ],
};

/** উদাহরণের নিয়ম ও হিসাব: অ্যাপ নিজের নিয়ম-ভান্ডার থেকে এগুলো দেবে */
export function exampleContext(today: Date = new Date()): EngineContext {
  const age = (data: Record<string, unknown>) => (data.dob ? ageOf(String(data.dob), today) : NaN);
  return {
    derive: (key, data) => {
      if (key === 'age') return age(data);
      if (key === 'ageScore') return Math.max(0, Math.min(1, (age(data) - 55) / 35));
      return undefined;
    },
    rule: (id, data) => {
      if (id === 'MIN_AGE') return data.sex === 'নারী' ? 62 : 65;
      if (id === 'MAX_INCOME') return 10000;
      throw new Error(`অজানা নিয়ম: ${id}`);
    },
  };
}
