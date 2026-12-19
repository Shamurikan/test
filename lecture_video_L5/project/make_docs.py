import math
import json,csv,sys,re
sys.path.insert(0,'.')
from script_data import SCENES
from textproc import display
T=json.load(open('web/timeline.json')); D='../deliverables/'
PAGES={'s01':'1','s02':'2','s03':'3','s04':'3','s05':'3','s06':'3','s07':'3','s08':'3','s09':'8','s10':'7','s11':'8','s12':'5','s13':'5','s14':'6','s15':'6','s16':'4','s17':'9','s18':'12','s19':'13'}
def ts(x,vtt=False):
    h=int(x//3600);m=int(x%3600//60);s=x%60
    return f"{h:02d}:{m:02d}:{s:06.3f}".replace('.',',' if not vtt else '.')
# captions pages (same logic as renderer: <=96 chars, time proportional to length)
caps=[]
for c in T['chunks']:
    cap=c['cap'];words=cap.split(' ');L=len(cap);n=max(1,math.ceil(L/90));parts=[];cur='';used=0
    if n==1: parts=[cap]
    else:
        for w in words:
            nx=(cur+' '+w).strip();tgt=L*(len(parts)+1)/n
            if len(parts)<n-1 and used+len(nx)>tgt and cur:
                if abs(used+len(cur)-tgt)<abs(used+len(nx)-tgt): parts.append(cur);used+=len(cur)+1;cur=w
                else: parts.append(nx);used+=len(nx)+1;cur=''
            else: cur=nx
        if cur: parts.append(cur)
    tot=sum(len(p) for p in parts) or 1;t=c['t0']
    for p in parts:
        d=(c['t1']-c['t0'])*len(p)/tot;caps.append((t,t+d,p));t+=d
open(D+'subtitles_en.srt','w').write("\n".join(f"{i+1}\n{ts(a)} --> {ts(b)}\n{p}\n" for i,(a,b,p) in enumerate(caps)))
open(D+'subtitles_en.vtt','w').write("WEBVTT\n\n"+"\n".join(f"{ts(a,1)} --> {ts(b,1)}\n{p}\n" for a,b,p in caps))
# transcript
out=["# Transcript / teaching script — Lecture 5: Introduction to Pluripotent Stem Cells\n","Spoken forms (e.g. 'Oct three four') are in `pronunciation_guide.md`; text below is the written form.\n"]
sc={s['id']:s for s in T['scenes']}
for sid,ch,title,lines in SCENES:
    s=sc[sid];m=int(s['t0']//60);sec=int(s['t0']%60)
    out.append(f"\n## [{m:02d}:{sec:02d}] {ch} — {title}  (lecture p. {PAGES[sid]})\n")
    for l in lines: out.append(display(l.replace('¶','').replace('§',''))+"\n")
open(D+'transcript.md','w').write("\n".join(out))
# coverage + storyboard + evidence ledger
rows=[];cov=["# Lecture coverage map\n","| Scene | Time | Chapter / topic | Lecture page(s) | Visual |","|---|---|---|---|---|"]
VIS={'s03':'Glossy 3D cell dividing (self-renewal) and giving rise to endoderm / mesoderm / ectoderm cells, labelled','s04':'Membrane receptors + 3D seesaw: self-renewal vs differentiation','s05':'Holographic body with niche points; bone-marrow micro-scene','s06':'Zygote → morula → blastocyst cutaway (trophoblast, blastocoel, ICM)','s07':'Potency tree of 3D cells (toti/pluri/multi/oligo/unipotent)','s08':'Three pedestals: embryo, fetal/adult tissue, reprogrammed cells','s09':'ICM → culture dish with feeder layer → replating','s10':'Lecture micrographs as glowing plates + 3D teratoma','s11':'Five challenge vignettes (3D)','s12':'Three cloning stations (molecular, reproductive, therapeutic)','s13':'SCNT sequence: enucleation, transfer, blastocyst, Dolly','s14':'Fibroblast reprogrammed by 4 factors into iPS colony; Nobel medal','s15':'Mouse sickle-cell correction, healthy vs sickle RBCs, neuron disease modelling','s16':'Curved timeline path with 10 events 1981–2026','s17':'Hex tissue sheet being repaired; four obstacle labels','s18':'Four MCQ hero models, option panel, correct answer highlighted','s19':'Orbiting motifs recap'}
BEYOND=[('s04','Clinical gloss: too much self-renewal → tumours; too much differentiation → ageing (this IS on the slide, p.3)',False),
 ('s06','Embryology gloss on totipotent/pluripotent stage timings (explanatory, standard textbook)',True),
 ('s11','Teratomas are clinically germ-cell tumours (ovarian dermoid, sacrococcygeal teratoma)',True),
 ('s13','Dolly: nuclear DNA = sheep A; mitochondrial DNA from the egg donor (sheep B)',True),
 ('s14','Retroviral integration and c-Myc oncogenicity explain why delivery methods were improved',True),
 ('s15','Disease modelling / patient-specific lines as research use (explanatory)',True),
 ('s16','Lecture lists Thomson hESC as 1995 (p.8) and 1998 (p.4); 1998 is human hESC, 1995 was rhesus ESCs. Narration uses 1998 and flags nothing silently',True),
 ('s16','2026: Japan conditional, time-limited approvals of first iPSC products (Parkinson’s; cardiomyocyte sheets). Exact dates differ across sources, so narration says "early 2026"',True)]
sb=[]
for sid,ch,title,lines in SCENES:
    s=sc[sid];cov.append(f"| {sid} | {int(s['t0']//60):02d}:{int(s['t0']%60):02d}–{int(s['t1']//60):02d}:{int(s['t1']%60):02d} | {ch}: {title} | {PAGES[sid]} | {VIS.get(sid,'Title / road map')} |")
    sb.append({'scene':sid,'chapter':ch,'title':title,'start':s['t0'],'end':s['t1'],'lecture_pages':PAGES[sid],'visual':VIS.get(sid,'Title / road map'),'narration_lines':len(lines)})
    for i,l in enumerate(lines):
        rows.append([sid,i+1,PAGES[sid],'slide-derived',display(l.replace('¶','').replace('§',''))])
for sid,txt,flag in BEYOND: rows.append([sid,'-','-','BEYOND SLIDES' if flag else 'slide-derived',txt])
with open(D+'evidence_ledger.csv','w',newline='') as f:
    w=csv.writer(f);w.writerow(['scene','line','lecture_page','source_type','claim_or_note']);w.writerows(rows)
open(D+'coverage_map.md','w').write("\n".join(cov)+"\n\nLecture p.1 (cover/colour index), p.10 and p.11 ('Pictures from slides') and p.14 (credits) contain no teaching claims; p.7 and p.11 micrographs are reused as figures. Page numbers per scene were assigned by reading the extracted PDF text; they are scene-level, not line-level.\n")
json.dump(sb,open(D+'storyboard.json','w'),indent=1,ensure_ascii=False)
print(len(caps),'caption pages')
