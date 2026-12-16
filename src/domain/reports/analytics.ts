import type { Session } from '../exam/engine';
import { gradeObjective, isAutoGradable, type Outcome } from '../exam/scoring';

export interface ItemResult {
  qid: string;
  blockIndex: number;
  number: number;
  outcome: Outcome;
  autoGraded: boolean;
  marked: boolean;
  timeMs: number;
  confidence?: number;
  topic: string;
  type: string;
  selfGrade?: string;
  timedOut: boolean;
}

export interface Tally {
  correct: number;
  incorrect: number;
  unanswered: number;
  /** Denominator for percent: correct + incorrect + unanswered (auto-graded items only). */
  graded: number;
  percent: number | null;
}

export interface AttemptReport {
  items: ItemResult[];
  objective: Tally;
  ungraded: number;
  timedOut: number;
  written: { total: number; selfCorrect: number; selfPartial: number; selfIncorrect: number; unrated: number };
  marked: { total: number; correct: number; incorrect: number; unanswered: number };
  byTopic: { key: string; tally: Tally }[];
  byType: { key: string; tally: Tally }[];
  totalTimeMs: number;
  avgTimeMs: number | null;
  calibration: { level: number; answered: number; correct: number }[];
  highConfidenceErrors: string[];
}

const tally = (rows: ItemResult[]): Tally => {
  const g = rows.filter((r) => r.autoGraded);
  const correct = g.filter((r) => r.outcome === 'correct').length;
  const incorrect = g.filter((r) => r.outcome === 'incorrect').length;
  const unanswered = g.filter((r) => r.outcome === 'unanswered').length;
  const graded = correct + incorrect + unanswered;
  return { correct, incorrect, unanswered, graded, percent: graded ? (100 * correct) / graded : null };
};

const group = (rows: ItemResult[], key: (r: ItemResult) => string) => {
  const m = new Map<string, ItemResult[]>();
  for (const r of rows) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
  return [...m.entries()].map(([k, v]) => ({ key: k, tally: tally(v) })).sort((a, b) => a.key.localeCompare(b.key));
};

export function buildReport(s: Session): AttemptReport {
  const items: ItemResult[] = [];
  for (const b of s.blocks) {
    b.itemIds.forEach((qid, i) => {
      const q = s.questions[qid];
      const r = s.responses[qid];
      items.push({
        qid,
        blockIndex: b.index,
        number: i + 1,
        outcome: gradeObjective(q, r),
        autoGraded: isAutoGradable(q),
        marked: r.marked,
        timeMs: r.timeMs,
        confidence: r.confidence,
        topic: q.topic ?? q.subject ?? 'Unspecified',
        type: q.type,
        selfGrade: r.selfGrade,
        timedOut: !!r.timedOut,
      });
    });
  }
  const objective = tally(items);
  const written = items.filter((i) => i.type === 'short_answer');
  const markedRows = items.filter((i) => i.marked);
  const confRows = items.filter((i) => i.autoGraded && i.confidence && i.outcome !== 'unanswered');
  const totalTimeMs = items.reduce((a, i) => a + i.timeMs, 0);
  return {
    items,
    objective,
    timedOut: items.filter((i) => i.timedOut).length,
    ungraded: items.filter((i) => !i.autoGraded && i.type !== 'short_answer').length,
    written: {
      total: written.length,
      selfCorrect: written.filter((w) => w.selfGrade === 'correct').length,
      selfPartial: written.filter((w) => w.selfGrade === 'partial').length,
      selfIncorrect: written.filter((w) => w.selfGrade === 'incorrect').length,
      unrated: written.filter((w) => !w.selfGrade).length,
    },
    marked: {
      total: markedRows.length,
      correct: markedRows.filter((r) => r.outcome === 'correct').length,
      incorrect: markedRows.filter((r) => r.outcome === 'incorrect').length,
      unanswered: markedRows.filter((r) => r.outcome === 'unanswered').length,
    },
    byTopic: group(items, (i) => i.topic),
    byType: group(items, (i) => i.type),
    totalTimeMs,
    avgTimeMs: items.length ? totalTimeMs / items.length : null,
    calibration: [1, 2, 3].map((level) => {
      const rows = confRows.filter((r) => r.confidence === level);
      return { level, answered: rows.length, correct: rows.filter((r) => r.outcome === 'correct').length };
    }),
    highConfidenceErrors: confRows.filter((r) => r.confidence === 3 && r.outcome === 'incorrect').map((r) => r.qid),
  };
}

export const fmtPct = (p: number | null) => (p === null ? '—' : `${p.toFixed(1)}%`);
export const fmtDuration = (ms: number) => {
  const t = Math.round(ms / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
};
