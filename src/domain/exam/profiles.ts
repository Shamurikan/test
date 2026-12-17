/**
 * Exam profiles are versioned data, not hard-coded assumptions.
 * Official facts carry a source URL and an as-of date; re-verify before release.
 */
export type ExamMode = 'strict' | 'practice' | 'study';

export interface ExamProfile {
  id: string;
  version: string;
  title: string;
  mode: ExamMode;
  /** Maximum items per block. */
  itemsPerBlock: number;
  /** null = untimed. */
  minutesPerBlock: number | null;
  /** Quiz mode: each question has its own countdown and is revealed when answered or when time is up. */
  secondsPerQuestion?: number | null;
  /** Once closed, a block cannot be reopened. */
  lockBlockOnSubmit: boolean;
  /** Show correctness/explanations after each item (study only). */
  revealAfterItem: boolean;
  allowPause: boolean;
  verification: string;
  source?: string;
  asOf: string;
  note?: string;
}

export const QUIZ_SECONDS = 120;

export const PROFILES: ExamProfile[] = [
  {
    id: 'usmle-step1-style-block',
    version: '2026-12-15',
    title: 'USMLE Step 1-style block',
    mode: 'strict',
    itemsPerBlock: 20,
    minutesPerBlock: 30,
    lockBlockOnSubmit: true,
    revealAfterItem: false,
    allowPause: false,
    verification:
      'Block length (≤20 items / 30 min) and current-block-only review per usmle.org Step 1 exam content and the 2026 software transition announcement, as recorded in the project references on 2026-12-15. Not re-checked live in this build.',
    source: 'https://www.usmle.org/step-exams/step-1/step-1-exam-content',
    asOf: '2026-12-15',
    note: 'Single-block practice simulation. Not an official exam; no official score is produced.',
  },
  {
    id: 'usmle-step2ck-style-block',
    version: '2026-12-15',
    title: 'USMLE Step 2 CK-style block',
    mode: 'strict',
    itemsPerBlock: 20,
    minutesPerBlock: 30,
    lockBlockOnSubmit: true,
    revealAfterItem: false,
    allowPause: false,
    verification:
      'Profile seed: 30-minute blocks of 18–20 items per the 2026 transition announcement (project reference). Re-check the current Step 2 CK exam-content page before relying on it.',
    source: 'https://www.usmle.org/test-delivery-software-updates-step-2-ck-and-step-1-coming-may-2026',
    asOf: '2026-12-15',
  },
  {
    id: 'custom-timed',
    version: '1',
    title: 'Custom timed practice',
    mode: 'practice',
    itemsPerBlock: 40,
    minutesPerBlock: 60,
    lockBlockOnSubmit: false,
    revealAfterItem: false,
    allowPause: true,
    verification: 'User-defined Luminate practice profile; not an official exam structure.',
    asOf: '2026-12-15',
  },
  {
    id: 'quiz-2min',
    version: '1',
    title: 'Quiz (2 min per question, instant feedback)',
    mode: 'study',
    itemsPerBlock: 10000,
    minutesPerBlock: null,
    secondsPerQuestion: QUIZ_SECONDS,
    lockBlockOnSubmit: false,
    revealAfterItem: true,
    allowPause: false,
    verification: 'Luminate quiz mode: a 2-minute countdown per question; the answer and explanation appear as soon as you answer or time runs out. Not an official exam structure.',
    asOf: '2026-12-16',
  },
  {
    id: 'study-tutor',
    version: '1',
    title: 'Self-paced study (tutor)',
    mode: 'study',
    itemsPerBlock: 10000,
    minutesPerBlock: null,
    lockBlockOnSubmit: false,
    revealAfterItem: true,
    allowPause: true,
    verification: 'Luminate study mode with immediate feedback; not an exam simulation.',
    asOf: '2026-12-15',
  },
];

export const getProfile = (id: string) => PROFILES.find((p) => p.id === id);
