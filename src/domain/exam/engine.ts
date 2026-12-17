/**
 * Deterministic, framework-independent exam engine.
 * Every action is a pure function (session, ..., now) -> session. The UI never implements exam rules.
 * Timing derives from a persisted wall-clock deadline, so reloads and backgrounded tabs keep correct time.
 */
import type { CanonicalQuestion } from '../questions/types';
import type { ExamProfile } from './profiles';
import { GRADING_POLICY_VERSION } from './scoring';

export type SessionState = 'ready' | 'block_active' | 'block_review' | 'between_blocks' | 'complete' | 'abandoned';

export interface ItemResponse {
  selected: string[];
  text?: string;
  marked: boolean;
  struck: string[];
  note: string;
  timeMs: number;
  visits: number;
  revealed: boolean;
  confidence?: 1 | 2 | 3;
  /** Quiz mode: the per-question countdown ended before the item was answered/checked. */
  timedOut?: boolean;
  selfGrade?: 'correct' | 'partial' | 'incorrect';
}

export interface BlockState {
  index: number;
  itemIds: string[];
  status: 'pending' | 'active' | 'sealed';
  startedAt?: number;
  deadline?: number;
  sealedAt?: number;
  sealReason?: 'submitted' | 'timeout' | 'ended';
}

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  profile: ExamProfile;
  gradingPolicyVersion: string;
  /** Immutable snapshots of the questions as they were when the session was built. */
  questions: Record<string, CanonicalQuestion>;
  blocks: BlockState[];
  state: SessionState;
  currentBlock: number;
  currentItem: number;
  itemEnteredAt?: number;
  responses: Record<string, ItemResponse>;
  sourceBankIds: string[];
  /** Option display order per item (after safe shuffling). */
  optionOrder: Record<string, string[]>;
  /** Quiz mode: wall-clock deadline of each visited item's countdown. */
  itemDeadlines?: Record<string, number>;
}

export interface BuildOptions {
  id: string;
  title?: string;
  count: number;
  order: 'random' | 'source';
  shuffleOptions: boolean;
  seed: number;
  now: number;
}

/** Mulberry32 — small seeded PRNG so selections are reproducible in tests. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffling is unsafe when text refers to option labels ("all of the above", "both A and B"). */
export function optionsShuffleSafe(q: CanonicalQuestion): boolean {
  const txt = q.options.map((o) => o.content.map((b) => (b.kind === 'paragraph' ? b.text : '')).join(' ')).join(' ').toLowerCase();
  if (/(all|none|both|either|neither) of the (above|following)|\b(only|both|and|or)\s+[a-e]\b|\b[a-e]\s+(and|or)\s+[a-e]\b/.test(txt)) return false;
  return q.type !== 'true_false';
}

export function buildSession(pool: CanonicalQuestion[], profile: ExamProfile, opts: BuildOptions): Session {
  const rand = rng(opts.seed);
  const ordered = opts.order === 'random' ? shuffle(pool, rand) : [...pool];
  const chosen = ordered.slice(0, Math.max(0, opts.count));
  if (chosen.length === 0) throw new Error('No eligible questions for this session.');
  const blocks: BlockState[] = [];
  for (let i = 0; i < chosen.length; i += profile.itemsPerBlock) {
    blocks.push({ index: blocks.length, itemIds: chosen.slice(i, i + profile.itemsPerBlock).map((q) => q.id), status: 'pending' });
  }
  const questions: Record<string, CanonicalQuestion> = {};
  const responses: Record<string, ItemResponse> = {};
  const optionOrder: Record<string, string[]> = {};
  for (const q of chosen) {
    // The snapshot keeps everything displayed or graded; the raw import record stays in the bank store (keyed by id); the as-printed original is kept for review. This keeps long sessions light.
    const snap = structuredClone(q) as unknown as Record<string, unknown>;
    delete snap.rawRecord;
    questions[q.id] = snap as unknown as CanonicalQuestion;
    responses[q.id] = { selected: [], marked: false, struck: [], note: '', timeMs: 0, visits: 0, revealed: false };
    const ids = q.options.map((o) => o.id);
    optionOrder[q.id] = opts.shuffleOptions && optionsShuffleSafe(q) ? shuffle(ids, rand) : ids;
  }
  return {
    id: opts.id,
    title: opts.title ?? profile.title,
    createdAt: opts.now,
    updatedAt: opts.now,
    profile: structuredClone(profile),
    gradingPolicyVersion: GRADING_POLICY_VERSION,
    questions,
    blocks,
    state: 'ready',
    currentBlock: 0,
    currentItem: 0,
    responses,
    sourceBankIds: [...new Set(chosen.map((q) => q.bankId))],
    optionOrder,
  };
}

/* ------------------------------------------------------------------ */

const touch = (s: Session, now: number): Session => ({ ...s, updatedAt: now });

export const currentBlock = (s: Session) => s.blocks[s.currentBlock];
export const currentQuestionId = (s: Session) => currentBlock(s)?.itemIds[s.currentItem];

export function remainingMs(s: Session, now: number): number | null {
  const b = currentBlock(s);
  if (!b || b.deadline === undefined) return null;
  return Math.max(0, b.deadline - now);
}

const isQuiz = (s: Session) => !!s.profile.secondsPerQuestion;

/** Quiz mode: milliseconds left on the current item's countdown (null when not applicable). */
export function itemRemainingMs(s: Session, now: number): number | null {
  if (!isQuiz(s) || s.state !== 'block_active') return null;
  const qid = currentQuestionId(s);
  if (!qid || s.responses[qid].revealed) return null;
  const d = s.itemDeadlines?.[qid];
  return d === undefined ? null : Math.max(0, d - now);
}

/** Start the countdown the first time an item is shown (quiz mode). */
function armItem(s: Session, qid: string, now: number): Session {
  if (!isQuiz(s) || s.responses[qid].revealed || s.itemDeadlines?.[qid] !== undefined) return s;
  return { ...s, itemDeadlines: { ...(s.itemDeadlines ?? {}), [qid]: now + s.profile.secondsPerQuestion! * 1000 } };
}

function accrueTime(s: Session, now: number): Session {
  const qid = currentQuestionId(s);
  if (!qid || s.itemEnteredAt === undefined || (s.state !== 'block_active')) return s;
  const r = s.responses[qid];
  const delta = Math.max(0, now - s.itemEnteredAt);
  return { ...s, itemEnteredAt: now, responses: { ...s.responses, [qid]: { ...r, timeMs: r.timeMs + delta } } };
}

const isLive = (s: Session) => s.state === 'block_active' || s.state === 'block_review';

export function startBlock(s: Session, now: number): Session {
  if (s.state !== 'ready' && s.state !== 'between_blocks') return s;
  const b = s.blocks[s.currentBlock];
  if (!b || b.status !== 'pending') return s;
  const minutes = s.profile.minutesPerBlock;
  const blocks = s.blocks.map((x) =>
    x.index === b.index ? { ...x, status: 'active' as const, startedAt: now, deadline: minutes ? now + minutes * 60_000 : undefined } : x,
  );
  const qid = b.itemIds[0];
  const r = s.responses[qid];
  return touch(armItem({ ...s, blocks, state: 'block_active', currentItem: 0, itemEnteredAt: now, responses: { ...s.responses, [qid]: { ...r, visits: r.visits + 1 } } }, qid, now), now);
}

/** Apply timeout if the deadline has passed. Call on every tick and on load. */
export function tick(s: Session, now: number): Session {
  if (isQuiz(s) && s.state === 'block_active') {
    const qid = currentQuestionId(s);
    const d = qid ? s.itemDeadlines?.[qid] : undefined;
    if (qid && d !== undefined && now >= d && !s.responses[qid].revealed) {
      // Time is up: lock the item with whatever was selected and show the answer.
      const at = accrueTime(s, d);
      return touch({ ...at, responses: { ...at.responses, [qid]: { ...at.responses[qid], revealed: true, timedOut: true } } }, now);
    }
  }
  const b = currentBlock(s);
  if (!isLive(s) || !b || b.deadline === undefined || now < b.deadline) return s;
  return sealBlock(s, b.deadline, 'timeout');
}

export function goTo(s: Session, index: number, now: number): Session {
  s = tick(s, now);
  if (s.state !== 'block_active' && s.state !== 'block_review') return s;
  const b = currentBlock(s);
  if (index < 0 || index >= b.itemIds.length) return s;
  if (isQuiz(s)) {
    // Quiz: no skipping ahead. You may go back to finished questions, or on to the very next one once this one is answered or timed out.
    const here = s.responses[b.itemIds[s.currentItem]];
    if (index > s.currentItem && (index !== s.currentItem + 1 || !here.revealed)) return s;
    if (index < s.currentItem && s.state === 'block_review') return s;
  }
  if (s.state === 'block_active') s = accrueTime(s, now);
  const qid = b.itemIds[index];
  const r = s.responses[qid];
  return touch(armItem({ ...s, state: 'block_active', currentItem: index, itemEnteredAt: now, responses: { ...s.responses, [qid]: { ...r, visits: r.visits + 1 } } }, qid, now), now);
}

export const next = (s: Session, now: number) => goTo(s, s.currentItem + 1, now);
export const prev = (s: Session, now: number) => goTo(s, s.currentItem - 1, now);

function updateCurrent(s: Session, now: number, fn: (r: ItemResponse, q: CanonicalQuestion) => ItemResponse | null): Session {
  s = tick(s, now);
  if (s.state !== 'block_active') return s;
  const qid = currentQuestionId(s)!;
  const updated = fn(s.responses[qid], s.questions[qid]);
  if (!updated) return s;
  return touch({ ...s, responses: { ...s.responses, [qid]: updated } }, now);
}

export function selectOption(s: Session, optionId: string, now: number): Session {
  return updateCurrent(s, now, (r, q) => {
    if (!q.options.some((o) => o.id === optionId)) return null;
    if (r.revealed && s.profile.revealAfterItem) return null; // answer locked once revealed in study mode
    if (q.type === 'multiple_response') {
      const selected = r.selected.includes(optionId) ? r.selected.filter((x) => x !== optionId) : [...r.selected, optionId];
      return { ...r, selected };
    }
    // Quiz mode: a single-answer choice is final and the answer/explanation appear immediately.
    if (isQuiz(s) && (q.type === 'single_best_answer' || q.type === 'true_false')) return { ...r, selected: [optionId], revealed: true };
    return { ...r, selected: [optionId] };
  });
}

export const clearSelection = (s: Session, now: number) => updateCurrent(s, now, (r) => (r.revealed ? null : { ...r, selected: [] }));
export const setText = (s: Session, text: string, now: number) => updateCurrent(s, now, (r) => (r.revealed ? null : { ...r, text }));
export const toggleMark = (s: Session, now: number) => updateCurrent(s, now, (r) => ({ ...r, marked: !r.marked }));
export const toggleStrike = (s: Session, optionId: string, now: number) =>
  updateCurrent(s, now, (r) => ({ ...r, struck: r.struck.includes(optionId) ? r.struck.filter((x) => x !== optionId) : [...r.struck, optionId] }));
export const setNote = (s: Session, note: string, now: number) => updateCurrent(s, now, (r) => ({ ...r, note }));
export const setConfidence = (s: Session, c: 1 | 2 | 3 | undefined, now: number) => updateCurrent(s, now, (r) => ({ ...r, confidence: c }));

/** Study mode only: reveal the key/explanation for the current item. */
export function reveal(s: Session, now: number): Session {
  if (!s.profile.revealAfterItem) return s;
  return updateCurrent(s, now, (r) => ({ ...r, revealed: true }));
}

export function setSelfGrade(s: Session, qid: string, grade: ItemResponse['selfGrade'], now: number): Session {
  // Self-assessment of written answers is allowed after the item is revealed or the block is sealed.
  const blockOf = s.blocks.find((b) => b.itemIds.includes(qid));
  const r = s.responses[qid];
  if (!r || !blockOf || (blockOf.status !== 'sealed' && !r.revealed)) return s;
  return touch({ ...s, responses: { ...s.responses, [qid]: { ...r, selfGrade: grade } } }, now);
}

export function openReview(s: Session, now: number): Session {
  s = tick(s, now);
  if (isQuiz(s)) return s; // quizzes have no whole-block review screen
  if (s.state !== 'block_active') return s;
  s = accrueTime(s, now);
  return touch({ ...s, state: 'block_review', itemEnteredAt: undefined }, now);
}

export function sealBlock(s: Session, now: number, reason: BlockState['sealReason'] = 'submitted'): Session {
  if (!isLive(s)) return s;
  s = accrueTime(s, now);
  const blocks = s.blocks.map((b) => (b.index === s.currentBlock ? { ...b, status: 'sealed' as const, sealedAt: now, sealReason: reason } : b));
  const more = s.currentBlock + 1 < blocks.length;
  return touch(
    {
      ...s,
      blocks,
      state: more ? 'between_blocks' : 'complete',
      currentBlock: more ? s.currentBlock + 1 : s.currentBlock,
      currentItem: 0,
      itemEnteredAt: undefined,
      completedAt: more ? undefined : now,
    },
    now,
  );
}

/** End the whole session early; every remaining block is sealed with what was answered. */
export function endSession(s: Session, now: number): Session {
  s = tick(s, now);
  if (isLive(s)) s = sealBlock(s, now, 'submitted');
  if (s.state === 'complete') return s;
  const blocks = s.blocks.map((b) => (b.status === 'sealed' ? b : { ...b, status: 'sealed' as const, sealedAt: now, sealReason: 'ended' as const }));
  return touch({ ...s, blocks, state: 'complete', completedAt: now, itemEnteredAt: undefined }, now);
}

export interface BlockSummary {
  total: number;
  answered: number;
  unanswered: number;
  marked: number;
  items: { qid: string; number: number; answered: boolean; marked: boolean }[];
}

export function blockSummary(s: Session, blockIndex = s.currentBlock): BlockSummary {
  const b = s.blocks[blockIndex];
  const items = b.itemIds.map((qid, i) => {
    const r = s.responses[qid];
    return { qid, number: i + 1, answered: r.selected.length > 0 || !!r.text?.trim(), marked: r.marked };
  });
  return {
    total: items.length,
    answered: items.filter((i) => i.answered).length,
    unanswered: items.filter((i) => !i.answered).length,
    marked: items.filter((i) => i.marked).length,
    items,
  };
}

/** May the UI show correctness/explanations for this item right now? */
export function canRevealItem(s: Session, qid: string): boolean {
  const b = s.blocks.find((x) => x.itemIds.includes(qid));
  if (!b) return false;
  if (b.status === 'sealed') return true;
  return s.profile.revealAfterItem && s.responses[qid]?.revealed === true;
}
