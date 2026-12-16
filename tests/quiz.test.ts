import { describe, expect, it } from 'vitest';
import { normalizeBank } from '../src/domain/questions/normalize';
import * as E from '../src/domain/exam/engine';
import { getProfile } from '../src/domain/exam/profiles';
import { buildReport } from '../src/domain/reports/analytics';
import { makeBank } from './fixtures';

const T0 = 1_700_000_000_000;
const pool = normalizeBank(makeBank(10), 'b').questions;
const quiz = getProfile('quiz-2min')!;
const mk = (count = 5) => E.buildSession(pool, quiz, { id: 'q', count, order: 'source', shuffleOptions: false, seed: 1, now: T0 });

describe('quiz mode (2 minutes per question, instant feedback)', () => {
  it('uses a single untimed block with a 120 s countdown per question', () => {
    expect(quiz.secondsPerQuestion).toBe(120);
    const s = mk();
    expect(s.blocks).toHaveLength(1);
    const a = E.startBlock(s, T0);
    expect(a.blocks[0].deadline).toBeUndefined();
    expect(E.itemRemainingMs(a, T0)).toBe(120_000);
    expect(E.itemRemainingMs(a, T0 + 45_000)).toBe(75_000);
  });

  it('reveals answer and explanation immediately when a single-answer option is chosen, and locks it', () => {
    let s = E.startBlock(mk(), T0);
    const q0 = s.blocks[0].itemIds[0];
    expect(E.canRevealItem(s, q0)).toBe(false);
    s = E.selectOption(s, 'C', T0 + 5_000);
    expect(E.canRevealItem(s, q0)).toBe(true);
    expect(s.responses[q0]).toMatchObject({ selected: ['C'], revealed: true });
    s = E.selectOption(s, 'A', T0 + 6_000); // cannot change after reveal
    expect(s.responses[q0].selected).toEqual(['C']);
    expect(E.itemRemainingMs(s, T0 + 6_000)).toBeNull(); // countdown stops once answered
  });

  it('times out an item after 2 minutes: reveals, marks timedOut, counts as unanswered', () => {
    let s = E.startBlock(mk(), T0);
    const q0 = s.blocks[0].itemIds[0];
    s = E.tick(s, T0 + 119_999);
    expect(s.responses[q0].revealed).toBe(false);
    s = E.tick(s, T0 + 121_000);
    expect(s.responses[q0]).toMatchObject({ revealed: true, timedOut: true, selected: [] });
    expect(s.responses[q0].timeMs).toBe(120_000);
    s = E.selectOption(s, 'A', T0 + 122_000);
    expect(s.responses[q0].selected).toEqual([]);
  });

  it('starts each question countdown when it is first shown and survives a reload', () => {
    let s = E.startBlock(mk(), T0);
    s = E.selectOption(s, 'A', T0 + 10_000);
    s = E.next(s, T0 + 20_000);
    expect(E.itemRemainingMs(s, T0 + 20_000)).toBe(120_000);
    s = JSON.parse(JSON.stringify(s));
    expect(E.itemRemainingMs(s, T0 + 80_000)).toBe(60_000);
    s = E.tick(s, T0 + 20_000 + 130_000); // reopened after the deadline passed
    expect(s.responses[s.blocks[0].itemIds[1]]).toMatchObject({ revealed: true, timedOut: true });
  });

  it('multiple-response items need an explicit check; report reconciles', () => {
    const multi = normalizeBank([{ id: 'm', type: 'multiple_select', stem: 's', options: ['a', 'b', 'c'], answer: ['A', 'C'], correct_answers: ['A', 'C'] }], 'b').questions;
    let s = E.buildSession(multi, quiz, { id: 'm', count: 1, order: 'source', shuffleOptions: false, seed: 1, now: T0 });
    s = E.startBlock(s, T0);
    s = E.selectOption(s, 'A', T0 + 1);
    s = E.selectOption(s, 'C', T0 + 2);
    expect(s.responses[s.blocks[0].itemIds[0]].revealed).toBe(false);
    s = E.reveal(s, T0 + 3);
    s = E.endSession(s, T0 + 4);
    expect(buildReport(s).objective).toMatchObject({ correct: 1, incorrect: 0, unanswered: 0 });
  });

  it('full quiz: correct, wrong and timed-out answers are reported', () => {
    let s = E.startBlock(mk(3), T0);
    s = E.selectOption(s, 'A', T0 + 1_000); // q1 key A -> correct, reveals
    s = E.next(s, T0 + 2_000);
    s = E.selectOption(s, 'A', T0 + 3_000); // q2 key B -> incorrect
    s = E.next(s, T0 + 4_000);
    s = E.tick(s, T0 + 4_000 + 121_000); // q3 times out
    s = E.sealBlock(s, T0 + 130_000);
    expect(s.state).toBe('complete');
    expect(buildReport(s).objective).toMatchObject({ correct: 1, incorrect: 1, unanswered: 1, graded: 3 });
  });

  it('does not allow skipping ahead or a whole-block review; going back is allowed', () => {
    let s = E.startBlock(mk(4), T0);
    s = E.next(s, T0 + 1_000);
    expect(s.currentItem).toBe(0); // current question not answered yet
    s = E.goTo(s, 2, T0 + 2_000);
    expect(s.currentItem).toBe(0);
    s = E.selectOption(s, 'A', T0 + 3_000);
    s = E.goTo(s, 2, T0 + 4_000);
    expect(s.currentItem).toBe(0); // only the very next question
    s = E.next(s, T0 + 5_000);
    expect(s.currentItem).toBe(1);
    s = E.prev(s, T0 + 6_000);
    expect(s.currentItem).toBe(0);
    expect(E.openReview(s, T0 + 7_000).state).toBe('block_active');
    // the question that was skipped back to keeps its original, still-running deadline
    expect(E.itemRemainingMs(E.next(s, T0 + 8_000), T0 + 8_000)).toBe(120_000 - 3_000);
  });
});
