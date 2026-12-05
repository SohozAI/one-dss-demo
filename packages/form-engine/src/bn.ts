// বাংলা সংখ্যা, টাকা ও তারিখ দেখানোর সহায়ক ফাংশন

const DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** যেকোনো সংখ্যা/লেখার ইংরেজি অঙ্ক বাংলা অঙ্কে বদলায় */
export function bn(v: number | string | null | undefined): string {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
}

/** বাংলা অঙ্ক থেকে ইংরেজি অঙ্ক (ফরমে বাংলায় লেখা সংখ্যা পড়ার জন্য) */
export function enDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(DIGITS.indexOf(d)));
}

/** দক্ষিণ এশীয় ধাঁচে কমা (১২,৩৪,৫৬৭) সহ বাংলা সংখ্যা */
export function bnNum(n: number, frac = 0): string {
  return bn(n.toLocaleString('en-IN', { minimumFractionDigits: frac, maximumFractionDigits: frac }));
}

/** টাকা: ৳১২,৫০০ */
export function taka(n: number, frac = 0): string {
  return '৳' + bnNum(n, frac);
}

/** ISO তারিখ → ২২-১০-২০২৬ (দিন-মাস-বছর) */
export function bnDate(iso?: string | number | Date): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return `${bn(String(d.getDate()).padStart(2, '0'))}-${bn(String(d.getMonth() + 1).padStart(2, '0'))}-${bn(d.getFullYear())}`;
}

/** জন্মতারিখ থেকে বয়স (বছর) */
export function ageOf(dob: string, at: Date = new Date()): number {
  const d = new Date(dob);
  let a = at.getFullYear() - d.getFullYear();
  const m = at.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && at.getDate() < d.getDate())) a--;
  return a;
}
