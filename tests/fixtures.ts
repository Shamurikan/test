export const enc = (o: unknown) => new TextEncoder().encode(typeof o === 'string' ? o : JSON.stringify(o));

export const flatBank = [
  { id: 'f1', question: 'A 27-year-old man presents.\n\nWhich is most likely?', options: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'], answer: 'B', topic: 'Cardio', explanation: 'Because beta.' },
  { id: 'f2', question: 'Second stem', options: { A: 'One', B: 'Two', C: 'Three' }, correct_answer: 'Three', topic: 'Renal' },
  { id: 'f3', question: 'Ambiguous numeric', options: ['x', 'y'], answer: 1 },
  { id: 'f4', question: 'Zero-based index', options: ['x', 'y', 'z'], answer_index: 2 },
  { id: 'f5', question: 'Text matches two options', options: ['Same', 'Same', 'Other'], answer: 'Same' },
];

export const refinedRecord = {
  occurrence_id: 'bank_441_p003_q003',
  kind: 'mcq',
  original: { stem: 'Original wording', options: [{ label: 'A', text: 'old a' }, { label: 'B', text: 'old b' }], answer_as_printed: 'A' },
  modified: {
    stem: 'Edited teaching version',
    options: [{ label: 'A', text: 'new a' }, { label: 'B', text: 'new b' }, { label: 'C', text: 'new c' }],
    answer: { option_labels: ['C'], text: 'new c' },
    rationale: 'Explanation text',
  },
  review: { status: 'verified_unchanged', ready_for_study: true, issues: [] },
  mapping: { primary_unit: 'Physiology of the cerebellum', objective_id: 'cortical_cells' },
  location: { source_id: 'final', pdf_page: 42, year_as_printed: '441', question_label_as_printed: 'Q3' },
};

export function makeBank(n: number) {
  return {
    bank: { title: 'Generated', version: '1' },
    questions: Array.from({ length: n }, (_, i) => ({
      id: `g${i + 1}`,
      stem: `Stem ${i + 1}`,
      options: ['A1', 'B1', 'C1', 'D1', 'E1'].map((t) => `${t}-${i}`),
      answer: 'ABCDE'[i % 5],
      topic: i % 2 ? 'Odd' : 'Even',
    })),
  };
}
