import json, subprocess, numpy as np, random, wave, sys
sys.path.insert(0,'.')
from script_data import SCENES
SR=44100
CH=json.load(open("audio/chunks.json"))
def load(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout
    return np.frombuffer(raw,dtype=np.float32).copy()
GAP={"in":0.30,"line":0.55,"para":0.95,"scene":1.5,"think":4.6}
LEAD=0.7; FIRST_LEAD=1.6; TAIL=3.2
rnd=random.Random(7)
def prep(x):
    pk=np.max(np.abs(x))+1e-9
    idx=np.where(np.abs(x)>pk*0.012)[0]
    a=max(0,idx[0]-int(0.06*SR)); b=min(len(x),idx[-1]+int(0.14*SR))
    y=x[a:b].copy()
    fi=int(0.008*SR); fo=int(0.05*SR)
    y[:fi]*=np.linspace(0,1,fi); y[-fo:]*=np.linspace(1,0,fo)
    # level match on active frames
    fr=y[:len(y)//441*441].reshape(-1,441); rms=np.sqrt((fr**2).mean(1)); act=rms>rms.max()*0.1
    lvl=np.sqrt((rms[act]**2).mean())
    g=(10**(-21/20))/lvl; g=float(np.clip(g,0.5,2.0))
    return y*g
pieces=[]; t=0.0; segs=[]
t=FIRST_LEAD; out=[np.zeros(int(FIRST_LEAD*SR),dtype=np.float32)]
for c in CH:
    y=prep(load(f"audio/raw/{c['id']:03d}.wav"))
    c['t0']=round(t,3); c['t1']=round(t+len(y)/SR,3)
    out.append(y); t+=len(y)/SR
    g=GAP[c['gap']]*(1+rnd.uniform(-0.12,0.12)) if c['gap']!="think" else GAP["think"]
    c['gap_s']=round(g,3)
    out.append(np.zeros(int(g*SR),dtype=np.float32)); t+=g
tail=TAIL-GAP["scene"]; out.append(np.zeros(int(max(tail,0.5)*SR),dtype=np.float32))
x=np.concatenate(out); total=len(x)/SR
# room tone: pink-ish noise, low level, so silences are never digital zero
n=np.random.RandomState(3).randn(len(x)).astype(np.float32)
b=np.cumsum(n); b-=np.convolve(b,np.ones(2205)/2205,mode='same')  # brown noise, high-passed
b/= (np.sqrt((b**2).mean())+1e-9)
tone=b*10**(-58/20)
fade=np.ones(len(x),dtype=np.float32); k=int(1.0*SR); fade[:k]=np.linspace(0,1,k); fade[-k:]=np.linspace(1,0,k)
x=x+tone*fade
x=np.clip(x,-1,1)
pcm=(x*32767).astype(np.int16)
with wave.open("audio/narration_raw.wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
# timeline
scenes=[]
for si,(sid,chap,title,lines) in enumerate(SCENES):
    cs=[c for c in CH if c['scene']==sid]
    L=[];
    for li in range(len(lines)):
        lc=[c for c in cs if c['line']==li]; L.append([lc[0]['t0'],lc[-1]['t1']])
    scenes.append(dict(id=sid,chapter=chap,title=title,first=cs[0]['t0'],last=cs[-1]['t1'],lines=L))
for i,s in enumerate(scenes):
    s['t0']=0.0 if i==0 else round(s['first']-LEAD,3)
for i,s in enumerate(scenes):
    s['t1']=scenes[i+1]['t0'] if i+1<len(scenes) else round(total,3)
    s['lines']=[[round(a-s['t0'],3),round(b-s['t0'],3)] for a,b in s['lines']]
json.dump(dict(total=round(total,3),scenes=scenes,chunks=CH),open("timeline.json","w"),indent=1,ensure_ascii=False)
print("total %.1f s = %d:%02d"%(total,total//60,total%60))
for s in scenes: print(s['id'],"%.1f-%.1f"%(s['t0'],s['t1']),"%.0fs"%(s['t1']-s['t0']))
