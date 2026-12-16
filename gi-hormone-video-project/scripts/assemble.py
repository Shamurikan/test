"""Overlay text (Pillow) + encode each segment + concat + SRT. Usage: assemble.py <frames_dir> [fps]"""
import json, math, os, pathlib, re, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
root=pathlib.Path(__file__).resolve().parent.parent
frames=pathlib.Path(sys.argv[1]); FPS=int(sys.argv[2]) if len(sys.argv)>2 else 15
S=json.load(open(root/"02_content/segments.json")); D=json.load(open(root/"06_audio/durations.json"))
LEAD,TAIL=0.5,0.7
ov=root/"08_edit/overlays"; ov.mkdir(parents=True,exist_ok=True); seg_out=root/"08_edit/segments"; seg_out.mkdir(exist_ok=True)
def font(sz,bold=False):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"%("-Bold" if bold else ""),"/usr/share/fonts/truetype/liberation/LiberationSans-%s.ttf"%("Bold" if bold else "Regular")):
        if pathlib.Path(p).exists(): return ImageFont.truetype(p,sz)
    return ImageFont.load_default()
TAGC={"E":(255,200,40),"G":(150,230,60),"P":(90,140,255),"N":(170,120,255),"X":(255,120,120),"S":(120,220,220),"I":(200,200,200)}
def make_overlay(seg,k,path):
    im=Image.new("RGBA",(1920,1080),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle([0,0,1920,110],fill=(8,12,24,215)); c=TAGC[seg["tag"]]
    d.rounded_rectangle([40,18,40+11*len(seg["tag_text"])+36,56],10,fill=c+(255,)); d.text((58,23),seg["tag_text"],font=font(20,True),fill=(10,10,20))
    d.text((40,60),seg["title"],font=font(40,True),fill=(255,255,255))
    if k>0:
        b=seg["bullets"][:k]; h=70+len(b)*46
        d.rectangle([0,1080-h-30,1920,1080],fill=(8,12,24,225))
        y=1080-h-10
        for i,(t,txt) in enumerate(b):
            d.ellipse([60,y+18+i*46,76,y+34+i*46],fill=c+(255,)); d.text((95,y+8+i*46),txt,font=font(32,i==len(b)-1),fill=(255,255,255) if i==len(b)-1 else (190,200,215))
    im.save(path)
def sentences(t): return [x.strip() for x in re.split(r"(?<=[.!?])\s+",t) if x.strip()]
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s-int(s))*1000)):03d}"
offset=0.0; srt=[]; n=1; lst=[]
for seg in S:
    sid=seg["id"]; dur=D[sid]; total=(dur+LEAD+TAIL); nfr=int(math.ceil(total*FPS)); vd=nfr/FPS
    B=[b[0] for b in seg["bullets"]]; K=len(B)
    paths=[]
    for k in range(K+1):
        p=ov/f"{sid}_{k}.png"; make_overlay(seg,k,p); paths.append(p)
    starts=[0]+[LEAD+t*dur for t in B]; ends=starts[1:]+[vd+1]
    inputs=["-framerate",str(FPS),"-i",str(frames/sid/"f_%04d.png"),"-i",str(root/f"06_audio/{sid}.mp3")]
    for p in paths: inputs+=["-loop","1","-i",str(p)]
    fc=f"[0:v]scale=1920:1080:flags=lanczos,minterpolate=fps=30:mi_mode=blend[v0];"; cur="v0"
    for k in range(K+1):
        nxt=f"v{k+1}"; fc+=f"[{cur}][{k+2}:v]overlay=enable='between(t,{starts[k]:.3f},{ends[k]:.3f})'[{nxt}];"; cur=nxt
    fc+=f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad=whole_dur={vd:.3f}[a]"
    out=seg_out/f"{sid}.mp4"
    want=os.environ.get('IDS','').split(',') if os.environ.get('IDS') else [x['id'] for x in S]
    if sid not in want or out.exists():
        lst.append(f"file '{out}'")
        ss=sentences(seg['narration']); tot=sum(len(x) for x in ss); t=offset+LEAD
        for x in ss:
            L=dur*len(x)/tot; srt.append(f"{n}\n{ts(t)} --> {ts(t+L-0.05)}\n{x}\n"); n+=1; t+=L
        offset+=vd; continue
    cmd=["ffmpeg","-y","-v","error"]+inputs+["-filter_complex",fc,"-map",f"[{cur}]","-map","[a]","-t",f"{vd:.3f}","-c:v","libx264","-preset","medium","-crf","20","-pix_fmt","yuv420p","-r","30","-c:a","aac","-b:a","160k","-ar","44100",str(out)]
    subprocess.run(cmd,check=True)
    if os.environ.get('DELETE')=='1': shutil.rmtree(frames/sid)
    lst.append(f"file '{out}'")
    ss=sentences(seg["narration"]); tot=sum(len(x) for x in ss); t=offset+LEAD
    for x in ss:
        L=dur*len(x)/tot; srt.append(f"{n}\n{ts(t)} --> {ts(t+L-0.05)}\n{x}\n"); n+=1; t+=L
    offset+=vd; print(sid,"encoded",round(vd,1),flush=True)
(root/"08_edit/concat.txt").write_text("\n".join(lst)+"\n"); (root/"08_edit/captions.srt").write_text("\n".join(srt))
if os.environ.get('FINAL')!='1': sys.exit(0)
if not all((seg_out/f"{x['id']}.mp4").exists() for x in S): print('partial: not all segments encoded yet'); sys.exit(0)
dl=root/"09_delivery"; dl.mkdir(exist_ok=True)
subprocess.run(["ffmpeg","-y","-v","error","-f","concat","-safe","0","-i",str(root/"08_edit/concat.txt"),"-i",str(root/"08_edit/captions.srt"),"-map","0","-map","1","-c","copy","-c:s","mov_text","-metadata:s:s:0","language=eng",str(dl/"GI_Hormones_Video.mp4")],check=True)
print("final written")
