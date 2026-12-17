/**
 * Load question banks that were uploaded manually to the GitHub repository's `banks/` folder.
 * Uses the public GitHub REST API (one tree request) and raw.githubusercontent.com for the files, so
 * adding a file on github.com is enough: no build or script is needed. Files then go through the same
 * import pipeline as a local upload (hash-based de-duplication, folders, media, diagnostics).
 */
import { isIgnorable, LIMITS, mimeFor, safePath, unzipEntries, type FileReport, type InputFile } from './importPipeline';

export interface RepoRef { owner: string; repo: string; branch: string }

export const BANKS_DIR = 'banks/';
export const DEFAULT_REPO: RepoRef = { owner: 'Shamurikan', repo: 'test', branch: 'main' };

/** `https://<owner>.github.io/<repo>/` -> that repo; anything else -> the default repo. */
export function detectRepo(loc: Pick<Location, 'hostname' | 'pathname'> = window.location): RepoRef {
  const m = loc.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  const repo = loc.pathname.split('/').filter(Boolean)[0];
  return m && repo && !/\.[a-z0-9]+$/i.test(repo) ? { owner: m[1], repo, branch: DEFAULT_REPO.branch } : DEFAULT_REPO;
}

export interface RepoFetchResult {
  files: InputFile[];
  rejected: FileReport[];
  /** Files found in banks/ that were not downloaded (too large, unsupported). */
  skipped: string[];
  found: number;
  truncated: boolean;
}

const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
const MAX_FILE_BYTES = 40 * 1024 * 1024;
const MAX_FILES = 400;

type Fetch = typeof fetch;

export async function fetchRepoBanks(ref: RepoRef, doFetch: Fetch = fetch, onProgress?: (done: number, total: number) => void): Promise<RepoFetchResult> {
  const treeUrl = `https://api.github.com/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(ref.branch)}?recursive=1`;
  const res = await doFetch(treeUrl, { headers: { Accept: 'application/vnd.github+json' } });
  if (res.status === 403 || res.status === 429) throw new Error('GitHub is rate-limiting this device. Try again in a few minutes, or upload the files directly.');
  if (res.status === 404) throw new Error(`Repository ${ref.owner}/${ref.repo} (branch ${ref.branch}) was not found or is private.`);
  if (!res.ok) throw new Error(`GitHub returned HTTP ${res.status}.`);
  const tree = (await res.json()) as { tree?: { path: string; type: string; size?: number }[]; truncated?: boolean };

  const skipped: string[] = [];
  const wanted = (tree.tree ?? []).filter((e) => {
    if (e.type !== 'blob' || !e.path.startsWith(BANKS_DIR)) return false;
    const rel = e.path.slice(BANKS_DIR.length);
    if (!safePath(rel) || isIgnorable(rel)) return false;
    const ok = /\.(json|zip|qbank)$/i.test(rel) || !!mimeFor(rel);
    if (!ok) return false; // README.md and other non-bank files are ignored silently
    if ((e.size ?? 0) > MAX_FILE_BYTES) { skipped.push(`${e.path} (larger than ${MAX_FILE_BYTES / 1048576} MB)`); return false; }
    return true;
  });
  if (wanted.length > MAX_FILES) {
    skipped.push(`${wanted.length - MAX_FILES} more file(s) beyond the ${MAX_FILES}-file limit`);
    wanted.length = MAX_FILES;
  }

  const files: InputFile[] = [];
  const rejected: FileReport[] = [];
  let done = 0;
  let next = 0;
  const worker = async () => {
    while (next < wanted.length) {
      const e = wanted[next++];
      const rel = e.path.slice(BANKS_DIR.length);
      try {
        const r = await doFetch(`https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/${encodeURIComponent(ref.branch)}/${enc(e.path)}`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = new Uint8Array(await r.arrayBuffer());
        if (/\.(zip|qbank)$/i.test(rel)) {
          const z = unzipEntries(data);
          files.push(...z.files.map((f) => ({ ...f, path: [rel.split('/').slice(0, -1).join('/'), f.path].filter(Boolean).join('/') })));
          rejected.push(...z.rejected);
        } else {
          files.push({ path: safePath(rel)!, data });
        }
      } catch (err) {
        rejected.push({ path: e.path, status: 'failed', diagnostics: [{ level: 'error', message: `Download failed: ${(err as Error).message}` }] });
      }
      onProgress?.(++done, wanted.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, wanted.length) }, worker));
  if (files.reduce((a, f) => a + f.data.length, 0) > LIMITS.maxTotalBytes) throw new Error('The banks/ folder is larger than the import limit.');
  return { files, rejected, skipped, found: wanted.length, truncated: !!tree.truncated };
}
