import { useEffect, useState } from 'react';
import type { RichContent } from '../../domain/questions/types';
import { db } from '../../data/db';

/** Renders canonical rich content as React elements. Never uses innerHTML. */
export function Rich({ content, className = 'rich' }: { content?: RichContent; className?: string }) {
  if (!content?.length) return null;
  return (
    <div className={className}>
      {content.map((b, i) => {
        switch (b.kind) {
          case 'paragraph':
            return b.emphasis === 'bold' ? <p key={i}><strong>{b.text}</strong></p> : b.emphasis === 'italic' ? <p key={i}><em>{b.text}</em></p> : <p key={i}>{b.text}</p>;
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return <L key={i}>{b.items.map((it, j) => <li key={j}>{it}</li>)}</L>;
          }
          case 'table':
            return (
              <table key={i}>
                {b.caption && <caption>{b.caption}</caption>}
                {b.header && <thead><tr>{b.header.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr></thead>}
                <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
              </table>
            );
          case 'media':
            return <Media key={i} assetKey={b.assetRef} alt={b.alt} caption={b.caption} />;
        }
      })}
    </div>
  );
}

function useAsset(key: string) {
  const [state, setState] = useState<{ url?: string; mime?: string; missing?: boolean }>({});
  useEffect(() => {
    let url: string | undefined;
    let cancelled = false;
    db.media.get(key).then((m) => {
      if (cancelled) return;
      if (!m) return setState({ missing: true });
      url = URL.createObjectURL(m.blob);
      setState({ url, mime: m.mimeType });
    }).catch(() => !cancelled && setState({ missing: true }));
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [key]);
  return state;
}

/** Image/audio exhibit. Image tools (zoom, contrast, invert) apply to this image only. */
export function Media({ assetKey, alt, caption }: { assetKey: string; alt?: string; caption?: string }) {
  const a = useAsset(assetKey);
  const [zoom, setZoom] = useState(1);
  const [contrast, setContrast] = useState(1);
  const [invert, setInvert] = useState(false);
  if (a.missing) return <div className="banner warn" role="note">Media unavailable: {assetKey.split('::').pop()}</div>;
  if (!a.url) return <div className="muted small">Loading media…</div>;
  if (a.mime === 'application/json') return <TableExhibit url={a.url} caption={caption ?? alt} />;
  if (a.mime?.startsWith('audio/')) {
    return (
      <figure className="media-figure">
        <audio controls preload="metadata" src={a.url} aria-label={alt ?? 'Audio exhibit'} />
        {caption && <figcaption className="small muted">{caption}</figcaption>}
      </figure>
    );
  }
  if (a.mime?.startsWith('video/')) {
    return <figure className="media-figure"><video controls preload="metadata" src={a.url} style={{ maxWidth: '100%' }} aria-label={alt ?? 'Video exhibit'} /></figure>;
  }
  return (
    <figure className="media-figure">
      <div className="img-wrap">
        <img
          src={a.url}
          alt={alt ?? 'Question exhibit'}
          style={{ width: zoom === 1 ? undefined : `${zoom * 100}%`, maxWidth: zoom === 1 ? '100%' : 'none', filter: `contrast(${contrast})${invert ? ' invert(1)' : ''}` }}
        />
      </div>
      {caption && <figcaption className="small muted">{caption}</figcaption>}
      <div className="media-tools" role="group" aria-label="Image tools">
        <button type="button" className="btn small" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} aria-label="Zoom out">−</button>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
        <button type="button" className="btn small" onClick={() => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)))} aria-label="Zoom in">+</button>
        <label className="row small">Contrast
          <input type="range" min={0.5} max={2} step={0.1} value={contrast} onChange={(e) => setContrast(+e.target.value)} aria-label="Image contrast" />
        </label>
        <button type="button" className="btn small" aria-pressed={invert} onClick={() => setInvert((v) => !v)}>Invert</button>
        <button type="button" className="btn small" onClick={() => { setZoom(1); setContrast(1); setInvert(false); }}>Reset</button>
      </div>
    </figure>
  );
}

/** Table exhibit from a .qbank bundle: JSON {columns: string[], rows: string[][]}, rendered as plain text cells (never HTML). */
function TableExhibit({ url, caption }: { url: string; caption?: string }) {
  const [t, setT] = useState<{ columns: string[]; rows: string[][] } | 'bad' | null>(null);
  useEffect(() => {
    let off = false;
    fetch(url).then((r) => r.json()).then((j) => {
      if (off) return;
      const ok = j && Array.isArray(j.columns) && Array.isArray(j.rows);
      setT(ok ? { columns: j.columns.map(String), rows: j.rows.map((r: unknown[]) => r.map(String)) } : 'bad');
    }).catch(() => !off && setT('bad'));
    return () => { off = true; };
  }, [url]);
  if (!t) return <div className="muted small">Loading table…</div>;
  if (t === 'bad') return <div className="banner warn" role="note">Table exhibit could not be read.</div>;
  return (
    <figure className="media-figure">
      <div className="table-wrap">
        <table className="exhibit-table">
          {caption && <caption className="small muted">{caption}</caption>}
          <thead><tr>{t.columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
          <tbody>{t.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  );
}
