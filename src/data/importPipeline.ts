/**
 * Pure import pipeline: files (from a ZIP, a file picker or a paste) -> banks/questions/assets.
 * No database access here, so it is fully unit-testable.
 */
import { unzipSync } from 'fflate';
import { normalizeBank } from '../domain/questions/normalize';
import type { BankMeta, CanonicalQuestion, ImportDiagnostic, MediaAsset } from '../domain/questions/types';

export interface InputFile {
  path: string;
  data: Uint8Array;
}

export interface FileReport {
  path: string;
  status: 'imported' | 'duplicate' | 'new_version' | 'failed' | 'skipped';
  bankId?: string;
  questionCount?: number;
  diagnostics: ImportDiagnostic[];
}

export interface ImportPlan {
  banks: BankMeta[];
  questions: CanonicalQuestion[];
  assets: MediaAsset[];
  files: FileReport[];
}

export const LIMITS = { maxEntries: 5000, maxTotalBytes: 500 * 1024 * 1024, maxJsonBytes: 50 * 1024 * 1024 };

const MIME: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm',
  json: 'application/json', // table exhibits in .qbank bundles: {columns, rows}
};
export const mimeFor = (p: string) => MIME[p.split('.').pop()?.toLowerCase() ?? ''];

/** Returns a normalised safe relative path, or null when the path is unsafe or irrelevant. */
export function safePath(p: string): string | null {
  const s = p.replace(/\\/g, '/');
  if (s.startsWith('/') || /^[a-zA-Z]:/.test(s)) return null;
  const parts = s.split('/').filter((x) => x !== '' && x !== '.');
  if (parts.some((x) => x === '..')) return null;
  return parts.join('/');
}

export const isIgnorable = (p: string) => {
  const parts = p.split('/');
  return parts.some((x) => x === '__MACOSX' || x.startsWith('.')) || /\.(bak|tmp|exe|dll|sh|bat|app)$/i.test(p);
};

export async function sha256Hex(data: Uint8Array): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', data as BufferSource);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const dirname = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');
const joinPath = (dir: string, rel: string) => safePath(dir ? `${dir}/${rel}` : rel);

export function unzipEntries(zip: Uint8Array): { files: InputFile[]; rejected: FileReport[] } {
  const raw = unzipSync(zip);
  const names = Object.keys(raw);
  const rejected: FileReport[] = [];
  if (names.length > LIMITS.maxEntries) throw new Error(`Archive has ${names.length} entries; limit is ${LIMITS.maxEntries}.`);
  let total = 0;
  const files: InputFile[] = [];
  for (const name of names) {
    if (name.endsWith('/')) continue;
    const sp = safePath(name);
    if (sp === null) {
      rejected.push({ path: name, status: 'failed', diagnostics: [{ level: 'error', message: 'Unsafe archive path rejected (absolute path or "..").' }] });
      continue;
    }
    if (isIgnorable(sp)) continue;
    total += raw[name].length;
    if (total > LIMITS.maxTotalBytes) throw new Error('Archive exceeds the uncompressed size limit.');
    files.push({ path: sp, data: raw[name] });
  }
  return { files, rejected };
}

function dataUriToAsset(uri: string): { mimeType: string; bytes: Uint8Array } | null {
  const m = uri.match(/^data:([\w.+/-]+)?(;base64)?,(.*)$/s);
  if (!m) return null;
  const mimeType = m[1] ?? 'application/octet-stream';
  const bytes = m[2] ? Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(m[3]));
  return { mimeType, bytes };
}

export interface ExistingBankIndex {
  /** content hash -> bank id */
  byHash: Map<string, string>;
  /** folderPath/sourceFilename -> bank id */
  byPath: Map<string, string>;
}

/** Bank-level asset manifest: `assets: [{id, path}]` lets questions reference assets by id. */
function assetManifest(bankFields: Record<string, unknown>): Map<string, string> {
  const m = new Map<string, string>();
  const a = bankFields.assets;
  if (Array.isArray(a)) {
    for (const x of a) {
      if (x && typeof x === 'object' && ('id' in x || 'asset_id' in x)) {
        const r = x as Record<string, unknown>;
        const p = r.path ?? r.src ?? r.file;
        if (typeof p === 'string') m.set(String(r.asset_id ?? r.id), p);
      }
    }
  }
  return m;
}

/** True for JSON that is bundle plumbing, not a question bank: .qbank manifest/index files and table exhibits under assets/. */
function isBundleAuxiliary(path: string, data: Uint8Array): boolean {
  if (/(^|\/)assets\//i.test(path)) return true;
  const name = path.split('/').pop()!.toLowerCase();
  if (name !== 'manifest.json' && name !== 'index.json') return false;
  try {
    const j = JSON.parse(new TextDecoder('utf-8').decode(data));
    if (Array.isArray(j)) return j.length > 0 && j.every((x) => x && typeof x === 'object' && 'bundle' in x);
    return !!j && typeof j === 'object' && (j as Record<string, unknown>).format === 'qbank';
  } catch {
    return false;
  }
}

export async function planImport(files: InputFile[], existing: ExistingBankIndex, now: number, rootFolder = ''): Promise<ImportPlan> {
  const plan: ImportPlan = { banks: [], questions: [], assets: [], files: [] };
  const byPath = new Map(files.map((f) => [f.path, f]));
  const seenHashes = new Set<string>();

  for (const f of files) {
    if (!f.path.toLowerCase().endsWith('.json')) continue;
    if (isBundleAuxiliary(f.path, f.data)) continue;
    const report: FileReport = { path: f.path, status: 'imported', diagnostics: [] };
    plan.files.push(report);
    if (f.data.length > LIMITS.maxJsonBytes) {
      report.status = 'failed';
      report.diagnostics.push({ level: 'error', message: 'JSON file exceeds the size limit.' });
      continue;
    }
    const hash = await sha256Hex(f.data);
    if (existing.byHash.has(hash) || seenHashes.has(hash)) {
      report.status = 'duplicate';
      report.bankId = existing.byHash.get(hash);
      report.diagnostics.push({ level: 'info', message: 'Identical file already imported; skipped (no duplicate created).' });
      continue;
    }
    seenHashes.add(hash);
    let root: unknown;
    try {
      root = JSON.parse(new TextDecoder('utf-8').decode(f.data).replace(/^﻿/, ''));
    } catch (e) {
      report.status = 'failed';
      report.diagnostics.push({ level: 'error', message: `Invalid JSON: ${(e as Error).message}` });
      continue;
    }
    const bankId = `bank_${hash.slice(0, 16)}`;
    const norm = normalizeBank(root, bankId);
    report.diagnostics.push(...norm.diagnostics);
    if (norm.adapter === 'none') {
      report.status = 'failed';
      continue;
    }
    const filename = f.path.split('/').pop()!;
    const dir = dirname(f.path);
    // .qbank bundle (questions.json next to manifest.json): group by the parent folder (the subject), name the source by the bundle folder.
    const isBundle = filename.toLowerCase() === 'questions.json' && byPath.has(joinPath(dir, 'manifest.json') ?? '');
    const bundleName = dir.split('/').pop() ?? '';
    const folderPath = [rootFolder, isBundle ? dirname(dir) : dir].filter(Boolean).join('/');
    const sourceName = isBundle && bundleName ? `${bundleName}/${filename}` : filename;
    const pathKey = `${folderPath}/${sourceName}`;
    if (existing.byPath.has(pathKey)) {
      report.status = 'new_version';
      report.diagnostics.unshift({ level: 'info', message: 'A different version of this file exists; imported as a new version. Earlier version and attempts are kept.' });
    }

    // Resolve media relative to the JSON file, via the bank asset manifest, or from data: URIs.
    const manifest = assetManifest(norm.bankFields);
    const assetKeys = new Set<string>();
    for (const q of norm.questions) {
      const missing: string[] = [];
      q.mediaRefs = q.mediaRefs.map((ref) => {
        const key = `${bankId}::${ref}`;
        if (ref.startsWith('data:')) {
          const d = dataUriToAsset(ref);
          if (!d) { missing.push('(invalid data URI)'); return key; }
          const k = `${bankId}::inline-${q.id}-${assetKeys.size}`;
          if (!assetKeys.has(k)) {
            assetKeys.add(k);
            plan.assets.push({ key: k, bankId, path: k, mimeType: d.mimeType, blob: new Blob([d.bytes as BlobPart], { type: d.mimeType }) });
          }
          return k;
        }
        const target = joinPath(dir, manifest.get(ref) ?? ref);
        const file = target ? byPath.get(target) : undefined;
        if (!file || !mimeFor(file.path)) {
          missing.push(ref);
          return key;
        }
        if (!assetKeys.has(key)) {
          assetKeys.add(key);
          const mimeType = mimeFor(file.path)!;
          plan.assets.push({ key, bankId, path: file.path, mimeType, blob: new Blob([file.data as BlobPart], { type: mimeType }) });
        }
        return key;
      });
      // Rewrite inline media block refs to storage keys too.
      const remap = (ref: string) => (ref.startsWith('data:') ? ref : `${bankId}::${ref}`);
      q.stem = q.stem.map((b) => (b.kind === 'media' ? { ...b, assetRef: remap(b.assetRef) } : b));
      if (missing.length) {
        q.reviewIssues.push(`Missing media: ${missing.join(', ')}`);
        if (q.readiness === 'ready') q.readiness = 'missing_media';
        report.diagnostics.push({ level: 'warning', message: `${q.id.split(':').slice(1).join(':')}: missing media ${missing.join(', ')}` });
      }
    }

    const typeCounts: Record<string, number> = {};
    for (const q of norm.questions) typeCounts[q.type] = (typeCounts[q.type] ?? 0) + 1;
    const ready = norm.questions.filter((q) => q.readiness === 'ready').length;
    plan.banks.push({
      id: bankId,
      title: norm.title ?? filename.replace(/\.json$/i, ''),
      folderPath,
      sourceFilename: sourceName,
      contentHash: hash,
      version: norm.version,
      importedAt: now,
      adapter: norm.adapter,
      questionCount: norm.questions.length,
      readyCount: ready,
      unresolvedCount: norm.questions.length - ready,
      typeCounts,
      diagnostics: report.diagnostics,
      rawBankFields: norm.bankFields,
    });
    plan.questions.push(...norm.questions);
    report.bankId = bankId;
    report.questionCount = norm.questions.length;
  }
  return plan;
}
