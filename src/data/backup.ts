/**
 * Full-workspace backup as a single ZIP: workspace.json + media blobs.
 * Restore is additive/merging by primary key and never deletes existing data.
 */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type { LuminateDB, SettingsRow } from './db';
import type { BankMeta, CanonicalQuestion, MediaAsset } from '../domain/questions/types';
import type { Session } from '../domain/exam/engine';
import { safePath } from './importPipeline';

export const BACKUP_FORMAT = 'luminate-backup';
export const BACKUP_VERSION = 1;

interface Manifest {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  banks: BankMeta[];
  questions: CanonicalQuestion[];
  sessions: Session[];
  settings: SettingsRow[];
  media: { key: string; bankId: string; path: string; mimeType: string; file: string }[];
}

export async function exportBackup(d: LuminateDB, now = Date.now()): Promise<Uint8Array> {
  const [banks, questions, sessions, settings, media] = await Promise.all([
    d.banks.toArray(), d.questions.toArray(), d.sessions.toArray(), d.settings.toArray(), d.media.toArray(),
  ]);
  const files: Record<string, Uint8Array> = {};
  const mediaIndex: Manifest['media'] = [];
  for (let i = 0; i < media.length; i++) {
    const m = media[i];
    const file = `media/${i}`;
    files[file] = new Uint8Array(await m.blob.arrayBuffer());
    mediaIndex.push({ key: m.key, bankId: m.bankId, path: m.path, mimeType: m.mimeType, file });
  }
  const manifest: Manifest = { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date(now).toISOString(), banks, questions, sessions, settings, media: mediaIndex };
  files['workspace.json'] = strToU8(JSON.stringify(manifest));
  return zipSync(files, { level: 6 });
}

export interface RestoreResult { banks: number; questions: number; sessions: number; media: number }

export async function restoreBackup(d: LuminateDB, zip: Uint8Array): Promise<RestoreResult> {
  const entries = unzipSync(zip);
  const ws = entries['workspace.json'];
  if (!ws) throw new Error('Not a Luminate backup (workspace.json missing).');
  const m = JSON.parse(strFromU8(ws)) as Manifest;
  if (m.format !== BACKUP_FORMAT) throw new Error('Not a Luminate backup.');
  if (m.version > BACKUP_VERSION) throw new Error(`Backup version ${m.version} is newer than this app supports.`);
  const media: MediaAsset[] = [];
  for (const x of m.media) {
    const p = safePath(x.file);
    const bytes = p ? entries[p] : undefined;
    if (!bytes) continue;
    media.push({ key: x.key, bankId: x.bankId, path: x.path, mimeType: x.mimeType, blob: new Blob([bytes as BlobPart], { type: x.mimeType }) });
  }
  await d.transaction('rw', [d.banks, d.questions, d.sessions, d.settings, d.media], async () => {
    await d.banks.bulkPut(m.banks);
    await d.questions.bulkPut(m.questions);
    // Never overwrite a newer local copy of a session.
    for (const s of m.sessions) {
      const local = await d.sessions.get(s.id);
      if (!local || local.updatedAt <= s.updatedAt) await d.sessions.put(s);
    }
    if (m.settings.length && !(await d.settings.get('ui'))) await d.settings.bulkPut(m.settings);
    await d.media.bulkPut(media);
  });
  return { banks: m.banks.length, questions: m.questions.length, sessions: m.sessions.length, media: media.length };
}

/** Attempt report as CSV (one row per item). */
export function attemptCsv(rows: { block: number; number: number; qid: string; topic: string; type: string; outcome: string; marked: boolean; timeSec: number }[]): string {
  const esc = (v: unknown) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = ['block', 'item', 'question_id', 'topic', 'type', 'outcome', 'marked', 'time_seconds'];
  return [head.join(','), ...rows.map((r) => [r.block, r.number, r.qid, r.topic, r.type, r.outcome, r.marked, r.timeSec].map(esc).join(','))].join('\n');
}
