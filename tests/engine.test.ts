import { describe, expect, it } from 'vitest';
import { normalizeBank } from '../src/domain/questions/normalize';
import * as E from '../src/domain/exam/engine';
import { getProfile } from '../src/domain/exam/profiles';
import { buildReport } from '../src/domain/reports/analytics';
import { makeBank } from './fixtures';

const T0 = 1_700_000_000_000;
const pool = normalizeBank(makeBank(45), 'b').questions;
const strict = getProfile('usmle-step1-style-block')!;
const mk = (count = 20, profile = strict) =>
  E.buildSession(pool, profile, { id: 's', count, order: 'source', shuffleOptions: false, seed: 1, now: T0 });

describe('exam engine', () => {
  it('builds 20-item / 30-minute blocks and starts timer only on start', () => {
    let s = mk(45);
    expect(s.blocks.map((b) => b.itemIds.length)).toEqual([20, 20, 5]);
    expect(E.remainingMs(s, T0 + 60_000)).toBeNull();
    s = E.startBlock(s, T0 + 60_000);
    expect(s.state).toBe('block_active');
    expect(E.remainingMs(s, T0 + 60_000)).toBe(30 * 60_000);
    expect(E.remainingMs(s, T0 + 60_000 + 10 * 60_000)).toBe(20 * 60_000);
  });

  it('selection does not navigate; prev/next stay inside the block', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'A', T0 + 1);
    expect(s.currentItem).toBe(0);
    s = E.prev(s, T0 + 2);
    expect(s.currentItem).toBe(0);
    for (let i = 0; i < 30; i++) s = E.next(s, T0 + 10 + i);
    expect(s.currentItem).toBe(19);
  });

  it('timer survives a reload (JSON round-trip) and times out predictably', () => {
    let s = E.startBlock(mk(40), T0);
    s = E.selectOption(s, 'B', T0 + 1000);
    s = JSON.parse(JSON.stringify(s)); // simulate persistence + reload
    expect(E.remainingMs(s, T0 + 29 * 60_000)).toBe(60_000);
    s = E.tick(s, T0 + 31 * 60_000);
    expect(s.blocks[0]).toMatchObject({ status: 'sealed', sealReason: 'timeout', sealedAt: T0 + 30 * 60_000 });
    expect(s.state).toBe('between_blocks');
    expect(s.responses[s.blocks[0].itemIds[0]].selected).toEqual(['B']); // answers preserved
  });

  it('actions after the deadline cannot change answers', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'C', T0 + 31 * 60_000);
    expect(s.state).toBe('complete');
    expect(Object.values(s.responses).every((r) => r.selected.length === 0)).toBe(true);
  });

  it('sealed blocks cannot be reopened', () => {
    let s = E.startBlock(mk(40), T0);
    s = E.openReview(s, T0 + 5);
    s = E.sealBlock(s, T0 + 6);
    expect(s.currentBlock).toBe(1);
    const before = JSON.stringify(s);
    s = E.goTo(s, 3, T0 + 7); // between blocks: no navigation
    expect(JSON.stringify(s)).toBe(before);
    s = E.startBlock(s, T0 + 8);
    expect(s.blocks[1].status).toBe('active');
    s = E.selectOption(s, 'A', T0 + 9);
    expect(s.responses[s.blocks[0].itemIds[0]].selected).toEqual([]);
  });

  it('block summary distinguishes answered / unanswered / marked', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'A', T0 + 1);
    s = E.toggleMark(s, T0 + 2);
    s = E.goTo(s, 4, T0 + 3);
    s = E.toggleMark(s, T0 + 4);
    const sum = E.blockSummary(s);
    expect(sum).toMatchObject({ total: 20, answered: 1, unanswered: 19, marked: 2 });
  });

  it('strict mode never reveals before sealing; study mode reveals per item', () => {
    let s = E.startBlock(mk(), T0);
    const q0 = s.blocks[0].itemIds[0];
    s = E.reveal(s, T0 + 1);
    expect(E.canRevealItem(s, q0)).toBe(false);
    let t = E.startBlock(mk(5, getProfile('study-tutor')!), T0);
    t = E.selectOption(t, 'A', T0 + 1);
    t = E.reveal(t, T0 + 2);
    expect(E.canRevealItem(t, q0)).toBe(true);
    t = E.selectOption(t, 'B', T0 + 3);
    expect(t.responses[q0].selected).toEqual(['A']); // locked after reveal
    expect(t.blocks[0].deadline).toBeUndefined(); // untimed
  });

  it('strikeout never changes the selected answer or key', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'A', T0 + 1);
    s = E.toggleStrike(s, 'B', T0 + 2);
    const qid = s.blocks[0].itemIds[0];
    expect(s.responses[qid]).toMatchObject({ selected: ['A'], struck: ['B'] });
    expect(s.questions[qid].answerKey.optionIds).toEqual(['A']);
  });

  it('tracks time per item from navigation', () => {
    let s = E.startBlock(mk(), T0);
    s = E.next(s, T0 + 10_000);
    s = E.next(s, T0 + 25_000);
    s = E.openReview(s, T0 + 30_000);
    const ids = s.blocks[0].itemIds;
    expect([0, 1, 2].map((i) => s.responses[ids[i]].timeMs)).toEqual([10_000, 15_000, 5_000]);
  });

  it('snapshots are independent of the source pool', () => {
    const s = mk();
    (pool[0].stem[0] as any).text = 'MUTATED';
    expect((s.questions[pool[0].id].stem[0] as any).text).toBe('Stem 1');
    (pool[0].stem[0] as any).text = 'Stem 1';
  });

  it('report: unanswered counts in the denominator; counts reconcile', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'A', T0 + 1); // q1 key A -> correct
    s = E.next(s, T0 + 2);
    s = E.selectOption(s, 'A', T0 + 3); // q2 key B -> incorrect
    s = E.toggleMark(s, T0 + 4);
    s = E.endSession(s, T0 + 5);
    const r = buildReport(s);
    expect(r.objective).toMatchObject({ correct: 1, incorrect: 1, unanswered: 18, graded: 20, percent: 5 });
    expect(r.marked).toMatchObject({ total: 1, incorrect: 1 });
    expect(r.byTopic.reduce((a, t) => a + t.tally.graded, 0)).toBe(20);
  });

  it('random order is reproducible with a seed and option shuffle avoids label-referencing items', () => {
    const a = E.buildSession(pool, strict, { id: 'a', count: 10, order: 'random', shuffleOptions: true, seed: 42, now: T0 });
    const b = E.buildSession(pool, strict, { id: 'b', count: 10, order: 'random', shuffleOptions: true, seed: 42, now: T0 });
    expect(a.blocks[0].itemIds).toEqual(b.blocks[0].itemIds);
    const q = normalizeBank([{ id: 'x', stem: 's', options: ['p', 'q', 'Both A and B', 'None of the above'], answer: 'A' }], 'b').questions[0];
    expect(E.optionsShuffleSafe(q)).toBe(false);
  });
});
