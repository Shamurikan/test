import { describe, expect, it } from 'vitest';
import { normalizeBank } from '../src/domain/questions/normalize';
import { flatBank, refinedRecord } from './fixtures';
import example from '../docs/luminate-question-bank-schema/example-bank.json';

const byId = (qs: { id: string }[], id: string) => qs.find((q) => q.id.endsWith(`:${id}`))!;

describe('normalizeBank', () => {
  it('imports a root array with mixed option/answer shapes', () => {
    const { questions } = normalizeBank(flatBank, 'b');
    expect(questions).toHaveLength(5);
    const f1 = byId(questions, 'f1') as any;
    expect(f1.type).toBe('single_best_answer');
    expect(f1.options.map((o: any) => o.label)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(f1.answerKey).toMatchObject({ type: 'single', optionIds: ['B'], verified: true });
    expect(f1.stem).toHaveLength(2); // paragraphs preserved
    expect(f1.readiness).toBe('ready');
    expect((byId(questions, 'f2') as any).answerKey.optionIds).toEqual(['C']); // exact text match
  });

  it('never guesses ambiguous keys', () => {
    const { questions } = normalizeBank(flatBank, 'b');
    expect((byId(questions, 'f3') as any).readiness).toBe('unresolved'); // numeric w/o index semantics
    expect((byId(questions, 'f3') as any).answerKey.verified).toBe(false);
    expect((byId(questions, 'f4') as any).answerKey.optionIds).toEqual(['C']); // explicit zero-based index
    expect((byId(questions, 'f5') as any).readiness).toBe('unresolved'); // text matches 2 options
  });

  it('imports an object containing questions[] and preserves bank fields', () => {
    const r = normalizeBank({ dataset: { title: 'DS' }, sources: [1], questions: [flatBank[0]] }, 'b');
    expect(r.questions).toHaveLength(1);
    expect(r.title).toBe('DS');
    expect(r.bankFields).toHaveProperty('sources');
  });

  it('plays the modified version of refined records and keeps the original', () => {
    const { questions } = normalizeBank([refinedRecord], 'b');
    const q = questions[0] as any;
    expect(q.stem[0].text).toBe('Edited teaching version');
    expect(q.options).toHaveLength(3);
    expect(q.answerKey.optionIds).toEqual(['C']);
    expect(q.rawOriginal.stem).toBe('Original wording');
    expect(q.rawRecord).toEqual(refinedRecord);
    expect(q.topic).toBe('Physiology of the cerebellum');
    expect(q.sourceLocator).toEqual({ filename: 'final', page: 42, questionLabel: 'Q3' });
    expect(q.provenance).toBe('historical');
  });

  it('holds ready_for_study:false out of exam-ready selection', () => {
    const rec = { ...refinedRecord, review: { ...refinedRecord.review, ready_for_study: false, issues: ['Key disputed'] } };
    const q = normalizeBank([rec], 'b').questions[0];
    expect(q.readiness).toBe('unresolved');
    expect(q.reviewIssues).toContain('Key disputed');
  });

  it('imports the bundled canonical example bank', () => {
    const r = normalizeBank(example, 'b');
    expect(r.title).toBe('Example Medical Sciences Bank');
    const types = r.questions.map((q) => q.type);
    expect(types).toContain('single_best_answer');
    expect(types).toContain('multiple_response');
    expect(types).toContain('short_answer');
    const multi = r.questions.find((q) => q.type === 'multiple_response')!;
    expect(multi.answerKey).toMatchObject({ type: 'set', optionIds: ['A', 'C'] });
  });

  it('keeps unsupported formats as unresolved instead of dropping them', () => {
    const r = normalizeBank([{ id: 'm1', type: 'matching', stem: 'Match these', pairs: [] }], 'b');
    expect(r.questions[0].type).toBe('unsupported');
    expect(r.questions[0].readiness).toBe('unresolved');
    expect((r.questions[0].rawRecord as any).pairs).toEqual([]);
  });

  it('keeps duplicate ids as separate occurrences', () => {
    const r = normalizeBank([flatBank[0], flatBank[0]], 'b');
    expect(new Set(r.questions.map((q) => q.id)).size).toBe(2);
    expect(r.diagnostics.some((d) => /Duplicate id/.test(d.message))).toBe(true);
  });

  it('reports when no question array exists', () => {
    const r = normalizeBank({ foo: 1 }, 'b');
    expect(r.adapter).toBe('none');
    expect(r.diagnostics[0].level).toBe('error');
  });

  it('records each question position in its file so "source order" can be honoured', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: `e${i + 1}`, stem: 's', options: ['a', 'b'], answer: 'A' }));
    const { questions } = normalizeBank(many, 'b');
    expect(questions.map((q) => q.seq)).toEqual(many.map((_, i) => i));
    // database key order would be e1, e10, e11, e12, e2...; seq restores file order
    const byKey = [...questions].sort((a, b) => a.id.localeCompare(b.id));
    expect(byKey[1].id).toBe('b:e10');
    expect([...byKey].sort((a, b) => a.seq! - b.seq!).map((q) => q.id.split(':')[1]).slice(0, 3)).toEqual(['e1', 'e2', 'e3']);
  });
});
