// ফরম ইঞ্জিনের টাইপ: প্রতিটি সেবার ফরম, যোগ্যতার শর্ত ও স্কোর কোড নয়, তথ্য হিসেবে লেখা হয়

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'multi' | 'textarea' | 'checkbox' | 'phone' | 'file';

/** অন্য ঘরের উত্তর এই মানগুলোর একটি হলে শর্ত পূরণ */
export interface FieldCond {
  key: string;
  in: (string | boolean | number)[];
}

export interface FormField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  /** অফিসের অভ্যন্তরীণ ঘর: নাগরিকের ফরমে দেখানো হয় না */
  internal?: boolean;
  /** অন্য ঘরের উত্তর মিললে তবেই দেখানো; একাধিক শর্ত হলে সবগুলো মিলতে হবে */
  showIf?: FieldCond | FieldCond[];
  /** ফরমে এই ঘরের আগে একটি অংশ-শিরোনাম */
  section?: string;
}

export type GateOp = '>=' | '<=' | '>' | '<' | '==' | '!=' | 'truthy' | 'falsy' | 'in';

/** যোগ্যতার একটি শর্ত (গেট) */
export interface Gate {
  id: string;
  label: string;
  /** কে যাচাই করে: বাইরের তথ্য-উৎসের নাম, অথবা 'MANUAL' (কর্মকর্তা নিজে দেখেন) */
  source: string;
  /** সংক্ষেপে কী যাচাই হয় */
  check?: string;
  /** তথ্য-উৎস বন্ধ থাকলে বিকল্প পদ্ধতি */
  fallback?: string;
  /** কোন ফরমের ঘর দিয়ে পাস/ফেল */
  field?: string;
  /** হিসাব করা মান (যেমন 'age'): EngineContext.derive দিয়ে আসে */
  derived?: string;
  op?: GateOp;
  /** স্থির তুলনার মান */
  value?: string | number | boolean | string[];
  /** নিয়মের আইডি: EngineContext.rule দিয়ে মান আসে (যেমন সর্বনিম্ন বয়স) */
  ruleId?: string;
  /** hard = ফেল হলে বাতিল; না হলে কর্মকর্তার রিভিউ */
  hard?: boolean;
}

export interface ScoreItem {
  label: string;
  field?: string;
  derived?: string;
  weight: number;
}

/** একটি সেবার সংজ্ঞা (ইঞ্জিনের যতটুকু দরকার) */
export interface ServiceDef {
  code: string;
  name: string;
  fields: FormField[];
  gates: Gate[];
  scoring?: ScoreItem[];
}

/** বাইরের তথ্য-উৎস থেকে পাওয়া ফল */
export interface FactResult {
  /** কোন উৎস (Gate.source-এর সাথে মেলে) */
  source: string;
  label: string;
  /** উৎস বন্ধ: হাতে যাচাই বাকি */
  pending?: boolean;
  /** উৎসে বিপরীত তথ্য পাওয়া গেছে (যেমন জমি সীমার বেশি): কখনো নিজে বাতিল নয়, রিভিউ */
  negative?: boolean;
}

export type GateStatus = 'PASS' | 'FAIL' | 'REVIEW' | 'PENDING';

export interface GateResult {
  gateId: string;
  label: string;
  source: string;
  result: GateStatus;
  note: string;
}

/** অ্যাপ নিজের তথ্য ইঞ্জিনকে যেভাবে দেয় */
export interface EngineContext {
  /** হিসাব করা মান (যেমন বয়স) */
  derive?: (key: string, data: Record<string, unknown>) => unknown;
  /** নিয়মের মান (যেমন সর্বনিম্ন বয়স) */
  rule?: (ruleId: string, data: Record<string, unknown>) => unknown;
  /** বাইরের তথ্য-উৎসের ফল */
  facts?: FactResult[];
}
