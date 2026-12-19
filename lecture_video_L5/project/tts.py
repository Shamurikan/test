import json, subprocess, sys, time, urllib.request
VOICE="536d3a5e000945adb7038665781a4aca"  # Ethan: male, narration, educational, calm, authoritative
def synth(text, out, speed=1.1, temperature=0.6, top_p=0.7):
    body=json.dumps({"text":text,"reference_id":VOICE,"format":"wav","normalize":True,
        "temperature":temperature,"top_p":top_p,"prosody":{"speed":speed,"volume":0}}).encode()
    for k in range(5):
        try:
            req=urllib.request.Request("https://api.fish.audio/v1/tts",data=body,headers={"Content-Type":"application/json","model":"s2.1-pro-free"})
            with urllib.request.urlopen(req,timeout=180) as r: data=r.read()
            open(out,"wb").write(data); return
        except Exception as e:
            err=e; time.sleep(2+3*k)
    raise RuntimeError(f"TTS failed: {err}")
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
