import { describe, expect, it } from 'vitest';
import { bn, bnDate, computeScore, enDigits, evaluateGates, summarize, taka, toggleMulti, validate, visibleFields } from '../src';
import { exampleContext, oldAgeAllowance as svc } from '../examples/oldAgeAllowance';

const today = new Date('2026-12-05');
const ctx = exampleContext(today);
const good = { dob: '1955-03-10', sex: 'পুরুষ', mobile: '01712345678', income: 3000, livesWith: 'একা', nominee: 'রহিমা', selfDeclare: true };

describe('বাংলা সহায়ক', () => {
  it('অঙ্ক, টাকা ও তারিখ', () => {
    expect(bn(2026)).toBe('২০২৬');
    expect(enDigits('০১৭১২')).toBe('01712');
    expect(taka(1250000)).toBe('৳১২,৫০,০০০');
    expect(bnDate('2026-10-22')).toBe('২২-১০-২০২৬');
  });
});

describe('ঘর দেখানো ও যাচাই', () => {
  it('শর্তসাপেক্ষ ঘর শুধু শর্ত মিললে দেখায়; অফিসের ঘর নাগরিককে দেখায় না', () => {
    const keys = (d: Record<string, unknown>) => visibleFields(svc.fields, d).map((f) => f.key);
    expect(keys({})).not.toContain('ffNumber');
    expect(keys({ freedomFighter: true })).toContain('ffNumber');
    expect(keys({})).not.toContain('fieldNote');
  });

  it('পূর্ণ ফরমে কোনো ভুল নেই', () => {
    expect(validate(svc.fields, good)).toEqual({});
  });

  it('খালি দরকারি ঘর, ভুল মোবাইল ও লুকানো ঘর', () => {
    const e = validate(svc.fields, { ...good, mobile: '12345', nominee: '' });
    expect(e.mobile).toBeDefined();
    expect(e.nominee).toBeDefined();
    expect(e.ffNumber).toBeUndefined();
    expect(validate(svc.fields, { ...good, freedomFighter: true }).ffNumber).toBeDefined();
  });

  it('বাংলা অঙ্কে মোবাইল নম্বর গ্রহণ করে', () => {
    expect(validate(svc.fields, { ...good, mobile: '০১৭১২৩৪৫৬৭৮' }).mobile).toBeUndefined();
  });

  it('একাধিক উত্তর: প্রথম বিকল্প অন্যগুলোর সাথে থাকে না', () => {
    const f = { key: 'm', label: 'm', type: 'multi' as const, options: ['কোনোটি নয়', 'ক', 'খ'] };
    expect(toggleMulti(f, 'ক', 'খ')).toBe('ক; খ');
    expect(toggleMulti(f, 'ক; খ', 'কোনোটি নয়')).toBe('কোনোটি নয়');
    expect(toggleMulti(f, 'কোনোটি নয়', 'ক')).toBe('ক');
  });
});

describe('যোগ্যতার শর্ত', () => {
  it('যোগ্য আবেদন: বয়স ও আয় পাস, তথ্য-উৎস ও মাঠ পরিদর্শন বাকি', () => {
    const s = summarize(evaluateGates(svc, good, ctx));
    expect(s.pass.map((g) => g.gateId)).toEqual(['age', 'income', 'notTwo']);
    expect(s.pending.map((g) => g.gateId)).toEqual(['land', 'field']);
    expect(s.fail).toHaveLength(0);
  });

  it('বয়স কম হলে hard গেট ফেল; আয় বেশি হলে রিভিউ', () => {
    const s = summarize(evaluateGates(svc, { ...good, dob: '1970-01-01', income: 20000 }, ctx));
    expect(s.fail.map((g) => g.gateId)).toEqual(['age']);
    expect(s.review.map((g) => g.gateId)).toEqual(['income']);
  });

  it('নারীর বয়সসীমা আলাদা নিয়ম থেকে আসে', () => {
    const r = evaluateGates(svc, { ...good, dob: '1963-01-01', sex: 'নারী' }, ctx).find((g) => g.gateId === 'age');
    expect(r?.result).toBe('PASS');
  });

  it('তথ্য-উৎসে বিপরীত তথ্য: বাতিল নয়, রিভিউ', () => {
    const r = evaluateGates(svc, good, { ...ctx, facts: [{ source: 'LAND', label: 'জমি সীমার বেশি', negative: true }] }).find((g) => g.gateId === 'land');
    expect(r?.result).toBe('REVIEW');
  });
});

describe('অগ্রাধিকার স্কোর', () => {
  it('বেশি বয়স, কম আয়, একা থাকলে বেশি স্কোর; ব্যাখ্যাসহ', () => {
    const hi = computeScore(svc, good, ctx);
    const lo = computeScore(svc, { ...good, dob: '1960-01-01', income: 9000, livesWith: 'আত্মীয়' }, ctx);
    expect(hi.score).toBeGreaterThan(lo.score);
    expect(hi.explanation).toHaveLength(3);
  });
});
