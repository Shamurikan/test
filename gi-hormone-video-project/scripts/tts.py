import json, subprocess, sys, time, pathlib, urllib.request
root=pathlib.Path(__file__).resolve().parent.parent
S=json.load(open(root/"02_content/segments.json")); out=root/"06_audio"; out.mkdir(exist_ok=True)
D={}
for s in S:
    f=out/f"{s['id']}.mp3"
    if not f.exists() or f.stat().st_size<5000:
        for a in range(4):
            r=subprocess.run(["curl","-s","-m","240","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H","model: s2.1-pro-free","-d",json.dumps({"text":s["narration"],"format":"mp3"}),"-o",str(f),"-w","%{http_code}"],capture_output=True,text=True)
            if r.stdout.strip()=="200" and f.stat().st_size>5000: break
            print(s["id"],"retry",r.stdout,flush=True); time.sleep(3)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(f)]).decode())
    D[s["id"]]=d; print(s["id"],round(d,1),flush=True)
json.dump(D,open(root/"06_audio/durations.json","w"),indent=1)
print("total min",sum(D.values())/60)
