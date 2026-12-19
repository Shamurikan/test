import sys, os, json, concurrent.futures as cf
sys.path.insert(0,'.')
from script_data import SCENES
from textproc import build_chunks
from tts import synth
CH=build_chunks(SCENES)
os.makedirs("audio/raw",exist_ok=True)
json.dump(CH,open("audio/chunks.json","w"),indent=1,ensure_ascii=False)
SPEED=float(os.environ.get("SPEED","1.03"))
def job(c):
    o=f"audio/raw/{c['id']:03d}.wav"
    if os.path.exists(o) and os.path.getsize(o)>2000: return c['id']
    synth(c['text'],o,speed=SPEED); return c['id']
with cf.ThreadPoolExecutor(4) as ex:
    for i in ex.map(job,CH):
        if i%20==0: print("done",i,"/",len(CH),flush=True)
print("ALL DONE",len(CH))
