import { describe, expect, it } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { detectRepo, fetchRepoBanks, DEFAULT_REPO } from '../src/data/repoBanks';

const ref = { owner: 'o', repo: 'r', branch: 'main' };
const json = (o: unknown) => new Response(JSON.stringify(o));
function mockFetch(files: Record<string, Uint8Array | string>, opts: { status?: number } = {}) {
  const calls: string[] = [];
  const f = (async (url: string) => {
    calls.push(url);
    if (opts.status) return new Response('x', { status: opts.status });
    if (url.includes('/git/trees/')) {
      return json({ truncated: false, tree: [{ path: 'src', type: 'tree' }, { path: 'README.md', type: 'blob', size: 1 }, ...Object.entries(files).map(([path, v]) => ({ path, type: 'blob', size: typeof v === 'string' ? v.length : v.length }))] });
    }
    const path = decodeURIComponent(url.split('/main/')[1]);
    if (!(path in files)) return new Response('', { status: 404 });
    const v = files[path];
    return new Response((typeof v === 'string' ? strToU8(v) : v) as BodyInit);
  }) as unknown as typeof fetch;
  return { f, calls };
}

describe('repo banks', () => {
  it('detects the repo from a GitHub Pages URL and falls back to the default', () => {
    expect(detectRepo({ hostname: 'alice.github.io', pathname: '/mybanks/' })).toEqual({ owner: 'alice', repo: 'mybanks', branch: 'main' });
    expect(detectRepo({ hostname: 'localhost', pathname: '/' })).toEqual(DEFAULT_REPO);
    expect(detectRepo({ hostname: 'alice.github.io', pathname: '/' })).toEqual(DEFAULT_REPO);
  });

  it('downloads only banks/ JSON, ZIP and media, keeping folders; ignores everything else', async () => {
    const zip = zipSync({ 'Z/in-zip.json': strToU8('[]') });
    const { f, calls } = mockFetch({
      'banks/README.md': '# hi', 'banks/A/one.json': '[1]', 'banks/A/img/x.png': 'png', 'banks/pack.zip': zip,
      'banks/.hidden/x.json': '[]', 'banks/notes.txt': 'n', 'other/outside.json': '[]',
    });
    const r = await fetchRepoBanks(ref, f);
    expect(r.files.map((x) => x.path).sort()).toEqual(['A/img/x.png', 'A/one.json', 'Z/in-zip.json']);
    expect(r.found).toBe(3);
    expect(calls.some((c) => c.includes('outside.json') || c.includes('notes.txt'))).toBe(false);
  });

  it('reports failed downloads per file and friendly errors for rate limits', async () => {
    const { f } = mockFetch({ 'banks/a.json': '[]' });
    const broken = (async (url: string) => (String(url).includes('raw.') ? new Response('', { status: 500 }) : f(url))) as unknown as typeof fetch;
    const r = await fetchRepoBanks(ref, broken);
    expect(r.files).toHaveLength(0);
    expect(r.rejected[0].diagnostics[0].message).toMatch(/HTTP 500/);
    await expect(fetchRepoBanks(ref, mockFetch({}, { status: 403 }).f)).rejects.toThrow(/rate-limiting/);
    await expect(fetchRepoBanks(ref, mockFetch({}, { status: 404 }).f)).rejects.toThrow(/not found/);
  });
});
