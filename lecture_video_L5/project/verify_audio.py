import sys, json, re, difflib
sys.path.insert(0,'/tmp/claude-0/s/240501414492/scratchpad/work'); sys.path.insert(0,'.')
import asr
CH=json.load(open("audio/chunks.json"))
UNITS="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS={"twenty":20,"thirty":30,"forty":40,"fifty":50}
def numify(t):
    t=t.lower().replace("-"," ")
    w=t.split(); o=[];i=0
    while i<len(w):
        x=w[i]
        if x in TENS and i+1<len(w) and w[i+1] in UNITS[1:10]: o.append(str(TENS[x]+UNITS.index(w[i+1])));i+=2;continue
        if x in TENS: o.append(str(TENS[x]));i+=1;continue
        if x in UNITS: o.append(str(UNITS.index(x)));i+=1;continue
        o.append(x);i+=1
    return " ".join(o)
YEARS={"nineteen eighty one":"1981","nineteen ninety seven":"1997","nineteen ninety eight":"1998","nineteen ninety five":"1995","two thousand one":"2001","two thousand six":"2006","two thousand eight":"2008","two thousand nine":"2009","two thousand ten":"2010","two thousand twelve":"2012","two thousand fourteen":"2014","two thousand twenty six":"2026"}
def norm(t):
    t=t.lower().replace("-"," ").replace("β","beta").replace("°"," degrees ").replace("%"," percent ").replace("₂","2")
    for k,v in YEARS.items(): t=t.replace(k,v)
    t=numify(re.sub(r"[^a-z0-9 /]"," ",t))
    t=t.replace("/"," ")
    t=t.replace("i p s","ips").replace("c myc","cmyc")
    return re.sub(r"[^a-z0-9]","",t)
res=[];bad=[]
for c in CH:
    h=asr.transcribe(f"audio/raw/{c['id']:03d}.wav")
    r=difflib.SequenceMatcher(None,norm(c['text']),norm(h)).ratio()
    res.append(dict(id=c['id'],ratio=round(r,3),spoken=c['text'],heard=h))
    if r<0.9: bad.append(res[-1])
    if c['id']%25==0: print("asr",c['id'],flush=True)
json.dump(res,open("audio/asr_check.json","w"),indent=1,ensure_ascii=False)
print("mean ratio %.3f; flagged %d"%(sum(x['ratio'] for x in res)/len(res),len(bad)))
for b in bad: print(b['id'],b['ratio'],"\n  S:",b['spoken'],"\n  H:",b['heard'])
