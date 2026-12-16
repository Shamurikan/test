import { useEffect, useState } from 'react';
import { db, describeStorageError } from '../../data/db';
import { exportBackup, restoreBackup } from '../../data/backup';
import * as E from '../../domain/exam/engine';
import { buildReport, fmtPct } from '../../domain/reports/analytics';
import { href, useStore } from '../store';
import { BankLibrary } from '../components/BankLibrary';

export function HomeScreen() {
  const { active, banks, route } = useStore();
  const [recent, setRecent] = useState<E.Session[]>([]);
  useEffect(() => {
    db.sessions.where('state').equals('complete').toArray().then((x) => setRecent(x.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))));
  }, []);
  useEffect(() => {
    // "#/banks" (nav link) shows Home scrolled to the question-bank section.
    if (window.location.hash === '#/banks') setTimeout(() => document.getElementById('banks-title')?.scrollIntoView({ block: 'start' }), 0);
  }, [route]);
  const ready = banks.reduce((a, b) => a + b.readyCount, 0);
  const reports = recent.map(buildReport);
  const graded = reports.reduce((a, r) => a + r.objective.graded, 0);
  const correct = reports.reduce((a, r) => a + r.objective.correct, 0);
  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <p className="eyebrow">Question-bank practice</p>
          <h1 id="hero-title">Practice smarter with Luminate</h1>
          <p className="hero-sub">Timed exam blocks, or quick quizzes with instant answers and explanations, on your own question banks.</p>
          <div className="row hero-actions">
            <a className="btn hero-quiz" href={href({ name: 'setup', profile: 'quiz-2min' })}>Start a quiz <span className="muted-on-dark">· 2 min / question</span></a>
            <a className="btn hero-exam" href={href({ name: 'setup' })}>Start an exam block</a>
            {active && <a className="btn hero-resume" href="#/exam">Resume session ▸</a>}
          </div>
        </div>
      </section>

      <div className="page">
        {active && (
          <section className="panel accent-amber" aria-label="Continue">
            <strong>Continue where you left off</strong>
            <p style={{ margin: '0.25rem 0 0.6rem' }}>{active.title} — {active.state === 'block_active' || active.state === 'block_review' ? `question ${active.currentItem + 1} of ${E.currentBlock(active).itemIds.length}` : `block ${active.currentBlock + 1} ready to start`} ({E.blockSummary(active).answered} answered).</p>
            <a className="btn primary" href="#/exam">Resume session</a>
          </section>
        )}

        <section className="tiles" aria-label="Overview">
          <div className="tile t-blue"><b>{banks.length}</b><span>Question banks</span></div>
          <div className="tile t-teal"><b>{ready}</b><span>Study-ready questions</span></div>
          <div className="tile t-violet"><b>{recent.length}</b><span>Completed attempts</span></div>
          <div className="tile t-green"><b>{fmtPct(graded ? (100 * correct) / graded : null)}</b><span>Overall raw % correct</span></div>
        </section>

        {recent.length > 0 && (
          <section className="panel" aria-labelledby="recent">
            <h2 id="recent" style={{ marginTop: 0 }}>Recent attempts</h2>
            <ul className="recent-list">
              {recent.slice(0, 5).map((s, i) => { const r = reports[i]; return (
                <li key={s.id}>
                  <span className={`badge ${s.profile.secondsPerQuestion ? 'badge-teal' : s.profile.mode === 'strict' ? 'badge-blue' : 'badge-violet'}`}>{s.profile.secondsPerQuestion ? 'Quiz' : s.profile.mode === 'strict' ? 'Exam' : s.profile.mode === 'study' ? 'Study' : 'Practice'}</span>
                  <a href={href({ name: 'report', sessionId: s.id })}>{new Date(s.completedAt ?? s.createdAt).toLocaleDateString()} · {s.title}</a>
                  <span className="spacer" />
                  <strong>{fmtPct(r.objective.percent)}</strong> <span className="muted small">({r.objective.correct}/{r.objective.graded})</span>
                </li>
              ); })}
            </ul>
            <a href="#/reports" className="small">All reports</a>
          </section>
        )}

        <h2 className="section-title" id="banks-title">Question banks</h2>
        <BankLibrary />
        <p className="disclaimer">Luminate is an independent study tool and is not affiliated with USMLE, NBME, FSMB or ECFMG. It does not produce official scores.</p>
      </div>
    </main>
  );
}

export function SettingsScreen() {
  const { settings, saveSettings, refreshBanks } = useStore();
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [est, setEst] = useState<string>('');
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => setEst(`${((e.usage ?? 0) / 1048576).toFixed(1)} MB used of ~${((e.quota ?? 0) / 1048576).toFixed(0)} MB available`)).catch(() => {});
    navigator.storage?.persisted?.().then(setPersisted).catch(() => {});
  }, []);

  const doExport = async () => {
    try {
      const bytes = await exportBackup(db);
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `luminate-backup-${new Date().toISOString().slice(0, 10)}.zip` });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg({ kind: 'ok', text: 'Backup created. Keep it somewhere safe (Files, iCloud Drive, a USB drive…).' });
    } catch (e) { setMsg({ kind: 'error', text: describeStorageError(e) }); }
  };
  const doRestore = async (f: File) => {
    try {
      const r = await restoreBackup(db, new Uint8Array(await f.arrayBuffer()));
      await refreshBanks();
      setMsg({ kind: 'ok', text: `Restored ${r.banks} banks, ${r.questions} questions, ${r.sessions} sessions, ${r.media} media files. Existing data was kept. Reload to resume any restored active session.` });
    } catch (e) { setMsg({ kind: 'error', text: (e as Error).message }); }
  };

  return (
    <main className="page" id="main">
      <h1>Settings</h1>
      <div className="grid-2">
        <section className="panel" aria-labelledby="appearance">
          <h2 id="appearance" style={{ marginTop: 0 }}>Appearance</h2>
          <label className="field"><span>Theme</span>
            <select value={settings.theme} onChange={(e) => saveSettings({ theme: e.target.value as 'system' })}>
              <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
            </select>
          </label>
          <label className="field"><span>Text size ({Math.round(settings.textScale * 100)}%)</span>
            <input type="range" min={0.875} max={2} step={0.125} value={settings.textScale} onChange={(e) => saveSettings({ textScale: +e.target.value })} />
          </label>
          <label className="field"><span>Line spacing ({settings.lineHeight.toFixed(2)})</span>
            <input type="range" min={1.4} max={2} step={0.05} value={settings.lineHeight} onChange={(e) => saveSettings({ lineHeight: +e.target.value })} />
          </label>
        </section>
        <section className="panel" aria-labelledby="examset">
          <h2 id="examset" style={{ marginTop: 0 }}>Exam</h2>
          <label className="field"><span>Timer warning (minutes remaining)</span>
            <input type="number" min={0} max={60} value={settings.timerWarningMinutes} onChange={(e) => saveSettings({ timerWarningMinutes: Math.max(0, +e.target.value || 0) })} />
          </label>
          <label className="check"><input type="checkbox" checked={settings.showConfidence} onChange={(e) => saveSettings({ showConfidence: e.target.checked })} />Ask for confidence on each item (Luminate practice feature)</label>
          <p className="small muted">Keyboard: ←/→ or P/N previous/next · A–E choose · M mark. Shortcuts are ignored while typing in notes or text fields.</p>
        </section>
      </div>
      <section className="panel" aria-labelledby="data">
        <h2 id="data" style={{ marginTop: 0 }}>Data &amp; backup</h2>
        <p className="small">All banks, media, sessions and settings are stored <strong>only in this browser</strong> (IndexedDB). Nothing is uploaded. This is not cloud sync: clearing browser data, private browsing, or iOS storage eviction can remove it, so export backups regularly.</p>
        {est && <p className="small muted">{est}{persisted !== null && ` · persistent storage: ${persisted ? 'granted' : 'not granted'}`}</p>}
        <div className="row">
          <button className="btn primary" onClick={doExport}>Export full backup (.zip)</button>
          <label className="btn">Restore from backup…
            <input type="file" accept=".zip,application/zip" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) doRestore(f); e.target.value = ''; }} />
          </label>
          {persisted === false && navigator.storage?.persist && <button className="btn" onClick={() => navigator.storage.persist().then(setPersisted)}>Request persistent storage</button>}
        </div>
        {msg && <p className={`banner ${msg.kind}`} role={msg.kind === 'error' ? 'alert' : 'status'}>{msg.text}</p>}
      </section>
      <p className="disclaimer">Luminate is an independent study tool. It is not affiliated with or endorsed by USMLE, NBME, FSMB, ECFMG or Prometric, and it does not produce official scores.</p>
    </main>
  );
}
