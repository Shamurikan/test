import Dexie, { type Table } from 'dexie';
import type { BankMeta, CanonicalQuestion, MediaAsset } from '../domain/questions/types';
import type { Session } from '../domain/exam/engine';
import type { ExistingBankIndex, ImportPlan } from './importPipeline';

export interface SettingsRow {
  key: 'ui';
  theme: 'system' | 'light' | 'dark';
  textScale: number; // 1 = 100%, up to 2 = 200%
  lineHeight: number;
  timerWarningMinutes: number;
  showConfidence: boolean;
}

export const DEFAULT_SETTINGS: SettingsRow = { key: 'ui', theme: 'system', textScale: 1, lineHeight: 1.62, timerWarningMinutes: 5, showConfidence: false };

export class LuminateDB extends Dexie {
  banks!: Table<BankMeta, string>;
  questions!: Table<CanonicalQuestion, string>;
  media!: Table<MediaAsset, string>;
  /** Active and completed sessions. Completed sessions are attempts and carry immutable question snapshots. */
  sessions!: Table<Session, string>;
  settings!: Table<SettingsRow, string>;

  constructor(name = 'luminate') {
    super(name);
    this.version(1).stores({
      banks: 'id, contentHash, folderPath, importedAt',
      questions: 'id, bankId, readiness, type, topic',
      media: 'key, bankId',
      sessions: 'id, state, updatedAt, completedAt',
      settings: 'key',
    });
  }
}

export const db = new LuminateDB();

export async function existingIndex(d: LuminateDB = db): Promise<ExistingBankIndex> {
  const banks = await d.banks.toArray();
  return {
    byHash: new Map(banks.map((b) => [b.contentHash, b.id])),
    byPath: new Map(banks.map((b) => [`${b.folderPath}/${b.sourceFilename}`, b.id])),
  };
}

export async function commitPlan(plan: ImportPlan, d: LuminateDB = db) {
  await d.transaction('rw', d.banks, d.questions, d.media, async () => {
    await d.banks.bulkPut(plan.banks);
    await d.questions.bulkPut(plan.questions);
    await d.media.bulkPut(plan.assets);
  });
}

export async function deleteBank(bankId: string, d: LuminateDB = db) {
  // Attempts keep their own question snapshots, so history survives bank deletion.
  await d.transaction('rw', d.banks, d.questions, d.media, async () => {
    await d.banks.delete(bankId);
    await d.questions.where('bankId').equals(bankId).delete();
    await d.media.where('bankId').equals(bankId).delete();
  });
}

export async function loadSettings(d: LuminateDB = db): Promise<SettingsRow> {
  return { ...DEFAULT_SETTINGS, ...((await d.settings.get('ui')) ?? {}) };
}

export function describeStorageError(e: unknown): string {
  const name = (e as { name?: string })?.name ?? '';
  const inner = (e as { inner?: { name?: string } })?.inner?.name ?? '';
  if (name === 'QuotaExceededError' || inner === 'QuotaExceededError') return 'Browser storage is full. Export a backup, then delete unused banks or media.';
  return `Storage error: ${(e as Error)?.message ?? String(e)}`;
}
