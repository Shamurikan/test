/** Luminate crescent mark (Lune identity): a dark disc with an offset, finely lined lit disc. Uses currentColor so it works in light and dark. */
const LINES = Array.from({ length: 33 }, (_, i) => 8 + i * 5);

export function Mark({ size = 28, title }: { size?: number; title?: string }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false" className="mark">
      <defs>
        <clipPath id="mark-outer"><circle cx="100" cy="100" r="82" /></clipPath>
        <clipPath id="mark-lit"><circle cx="128" cy="84" r="66" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="82" fill="currentColor" />
      <g clipPath="url(#mark-outer)">
        <circle cx="128" cy="84" r="66" fill="var(--ground)" />
        <g clipPath="url(#mark-lit)">
          {LINES.map((y) => <rect key={y} x="40" y={y} width="160" height="2.1" fill="currentColor" />)}
        </g>
      </g>
    </svg>
  );
}
