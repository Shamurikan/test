import base64, html, re, sys
sys.path.insert(0, '.')
from data import GLOSSARY, OBJECTIVES, SBA, SHORT
s = open('reading_src.html').read()
used = set()
def term(m):
    k, txt = m.group(1), m.group(2)
    name, d = GLOSSARY[k]; used.add(k)
    return f'<button type="button" class="term" data-name="{html.escape(name)}" data-def="{html.escape(d)}">{txt}</button>'
s = re.sub(r'\{\{t:(\w+)\|([^}]*)\}\}', term, s)
for k in ('cam', 'segment'):
    b = base64.b64encode(open(f'{k}.jpg', 'rb').read()).decode()
    s = s.replace('{{IMG:%s}}' % k, 'data:image/jpeg;base64,' + b)
lv = {1: 'Foundational', 2: 'Applied'}
q = []
for (qid, ob, l, diff, stem, opts, key, src) in SBA:
    o = ''.join(f'<button type="button" class="opt"><span class="L">{"ABCDE"[i]}</span><span>{t}<span class="why-o" hidden>{w}</span></span></button>' for i, (t, w) in enumerate(opts))
    q.append(f'<article class="panel q" data-key="{key}"><div class="qh"><span class="qid">{qid}</span><span class="qtag">{ob}</span><span class="qtag">{lv[l]}</span><span class="micro">source {src} · difficulty (estimate): {diff}</span></div><p class="qstem">{stem}</p><div class="opts">{o}</div></article>')
s = s.replace('{{QUIZ}}', '\n'.join(q))
sh = []
for (sid, ob, l, prompt, model, rubric, src) in SHORT:
    sh.append(f'<article class="panel q"><div class="qh"><span class="qid">{sid}</span><span class="qtag">{ob}</span><span class="qtag">Short answer</span><span class="micro">source {src}</span></div><p class="qstem">{prompt}</p><label class="micro" for="{sid}-a">Your answer (stays on this device only while the page is open)</label><textarea id="{sid}-a"></textarea><details class="sa-box"><summary>Model answer and marking guide</summary><p class="small" style="margin-top:6px">{model}</p><ul>' + ''.join(f'<li>{r}</li>' for r in rubric) + '</ul></details></article>')
s = s.replace('{{SHORT}}', '\n'.join(sh))
rows = ''.join(f'<tr><td class="cue">{GLOSSARY[k][0]}</td><td>{GLOSSARY[k][1]}</td></tr>' for k in sorted(GLOSSARY, key=lambda k: GLOSSARY[k][0].lower()))
s = s.replace('{{GLOSSARY}}', f'<div class="tscroll"><table><thead><tr><th>Term</th><th>Plain-language meaning</th></tr></thead><tbody>{rows}</tbody></table></div>')
orow = ''.join(f'<tr><td class="cue">{i}</td><td>{t}</td><td>{lv[l]}</td><td>§{sec}</td></tr>' for i, t, l, sec in OBJECTIVES)
s = s.replace('{{OBJTABLE}}', f'<div class="stack" style="gap:8px"><h3>Learning objectives (derived from the lecture\'s stated objectives)</h3><div class="tscroll"><table><thead><tr><th>ID</th><th>Objective</th><th>Level</th><th>Section</th></tr></thead><tbody>{orow}</tbody></table></div></div>')
cov = []
for i, t, l, sec in OBJECTIVES:
    n_s = sum(1 for x in SBA if x[1] == i); n_a = sum(1 for x in SHORT if x[1] == i)
    cov.append(f'<tr><td class="cue">{i}</td><td>{n_s}</td><td>{n_a}</td><td>{lv[l]}</td></tr>')
s = s.replace('{{BLUEPRINT}}', f'<div class="stack" style="gap:8px"><h3>Blueprint and coverage</h3><div class="tscroll"><table><thead><tr><th>Objective</th><th>SBA items</th><th>Short answer</th><th>Level tested</th></tr></thead><tbody>{"".join(cov)}</tbody></table></div><p class="micro">Every objective has at least one item; O5 (electrical rhythm) carries three because the lecture marks it Important and asks it as an SAQ.</p></div>')
assert '{{' not in s, re.findall(r'\{\{[^}]*\}\}', s)[:5]
open('reading.html', 'w').write(s)
unused = set(GLOSSARY) - used
print('ok', len(s)//1024, 'KB; terms used', len(used), 'unused:', sorted(unused))
