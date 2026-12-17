/**
 * Import adapters: heterogeneous question-bank JSON -> CanonicalQuestion.
 *
 * Rules (from the JSON contract):
 * - Never infer an answer from clinical knowledge; map keys only when unambiguous.
 * - Keep the raw record verbatim; never drop a record, mark it unresolved/unsupported instead.
 * - `ready_for_study: false` / `ready_for_quiz: false` keeps the item out of exam-ready selection.
 */
import type {
  AnswerKey,
  Block,
  CanonicalQuestion,
  ImportDiagnostic,
  OptionItem,
  QuestionType,
  Readiness,
  RichContent,
} from './types';

type Rec = Record<string, unknown>;

const isObj = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string | undefined =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined;
const nonEmpty = (v: unknown): string | undefined => {
  const s = str(v);
  return s !== undefined && s.trim() !== '' ? s : undefined;
};
const firstDefined = <T>(...vals: (T | undefined)[]): T | undefined => vals.find((v) => v !== undefined);

/* ------------------------------------------------------------------ */
/* Locating the question array                                         */
/* ------------------------------------------------------------------ */

export interface LocatedRecords {
  records: unknown[];
  path: string;
  bankFields: Rec;
}

export function locateRecords(root: unknown): LocatedRecords | null {
  if (Array.isArray(root)) return { records: root, path: '$', bankFields: {} };
  if (!isObj(root)) return null;
  const candidates: [string, unknown, Rec][] = [
    ['$.questions', root.questions, root],
    ['$.items', root.items, root],
    ['$.records', root.records, root],
  ];
  if (isObj(root.data)) candidates.push(['$.data.questions', root.data.questions, root]);
  if (isObj(root.question_bank)) candidates.push(['$.question_bank.questions', root.question_bank.questions, root]);
  for (const [path, value, container] of candidates) {
    if (Array.isArray(value)) {
      const bankFields: Rec = {};
      for (const [k, v] of Object.entries(container)) {
        if (v !== value && !(isObj(v) && Object.values(v).includes(value))) bankFields[k] = v;
      }
      return { records: value, path, bankFields };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Rich content                                                        */
/* ------------------------------------------------------------------ */

export function textToRich(text: string): RichContent {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/^\n+|\n+$/g, ''))
    .filter((p) => p.trim() !== '')
    .map((p) => ({ kind: 'paragraph', text: p }) as Block);
}

export function toRich(value: unknown): RichContent | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value.trim() ? textToRich(value) : undefined;
  if (typeof value === 'number') return [{ kind: 'paragraph', text: String(value) }];
  if (Array.isArray(value)) {
    const out: Block[] = [];
    for (const b of value) {
      if (typeof b === 'string') out.push(...textToRich(b));
      else if (isObj(b)) {
        const kind = str(b.kind) ?? str(b.type);
        if (kind === 'list' && Array.isArray(b.items)) {
          out.push({ kind: 'list', ordered: !!b.ordered, items: b.items.map((i) => str(i) ?? JSON.stringify(i)) });
        } else if (kind === 'table' && Array.isArray(b.rows)) {
          out.push({
            kind: 'table',
            caption: str(b.caption),
            header: Array.isArray(b.header) ? b.header.map((h) => str(h) ?? '') : undefined,
            rows: b.rows.map((r) => (Array.isArray(r) ? r.map((c) => str(c) ?? '') : [str(r) ?? ''])),
          });
        } else if ((kind === 'image' || kind === 'media' || kind === 'audio') && (b.asset_id || b.src || b.path)) {
          out.push({ kind: 'media', assetRef: String(b.asset_id ?? b.src ?? b.path), alt: str(b.alt), caption: str(b.caption) });
        } else if (str(b.text) !== undefined) {
          const em = b.emphasis === 'bold' || b.emphasis === 'italic' ? b.emphasis : undefined;
          for (const p of textToRich(str(b.text)!)) out.push({ ...(p as Block & { kind: 'paragraph' }), emphasis: em });
        }
      }
    }
    return out.length ? out : undefined;
  }
  if (isObj(value)) {
    if (str(value.summary)) return textToRich(str(value.summary)!);
    if (str(value.text)) return textToRich(str(value.text)!);
    if (Array.isArray(value.content)) return toRich(value.content);
  }
  return undefined;
}

export function richToPlain(rc: RichContent | undefined): string {
  if (!rc) return '';
  return rc
    .map((b) =>
      b.kind === 'paragraph'
        ? b.text
        : b.kind === 'list'
          ? b.items.join('\n')
          : b.kind === 'table'
            ? [b.header?.join(' | '), ...b.rows.map((r) => r.join(' | '))].filter(Boolean).join('\n')
            : `[${b.alt ?? 'media'}]`,
    )
    .join('\n\n');
}

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function parseOptions(raw: unknown): OptionItem[] {
  if (Array.isArray(raw)) {
    return raw.map((o, i) => {
      if (isObj(o)) {
        const label = nonEmpty(o.label) ?? nonEmpty(o.id) ?? nonEmpty(o.letter) ?? LETTERS[i] ?? String(i + 1);
        const id = nonEmpty(o.id) ?? label;
        const content = toRich(o.content) ?? toRich(o.text) ?? toRich(o.option) ?? toRich(o.value) ?? [];
        return { id, label, content };
      }
      const label = LETTERS[i] ?? String(i + 1);
      return { id: label, label, content: toRich(o) ?? [] };
    });
  }
  if (isObj(raw)) {
    return Object.entries(raw).map(([k, v]) => ({ id: k, label: k, content: toRich(v) ?? [] }));
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Answer-key mapping                                                  */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/** Map one textual token to an option id if, and only if, it is unambiguous. */
function tokenToOption(token: string, options: OptionItem[]): string | undefined {
  const t = token.trim().replace(/^\(?([A-Za-z0-9]{1,2})[).:]?$/, '$1');
  const byLabel = options.filter((o) => o.label.toLowerCase() === t.toLowerCase() || o.id.toLowerCase() === t.toLowerCase());
  if (byLabel.length === 1) return byLabel[0].id;
  // "B. Some option text" -> label prefix
  const m = token.trim().match(/^\(?([A-Za-z])[).:]\s+(.+)$/);
  if (m) {
    const lab = options.filter((o) => o.label.toLowerCase() === m[1].toLowerCase());
    if (lab.length === 1) return lab[0].id;
  }
  const byText = options.filter((o) => norm(richToPlain(o.content)) === norm(token));
  if (byText.length === 1) return byText[0].id;
  return undefined;
}

interface KeyResult {
  key: AnswerKey;
  issues: string[];
}

function mapAnswer(rec: Rec, modified: Rec | undefined, options: OptionItem[]): KeyResult {
  const issues: string[] = [];
  const response = isObj(rec.response) ? rec.response : undefined;

  // 1. Explicit id/label arrays (canonical example schema, refined schema).
  const explicitLists: unknown[] = [
    response?.correct_option_ids,
    isObj(modified?.answer) ? (modified!.answer as Rec).option_labels : undefined,
    isObj(rec.answer) ? (rec.answer as Rec).option_labels : undefined,
    isObj(rec.answer) ? (rec.answer as Rec).labels : undefined,
    rec.correct_answers,
    rec.correct_option_ids,
  ];
  for (const list of explicitLists) {
    if (Array.isArray(list) && list.length) {
      const ids = list.map((l) => (str(l) ? tokenToOption(str(l)!, options) : undefined));
      if (ids.every((x): x is string => !!x) && new Set(ids).size === ids.length) {
        return { key: { type: ids.length > 1 ? 'set' : 'single', optionIds: ids, verified: true }, issues };
      }
      issues.push(`Answer labels ${JSON.stringify(list)} do not match the options exactly.`);
      return { key: { type: 'none', verified: false }, issues };
    }
  }

  // 2. Zero-based explicit index fields only.
  const idx = firstDefined(rec.answer_index, rec.correct_index);
  if (typeof idx === 'number') {
    if (Number.isInteger(idx) && idx >= 0 && idx < options.length) {
      return { key: { type: 'single', optionIds: [options[idx].id], verified: true }, issues };
    }
    issues.push(`answer_index ${idx} is out of range.`);
    return { key: { type: 'none', verified: false }, issues };
  }

  // 3. Scalar answer strings.
  const scalar = firstDefined(
    nonEmpty(rec.correct_answer),
    nonEmpty(rec.correctAnswer),
    nonEmpty(rec.answer),
    nonEmpty(rec.answer_key),
    nonEmpty(rec.solution),
    isObj(modified?.answer) ? undefined : nonEmpty(modified?.answer),
  );
  if (typeof rec.answer === 'number' || typeof rec.correct_answer === 'number') {
    issues.push('Numeric answer without explicit index semantics; left ungraded.');
    return { key: { type: 'none', verified: false }, issues };
  }
  if (scalar !== undefined) {
    if (options.length === 0) {
      return { key: { type: 'text', modelAnswer: textToRich(scalar), verified: true }, issues };
    }
    const whole = tokenToOption(scalar, options);
    if (whole) return { key: { type: 'single', optionIds: [whole], verified: true }, issues };
    const parts = scalar.split(/\s*[,;&]\s*|\s+and\s+/i).filter(Boolean);
    if (parts.length > 1) {
      const ids = parts.map((p) => tokenToOption(p, options));
      if (ids.every((x): x is string => !!x) && new Set(ids).size === ids.length) {
        return { key: { type: 'set', optionIds: ids, verified: true }, issues };
      }
    }
    issues.push(`Answer "${scalar.slice(0, 60)}" could not be matched to exactly one option.`);
    return { key: { type: 'none', verified: false }, issues };
  }

  // 4. Written responses.
  const model = firstDefined(
    toRich(response?.model_answer),
    isObj(modified?.answer) ? toRich((modified!.answer as Rec).text) : undefined,
    toRich(rec.model_answer),
  );
  if (model && options.length === 0) return { key: { type: 'text', modelAnswer: model, verified: true }, issues };

  issues.push('No answer key found.');
  return { key: { type: 'none', verified: false }, issues };
}

/* ------------------------------------------------------------------ */
/* Type mapping                                                        */
/* ------------------------------------------------------------------ */

function mapType(declared: string | undefined, options: OptionItem[], key: AnswerKey): QuestionType {
  const d = declared?.toLowerCase().replace(/[\s-]/g, '_');
  if (d) {
    if (['single_choice', 'single_best_answer', 'sba', 'mcq', 'single'].includes(d)) return options.length ? 'single_best_answer' : 'unsupported';
    if (['multiple_select', 'multiple_response', 'multi_select', 'mrq', 'select_all'].includes(d)) return options.length ? 'multiple_response' : 'unsupported';
    if (['true_false', 'truefalse', 'tf', 'boolean'].includes(d)) return 'true_false';
    if (['short_answer', 'saq', 'written', 'long_answer', 'essay'].includes(d)) return 'short_answer';
    if (!['question', 'item'].includes(d)) return 'unsupported';
  }
  if (options.length >= 2) return key.type === 'set' ? 'multiple_response' : 'single_best_answer';
  if (key.type === 'text') return 'short_answer';
  return 'unsupported';
}

/* ------------------------------------------------------------------ */
/* Record normalisation                                                */
/* ------------------------------------------------------------------ */

export function detectAdapter(rec: unknown): 'refined' | 'canonical' | 'generic' {
  if (isObj(rec) && (isObj(rec.modified) || isObj(rec.original)) && (rec.occurrence_id || rec.review)) return 'refined';
  if (isObj(rec) && isObj(rec.response) && Array.isArray(rec.content)) return 'canonical';
  return 'generic';
}

function collectMediaRefs(...sources: unknown[]): string[] {
  const refs = new Set<string>();
  const add = (v: unknown) => {
    if (typeof v === 'string' && v.trim()) refs.add(v.trim());
    else if (isObj(v)) {
      const s = str(v.src) ?? str(v.path) ?? str(v.file) ?? str(v.url) ?? str(v.asset_id) ?? str(v.id);
      if (s) refs.add(s);
    }
  };
  for (const s of sources) {
    if (Array.isArray(s)) s.forEach(add);
    else add(s);
  }
  return [...refs];
}

export function normalizeRecord(raw: unknown, index: number, bankId: string, seenIds: Set<string>): { question: CanonicalQuestion; diagnostics: ImportDiagnostic[] } {
  const diagnostics: ImportDiagnostic[] = [];
  const rec: Rec = isObj(raw) ? raw : { value: raw };
  const adapter = detectAdapter(rec);
  const original = isObj(rec.original) ? rec.original : undefined;
  const modified = isObj(rec.modified) ? rec.modified : undefined;
  const review = isObj(rec.review) ? rec.review : undefined;
  const mapping = isObj(rec.mapping) ? rec.mapping : undefined;
  const location = isObj(rec.location) ? rec.location : isObj(rec.source) ? rec.source : undefined;
  const play = modified ?? rec; // refined records play the reviewed/modified version

  const stem =
    toRich(play.content) ??
    toRich(play.stem) ??
    toRich(play.question) ??
    toRich(play.question_text) ??
    toRich(play.prompt) ??
    toRich(play.front) ??
    (modified ? undefined : toRich(original?.stem)) ??
    [];
  const options = parseOptions(firstDefined(play.options, play.choices, play.answers_list, modified ? undefined : original?.options));
  const { key, issues } = mapAnswer(rec, modified, options);

  let baseId = nonEmpty(rec.id) ?? nonEmpty(rec.occurrence_id) ?? nonEmpty(rec.question_id) ?? `q${index + 1}`;
  if (seenIds.has(baseId)) {
    diagnostics.push({ level: 'warning', recordIndex: index, message: `Duplicate id "${baseId}" in file; kept as a separate occurrence.` });
    baseId = `${baseId}#${index + 1}`;
  }
  seenIds.add(baseId);

  const type = mapType(nonEmpty(rec.type) ?? nonEmpty(rec.kind) ?? nonEmpty(rec.question_type), options, key);
  const reviewIssues = [...issues, ...(Array.isArray(review?.issues) ? review!.issues.map((i) => str(i) ?? JSON.stringify(i)) : [])];

  let readiness: Readiness = 'ready';
  const notReady = review?.ready_for_study === false || review?.ready_for_quiz === false;
  if (stem.length === 0) {
    readiness = 'unresolved';
    reviewIssues.push('Question has no stem text.');
  } else if (type === 'unsupported') {
    readiness = 'unresolved';
    reviewIssues.push('Question format is not supported by this build; preserved for review.');
  } else if (notReady) {
    readiness = 'unresolved';
  } else if ((type === 'single_best_answer' || type === 'multiple_response' || type === 'true_false') && (!key.verified || !key.optionIds?.length)) {
    readiness = 'unresolved';
  } else if (type === 'single_best_answer' && key.optionIds && key.optionIds.length > 1) {
    readiness = 'unresolved';
    reviewIssues.push('Single-best-answer item has more than one keyed option.');
  }

  const mediaRefs = collectMediaRefs(play.image, play.images, play.media, play.assets, play.stimulus_asset_ids, rec.image, rec.images);
  for (const b of stem) if (b.kind === 'media') mediaRefs.push(b.assetRef);

  const responseRec = isObj(rec.response) ? rec.response : undefined;
  const explanation =
    toRich(play.rationale) ?? toRich(play.explanation) ?? toRich(rec.explanation) ?? toRich(rec.rationale) ?? toRich(rec.feedback);
  const prov = isObj(rec.provenance) ? str(rec.provenance.kind) : str(rec.provenance);

  const question: CanonicalQuestion = {
    id: `${bankId}:${baseId}`,
    bankId,
    occurrenceId: nonEmpty(rec.occurrence_id),
    seq: index,
    type,
    stem,
    sharedContext: toRich(play.case_context) ?? toRich(rec.case_context) ?? toRich(rec.context) ?? toRich(rec.vignette),
    caseGroupId: nonEmpty(rec.case_id),
    options,
    answerKey: type === 'short_answer' && key.type === 'none' ? { type: 'text', modelAnswer: toRich(responseRec?.model_answer), verified: false } : key,
    explanation,
    topic: nonEmpty(rec.topic) ?? nonEmpty(mapping?.primary_unit),
    subject: nonEmpty(rec.subject) ?? nonEmpty(rec.section),
    lecture: nonEmpty(rec.lecture),
    objectiveIds: [nonEmpty(rec.objective_id), nonEmpty(mapping?.objective_id)].filter((x): x is string => !!x),
    tags: Array.isArray(rec.tags) ? rec.tags.map((t) => String(t)) : [],
    year: nonEmpty(rec.year) ?? nonEmpty(location?.year_as_printed),
    provenance: prov === 'newly_authored' || prov === 'generated' ? 'newly_authored' : prov === 'illustrative_example' ? 'illustrative' : prov === 'historical' || original ? 'historical' : 'unknown',
    readiness,
    reviewIssues,
    sourceLocator: location
      ? {
          filename: str(location.filename) ?? str(location.source_id),
          page: typeof location.pdf_page === 'number' ? location.pdf_page : typeof location.page === 'number' ? location.page : undefined,
          questionLabel: str(location.question_label_as_printed) ?? str(location.question_label),
        }
      : undefined,
    mediaRefs: [...new Set(mediaRefs)],
    rawRecord: raw,
    rawOriginal: original,
  };
  if (adapter === 'generic' && !isObj(raw)) diagnostics.push({ level: 'warning', recordIndex: index, message: 'Record is not an object; preserved as unsupported.' });
  if (readiness !== 'ready') diagnostics.push({ level: 'warning', recordIndex: index, message: `${baseId}: ${readiness} — ${reviewIssues[0] ?? 'held out of exam-ready selection'}` });
  return { question, diagnostics };
}

export interface NormalizedBank {
  questions: CanonicalQuestion[];
  diagnostics: ImportDiagnostic[];
  adapter: string;
  bankFields: Rec;
  title?: string;
  version?: string;
}

export function normalizeBank(root: unknown, bankId: string): NormalizedBank {
  const located = locateRecords(root);
  if (!located) {
    return {
      questions: [],
      diagnostics: [{ level: 'error', message: 'No question array found (looked for a root array, questions[], items[], records[], data.questions[], question_bank.questions[]).' }],
      adapter: 'none',
      bankFields: isObj(root) ? root : {},
    };
  }
  const seen = new Set<string>();
  const questions: CanonicalQuestion[] = [];
  const diagnostics: ImportDiagnostic[] = [];
  const adapters = new Set<string>();
  located.records.forEach((r, i) => {
    adapters.add(detectAdapter(r));
    const { question, diagnostics: d } = normalizeRecord(r, i, bankId, seen);
    questions.push(question);
    diagnostics.push(...d);
  });
  const bf = located.bankFields;
  // Prefer whichever of bank/dataset actually carries a title (.qbank bundles hold the title in `dataset` and flags in `bank`).
  const hasTitle = (o: unknown): o is Record<string, unknown> => isObj(o) && !!(nonEmpty(o.title) ?? nonEmpty(o.name));
  const bankObj = hasTitle(bf.bank) ? bf.bank : hasTitle(bf.dataset) ? bf.dataset : isObj(bf.bank) ? bf.bank : isObj(bf.dataset) ? bf.dataset : bf;
  return {
    questions,
    diagnostics,
    adapter: `${[...adapters].join('+')} @ ${located.path}`,
    bankFields: bf,
    title: nonEmpty(bankObj.title) ?? nonEmpty(bankObj.name),
    version: nonEmpty(bankObj.version) ?? nonEmpty(bf.schema_version),
  };
}
