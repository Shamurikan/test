import { useMemo, useState } from 'react';
import { commitPlan, db, deleteBank, describeStorageError, existingIndex } from '../../data/db';
import { planImport, unzipEntries, type FileReport, type InputFile } from '../../data/importPipeline';
import type { BankMeta, CanonicalQuestion } from '../../domain/questions/types';
import { richToPlain } from '../../domain/questions/normalize';
import { href, useStore } from '../store';
import { Modal } from './Modal';
import { detectRepo, fetchRepoBanks } from '../../data/repoBanks';

async function readFiles(list: FileList | File[]): Promise<{ files: InputFile[]; rejected: FileReport[] }> {
  const files: InputFile[] = [];
  const rejected: FileReport[] = [];
  for (const f of Array.from(list)) {
    const data = new Uint8Array(await f.arrayBuffer());
    const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
    if (/\.zip$/i.test(f.name)) {
      try {
        const z = unzipEntries(data);
        files.push(...z.files);
        rejected.push(...z.rejected);
      } catch (e) {
        rejected.push({ path: f.name, status: 'failed', diagnostics: [{ level: 'error', message: `Could not read ZIP: ${(e as Error).message}` }] });
      }
    } else {
      files.push({ path: rel, data });
    }
  }
  return { files, rejected };
}

export function BankLibrary() {
  const { banks, refreshBanks } = useStore();
  const [busy, setBusy] = useState(false);
  const [reports, setReports] = useState<FileReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [paste, setPaste] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [inspect, setInspect] = useState<BankMeta | null>(null);
  const supportsDir = typeof document !== 'undefined' && 'webkitdirectory' in document.createElement('input');

  const runImport = async (input: Promise<{ files: InputFile[]; rejected: FileReport[] }>) => {
    setBusy(true); setError(null); setReports(null);
    try {
      const { files, rejected } = await input;
      const plan = await planImport(files, await existingIndex(), Date.now());
      await commitPlan(plan);
      setReports([...rejected, ...plan.files]);
      await refreshBanks();
    } catch (e) {
      setError(describeStorageError(e));
    } finally {
      setBusy(false);
    }
  };

  const [repoNote, setRepoNote] = useState<string | null>(null);
  const syncRepo = async () => {
    setBusy(true); setError(null); setReports(null); setRepoNote(null);
    try {
      const ref = detectRepo();
      const r = await fetchRepoBanks(ref);
      setRepoNote(r.found === 0
        ? `No question banks found in ${ref.owner}/${ref.repo} → banks/. Upload .json or .zip files there on github.com, then try again.`
        : `Found ${r.found} file(s) in ${ref.owner}/${ref.repo} → banks/.${r.skipped.length ? ' Skipped: ' + r.skipped.join('; ') : ''}${r.truncated ? ' (GitHub truncated the file list.)' : ''}`);
      setBusy(false);
      if (r.found > 0) await runImport(Promise.resolve({ files: r.files, rejected: r.rejected }));
    } catch (e) {
      setBusy(false);
      setError(`Could not load from GitHub: ${(e as Error).message}`);
    }
  };

  const loadSample = () =>
    runImport(fetch('./sample-bank.json').then(async (r) => ({ files: [{ path: 'Samples/example-bank.json', data: new Uint8Array(await r.arrayBuffer()) }], rejected: [] })));

  const filtered = banks.filter((b) => !query || `${b.title} ${b.folderPath} ${b.sourceFilename}`.toLowerCase().includes(query.toLowerCase()));
  const folders = useMemo(() => {
    const m = new Map<string, BankMeta[]>();
    for (const b of filtered) m.set(b.folderPath || '(top level)', [...(m.get(b.folderPath || '(top level)') ?? []), b]);
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const toggle = (ids: string[], on: boolean) => setSelected((prev) => { const n = new Set(prev); ids.forEach((i) => (on ? n.add(i) : n.delete(i))); return n; });

  return (
    <div id="banks" className="bank-library">
      <section className="panel accent-blue" aria-labelledby="imp">
        <h2 id="imp" style={{ marginTop: 0 }}>Import</h2>
        <div
          className={`dropzone${over ? ' over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); runImport(readFiles(e.dataTransfer.files)); }}
        >
          <p style={{ marginTop: 0 }}>Drop a <strong>.zip</strong> of your bank folders or <strong>.json</strong> files here, or choose:</p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <label className="btn primary">Choose ZIP or JSON files
              <input type="file" accept=".json,.zip,application/json,application/zip" multiple className="sr-only" onChange={(e) => { const fl = e.target.files; if (fl?.length) runImport(readFiles([...fl])); e.target.value = ''; }} disabled={busy} />
            </label>
            {supportsDir && (
              <label className="btn">Choose folder
                <input type="file" className="sr-only" multiple disabled={busy} {...({ webkitdirectory: '' } as Record<string, string>)} onChange={(e) => { const fl = e.target.files; if (fl?.length) runImport(readFiles([...fl])); e.target.value = ''; }} />
              </label>
            )}
            <button className="btn teal" onClick={syncRepo} disabled={busy}>Load banks from GitHub</button>
            <button className="btn" onClick={loadSample} disabled={busy}>Load sample bank</button>
          </div>
          <p className="small muted">Upload from this device, or add files to the repository's <code>banks/</code> folder on GitHub and press <em>Load banks from GitHub</em>. ZIP keeps your folder structure and images/audio referenced relative to each JSON file. Imported banks are stored on this device only.</p>
        </div>
        <details style={{ marginTop: '0.75rem' }}>
          <summary className="small">Paste JSON instead (useful where file pickers are restricted)</summary>
          <textarea aria-label="Paste question-bank JSON" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder='[{"stem": "...", "options": ["..."], "answer": "A"}]' />
          <button className="btn small" disabled={!paste.trim() || busy} onClick={() => runImport(Promise.resolve({ files: [{ path: `Pasted/pasted-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.json`, data: new TextEncoder().encode(paste) }], rejected: [] }))}>Import pasted JSON</button>
        </details>
        {busy && <p role="status">Working…</p>}
        {repoNote && <p className="banner" role="status">{repoNote}</p>}
        {error && <p className="banner error" role="alert">{error}</p>}
        {reports && <ImportResults reports={reports} />}
      </section>

      <section aria-labelledby="lib">
        <div className="row">
          <h2 id="lib" style={{ margin: 0 }}>Your question banks</h2>
          <span className="spacer" />
          <input type="search" placeholder="Search banks" aria-label="Search banks" value={query} onChange={(e) => setQuery(e.target.value)} />
          <a className={`btn teal${selected.size ? '' : ' disabled'}`} aria-disabled={!selected.size} href={selected.size ? href({ name: 'setup', bankIds: [...selected], profile: 'quiz-2min' }) : undefined}>
            Quiz selected{selected.size ? ` (${selected.size})` : ''}
          </a>
          <a className={`btn primary${selected.size ? '' : ' disabled'}`} aria-disabled={!selected.size} href={selected.size ? href({ name: 'setup', bankIds: [...selected] }) : undefined}>
            Exam selected{selected.size ? ` (${selected.size})` : ''}
          </a>
        </div>
        {banks.length === 0 && <p className="muted">No banks yet. Import a file or load the sample bank.</p>}
        {folders.map(([folder, list]) => (
          <details className="folder panel" key={folder} open>
            <summary>
              <label className="check" onClick={(e) => e.stopPropagation()} style={{ minHeight: 0 }}>
                <input type="checkbox" checked={list.every((b) => selected.has(b.id))} onChange={(e) => toggle(list.map((b) => b.id), e.target.checked)} aria-label={`Select all banks in ${folder}`} />
              </label>
              📁 {folder} <span className="muted small">&nbsp;({list.length})</span>
            </summary>
            {list.map((b) => (
              <div className="bank-row" key={b.id}>
                <input type="checkbox" checked={selected.has(b.id)} onChange={(e) => toggle([b.id], e.target.checked)} aria-label={`Select ${b.title}`} style={{ width: '1.15rem', height: '1.15rem', marginTop: '0.3rem' }} />
                <div className="meta">
                  <strong>{b.title}</strong> {b.version && <span className="pill">v{b.version}</span>}
                  <div className="small muted">{b.sourceFilename} · imported {new Date(b.importedAt).toLocaleString()}</div>
                  <div className="small">
                    {b.questionCount} items · <span>{b.readyCount} ready</span>
                    {b.unresolvedCount > 0 && <> · <span style={{ color: 'var(--exam-marked)' }}>{b.unresolvedCount} need review</span></>}
                    {' · '}{Object.entries(b.typeCounts).map(([t, n]) => <span key={t} className="pill">{t.replace(/_/g, ' ')} {n}</span>)}
                  </div>
                </div>
                <div className="row">
                  <a className="btn small teal" href={href({ name: 'setup', bankIds: [b.id], profile: 'quiz-2min' })}>Quiz</a>
                  <a className="btn small" href={href({ name: 'setup', bankIds: [b.id] })}>Exam</a>
                  <button className="btn small" onClick={() => setInspect(b)}>Details</button>
                </div>
              </div>
            ))}
          </details>
        ))}
      </section>
      {inspect && <BankDetails bank={inspect} onClose={() => setInspect(null)} onDeleted={async () => { setInspect(null); await refreshBanks(); }} />}
    </div>
  );
}

function ImportResults({ reports }: { reports: FileReport[] }) {
  const counts = (s: FileReport['status']) => reports.filter((r) => r.status === s).length;
  return (
    <div className="banner ok" role="status" style={{ marginTop: '1rem' }}>
      <strong>Import finished:</strong> {counts('imported')} imported, {counts('new_version')} new version{counts('new_version') === 1 ? '' : 's'}, {counts('duplicate')} duplicate{counts('duplicate') === 1 ? '' : 's'} skipped, {counts('failed')} failed.
      <details><summary className="small">File diagnostics</summary>
        <ul className="small">
          {reports.map((r, i) => (
            <li key={i}><strong>{r.path}</strong> — {r.status}{r.questionCount !== undefined && ` (${r.questionCount} items)`}
              {r.diagnostics.length > 0 && <ul>{r.diagnostics.slice(0, 20).map((d, j) => <li key={j} className={d.level === 'error' ? '' : 'muted'}>{d.level}: {d.message}</li>)}{r.diagnostics.length > 20 && <li>…and {r.diagnostics.length - 20} more</li>}</ul>}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function BankDetails({ bank, onClose, onDeleted }: { bank: BankMeta; onClose: () => void; onDeleted: () => void }) {
  const [unresolved, setUnresolved] = useState<CanonicalQuestion[] | null>(null);
  const [confirm, setConfirm] = useState(false);
  return (
    <Modal title={bank.title} onClose={onClose}>
      <p className="small">File: {bank.folderPath ? `${bank.folderPath}/` : ''}{bank.sourceFilename}<br />SHA-256: <code>{bank.contentHash.slice(0, 16)}…</code><br />Adapter: {bank.adapter}</p>
      <p className="small">{bank.questionCount} items; {bank.readyCount} ready; {bank.unresolvedCount} held for review.</p>
      {bank.unresolvedCount > 0 && (
        <button className="btn small" onClick={() => db.questions.where('bankId').equals(bank.id).filter((q) => q.readiness !== 'ready').toArray().then(setUnresolved)}>Show review queue</button>
      )}
      {unresolved && (
        <ul className="small" style={{ maxHeight: '40vh', overflow: 'auto' }}>
          {unresolved.map((q) => (
            <li key={q.id}><strong>{q.id.split(':').slice(1).join(':')}</strong> [{q.readiness}] {richToPlain(q.stem).slice(0, 90)}…<br /><span className="muted">{q.reviewIssues.join(' · ')}</span></li>
          ))}
        </ul>
      )}
      <div className="row" style={{ marginTop: '1rem' }}>
        {!confirm ? <button className="btn danger small" onClick={() => setConfirm(true)}>Delete bank…</button>
          : <button className="btn danger small" onClick={async () => { await deleteBank(bank.id); onDeleted(); }}>Confirm delete (attempt history is kept)</button>}
        <span className="spacer" /><button className="btn primary" onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}
