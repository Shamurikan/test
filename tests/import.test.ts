import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { zipSync } from 'fflate';
import { planImport, unzipEntries, safePath } from '../src/data/importPipeline';
import { LuminateDB, commitPlan, existingIndex } from '../src/data/db';
import { exportBackup, restoreBackup } from '../src/data/backup';
import * as E from '../src/domain/exam/engine';
import { getProfile } from '../src/domain/exam/profiles';
import { enc, flatBank, makeBank } from './fixtures';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
const empty = { byHash: new Map(), byPath: new Map() };

describe('import pipeline', () => {
  it('imports several JSON files from a ZIP, preserving folders and relative media', async () => {
    const zip = zipSync({
      'Banks/Neuro/Physiology/Cerebellum.json': enc([{ id: 'c1', stem: 'See image', image: 'images/fig.png', options: ['a', 'b'], answer: 'A' }]),
      'Banks/Neuro/Physiology/images/fig.png': PNG,
      'Banks/Neuro/Physiology/audio/heart.mp3': PNG,
      'Banks/Neuro/Audio.json': enc([{ id: 'a1', stem: 'Listen', media: ['Physiology/audio/heart.mp3'], options: ['a', 'b'], answer: 'B' }]),
      'Banks/Renal/Broken.json': enc('{ not json'),
      'Banks/Renal/Flat.json': enc(flatBank),
      '__MACOSX/._junk.json': enc('x'),
      'Banks/.DS_Store': enc('x'),
    });
    const { files, rejected } = unzipEntries(zip);
    expect(rejected).toHaveLength(0);
    expect(files.some((f) => f.path.includes('__MACOSX') || f.path.includes('.DS_Store'))).toBe(false);
    const plan = await planImport(files, empty, 1);
    expect(plan.files.find((f) => f.path.endsWith('Broken.json'))!.status).toBe('failed'); // others continue
    expect(plan.banks).toHaveLength(3);
    const cb = plan.banks.find((b) => b.sourceFilename === 'Cerebellum.json')!;
    expect(cb.folderPath).toBe('Banks/Neuro/Physiology');
    const c1 = plan.questions.find((q) => q.id.endsWith(':c1'))!;
    expect(c1.readiness).toBe('ready');
    expect(plan.assets.map((a) => a.mimeType).sort()).toEqual(['audio/mpeg', 'image/png']);
    expect(c1.mediaRefs[0]).toBe(plan.assets.find((a) => a.mimeType === 'image/png')!.key);
  });

  it('flags missing media as unavailable', async () => {
    const plan = await planImport([{ path: 'x.json', data: enc([{ id: 'm', stem: 's', image: 'nope.png', options: ['a', 'b'], answer: 'A' }]) }], empty, 1);
    expect(plan.questions[0].readiness).toBe('missing_media');
  });

  it('rejects path traversal entries', () => {
    expect(safePath('../evil.json')).toBeNull();
    expect(safePath('/etc/passwd')).toBeNull();
    expect(safePath('a/../../b')).toBeNull();
    expect(safePath('C:/x')).toBeNull();
    expect(safePath('a/./b.json')).toBe('a/b.json');
  });

  it('skips identical re-imports and detects new versions', async () => {
    const d = new LuminateDB('t-ver');
    const p1 = await planImport([{ path: 'F/bank.json', data: enc(makeBank(3)) }], await existingIndex(d), 1);
    await commitPlan(p1, d);
    const p2 = await planImport([{ path: 'F/bank.json', data: enc(makeBank(3)) }], await existingIndex(d), 2);
    expect(p2.files[0].status).toBe('duplicate');
    expect(p2.banks).toHaveLength(0);
    const p3 = await planImport([{ path: 'F/bank.json', data: enc(makeBank(4)) }], await existingIndex(d), 3);
    expect(p3.files[0].status).toBe('new_version');
    await commitPlan(p3, d);
    expect(await d.banks.count()).toBe(2);
  });

  it('decodes embedded data: assets', async () => {
    const plan = await planImport([{ path: 'x.json', data: enc([{ id: 'd', stem: 's', image: 'data:image/png;base64,iVBORw==', options: ['a', 'b'], answer: 'A' }]) }], empty, 1);
    expect(plan.questions[0].readiness).toBe('ready');
    expect(plan.assets[0].mimeType).toBe('image/png');
  });
});

describe('backup / restore', () => {
  it('round-trips banks, media and attempts with exact snapshots', async () => {
    const src = new LuminateDB('t-src');
    const zip = zipSync({ 'b/q.json': enc([{ id: 'c1', stem: 'img', image: 'i.png', options: ['a', 'b'], answer: 'A' }, ...makeBank(5).questions]), 'b/i.png': PNG });
    const plan = await planImport(unzipEntries(zip).files, empty, 1);
    await commitPlan(plan, src);
    let s = E.buildSession(plan.questions, getProfile('usmle-step1-style-block')!, { id: 'sess1', count: 6, order: 'source', shuffleOptions: false, seed: 1, now: 1 });
    s = E.startBlock(s, 2);
    s = E.selectOption(s, 'A', 3);
    s = E.endSession(s, 4);
    await src.sessions.put(s);

    const backup = await exportBackup(src, 5);
    const dst = new LuminateDB('t-dst');
    const res = await restoreBackup(dst, backup);
    expect(res).toMatchObject({ banks: 1, questions: 6, sessions: 1, media: 1 });
    const restored = await dst.sessions.get('sess1');
    expect(restored).toEqual(s);
    const m = await dst.media.toArray();
    expect(new Uint8Array(await m[0].blob.arrayBuffer())).toEqual(PNG);
  });

  it('rejects non-backup archives', async () => {
    await expect(restoreBackup(new LuminateDB('t-bad'), zipSync({ 'x.txt': enc('hi') }))).rejects.toThrow(/Not a Luminate backup/);
  });
});
