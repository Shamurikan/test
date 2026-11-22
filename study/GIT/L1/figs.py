"""Generate inline SVG figures and assemble summary.html from summary_src.html."""
import math, sys

def y(mv): return round(10 + (-mv) * 1.2, 1)  # 0 mV -> 10, -70 -> 94

def wave():
    X0, X1, X2, X3 = 36, 116, 214, 296
    sm = lambda t: t * t * (3 - 2 * t)
    def base(x):
        if x <= X1: return -50
        if x <= X2: return -50 + 8 * sm(min(1, (x - X1) / 14))
        return -42 - 22 * sm(min(1, (x - X2) / 16))
    def amp(x):
        if x <= X2: return 5 if x <= X1 else 5 + 1.5 * sm(min(1, (x - X1) / 14))
        return 6.5 - 3.5 * sm(min(1, (x - X2) / 16))
    P = 26
    pts = [(x, base(x) + amp(x) * math.sin((x - X0) / P * 2 * math.pi)) for x in [X0 + i * 0.75 for i in range(int((X3 - X0) / 0.75) + 1)]]
    d = 'M' + ' L'.join(f'{x:.2f} {y(v)}' for x, v in pts)
    # spikes at slow-wave peaks in the depolarised segment (peaks where sin=1)
    sp = ''
    k = 0
    while True:
        px = X0 + P * (k + 0.25); k += 1
        if px > X2 - 4: break
        if px < X1 + 16: continue
        n = 2 if px < X1 + 30 else 3
        for j in range(n):
            xx = px - (n - 1) * 1.6 + j * 3.2
            sp += f'M{xx-0.8:.1f} {y(-38.5)}L{xx:.1f} {y(-4)}L{xx+0.8:.1f} {y(-38.5)}'
    ax = ''.join(f'<line x1="32" x2="35" y1="{y(v)}" y2="{y(v)}" stroke="#231F20" stroke-width=".5"/><text x="30" y="{y(v)+2}" text-anchor="end">{("−" if v else "")+str(abs(v))}</text>' for v in (0, -20, -40, -60))
    T = 'font-family="Museo,MP,Sym" font-size="6.6" fill="#231F20"'
    return f'''<svg viewBox="0 0 300 128" width="300pt" height="128pt" {T}>
<line x1="35" y1="6" x2="35" y2="98" stroke="#231F20" stroke-width=".6"/>{ax}
<text transform="translate(9 52) rotate(-90)" text-anchor="middle">mV</text>
<line x1="35" x2="296" y1="{y(-40)}" y2="{y(-40)}" stroke="#B62234" stroke-width=".6" stroke-dasharray="2 1.6"/>
<text x="296" y="{y(-40)-2}" text-anchor="end" fill="#B62234">spike threshold −40</text>
<rect x="116" y="5" width="98" height="93" fill="#E0F0F3" opacity=".55"/>
<path d="{d}" fill="none" stroke="#254F66" stroke-width="1.1" stroke-linejoin="round"/>
<path d="{sp}" fill="none" stroke="#B62234" stroke-width=".8" stroke-linejoin="round"/>
<text x="165" y="{y(-1)}" text-anchor="middle" fill="#B62234" font-weight="700">Spikes (APs) → contraction</text>
<text x="76" y="{y(-36)}" text-anchor="middle" font-weight="700" fill="#194160">Slow waves</text>
<text x="76" y="{y(-29)}" text-anchor="middle">(5–15 mV, no contraction)</text>
<line x1="35" x2="296" y1="100" y2="100" stroke="#231F20" stroke-width=".6"/>
<text x="76" y="109" text-anchor="middle" font-weight="700" fill="#194160">Resting</text>
<text x="76" y="117" text-anchor="middle">RMP −50 to −60 mV</text>
<text x="165" y="109" text-anchor="middle" font-weight="700" fill="#194160">Depolarize (↑ excitable)</text>
<text x="165" y="117" text-anchor="middle">stretch · ACh (parasympathetic)</text>
<text x="165" y="125" text-anchor="middle">specific GI hormones</text>
<text x="255" y="109" text-anchor="middle" font-weight="700" fill="#194160">Hyperpolarize (↓ excitable)</text>
<text x="255" y="117" text-anchor="middle">norepinephrine · epinephrine</text>
<text x="255" y="125" text-anchor="middle">sympathetic stimulation</text>
</svg>'''

src, out = sys.argv[1:3]
s = open(src).read().replace('{{WAVE}}', wave())
open(out, 'w').write(s)
print('ok', out)
