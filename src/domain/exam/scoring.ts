import type { CanonicalQuestion } from '../questions/types';

export const GRADING_POLICY_VERSION = 'luminate-grading-1';

export type Outcome = 'correct' | 'incorrect' | 'unanswered' | 'ungraded';

export interface ResponseLike {
  selected: string[];
  text?: string;
  selfGrade?: 'correct' | 'partial' | 'incorrect';
}

export const isAutoGradable = (q: CanonicalQuestion) =>
  (q.type === 'single_best_answer' || q.type === 'multiple_response' || q.type === 'true_false') &&
  q.answerKey.verified &&
  !!q.answerKey.optionIds?.length &&
  q.readiness === 'ready';

/**
 * Objective outcome. Exact match for SBA/TF; exact-set for multiple response (default policy).
 * Unanswered objective items stay in the denominator. Items without a verified key are 'ungraded'.
 */
export function gradeObjective(q: CanonicalQuestion, r: ResponseLike | undefined): Outcome {
  if (!isAutoGradable(q)) return r && (r.selected.length || r.text?.trim()) ? 'ungraded' : q.type === 'short_answer' ? 'unanswered' : 'ungraded';
  if (!r || r.selected.length === 0) return 'unanswered';
  const key = new Set(q.answerKey.optionIds);
  const sel = new Set(r.selected);
  if (key.size !== sel.size) return 'incorrect';
  for (const k of key) if (!sel.has(k)) return 'incorrect';
  return 'correct';
}
