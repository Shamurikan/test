import sys,glob
from PIL import Image
S=sys.argv[1]; start=int(sys.argv[2]); n=int(sys.argv[3]); out=sys.argv[4]; cols=int(sys.argv[5]) if len(sys.argv)>5 else 3
fs=sorted(glob.glob(S+'/f_*.jpg'))[start:start+n]; w=640
ims=[Image.open(f).resize((w,360)) for f in fs]; rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(cols*w,rows*360))
for i,im in enumerate(ims): sh.paste(im,((i%cols)*w,(i//cols)*360))
sh.save(out); print([f.split('_')[-1] for f in fs])
