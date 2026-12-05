import type { EngineContext, Gate, GateOp, GateResult, ServiceDef } from './types';
import { bn, bnNum } from './bn';

/** গেটের তুলনার মান: ruleId থাকলে নিয়ম থেকে, না হলে স্থির মান */
function gateTarget(g: Gate, data: Record<string, unknown>, ctx: EngineContext): unknown {
  if (g.ruleId) {
    if (!ctx.rule) throw new Error(`গেট "${g.id}"-এর জন্য নিয়ম (${g.ruleId}) দরকার, কিন্তু EngineContext.rule দেওয়া হয়নি`);
    return ctx.rule(g.ruleId, data);
  }
  return g.value;
}

export function compare(v: unknown, op: GateOp, target: unknown): boolean {
  switch (op) {
    case '>=': return Number(v) >= Number(target);
    case '<=': return Number(v) <= Number(target);
    case '>': return Number(v) > Number(target);
    case '<': return Number(v) < Number(target);
    case '==': return String(v) === String(target);
    case '!=': return String(v) !== String(target);
    case 'falsy': return !v;
    case 'in': return Array.isArray(target) ? target.map(String).includes(String(v)) : false;
    case 'truthy':
    default: return !!v && v !== 'না';
  }
}

function fmt(v: unknown): string {
  if (typeof v === 'boolean') return v ? 'হ্যাঁ' : 'না';
  if (typeof v === 'number') return bnNum(v, Number.isInteger(v) ? 0 : 2);
  return bn(String(v ?? '—'));
}

/** একটি গেট মূল্যায়ন */
export function evaluateGate(g: Gate, svc: ServiceDef, data: Record<string, unknown>, ctx: EngineContext = {}): GateResult {
  const base = { gateId: g.id, label: g.label, source: g.source };
  const failResult = (note: string): GateResult => ({ ...base, result: g.hard ? 'FAIL' : 'REVIEW', note });
  const op = g.op ?? 'truthy';
  const shown = (v: unknown, t: unknown) => (g.op && !['truthy', 'falsy'].includes(g.op) ? `${fmt(v)} ${g.op} ${fmt(t)}` : fmt(v));

  // বাইরের তথ্য-উৎসের গেট
  const fact = ctx.facts?.find((f) => f.source === g.source);
  if (fact) {
    if (fact.pending) {
      // উৎস বন্ধ: ফরমে বিকল্প (নিজের ঘোষণা / সনদ) থাকলে সেটা দেখে, না হলে অপেক্ষা
      if (g.field && data[g.field] !== undefined && data[g.field] !== '') {
        return compare(data[g.field], op, gateTarget(g, data, ctx))
          ? { ...base, result: 'PASS', note: `বিকল্প পদ্ধতিতে পাস: ${g.fallback ?? ''}` }
          : failResult(`বিকল্প পদ্ধতিতে শর্ত পূরণ হয়নি (${g.fallback ?? ''})`);
      }
      return { ...base, result: 'PENDING', note: `হাতে যাচাই বাকি: ${g.fallback ?? ''}` };
    }
    // বিপরীত তথ্য কখনো নিজে বাতিল করে না: কর্মকর্তার রিভিউ
    if (fact.negative) return { ...base, result: 'REVIEW', note: `${fact.label}: কর্মকর্তার রিভিউ ও আবেদনকারীর ব্যাখ্যার সুযোগ` };
    return { ...base, result: 'PASS', note: fact.label };
  }

  // হিসাব করা মান
  if (g.derived) {
    if (!ctx.derive) throw new Error(`গেট "${g.id}"-এর জন্য হিসাব (${g.derived}) দরকার, কিন্তু EngineContext.derive দেওয়া হয়নি`);
    const v = ctx.derive(g.derived, data);
    const t = gateTarget(g, data, ctx);
    return compare(v, op, t) ? { ...base, result: 'PASS', note: `শর্ত পূরণ (${shown(v, t)})` } : failResult(`শর্ত পূরণ হয়নি (${shown(v, t)})`);
  }

  // ফরমের ঘর
  if (g.field) {
    const v = data[g.field];
    // অফিসের ঘর এখনো খালি: অফিসের ধাপে হবে
    if ((v === undefined || v === '') && svc.fields.some((f) => f.key === g.field && f.internal)) {
      return { ...base, result: 'PENDING', note: `অফিসের ধাপে হবে: ${g.check ?? g.label}` };
    }
    const t = gateTarget(g, data, ctx);
    return compare(v, op, t) ? { ...base, result: 'PASS', note: `শর্ত পূরণ (${shown(v, t)})` } : failResult(`শর্ত পূরণ হয়নি (${shown(v, t)})`);
  }

  // ঘর বা হিসাব নেই: কর্মকর্তা/কমিটি নিজে দেখে নিশ্চিত করেন
  return { ...base, result: 'PENDING', note: `কর্মকর্তার যাচাই বাকি: ${g.check ?? g.label}` };
}

export function evaluateGates(svc: ServiceDef, data: Record<string, unknown>, ctx: EngineContext = {}): GateResult[] {
  return svc.gates.map((g) => evaluateGate(g, svc, data, ctx));
}

/** গেটের ফল থেকে সারাংশ */
export function summarize(gates: GateResult[]) {
  return {
    fail: gates.filter((g) => g.result === 'FAIL'),
    review: gates.filter((g) => g.result === 'REVIEW'),
    pending: gates.filter((g) => g.result === 'PENDING'),
    pass: gates.filter((g) => g.result === 'PASS'),
  };
}

/**
 * অগ্রাধিকার স্কোর (০–১০০): ওজনভিত্তিক, প্রতিটি অংশের ব্যাখ্যাসহ, যাতে কমিটি ও আবেদনকারী দেখতে পারেন।
 * নিয়ম: আয় কম হলে বেশি নম্বর; তালিকার ঘরে আগের বিকল্প বেশি নম্বর; অন্য সংখ্যা ৫ পর্যন্ত বাড়লে বেশি নম্বর;
 * হ্যাঁ/না হলে হ্যাঁ = পূর্ণ নম্বর। হিসাব করা মান ০–১-এর মধ্যে না হলে হ্যাঁ/না ধরা হয়।
 */
export function computeScore(svc: ServiceDef, data: Record<string, unknown>, ctx: EngineContext = {}): { score: number; explanation: string[] } {
  const items = svc.scoring ?? [];
  if (!items.length) return { score: 0, explanation: [] };
  let total = 0;
  let wsum = 0;
  const explanation: string[] = [];
  for (const it of items) {
    let norm = 0.5;
    if (it.derived) {
      const v = ctx.derive?.(it.derived, data);
      norm = typeof v === 'number' && v >= 0 && v <= 1 ? v : v ? 1 : 0;
    } else if (it.field) {
      const fdef = svc.fields.find((f) => f.key === it.field);
      const v = data[it.field];
      if (it.field.toLowerCase().includes('income')) norm = 1 - Math.max(0, Math.min(1, Number(v) / 10000));
      else if (fdef?.type === 'select' && fdef.options) {
        const idx = fdef.options.indexOf(String(v));
        norm = idx < 0 ? 0.5 : 1 - idx / Math.max(1, fdef.options.length - 1);
      } else if (typeof v === 'number' || (v !== '' && typeof v !== 'boolean' && !isNaN(Number(v)))) norm = Math.max(0, Math.min(1, Number(v) / 5));
      else norm = v ? 1 : 0;
    }
    const pts = norm * it.weight;
    total += pts;
    wsum += it.weight;
    explanation.push(`${it.label}: ${bnNum(pts, 1)} / ${bn(it.weight)}`);
  }
  return { score: Math.round((total / Math.max(1, wsum)) * 100), explanation };
}
