import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { planImport, type InputFile } from '../src/data/importPipeline';
import * as E from '../src/domain/exam/engine';
import { getProfile } from '../src/domain/exam/profiles';

const empty = { byHash: new Map(), byPath: new Map() };
const ROOT = join(__dirname, '..', 'banks');

function walk(dir: string, rel = ''): InputFile[] {
  const out: InputFile[] = [];
  for (const n of readdirSync(dir)) {
    const full = join(dir, n);
    const r = rel ? `${rel}/${n}` : n;
    if (statSync(full).isDirectory()) out.push(...walk(full, r));
    else if (!n.endsWith('.md')) out.push({ path: r, data: new Uint8Array(readFileSync(full)) });
  }
  return out;
}

describe('.qbank bundles (the repository banks/ folder)', () => {
  it('imports every bundle: no failures, assets resolved, manifests and tables are not banks', async () => {
    const files = walk(ROOT);
    const plan = await planImport(files, empty, 1);
    const bundles = plan.banks.filter((b) => b.sourceFilename.endsWith('/questions.json'));
    expect(bundles).toHaveLength(25);
    expect(plan.files.filter((f) => f.status === 'failed')).toEqual([]);
    expect(plan.files.some((f) => /manifest\.json|index\.json|\/assets\//.test(f.path) && !f.path.endsWith('example-bank.json'))).toBe(false);
    // Grouped by subject, one library entry per lecture.
    expect(new Set(bundles.map((b) => b.folderPath))).toEqual(new Set(['Anatomy', 'Biochemistry', 'Histology', 'Physiology']));
    expect(new Set(bundles.map((b) => `${b.folderPath}/${b.sourceFilename}`)).size).toBe(25);
    const qs = plan.questions.filter((q) => bundles.some((b) => b.id === q.bankId));
    expect(qs.every((q) => q.readiness === 'ready')).toBe(true);
    // Figures and table exhibits were stored, and nothing is reported missing.
    expect(plan.assets.some((a) => a.mimeType === 'image/svg+xml')).toBe(true);
    expect(plan.assets.some((a) => a.mimeType === 'application/json')).toBe(true);
    expect(qs.filter((q) => q.mediaRefs.length > 0).length).toBeGreaterThan(0);
    expect(qs.some((q) => q.reviewIssues.some((i) => i.startsWith('Missing media')))).toBe(false);
    const withMedia = qs.find((q) => q.mediaRefs.length > 0)!;
    expect(plan.assets.some((a) => a.key === withMedia.mediaRefs[0])).toBe(true);
  });

  it('a session over all questions keeps every item and slims the snapshot', async () => {
    const plan = await planImport(walk(ROOT), empty, 1);
    const pool = plan.questions.filter((q) => q.readiness === 'ready');
    const s = E.buildSession(pool, getProfile('quiz-2min')!, { id: 's', count: pool.length, order: 'random', shuffleOptions: true, seed: 7, now: 0 });
    expect(s.blocks.reduce((n, b) => n + b.itemIds.length, 0)).toBe(pool.length);
    expect(s.blocks).toHaveLength(1);
    const snap = Object.values(s.questions)[0] as unknown as Record<string, unknown>;
    expect('rawRecord' in snap).toBe(false);
  });
});

describe('bundle titles', () => {
  it('uses the dataset title when `bank` carries only flags', async () => {
    const plan = await planImport(walk(ROOT), empty, 1);
    const b = plan.banks.find((x) => x.sourceFilename === 'Anatomy_L01_Oral_cavity_palate_tongue/questions.json')!;
    expect(b.title).toBe('Anatomy Lecture 1: Oral cavity, palate & tongue question bank');
  });
});
