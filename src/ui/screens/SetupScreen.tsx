import { useEffect, useMemo, useState } from 'react';
import { db } from '../../data/db';
import * as E from '../../domain/exam/engine';
import { PROFILES, QUIZ_SECONDS, getProfile } from '../../domain/exam/profiles';
import type { CanonicalQuestion } from '../../domain/questions/types';
import { navigate, useStore } from '../store';

const TYPE_LABEL: Record<string, string> = {
  single_best_answer: 'Multiple choice (single best answer)',
  multiple_response: 'Multiple response',
  true_false: 'True / false',
  short_answer: 'Short answer (self-marked)',
};

export function SetupScreen({ preselected, profile: preProfile }: { preselected?: string[]; profile?: string }) {
  const { banks, active, setActive } = useStore();
  const [bankIds, setBankIds] = useState<Set<string>>(new Set(preselected ?? []));
  const [profileId, setProfileId] = useState(preProfile && getProfile(preProfile) ? preProfile : PROFILES[0].id);
  const [count, setCount] = useState(0);
  const [useAll, setUseAll] = useState(true); // default: every available question; the number can be changed later
  const [types, setTypes] = useState<Set<string> | null>(null); // null = all types
  const [seconds, setSeconds] = useState(QUIZ_SECONDS);
  const [minutes, setMinutes] = useState(60);
  const [order, setOrder] = useState<'random' | 'source'>('random');
  const [shuffleOpts, setShuffleOpts] = useState(true);
  const [unseenFirst, setUnseenFirst] = useState(true);
  const [topics, setTopics] = useState<Set<string>>(new Set());
  const [pool, setPool] = useState<CanonicalQuestion[]>([]);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const profile = getProfile(profileId)!;

  useEffect(() => { if (preselected) setBankIds(new Set(preselected)); }, [preselected?.join(',')]);
  useEffect(() => { if (preProfile && getProfile(preProfile)) pickProfile(preProfile); }, [preProfile]);
  const pickProfile = (id: string) => { setProfileId(id); };
  useEffect(() => {
    db.questions.where('bankId').anyOf([...bankIds]).filter((q) => q.readiness === 'ready').toArray().then((qs) => {
      // Keep the order of the source files: banks as listed, then each question's position in its file.
      const rank = new Map(banks.map((b, i) => [b.id, i]));
      setPool(qs.sort((a, b) => (rank.get(a.bankId) ?? 0) - (rank.get(b.bankId) ?? 0) || (a.seq ?? 0) - (b.seq ?? 0)));
    });
  }, [bankIds, banks]);
  useEffect(() => {
    db.sessions.toArray().then((ss) => setSeen(new Set(ss.flatMap((s) => Object.entries(s.responses).filter(([, r]) => r.visits > 0).map(([id]) => id)))));
  }, []);

  const allTopics = useMemo(() => [...new Set(pool.map((q) => q.topic ?? 'Unspecified'))].sort(), [pool]);
  const typeCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const q of pool) m.set(q.type, (m.get(q.type) ?? 0) + 1);
    return m;
  }, [pool]);
  const typeOn = (t: string) => !types || types.has(t);
  const eligible = pool.filter((q) => (!topics.size || topics.has(q.topic ?? 'Unspecified')) && typeOn(q.type));
  const maxCount = eligible.length;
  const effective = useAll ? maxCount : Math.min(Math.max(1, count), maxCount);

  const start = async () => {
    setError(null);
    try {
      let candidates = eligible;
      if (unseenFirst) {
        const rand = E.rng(Date.now() & 0xffff);
        const tag = (q: CanonicalQuestion) => (seen.has(q.id) ? 1 : 0) + rand() * 0.5;
        candidates = [...eligible].sort((a, b) => tag(a) - tag(b));
      }
      const p = profile.id === 'custom-timed' ? { ...profile, minutesPerBlock: minutes || null, itemsPerBlock: Math.max(1, effective) }
        : profile.id === 'quiz-2min' ? { ...profile, secondsPerQuestion: Math.max(10, seconds || QUIZ_SECONDS) }
        : profile;
      const s = E.buildSession(candidates, p, {
        id: `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        count: effective,
        order: unseenFirst ? 'source' : order,
        shuffleOptions: shuffleOpts,
        seed: Math.floor(Math.random() * 2 ** 31),
        now: Date.now(),
      });
      if (unseenFirst && order === 'random') {
        // Shuffle within the chosen set so unseen-first does not imply fixed order.
        const rand = E.rng(Date.now());
        for (const b of s.blocks) for (let i = b.itemIds.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b.itemIds[i], b.itemIds[j]] = [b.itemIds[j], b.itemIds[i]]; }
      }
      if (active) await db.sessions.put(E.endSession(active, Date.now()));
      await setActive(s);
      navigate({ name: 'exam' });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <main className="page" id="main">
      <h1>New session</h1>
      {active && <p className="banner warn">You have an unfinished session. Starting a new one will end it and keep its answers in Reports. <a href="#/exam">Resume it instead</a>.</p>}
      <div className="grid-2">
        <section className="panel" aria-labelledby="src">
          <h2 id="src" style={{ marginTop: 0 }}>Source</h2>
          {banks.length === 0 && <p>No banks imported. <a href="#/library">Import one first</a>.</p>}
          <fieldset style={{ border: 0, padding: 0, margin: 0, maxHeight: 320, overflow: 'auto' }}>
            <legend className="sr-only">Question banks</legend>
            {banks.map((b) => (
              <label className="check" key={b.id}>
                <input type="checkbox" checked={bankIds.has(b.id)} onChange={(e) => setBankIds((prev) => { const n = new Set(prev); if (e.target.checked) n.add(b.id); else n.delete(b.id); return n; })} />
                <span>{b.title} <span className="muted small">— {b.folderPath || 'top level'} · {b.readyCount} ready</span></span>
              </label>
            ))}
          </fieldset>
          {allTopics.length > 1 && (
            <details style={{ marginTop: '0.5rem' }}>
              <summary>Filter by topic ({topics.size || 'all'})</summary>
              {allTopics.map((t) => (
                <label className="check" key={t}><input type="checkbox" checked={topics.has(t)} onChange={(e) => setTopics((prev) => { const n = new Set(prev); if (e.target.checked) n.add(t); else n.delete(t); return n; })} />{t}</label>
              ))}
            </details>
          )}
          {typeCounts.size > 0 && (
            <fieldset className="type-filter">
              <legend className="label">Question types</legend>
              {[...typeCounts.entries()].map(([t, n]) => (
                <label className="check" key={t}>
                  <input type="checkbox" checked={typeOn(t)} onChange={(e) => setTypes((prev) => {
                    const n2 = new Set(prev ?? typeCounts.keys());
                    if (e.target.checked) n2.add(t); else n2.delete(t);
                    return n2.size === typeCounts.size ? null : n2;
                  })} />
                  {TYPE_LABEL[t] ?? t} <span className="muted small">({n})</span>
                </label>
              ))}
            </fieldset>
          )}
          <p className="small muted">Only study-ready items with a verified key or a written-answer model are used. Items needing review stay in each bank’s review queue.</p>
        </section>

        <section className="panel" aria-labelledby="prof">
          <h2 id="prof" style={{ marginTop: 0 }}>Session</h2>
          <div className="mode-switch" role="group" aria-label="Session type">
            <button type="button" className="btn accent-outline" aria-pressed={profileId === 'quiz-2min'} onClick={() => pickProfile('quiz-2min')}>Quiz<small>2 min / question · instant answers</small></button>
            <button type="button" className="btn" aria-pressed={profile.mode === 'strict'} onClick={() => pickProfile('usmle-step1-style-block')}>Exam block<small>timed · answers at the end</small></button>
            <button type="button" className="btn" aria-pressed={profileId === 'study-tutor'} onClick={() => pickProfile('study-tutor')}>Study<small>untimed · instant answers</small></button>
          </div>
          <label className="field"><span>Profile</span>
            <select value={profileId} onChange={(e) => pickProfile(e.target.value)}>
              {PROFILES.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <p className="small muted">{profile.verification}</p>
          <label className="field"><span>Number of questions (available: {maxCount})</span>
            <input type="number" min={1} max={Math.max(1, maxCount)} value={effective || ''} onChange={(e) => { setUseAll(false); setCount(Math.max(1, +e.target.value || 1)); }} />
          </label>
          <label className="check"><input type="checkbox" checked={useAll} onChange={(e) => { setUseAll(e.target.checked); if (!e.target.checked) setCount(Math.min(maxCount, Math.max(1, effective))); }} />Use all available questions</label>
          {profile.id === 'quiz-2min' && (
            <label className="field"><span>Seconds per question (default {QUIZ_SECONDS} = 2 minutes)</span>
              <input type="number" min={10} max={1800} step={10} value={seconds} onChange={(e) => setSeconds(Math.max(0, +e.target.value || 0))} />
            </label>
          )}
          {profile.id === 'custom-timed' && (
            <label className="field"><span>Minutes for the block (0 = untimed)</span>
              <input type="number" min={0} max={600} value={minutes} onChange={(e) => setMinutes(Math.max(0, +e.target.value || 0))} />
            </label>
          )}
          <label className="field"><span>Order</span>
            <select value={order} onChange={(e) => setOrder(e.target.value as 'random')}>
              <option value="random">Random</option><option value="source">Source order</option>
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={unseenFirst} onChange={(e) => setUnseenFirst(e.target.checked)} />Prefer questions I have not seen</label>
          <label className="check"><input type="checkbox" checked={shuffleOpts} onChange={(e) => setShuffleOpts(e.target.checked)} />Shuffle answer options (skipped for items that refer to option letters)</label>
          <p className="small">
            {profile.minutesPerBlock || profile.id === 'custom-timed' || profile.id === 'quiz-2min' ? '' : 'Untimed. '}
            {effective > 0 && profile.id !== 'custom-timed' && profile.id !== 'quiz-2min' && profile.itemsPerBlock < 1000 && `${Math.ceil(effective / profile.itemsPerBlock)} block(s) of up to ${profile.itemsPerBlock} items${profile.minutesPerBlock ? `, ${profile.minutesPerBlock} min each` : ''}.`}
          </p>
          {error && <p className="banner error" role="alert">{error}</p>}
          <button className={`btn ${profile.id === 'quiz-2min' ? 'accent' : 'primary'}`} disabled={effective === 0} onClick={start}>{profile.id === 'quiz-2min' ? 'Create quiz' : 'Create session'}</button>
        </section>
      </div>
    </main>
  );
}
