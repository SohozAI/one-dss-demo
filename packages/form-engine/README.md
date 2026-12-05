# @one-dss/form-engine

ওয়ান-ডিএসএস প্রোটোটাইপের ফরম ইঞ্জিন: সেবার আবেদন ফরম, যোগ্যতার শর্ত ও অগ্রাধিকার স্কোর কোড না লিখে তথ্য (কনফিগারেশন) হিসেবে লেখা যায়। সব বার্তা বাংলায়।

## যা করে

- **ঘর দেখানো:** অন্য ঘরের উত্তর দেখে ঘর দেখানো বা লুকানো (`showIf`); অফিসের অভ্যন্তরীণ ঘর নাগরিককে দেখায় না।
- **ফরম যাচাই:** দরকারি ঘর, সংখ্যা, তারিখ, তালিকা ও বাংলাদেশের মোবাইল নম্বর (বাংলা বা ইংরেজি অঙ্কে) যাচাই করে বাংলায় বার্তা দেয়।
- **যোগ্যতার শর্ত (গেট):** প্রতিটি শর্তের ফল `PASS`, `FAIL`, `REVIEW` বা `PENDING`, সাথে কারণ। `hard` শর্ত ফেল হলে বাতিল; অন্য শর্ত ফেল হলে কর্মকর্তার রিভিউ। বাইরের তথ্য-উৎসে বিপরীত তথ্য পেলে কখনো নিজে বাতিল করে না, রিভিউতে পাঠায়।
- **অগ্রাধিকার স্কোর:** ওজনভিত্তিক ০–১০০ স্কোর, প্রতিটি অংশের ব্যাখ্যাসহ।
- **বাংলা সহায়ক:** বাংলা অঙ্ক, টাকা (৳১২,৫০,০০০), তারিখ (২২-১০-২০২৬), বয়স।

নিয়মের মান (যেমন সর্বনিম্ন বয়স) ও হিসাব (যেমন জন্মতারিখ থেকে বয়স) ইঞ্জিনের ভেতরে লেখা থাকে না; অ্যাপ `EngineContext` দিয়ে দেয়। তাই নীতিমালা বদলালে ইঞ্জিনের কোড বদলাতে হয় না।

## উদাহরণ

```ts
import { validate, evaluateGates, summarize, computeScore } from '@one-dss/form-engine';
import { oldAgeAllowance, exampleContext } from './examples/oldAgeAllowance';

const data = { dob: '1955-03-10', sex: 'পুরুষ', mobile: '০১৭১২৩৪৫৬৭৮', income: 3000, nominee: 'রহিমা', selfDeclare: true };

validate(oldAgeAllowance.fields, data);                 // {} = কোনো ভুল নেই
const gates = evaluateGates(oldAgeAllowance, data, exampleContext());
summarize(gates).pending;                               // জমির তথ্য ও মাঠ পরিদর্শন বাকি
computeScore(oldAgeAllowance, data, exampleContext());  // { score, explanation }
```

পুরো উদাহরণ: [`examples/oldAgeAllowance.ts`](examples/oldAgeAllowance.ts)। এর বয়সসীমা ও আয়ের সংখ্যা শুধু উদাহরণ; প্রকৃত সেবায় চলতি নীতিমালার মান ব্যবহার করুন।

## চালানো

```sh
npm install
npm run typecheck
npm test
```

---

## English

A config-driven form, eligibility and scoring engine extracted from the ONE-DSS prototype. Each service's form fields, eligibility rules (gates) and priority scoring are defined as data. All user-facing messages are in Bengali.

- **Conditional fields** (`showIf`) and office-only (`internal`) fields.
- **Validation** of required fields, numbers, dates, options and Bangladeshi mobile numbers (Bengali or Latin digits).
- **Eligibility gates** return `PASS`, `FAIL`, `REVIEW` or `PENDING` with a reason. Only `hard` gates can reject; negative findings from external data sources always go to officer review.
- **Weighted priority score** (0–100) with a per-item explanation.
- **Bengali helpers** for digits, taka and dates.

Policy values and derived values are supplied by the host app through `EngineContext`, so policy changes need no engine changes. See [`examples/oldAgeAllowance.ts`](examples/oldAgeAllowance.ts); its age and income limits are illustrative only.

Run: `npm install && npm run typecheck && npm test`

License: [MIT](../../LICENSE)
