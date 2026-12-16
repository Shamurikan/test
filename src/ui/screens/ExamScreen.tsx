import { useEffect, useRef, useState } from 'react';
import * as E from '../../domain/exam/engine';
import { fmtDuration } from '../../domain/reports/analytics';
import { QuestionView } from '../components/QuestionView';
import { Modal } from '../components/Modal';
import { useStore } from '../store';

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    const vis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, [active]);
  return now;
}

const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

export function ExamScreen() {
  const { active: s, act, settings } = useStore();
  const live = !!s && (s.state === 'block_active' || s.state === 'block_review');
  const now = useNow(live);
  const [panel, setPanel] = useState<'none' | 'nav' | 'notes'>('none');
  const [confirmEnd, setConfirmEnd] = useState<'none' | 'block' | 'session'>('none');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  // Enforce the deadline even while idle.
  useEffect(() => { if (s && live) act(E.tick); }, [now, live, s, act]);

  // Move focus to the question on navigation for screen-reader users; keep scroll at top of new item.
  const qid = s ? E.currentQuestionId(s) : undefined;
  useEffect(() => {
    if (s?.state === 'block_active') { window.scrollTo({ top: 0 }); mainRef.current?.focus({ preventScroll: true }); }
  }, [qid, s?.state]);

  useEffect(() => {
    if (!s || s.state !== 'block_active') return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.modal')) return;
      const q = s.questions[E.currentQuestionId(s)!];
      if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') { e.preventDefault(); act(E.next); }
      else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') { e.preventDefault(); act(E.prev); }
      else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); act(E.toggleMark); }
      else if (/^[a-hA-H]$/.test(e.key) && e.key !== 'm') {
        const idx = e.key.toUpperCase().charCodeAt(0) - 65;
        const id = s.optionOrder[q.id]?.[idx];
        if (id) { e.preventDefault(); act((x, t) => E.selectOption(x, id, t)); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, act]);

  if (!s) {
    return (
      <main className="page" id="main"><h1>No active session</h1><a className="btn primary" href="#/setup">Start a new session</a></main>
    );
  }

  const block = E.currentBlock(s);
  const strict = s.profile.mode === 'strict';
  const quiz = !!s.profile.secondsPerQuestion;
  const remaining = quiz ? E.itemRemainingMs(s, now) : E.remainingMs(s, now);
  const warn = remaining !== null && (quiz ? remaining <= 20_000 : remaining <= settings.timerWarningMinutes * 60_000);
  const blockLabel = quiz ? 'Quiz' : s.blocks.length > 1 ? `Block ${s.currentBlock + 1} of ${s.blocks.length}` : s.profile.mode === 'study' ? 'Study session' : 'Practice block';

  const header = (
    <header className="exam-header">
      <div className="left">
        <img className="exam-mark-small" src="./icon-192.png" alt="" />
        <span className="brand-text small">Luminate</span>
      </div>
      <div className="block-label">{blockLabel}</div>
      <div className="right">
        {s.state === 'block_active' && <span className="item-count">Item {s.currentItem + 1} / {block.itemIds.length}</span>}
        {remaining !== null && (
          <span className={`timer${warn ? ' warn' : ''}`} role="timer" aria-label={`Time remaining ${quiz ? 'for this question' : 'in block'} ${fmtDuration(remaining)}`}>
            {fmtDuration(remaining)}
          </span>
        )}
        <button type="button" className="btn small" onClick={() => setSettingsOpen(true)} aria-label="Exam settings">☰</button>
      </div>
    </header>
  );

  const settingsModal = settingsOpen && <ExamSettings onClose={() => setSettingsOpen(false)} onEndSession={() => { setSettingsOpen(false); setConfirmEnd('session'); }} />;
  const endSessionModal = confirmEnd === 'session' && (
    <Modal title="End the session?" onClose={() => setConfirmEnd('none')}>
      <p>All remaining blocks will be closed with the answers you have given so far. Unanswered scored items count as incorrect. This cannot be undone.</p>
      <div className="row"><button className="btn" onClick={() => setConfirmEnd('none')}>Cancel</button><span className="spacer" />
        <button className="btn danger" onClick={() => { setConfirmEnd('none'); act(E.endSession); }}>End session</button></div>
    </Modal>
  );

  if (s.state === 'ready' || s.state === 'between_blocks') {
    const sealed = s.blocks.filter((b) => b.status === 'sealed').length;
    return (
      <div className="exam">
        {header}
        <main className="review-screen" id="main">
          <h1>{sealed ? `Block ${sealed} closed` : s.title}</h1>
          <div className="panel">
            <p><strong>Next: {blockLabel}</strong> — {block.itemIds.length} item{block.itemIds.length === 1 ? '' : 's'}
              {s.profile.minutesPerBlock ? `, ${s.profile.minutesPerBlock} minutes` : ', untimed'}.</p>
            <ul className="small">
              {quiz && <li>Each question has its own {Math.round(s.profile.secondsPerQuestion! / 60 * 10) / 10}-minute countdown that starts when the question appears.</li>}
              {quiz && <li>The answer and explanation appear immediately when you choose an answer, or when time runs out. Then continue to the next question.</li>}
              {s.profile.minutesPerBlock && <li>The timer starts when you press <em>Start block</em> and keeps running if you leave or reload the page.</li>}
              {strict && <li>You can move freely within this block. Once you end the block, you cannot return to it.</li>}
              {strict && <li>Answers and explanations are shown only after the session ends.</li>}
              {s.profile.revealAfterItem && !quiz && <li>Study mode: check each answer to see the key and explanation immediately.</li>}
              <li>Keyboard: ←/→ or P/N to move, A–E to choose, M to mark.</li>
            </ul>
            <div className="row">
              <button className="btn primary" onClick={() => act(E.startBlock)} autoFocus>{quiz ? 'Start quiz' : 'Start block'}</button>
              <span className="spacer" />
              <button className="btn quiet" onClick={() => setConfirmEnd('session')}>End session</button>
            </div>
          </div>
          <p className="small muted">{s.profile.verification}</p>
        </main>
        {endSessionModal}{settingsModal}
      </div>
    );
  }

  if (s.state === 'block_review') {
    const sum = E.blockSummary(s);
    return (
      <div className="exam">
        {header}
        <main className="review-screen" id="main" tabIndex={-1}>
          <h1>Block review</h1>
          <p className="stat-row">
            <span className="stat"><b>{sum.answered}</b><span>Answered</span></span>
            <span className="stat"><b>{sum.unanswered}</b><span>Unanswered</span></span>
            <span className="stat"><b>{sum.marked}</b><span>Marked</span></span>
          </p>
          <div className="review-grid" role="list">
            {sum.items.map((it) => (
              <button key={it.qid} role="listitem" className={`review-item${it.answered ? '' : ' unanswered'}`} onClick={() => act((x, t) => E.goTo(x, it.number - 1, t))}>
                <span>Item {it.number}{it.marked && <span style={{ color: 'var(--exam-marked)' }}> ⚑<span className="sr-only"> marked</span></span>}</span>
                <span className="st">{it.answered ? 'Answered' : 'Unanswered'}</span>
              </button>
            ))}
          </div>
          <div className="row">
            <button className="btn" onClick={() => act((x, t) => E.goTo(x, x.currentItem, t))}>Return to item {s.currentItem + 1}</button>
            <span className="spacer" />
            <button className="btn primary" onClick={() => setConfirmEnd('block')}>End block</button>
          </div>
        </main>
        {confirmEnd === 'block' && (
          <Modal title="End this block?" onClose={() => setConfirmEnd('none')}>
            <p>{sum.unanswered > 0 ? <strong>You have {sum.unanswered} unanswered item{sum.unanswered === 1 ? '' : 's'}. </strong> : null}
              {s.profile.lockBlockOnSubmit ? 'Once you end this block you cannot return to it.' : 'The block will be closed and scored.'}</p>
            <div className="row"><button className="btn" onClick={() => setConfirmEnd('none')} autoFocus>Cancel</button><span className="spacer" />
              <button className="btn primary" onClick={() => { setConfirmEnd('none'); act((x, t) => E.sealBlock(x, t, 'submitted')); }}>End block</button></div>
          </Modal>
        )}
        {endSessionModal}{settingsModal}
      </div>
    );
  }

  if (s.state !== 'block_active') return null;
  const q = s.questions[qid!];
  const r = s.responses[qid!];
  const reveal = E.canRevealItem(s, q.id);
  const sum = E.blockSummary(s);
  const isLast = s.currentItem === block.itemIds.length - 1;

  return (
    <div className="exam">
      <a className="skip-link" href="#question">Skip to question</a>
      {header}
      <div className="exam-toolbar" role="toolbar" aria-label="Item tools">
        <button className="btn small" aria-pressed={r.marked} onClick={() => act(E.toggleMark)}>⚑ {r.marked ? 'Marked' : 'Mark'}</button>
        {!quiz && <button className="btn small" aria-expanded={panel === 'nav'} onClick={() => setPanel(panel === 'nav' ? 'none' : 'nav')}>Navigator</button>}
        <button className="btn small" aria-expanded={panel === 'notes'} onClick={() => setPanel(panel === 'notes' ? 'none' : 'notes')}>Notes{r.note ? ' •' : ''}</button>
        {settings.showConfidence && !reveal && (
          <span className="row small" role="group" aria-label="Confidence">
            <span className="muted">Confidence:</span>
            {([1, 2, 3] as const).map((c) => (
              <button key={c} className="btn small" aria-pressed={r.confidence === c} onClick={() => act((x, t) => E.setConfidence(x, r.confidence === c ? undefined : c, t))}>{['Low', 'Med', 'High'][c - 1]}</button>
            ))}
          </span>
        )}
      </div>
      <div className="exam-body">
        <main className="exam-main" id="question" ref={mainRef} tabIndex={-1} aria-label={`Question ${s.currentItem + 1}`}>
          <QuestionView
            q={q} r={r} order={s.optionOrder[q.id] ?? q.options.map((o) => o.id)} number={s.currentItem + 1} total={block.itemIds.length} reveal={reveal}
            readOnly={reveal && s.profile.revealAfterItem}
            onSelect={(id) => act((x, t) => E.selectOption(x, id, t))}
            onStrike={(id) => act((x, t) => E.toggleStrike(x, id, t))}
            onText={(text) => act((x, t) => E.setText(x, text, t))}
          />
          {s.profile.revealAfterItem && !reveal && (
            <div style={{ maxWidth: 'var(--exam-reading-width)', margin: '0.75rem auto 0' }}>
              <button className={`btn ${quiz ? 'teal' : 'primary'}`} disabled={!quiz && !r.selected.length && !r.text?.trim()} onClick={() => act(E.reveal)}>{quiz && !r.selected.length && !r.text?.trim() ? 'Show answer' : 'Check answer'}</button>
            </div>
          )}
        </main>
        {panel === 'nav' && (
          <aside className="side-panel" aria-label="Question navigator">
            <h2>Navigator <button className="btn small quiet" onClick={() => setPanel('none')} aria-label="Close navigator">✕</button></h2>
            <div className="nav-grid">
              {sum.items.map((it) => (
                <button key={it.qid} className={`nav-cell${it.answered ? ' answered' : ''}${it.number - 1 === s.currentItem ? ' current' : ''}`}
                  aria-current={it.number - 1 === s.currentItem ? 'true' : undefined}
                  aria-label={`Item ${it.number}, ${it.answered ? 'answered' : 'unanswered'}${it.marked ? ', marked' : ''}`}
                  onClick={() => act((x, t) => E.goTo(x, it.number - 1, t))}>
                  {it.number}{it.marked && <span className="flag" aria-hidden="true">⚑</span>}
                </button>
              ))}
            </div>
            <div className="legend"><span>▭ unanswered</span><span style={{ background: 'var(--exam-accent-soft)' }}>▭ answered</span><span>⚑ marked</span></div>
          </aside>
        )}
        {panel === 'notes' && (
          <aside className="side-panel" aria-label="Notes for this item">
            <h2>Notes <button className="btn small quiet" onClick={() => setPanel('none')} aria-label="Close notes">✕</button></h2>
            <textarea aria-label={`Notes for item ${s.currentItem + 1}`} value={r.note} onChange={(e) => act((x, t) => E.setNote(x, e.target.value, t))} />
            <p className="small muted">Notes are saved per item on this device. Luminate practice feature.</p>
          </aside>
        )}
      </div>
      <nav className="exam-footer" aria-label="Item navigation">
        <button className="btn" onClick={() => act(E.prev)} disabled={s.currentItem === 0}>Previous</button>
        <div className="center">
          {quiz ? <span className="small muted" aria-live="polite">{reveal ? (r.timedOut ? "Time's up" : 'Answered') : 'Choose an answer'} · {sum.items.filter((i) => i.answered).length}/{sum.total} done</span>
            : <button className="btn" onClick={() => act(E.openReview)}>Review block</button>}
        </div>
        {quiz
          ? isLast
            ? <button className="btn teal" disabled={!reveal} onClick={() => act((x, t) => E.sealBlock(x, t, 'submitted'))}>Finish quiz</button>
            : <button className="btn teal" disabled={!reveal} onClick={() => act(E.next)}>Next question</button>
          : isLast ? <button className="btn primary" onClick={() => act(E.openReview)}>Review &amp; end</button>
            : <button className="btn primary" onClick={() => act(E.next)}>Next</button>}
      </nav>
      {endSessionModal}{settingsModal}
    </div>
  );
}

function ExamSettings({ onClose, onEndSession }: { onClose: () => void; onEndSession: () => void }) {
  const { settings, saveSettings } = useStore();
  return (
    <Modal title="Settings" onClose={onClose}>
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        <label className="field"><span>Text size ({Math.round(settings.textScale * 100)}%)</span>
          <input type="range" min={0.875} max={2} step={0.125} value={settings.textScale} onChange={(e) => saveSettings({ textScale: +e.target.value })} />
        </label>
        <label className="field"><span>Theme</span>
          <select value={settings.theme} onChange={(e) => saveSettings({ theme: e.target.value as 'system' })}>
            <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </label>
        <p className="small muted">Your answers and position are kept while settings are open.</p>
        <div className="row"><button className="btn quiet danger" onClick={onEndSession}>End session…</button><span className="spacer" /><button className="btn primary" onClick={onClose}>Done</button></div>
      </div>
    </Modal>
  );
}
