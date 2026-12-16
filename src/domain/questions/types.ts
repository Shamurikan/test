/** Canonical, framework-independent question model (see docs/luminate-product-reference/05_QUESTION_BANK_JSON_CONTRACT.md). */

export type Block =
  | { kind: 'paragraph'; text: string; emphasis?: 'bold' | 'italic' }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'table'; caption?: string; header?: string[]; rows: string[][] }
  | { kind: 'media'; assetRef: string; alt?: string; caption?: string };

export type RichContent = Block[];

export type QuestionType =
  | 'single_best_answer'
  | 'multiple_response'
  | 'true_false'
  | 'short_answer'
  | 'unsupported';

export type Readiness = 'ready' | 'unresolved' | 'missing_media' | 'not_reviewed';

export interface OptionItem {
  id: string;
  label: string;
  content: RichContent;
}

export interface AnswerKey {
  type: 'single' | 'set' | 'text' | 'none';
  optionIds?: string[];
  modelAnswer?: RichContent;
  verified: boolean;
}

export interface CanonicalQuestion {
  id: string;
  bankId: string;
  occurrenceId?: string;
  /** Position of the record in its source file (0-based), used for "source order". */
  seq?: number;
  type: QuestionType;
  stem: RichContent;
  sharedContext?: RichContent;
  caseGroupId?: string;
  options: OptionItem[];
  answerKey: AnswerKey;
  explanation?: RichContent;
  topic?: string;
  subject?: string;
  lecture?: string;
  objectiveIds: string[];
  tags: string[];
  year?: string;
  provenance: 'historical' | 'newly_authored' | 'illustrative' | 'unknown';
  readiness: Readiness;
  reviewIssues: string[];
  sourceLocator?: { filename?: string; page?: number; questionLabel?: string };
  mediaRefs: string[];
  /** Original source record, preserved verbatim. */
  rawRecord: unknown;
  /** The original (as printed) version when the record distinguishes original vs modified. */
  rawOriginal?: unknown;
}

export interface ImportDiagnostic {
  level: 'info' | 'warning' | 'error';
  message: string;
  recordIndex?: number;
}

export interface BankMeta {
  id: string;
  title: string;
  folderPath: string;
  sourceFilename: string;
  contentHash: string;
  version?: string;
  importedAt: number;
  adapter: string;
  questionCount: number;
  readyCount: number;
  unresolvedCount: number;
  typeCounts: Record<string, number>;
  diagnostics: ImportDiagnostic[];
  /** Bank-level fields other than questions, preserved verbatim. */
  rawBankFields: Record<string, unknown>;
}

export interface MediaAsset {
  /** `${bankId}::${normalizedRelativePath}` */
  key: string;
  bankId: string;
  path: string;
  mimeType: string;
  blob: Blob;
}
