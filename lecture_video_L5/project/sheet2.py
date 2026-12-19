import sys,glob
from PIL import Image
d,out=sys.argv[1],sys.argv[2];a=int(sys.argv[3]) if len(sys.argv)>3 else 0;n=int(sys.argv[4]) if len(sys.argv)>4 else 6
fs=sorted(glob.glob(d+'/f_*.jpg'))[a:a+n];W,H=960,540
s=Image.new('RGB',(W*2,H*((len(fs)+1)//2)))
for i,f in enumerate(fs): s.paste(Image.open(f).resize((W,H)),((i%2)*W,(i//2)*H))
s.save(out)
