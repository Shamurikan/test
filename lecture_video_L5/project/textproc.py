import re
# ---- display normalisation: spoken respelling -> written form (for captions / transcript) ----
YEARS={"nineteen eighty-one":"1981","nineteen ninety-seven":"1997","nineteen ninety-eight":"1998","nineteen ninety-five":"1995",
 "two thousand one":"2001","two thousand six":"2006","two thousand eight":"2008","two thousand nine":"2009","two thousand ten":"2010",
 "two thousand twelve":"2012","two thousand fourteen":"2014","two thousand twenty-six":"2026"}
DISPLAY=[(r"T G F beta","TGF-β"),(r"\bF G F\b","FGF"),(r"S S E A four","SSEA-4"),(r"Oct three four","Oct3/4"),(r"\bOct four\b","Oct4"),
 (r"\bSox two\b","Sox2"),(r"K L F four","Klf4"),(r"\bC Myc\b","c-Myc"),(r"Sox seventeen","Sox17"),(r"Sox nine","Sox9"),
 (r"beta three tubulin","β-III tubulin"),(r"Lin twenty-eight","LIN28"),(r"\bI P S\b","iPS"),
 (r"thirty-seven degrees Celsius and five percent carbon dioxide","37 °C and 5% CO₂"),
 (r"\bNanog\b","Nanog")]
def display(t):
    t=t.replace("¶","").replace("§","").strip()
    for k,v in YEARS.items(): t=re.sub(k,v,t,flags=re.I)
    for a,b in DISPLAY: t=re.sub(a,b,t)
    return t
# ---- chunking ----
def chunks_for_line(line):
    """split a line into TTS chunks: sentences, merging very short ones into the next."""
    raw=line.replace("¶","").replace("§","").strip()
    sents=re.split(r'(?<=[.?!])\s+',raw)
    out=[];buf=""
    for s in sents:
        buf=(buf+" "+s).strip()
        if len(buf.split())>=5: out.append(buf);buf=""
    if buf:
        if out: out[-1]=out[-1]+" "+buf
        else: out.append(buf)
    return out
def build_chunks(SCENES):
    ch=[]
    for si,(sid,chap,title,lines) in enumerate(SCENES):
        for li,line in enumerate(lines):
            cs=chunks_for_line(line)
            for ci,c in enumerate(cs):
                last_in_line=(ci==len(cs)-1)
                gap="in"
                if last_in_line:
                    gap="para" if "¶" in line else ("think" if "§" in line else "line")
                    if li==len(lines)-1: gap="scene"
                ch.append(dict(id=len(ch),scene=sid,si=si,line=li,text=c,gap=gap))
    return ch
