import { useEffect, useState } from 'react';
import { db } from '../../data/db';
import { attemptCsv } from '../../data/backup';
import * as E from '../../domain/exam/engine';
import { buildReport, fmtDuration, fmtPct, type Tally } from '../../domain/reports/analytics';
import { richToPlain } from '../../domain/questions/normalize';
import { QuestionView } from '../components/QuestionView';
import { href } from '../store';

function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const TallyRow = ({ k, t }: { k: string; t: Tally }) => (
  <tr><td>{k.replace(/_/g, ' ')}</td><td>{t.correct}</td><td>{t.incorrect}</td><td>{t.unanswered}</td><td>{t.graded}</td><td>{fmtPct(t.percent)}</td></tr>
);

export function ReportScreen({ sessionId }: { sessionId: string }) {
  const [s, setS] = useState<E.Session | null | undefined>(undefined);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'incorrect' | 'marked' | 'unanswered'>('all');
  useEffect(() => { db.sessions.get(sessionId).then((x) => setS(x ?? null)); }, [sessionId]);
  if (s === undefined) return <main className="page" id="main"><p role="status">Loading…</p></main>;
  if (s === null) return <main className="page" id="main"><h1>Attempt not found</h1></main>;
  if (s.state !== 'complete') return <main className="page" id="main"><h1>This session is still in progress</h1><a className="btn primary" href="#/exam">Resume</a></main>;

  const rep = buildReport(s);
  const save = async (next: E.Session) => { await db.sessions.put(next); setS(next); };
  const rows = rep.items.filter((i) => filter === 'all' || (filter === 'marked' ? i.marked : i.outcome === filter));

  return (
    <main className="page" id="main">
      <h1>Attempt report</h1>
      <p className="muted small">{s.title} · {new Date(s.createdAt).toLocaleString()} · profile {s.profile.title} (v{s.profile.version}) · grading {s.gradingPolicyVersion}</p>
      <section className="panel" aria-label="Summary">
        <div className="stat-row">
          <div className="stat"><b>{fmtPct(rep.objective.percent)}</b><span>Raw % correct (auto-graded)</span></div>
          <div className="stat"><b>{rep.objective.correct}</b><span>Correct</span></div>
          <div className="stat"><b>{rep.objective.incorrect}</b><span>Incorrect</span></div>
          <div className="stat"><b>{rep.objective.unanswered}</b><span>Unanswered (counted wrong)</span></div>
          <div className="stat"><b>{rep.objective.graded}</b><span>Auto-graded denominator</span></div>
          <div className="stat"><b>{fmtDuration(rep.totalTimeMs)}</b><span>Total time · avg {rep.avgTimeMs === null ? '—' : fmtDuration(rep.avgTimeMs)}/item</span></div>
        </div>
        {rep.written.total > 0 && <p className="small">Written answers (self-assessed, reported separately): {rep.written.selfCorrect} correct, {rep.written.selfPartial} partial, {rep.written.selfIncorrect} incorrect, {rep.written.unrated} not yet rated.</p>}
        {rep.timedOut > 0 && <p className="small">{rep.timedOut} question(s) ran out of time.</p>}
        {rep.ungraded > 0 && <p className="small">{rep.ungraded} item(s) without a verified key were not graded.</p>}
        <p className="small">Marked for review: {rep.marked.total} ({rep.marked.correct} correct, {rep.marked.incorrect} incorrect, {rep.marked.unanswered} unanswered).</p>
        <p className="small muted">Raw percentages only. Luminate does not estimate official scaled scores, percentiles or pass probability.</p>
        <div className="row">
          <button className="btn small" onClick={() => download(`luminate-attempt-${s.id}.csv`, attemptCsv(rep.items.map((i) => ({ block: i.blockIndex + 1, number: i.number, qid: i.qid, topic: i.topic, type: i.type, outcome: i.outcome, marked: i.marked, timeSec: Math.round(i.timeMs / 1000) }))), 'text/csv')}>Export CSV</button>
          <button className="btn small" onClick={() => download(`luminate-attempt-${s.id}.json`, JSON.stringify({ format: 'luminate-attempt', version: 1, session: s, report: rep }, null, 2), 'application/json')}>Export JSON</button>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel table-wrap"><h2 style={{ marginTop: 0 }}>By topic</h2>
          <table className="data"><thead><tr><th>Topic</th><th>✓</th><th>✗</th><th>Blank</th><th>n</th><th>%</th></tr></thead>
            <tbody>{rep.byTopic.map((t) => <TallyRow key={t.key} k={t.key} t={t.tally} />)}</tbody></table>
        </section>
        <section className="panel table-wrap"><h2 style={{ marginTop: 0 }}>By question type</h2>
          <table className="data"><thead><tr><th>Type</th><th>✓</th><th>✗</th><th>Blank</th><th>n</th><th>%</th></tr></thead>
            <tbody>{rep.byType.map((t) => <TallyRow key={t.key} k={t.key} t={t.tally} />)}</tbody></table>
          {rep.calibration.some((c) => c.answered) && (
            <>
              <h3>Confidence calibration</h3>
              <ul className="small">{rep.calibration.map((c) => <li key={c.level}>{['Low', 'Medium', 'High'][c.level - 1]}: {c.correct}/{c.answered} correct</li>)}</ul>
              {rep.highConfidenceErrors.length > 0 && <p className="small">High-confidence errors: {rep.highConfidenceErrors.length}</p>}
            </>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="row"><h2 style={{ margin: 0 }}>Item review</h2><span className="spacer" />
          <label className="row small">Show
            <select value={filter} onChange={(e) => setFilter(e.target.value as 'all')}>
              <option value="all">All</option><option value="incorrect">Incorrect</option><option value="unanswered">Unanswered</option><option value="marked">Marked</option>
            </select>
          </label>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>#</th><th>Question</th><th>Result</th><th>Time</th><th /></tr></thead>
            <tbody>
              {rows.map((i) => {
                const q = s.questions[i.qid];
                return (
                  <tr key={i.qid}>
                    <td>{s.blocks.length > 1 ? `${i.blockIndex + 1}.` : ''}{i.number}{i.marked && <span title="Marked" style={{ color: 'var(--exam-marked)' }}> ⚑</span>}</td>
                    <td className="wrap" style={{ whiteSpace: 'normal' }}>{richToPlain(q.stem).slice(0, 110)}{richToPlain(q.stem).length > 110 ? '…' : ''}</td>
                    <td>{i.type === 'short_answer' ? (i.selfGrade ? `self: ${i.selfGrade}` : 'written') : i.timedOut ? 'time up' : i.outcome}</td>
                    <td>{fmtDuration(i.timeMs)}</td>
                    <td><button className="btn small" aria-expanded={open === i.qid} onClick={() => { const nextOpen = open === i.qid ? null : i.qid; setOpen(nextOpen); if (nextOpen) setTimeout(() => document.getElementById('item-detail')?.scrollIntoView({ block: 'start' }), 0); }}>{open === i.qid ? 'Hide' : 'Review'}</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {open && (() => {
          const q = s.questions[open];
          const r = s.responses[open];
          const b = s.blocks.find((x) => x.itemIds.includes(open))!;
          return (
            <div style={{ marginTop: '1rem' }} id="item-detail">
              <QuestionView q={q} r={r} order={s.optionOrder[q.id] ?? q.options.map((o) => o.id)} number={b.itemIds.indexOf(open) + 1} total={b.itemIds.length} reveal readOnly />
              <div style={{ maxWidth: 'var(--exam-reading-width)', margin: '0.5rem auto' }}>
                {q.type === 'short_answer' && (
                  <div className="row" role="group" aria-label="Self-assessment">
                    <span className="small">Rate your written answer:</span>
                    {(['correct', 'partial', 'incorrect'] as const).map((g) => (
                      <button key={g} className="btn small" aria-pressed={r.selfGrade === g} onClick={() => save(E.setSelfGrade(s, open, g, Date.now()))}>{g}</button>
                    ))}
                  </div>
                )}
                {r.note && <p className="small"><strong>Your note:</strong> {r.note}</p>}
                {q.rawOriginal !== undefined && (
                  <details className="small"><summary>Original (as printed) version</summary><pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(q.rawOriginal, null, 2)}</pre></details>
                )}
                {q.reviewIssues.length > 0 && <p className="small muted">Review notes: {q.reviewIssues.join(' · ')}</p>}
              </div>
            </div>
          );
        })()}
      </section>
    </main>
  );
}

export function ReportsList() {
  const [list, setList] = useState<E.Session[] | null>(null);
  useEffect(() => { db.sessions.where('state').equals('complete').toArray().then((x) => setList(x.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)))); }, []);
  if (!list) return <main className="page" id="main"><p role="status">Loading…</p></main>;
  const reports = list.map((s) => ({ s, r: buildReport(s) }));
  const totalItems = reports.reduce((a, x) => a + x.r.objective.graded, 0);
  const totalCorrect = reports.reduce((a, x) => a + x.r.objective.correct, 0);
  const unique = new Set(list.flatMap((s) => Object.keys(s.questions)));
  return (
    <main className="page" id="main">
      <h1>Reports</h1>
      <section className="panel">
        <div className="stat-row">
          <div className="stat"><b>{list.length}</b><span>Completed attempts</span></div>
          <div className="stat"><b>{fmtPct(totalItems ? (100 * totalCorrect) / totalItems : null)}</b><span>Overall raw % ({totalCorrect}/{totalItems})</span></div>
          <div className="stat"><b>{unique.size}</b><span>Unique questions attempted</span></div>
        </div>
      </section>
      {list.length === 0 ? <p className="muted">No completed attempts yet.</p> : (
        <div className="panel table-wrap">
          <table className="data">
            <thead><tr><th>Date</th><th>Session</th><th>Items</th><th>Raw %</th><th>Time</th><th /></tr></thead>
            <tbody>{reports.map(({ s, r }) => (
              <tr key={s.id}>
                <td>{new Date(s.completedAt ?? s.createdAt).toLocaleString()}</td><td>{s.title}</td><td>{r.items.length}</td>
                <td>{fmtPct(r.objective.percent)}</td><td>{fmtDuration(r.totalTimeMs)}</td>
                <td><a className="btn small" href={href({ name: 'report', sessionId: s.id })}>Open</a></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </main>
  );
}
