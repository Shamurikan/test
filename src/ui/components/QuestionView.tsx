import type { CanonicalQuestion } from '../../domain/questions/types';
import type { ItemResponse } from '../../domain/exam/engine';
import { Rich, Media } from './Rich';
import { gradeObjective } from '../../domain/exam/scoring';

interface Props {
  q: CanonicalQuestion;
  r: ItemResponse;
  order: string[];
  number: number;
  total: number;
  reveal: boolean;
  readOnly?: boolean;
  onSelect?: (optionId: string) => void;
  onStrike?: (optionId: string) => void;
  onText?: (text: string) => void;
}

export function QuestionView({ q, r, order, number, total, reveal, readOnly, onSelect, onStrike, onText }: Props) {
  const opts = order.map((id) => q.options.find((o) => o.id === id)!).filter(Boolean);
  const key = new Set(q.answerKey.optionIds ?? []);
  const multi = q.type === 'multiple_response';
  const stemMedia = new Set(q.stem.filter((b) => b.kind === 'media').map((b) => (b.kind === 'media' ? b.assetRef : '')));
  return (
    <article className="question-card" aria-labelledby="qhead">
      <div className="qhead">
        <span id="qhead">Question {number} of {total}</span>
        {multi && <span>Select all that apply</span>}
      </div>
      {q.sharedContext && <div className="shared-context"><Rich content={q.sharedContext} /></div>}
      <Rich content={q.stem} />
      {q.mediaRefs.filter((m) => !stemMedia.has(m)).map((m) => <Media key={m} assetKey={m} />)}

      {opts.length > 0 && (
        <ul className="options" role={multi ? 'group' : 'radiogroup'} aria-label="Answer choices">
          {opts.map((o, i) => {
            const selected = r.selected.includes(o.id);
            const struck = r.struck.includes(o.id);
            const verdict = reveal && q.answerKey.verified ? (key.has(o.id) ? 'correct' : selected ? 'incorrect' : '') : '';
            const letter = /^[A-Z]$/i.test(o.label) ? o.label.toUpperCase() : String.fromCharCode(65 + i);
            return (
              <li key={o.id} className={`option${selected ? ' selected' : ''}${struck ? ' struck' : ''}${verdict ? ' ' + verdict : ''}`}>
                <button
                  type="button"
                  className="choose"
                  role={multi ? 'checkbox' : 'radio'}
                  aria-checked={selected}
                  disabled={readOnly}
                  onClick={() => onSelect?.(o.id)}
                  data-option={letter}
                >
                  <span className="letter" aria-hidden="true">{letter}</span>
                  <span className="otext"><span className="sr-only">{letter}. </span><Rich content={o.content} />{struck && <span className="sr-only"> (struck out)</span>}</span>
                </button>
                {verdict && <span className="verdict">{verdict === 'correct' ? 'Correct answer' : 'Your answer'}</span>}
                {!readOnly && onStrike && (
                  <button type="button" className="strike" aria-pressed={struck} aria-label={`${struck ? 'Restore' : 'Strike out'} option ${letter}`} title="Strike out (does not change your answer)" onClick={() => onStrike(o.id)}>
                    <span aria-hidden="true" className={struck ? '' : 'strike-glyph'}>{struck ? 'undo' : 'abc'}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {q.type === 'short_answer' && (
        <label className="field" style={{ marginTop: '1rem' }}>
          <span>Your written answer</span>
          <textarea value={r.text ?? ''} readOnly={readOnly} onChange={(e) => onText?.(e.target.value)} />
        </label>
      )}

      {reveal && (
        <section className="feedback" aria-label="Answer and explanation" aria-live="polite">
          {(() => {
            const o = gradeObjective(q, r);
            if (r.timedOut) return <p className="verdict-banner v-time">⏱ Time&apos;s up{r.selected.length ? '' : ' — no answer was given'}.</p>;
            if (o === 'correct') return <p className="verdict-banner v-ok">✓ Correct</p>;
            if (o === 'incorrect') return <p className="verdict-banner v-bad">✗ Incorrect</p>;
            if (o === 'unanswered' && q.type !== 'short_answer') return <p className="verdict-banner v-time">Not answered</p>;
            return null;
          })()}
          {!q.answerKey.verified && <p className="banner warn">This item has no verified answer key and is not auto-graded.</p>}
          {q.type === 'short_answer' && q.answerKey.modelAnswer && (<><h3>Model answer</h3><Rich content={q.answerKey.modelAnswer} /></>)}
          {q.explanation && (<><h3>Explanation</h3><Rich content={q.explanation} /></>)}
          <p className="small muted">
            {q.sourceLocator && <>Source: {[q.sourceLocator.filename, q.sourceLocator.page && `p. ${q.sourceLocator.page}`, q.sourceLocator.questionLabel].filter(Boolean).join(' · ')} · </>}
            Provenance: {q.provenance}{q.topic && <> · Topic: {q.topic}</>}
          </p>
        </section>
      )}
    </article>
  );
}
