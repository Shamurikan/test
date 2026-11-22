import json, re, sys
STAR='<svg class="st" viewBox="0 0 10 10"><path d="M5 .4l1.35 3.1 3.35.3-2.55 2.2.78 3.3L5 7.55 2.07 9.3l.78-3.3L.3 3.8l3.35-.3z" fill="#B62234"/></svg>'
src, specf, out = sys.argv[1:4]; spec = json.load(open(specf)); s = open(src).read()
h0 = s.index('<body>') + 6; t0 = s.rindex('</section>') + 10
head = s[:h0] if 'cover.css' in s[:h0] else s[:h0].replace('</head>', '<link rel="stylesheet" href="cover.css"></head>')
secs = re.findall(r'<section class="page[^"]*">.*?</section>', s[h0:t0], flags=re.S); toc = []
for label, key in spec['toc']:
    exact = key.startswith('<h2'); k = re.sub(r'^<h2[^>]*>', '', key).replace('</h2>', '')
    hit = next((x for x in secs if re.search(r'<h2[^>]*>\s*' + re.escape(k) + (r'\s*</h2>' if exact else ''), x)), None)
    if not hit: sys.exit(f'TOC key not found (h2 renamed?): {key}')
    toc.append((label, int(re.search(r'<div class="pn">(\d+)</div>', hit).group(1))))
toc.sort(key=lambda x: x[1])
rows = ''.join(f'<div class="kwr"><span class="tr">{STAR if st else ""}“{tr}”</span><span class="an">{an}</span></div>' for st, tr, an in spec['kw'])
tocs = ''.join(f'<div><span class="tri">▸</span><span>{l}</span><span class="pg">{pg}</span></div>' for l, pg in toc)
lbl = f'{spec["block"]} · {spec["lec"]}'; tight = ' style="letter-spacing:.1em"' if len(lbl) > 29 else ''
h1 = f' style="{spec["h1"]}"' if spec.get('h1') else ''
cover = (f'<section class="page odd cover"><div class="col"></div><div class="bandline"></div><div class="lbl"{tight}>{lbl}</div>'
         f'<h1{h1}>{spec["title"]}</h1><div class="kw"><div class="kwh"><span>Trigger</span><span>→ Answer</span></div>{rows}</div>'
         f'<div class="intro">{spec["intro"]}</div><div class="toc">{tocs}</div><div class="pnum">1</div></section>\n')
open(out, 'w').write(head + '\n' + cover + '\n'.join(secs) + s[t0:]); print('pages', len(secs) + 1, toc)
