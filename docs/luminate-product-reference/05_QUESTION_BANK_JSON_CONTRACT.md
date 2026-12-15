# Question Bank JSON Contract & Normalisation Rules

## Goal

Luminate must work with a wide range of refined MCQ/SAQ/question-bank JSON files, including the user's existing refined bank structure. It must preserve source records and never silently discard information.

## Import strategy

Use two layers:

1. **Flexible source adapter:** detect common field names and let the user map unfamiliar fields.
2. **Canonical internal schema:** store a predictable normalized shape for the quiz engine.

Keep the original raw JSON record alongside the normalized question.

## Common source patterns to detect

Question arrays:
- Root array.
- `questions[]`.
- `items[]`.
- `records[]`.
- `data.questions[]`.
- `question_bank.questions[]`.
- Nested folders containing many JSON files.

Question text:
- `stem`, `question`, `question_text`, `prompt`, `front`.
- Refined versions: `modified.stem`, `modified.question`, `refined.stem`, `revised.stem`, `edited.stem`.

Options:
- Array of strings.
- Array of `{label, text}` or `{id, text}` objects.
- Object keyed by labels, e.g. `{ "A": "...", "B": "..." }`.

Answer keys:
- `answer`, `correct_answer`, `correctAnswer`, `correct_answers`, `answer_key`, `solution`.
- Refined nested answer with `option_labels`, `labels`, `text`, or `answer_components`.
- Explicit index only when field name defines the convention (`answer_index` / `correct_index`, zero-based).

Other:
- `explanation`, `rationale`, `feedback`.
- `topic`, `subject`, `section`, `lecture`, `objective_id`, `tags`.
- `image`, `images`, `media`, `assets`, `stimulus_asset_ids`.
- `case_id`, `case_context`, `context`, `vignette`, `subpart_id`.
- `original`, `modified`, `review`, `mapping`, `source`, `location`, `provenance`.

## First-class support for the user's refined schema

A common refined question record resembles:

```json
{
  "occurrence_id": "bank_441_p003_q003",
  "kind": "mcq",
  "original": {
    "stem": "Original historical wording",
    "options": [{"label":"A","text":"..."}],
    "answer_as_printed": "A",
    "case_context": null,
    "stimulus_asset_ids": [],
    "visual_flags": []
  },
  "modified": {
    "stem": "Edited teaching version",
    "options": [{"label":"A","text":"..."}],
    "answer": {"option_labels":["A"],"text":"Verified answer text"},
    "rationale": "Explanation",
    "answer_components": [],
    "acceptable_alternatives": [],
    "stimulus_asset_ids": []
  },
  "review": {
    "status": "verified_unchanged",
    "ready_for_study": true,
    "issues": [],
    "evidence_ids": []
  },
  "mapping": {
    "primary_unit": "Physiology of the cerebellum",
    "objective_id": "cortical_cells"
  },
  "location": {
    "source_id": "final",
    "pdf_page": 42,
    "year_as_printed": "441",
    "question_label_as_printed": "Q3"
  }
}
```

Question-bank root may also contain `dataset`, `sources`, `reference_sources`, `evidence_catalog`, `cases`, `repeat_clusters`, `assets`, `reconciliation`, and `generated_practice`. Preserve these at bank level.

## Canonical internal question

A practical canonical type:

```ts
type QuestionType =
  | 'single_best_answer'
  | 'multiple_response'
  | 'true_false'
  | 'short_answer'
  | 'long_answer'
  | 'cloze'
  | 'matching'
  | 'sequencing'
  | 'numeric_entry'
  | 'hotspot'
  | 'image_based'
  | 'audio_based'
  | 'unsupported';

interface CanonicalQuestion {
  id: string;
  sourceBankId: string;
  sourceFileId: string;
  occurrenceId?: string;
  type: QuestionType;
  stem: RichContent;
  caseGroupId?: string;
  sharedContext?: RichContent;
  options?: Array<{ id: string; label: string; content: RichContent }>;
  answerKey?: {
    type: 'single' | 'set' | 'text' | 'components' | 'numeric' | 'none';
    optionIds?: string[];
    acceptedValues?: string[];
    modelAnswer?: RichContent;
    components?: Array<{ id: string; text: string; weight?: number }>;
    verified: boolean;
    confidence?: 'high' | 'medium' | 'low' | 'unknown';
  };
  explanation?: RichContent;
  acceptedAlternatives?: RichContent[];
  topic?: string;
  subject?: string;
  lecture?: string;
  objectiveIds?: string[];
  tags?: string[];
  year?: string;
  provenance: 'historical' | 'newly_authored' | 'unknown';
  readiness: 'ready' | 'unresolved' | 'missing_media' | 'not_reviewed' | 'out_of_scope';
  reviewIssues: string[];
  sourceLocator?: { filename?: string; page?: number; questionLabel?: string; sourceUrl?: string };
  media: Array<{ id: string; kind: 'image'|'audio'|'video'|'other'; mimeType: string; storageKey: string; alt?: string }>;
  rawOriginal?: unknown;
  rawModified?: unknown;
  rawRecord: unknown;
}
```

`RichContent` should preserve paragraphs, emphasis, lists, tables, mathematical expressions, inline references, and media. Do not flatten all rich text to one plain string if that destroys clinical tables or formatting.

## Mapping answer keys safely

- If refined record has `modified.answer.option_labels`, map only those exact labels to options.
- If answer key is an exact option text, map it only if exactly one option matches.
- If numeric answer is provided without explicit index semantics, leave it unresolved.
- If no single unambiguous key exists, do not auto-grade.
- If `review.ready_for_study === false`, hold the item out of exam-ready selection by default. Let the user inspect it in a review queue.
- Never infer an answer from clinical knowledge during import.

## Question types and behaviour

- **SBA:** one selected option; one best answer.
- **Multiple response:** one or more selected options; exact-set scoring by default, configurable partial credit in custom practice only.
- **True/false:** two options or a boolean key.
- **Short/long answer:** text input; manual self-assessment or a rubric. Never claim AI grading unless separately implemented and opted into.
- **Cloze:** render blanks and collect responses; support per-blank accepted answers if schema provides them.
- **Matching/sequencing:** use dedicated interaction components in study mode; if unsupported in current build, preserve and display a clear fallback rather than silently converting to MCQ.
- **Numeric entry:** exact or tolerance-based scoring only when metadata specifies the expected numeric value and tolerance/unit rules.
- **Image/audio:** display controls and store assets; missing required media makes the question unavailable until resolved.
- **Case groups:** shared vignette/media displayed for all linked items; preserve item order if source defines it.

## Source provenance and duplicate handling

- Keep every historical occurrence as a separate record.
- Distinguish source occurrence from concept cluster.
- Hash files for versioning and de-duplication, but do not delete history.
- If two occurrences share a stem but differ in options, year, answer, or media, keep both.
- Newly authored questions must have `provenance: newly_authored` and never be reported as historical exam appearances.
- Preserve source flags such as extra/extracurricular, changed-answer highlights, unresolved, or not study-ready.

## Data export

Support:
- Full workspace backup JSON.
- Bank-level canonical JSON export.
- Portable ZIP export containing folder structure and referenced assets.
- Attempt report JSON/CSV.

All exports must be importable by Luminate without losing answer keys or media references.
