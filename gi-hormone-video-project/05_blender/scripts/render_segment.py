"""Blender 5.x script (v2, real-3D look). Usage:
blender -b -P render_segment.py -- <segment_id> <fps> <width> <height> <outdir> [max_frames]
Builds a SCHEMATIC (not to scale) 3D GI scene and renders PNG frames with Workbench studio lighting
(soft shadows, cavity shading, specular), an orbiting perspective camera, billboard labels and glowing signal trails."""
import bpy, json, math, sys, pathlib
from mathutils import Vector
argv=sys.argv[sys.argv.index("--")+1:]
sid,fps,W,H,outdir=argv[0],int(argv[1]),int(argv[2]),int(argv[3]),argv[4]
maxf=int(argv[5]) if len(argv)>5 else None
root=pathlib.Path(__file__).resolve().parents[2]
seg=[s for s in json.load(open(root/"02_content/segments.json")) if s["id"]==sid][0]
dur=json.load(open(root/"06_audio/durations.json"))[sid]
LEAD=0.5; TAIL=0.7
nfr=int(math.ceil((dur+LEAD+TAIL)*fps))
def fr(t): return 1+int(round((LEAD+t*dur)*fps))

A={"stomach":(-4.3,-1.0,1.3),"duodenum":(-1.2,-0.3,-0.3),"pancreas":(1.8,-0.2,-1.2),"ileum":(4.6,-0.4,-2.6),
"G":(-3.0,-0.95,0.5),"D":(-3.7,-1.15,-0.05),"ECL":(-5.0,-1.2,0.5),"parietal":(-4.3,-1.4,1.3),"X":(-5.15,-1.0,2.5),
"S":(-1.6,-0.4,0.15),"I":(-0.3,-0.45,-0.75),"K":(0.35,-0.5,-1.35),"Mo":(-0.55,-0.45,-2.0),"L":(5.0,-0.45,-2.35),
"EC":(3.5,-0.45,-2.75),"neuron":(2.9,-0.8,-1.9),"beta":(2.7,-0.2,-0.8),"acinar":(1.3,-0.2,-1.2),
"pancreas_duct":(2.0,-0.2,-1.8),"bile":(-0.9,-0.1,2.2),"gallbladder":(-1.1,-0.3,1.3),"oddi":(-0.9,-0.4,-0.2),"hypo":(5.0,-0.9,3.0)}
NAMES={"G":"G cell","D":"D cell","ECL":"ECL cell","parietal":"Parietal cell","X":"X/A-like cell","S":"S cell","I":"I cell","K":"K cell",
"Mo":"Mo cell","L":"L cell","EC":"EC cell","neuron":"Enteric neuron","beta":"β-cell","acinar":"Acinar cells","pancreas_duct":"Duct cells",
"bile":"Bile ducts","gallbladder":"Gallbladder","oddi":"Sphincter of Oddi","hypo":"Hypothalamus"}
CC={"G":(1,.75,.1),"D":(.3,.5,1),"ECL":(.55,.75,1),"parietal":(.9,.25,.25),"X":(1,.4,.55),"S":(.2,.85,1),"I":(1,.5,.1),"K":(.9,.2,.75),
"Mo":(.3,.9,.35),"L":(.7,.95,.2),"EC":(.4,.55,1),"neuron":(.65,.45,1),"beta":(.95,.45,.8),"acinar":(1,.65,.3),"pancreas_duct":(.4,.9,.95),
"bile":(.4,.85,.4),"oddi":(.95,.95,.95),"hypo":(1,.55,.85)}
ORG_LABEL=[("Stomach",(-5.2,-0.2,4.1)),("Duodenum",(-2.4,-0.5,-0.8)),("Pancreas",(1.9,0.4,-0.1)),("Ileum",(4.6,-0.2,-1.7)),("Liver",(-0.5,0.3,4.0)),("Brain",(5.0,0.2,4.4)),("Gallbladder",(-1.1,-0.4,2.2))]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
sc.render.fps=fps; sc.frame_start=1; sc.frame_end=nfr
im=sc.render.image_settings; im.file_format='PNG'; im.color_mode='RGB'; im.compression=60; sc.render.use_overwrite=False
sc.view_settings.view_transform='Standard'; sc.display.render_aa='5'
sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=False
sh.show_specular_highlight=True; sh.show_cavity=True; sh.cavity_type='BOTH'; sh.cavity_ridge_factor=1.0; sh.cavity_valley_factor=1.0
sh.show_shadows=True; sh.shadow_intensity=0.35; sh.background_type='VIEWPORT'; sh.background_color=(0.02,0.04,0.09)
pref=bpy.context.preferences.edit
def key(o,prop,frame,kind,idx=-1):
    pref.keyframe_new_interpolation_type=kind; o.keyframe_insert(prop,frame=frame,index=idx)
def col(o,c,a=1.0): o.color=(c[0],c[1],c[2],a)
def sphere(name,loc,r,c,sg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=sg,ring_count=sg//2); o=bpy.context.object; o.name=name; col(o,c); bpy.ops.object.shade_smooth(); return o
def text(name,body,loc,size,c=(1,1,1),parent=None):
    cu=bpy.data.curves.new(name,'FONT'); cu.body=body; cu.size=size; cu.align_x='CENTER'; cu.extrude=0.012
    o=bpy.data.objects.new(name,cu); sc.collection.objects.link(o); o.location=loc; col(o,c); o.show_in_front=True
    if parent: o.parent=parent
    return o
def tube(name,pts,radii,c,bevel=1.0,res=10):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=bevel; cu.bevel_resolution=res; cu.use_fill_caps=True; cu.resolution_u=14
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for bp,p,r in zip(sp.bezier_points,pts,radii):
        bp.co=p; bp.radius=r; bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu); sc.collection.objects.link(o); col(o,c); return o

# ---- organs (schematic 3D) ----
stomach=tube("stomach",[(-5.0,0,3.5),(-5.2,0,2.3),(-4.5,0,1.0),(-3.4,0,0.3),(-2.3,0,0.1)],[0.3,0.95,1.35,0.95,0.4],(.85,.42,.42),1.0,14)
gut=tube("gut",[(-2.2,0,0.1),(-0.8,0,-0.1),(0.3,0,-1.2),(-0.5,0,-2.1),(0.8,0,-3.0),(2.3,0,-2.2),(3.6,0,-3.1),(4.9,0,-2.2),(6.0,0,-3.0),(7.2,0,-2.4)],[0.3]*10,(.93,.66,.4),1.0,10)
lobes=[(0.4,0.8,-1.3,.7),(1.2,0.7,-1.1,.75),(2.0,0.75,-1.2,.8),(2.8,0.7,-1.0,.7),(3.4,0.75,-0.8,.55)]
pl=[]
for x,y,z,r in lobes: pl.append(sphere("pl",(x,y,z),r,(.95,.8,.45),20)); pl[-1].scale=(1.1,0.75,0.8)
bpy.ops.object.select_all(action='DESELECT')
for o in pl: o.select_set(True)
bpy.context.view_layer.objects.active=pl[0]; bpy.ops.object.join(); pancreas=bpy.context.object; pancreas.name="pancreas"; col(pancreas,(.95,.8,.45))
liver=sphere("liver",(-0.7,0.9,2.9),1.0,(.6,.25,.2),32); liver.scale=(2.7,0.85,0.95)
gb=sphere("gb",(-1.1,0.0,1.3),0.4,(.3,.65,.3)); gb.scale=(0.7,0.7,1.3)
brain=sphere("brain",(5.0,0.4,3.0),0.95,(.5,.58,.78),32)
tex=bpy.data.textures.new("n",'CLOUDS'); tex.noise_scale=0.6; d=brain.modifiers.new("d",'DISPLACE'); d.texture=tex; d.strength=0.18
for x0,z0,x1,z1 in [(-1.1,1.0,-0.9,-0.2)]:   # bile duct gb -> duodenum
    t=tube("duct",[(x0,0,z0),(x1,-0.05,z1)],[.06,.06],(.4,.85,.4),1.0,6)
bg=bpy.data.objects.new("bg",bpy.data.meshes.new("bg")); 
OBJ={"stomach":stomach,"duodenum":gut,"pancreas":pancreas,"gallbladder":gb}
if seg.get("organ_labels"):
    for n,p in ORG_LABEL: text("lbl_"+n,n,p,0.42,(.92,.96,1))
text("lbl_schem","Schematic — not to scale",(-5.2,-0.2,-4.4),0.26,(.65,.75,.85))

# ---- cells ----
need=set(seg["show"])
for e in seg["events"]:
    for k in ("frm","to","a"):
        if e.get(k) in NAMES: need.add(e[k])
CELL={}
for n in need:
    if n=="gallbladder": CELL[n]=gb; continue
    r=0.34 if n=="hypo" else 0.17 if n in("oddi","acinar","pancreas_duct","bile") else 0.24
    o=sphere("cell_"+n,A[n],r,CC[n],20); o.data.materials.clear() if False else None; CELL[n]=o
    text("lab_"+n,NAMES[n],(A[n][0],A[n][1]-0.5,A[n][2]-0.55),0.27,(1,1,1))
# ---- events ----
def emit_ring(c,pos,f):
    bpy.ops.mesh.primitive_torus_add(location=pos,major_radius=0.3,minor_radius=0.04,rotation=(math.pi/2,0,0)); o=bpy.context.object; col(o,c)
    o.show_in_front=True; o.scale=(0,0,0); key(o,"scale",max(1,f-1),'CONSTANT'); o.scale=(.5,.5,.5); key(o,"scale",f,'LINEAR'); o.scale=(2.2,2.2,2.2); key(o,"scale",f+int(.7*fps),'LINEAR'); o.scale=(0,0,0); key(o,"scale",f+int(.7*fps)+1,'CONSTANT')
for e in seg["events"]:
    if e["k"]=="color":
        o=CELL.get(e["a"]) or OBJ.get(e["a"])
        if o is None: continue
        f=fr(e["t"]); key(o,"color",max(1,f-1),'CONSTANT'); col(o,e["color"]); key(o,"color",f,'CONSTANT')
    elif e["k"]=="pulse":
        o=CELL.get(e["a"]) or OBJ.get(e["a"])
        if o is None: continue
        f=fr(e["t"]); s0=tuple(o.scale); c0=tuple(o.color)
        key(o,"scale",f,'LINEAR'); key(o,"color",max(1,f-1),'CONSTANT')
        o.scale=tuple(v*1.5 for v in s0); col(o,e["color"]); key(o,"scale",f+int(.3*fps),'LINEAR'); key(o,"color",f,'CONSTANT')
        o.scale=s0; key(o,"scale",f+int(.7*fps),'LINEAR'); emit_ring(e["color"],A.get(e["a"],(0,0,0)),f)
    elif e["k"]=="fire":
        a=Vector(A[e["frm"]]); b=Vector(A[e["to"]]); f0=fr(e["t"]); f1=f0+max(int(1.2*fps),int(e["d"]*dur*fps))
        emit_ring(e["color"],a,f0)
        mid=(a+b)/2+Vector((0,-0.6,0.9))
        for i in range(6):                      # glowing head + trailing tail
            lag=i*max(1,int(0.07*fps)); sz=0.22*(1-i*0.13)
            ball=sphere("sig",a,sz,tuple(min(1,v*1.0+0.15*(1 if i==0 else 0)) for v in e["color"]),14)
            ball.scale=(0,0,0); key(ball,"scale",max(1,f0+lag-1),'CONSTANT'); ball.scale=(1,1,1); key(ball,"scale",f0+lag,'CONSTANT')
            ball.scale=(0,0,0); key(ball,"scale",f1+lag+1,'CONSTANT')
            ball.location=a; key(ball,"location",f0+lag,'LINEAR'); ball.location=mid; key(ball,"location",(f0+f1)//2+lag,'LINEAR'); ball.location=b; key(ball,"location",f1+lag,'LINEAR')
            if i==0: text("siglab",e["label"],(0,0,0.62),0.3,e["color"],ball)
# ---- camera: orbit + track ----
cd=bpy.data.cameras.new("cam"); cd.lens=50; cd.shift_y=-0.05
cam=bpy.data.objects.new("cam",cd); sc.collection.objects.link(cam); sc.camera=cam
tg=bpy.data.objects.new("tg",None); sc.collection.objects.link(tg)
tc=cam.constraints.new('TRACK_TO'); tc.target=tg; tc.track_axis='TRACK_NEGATIVE_Z'; tc.up_axis='UP_Y'
(x0,z0,d0),(x1,z1,d1)=seg["cam"]; f=lambda d:d*(1.4+0.25*min(1,max(0,(d-12)/4))); d0=f(d0); d1=f(d1)
az0,az1,el=math.radians(-24),math.radians(14),math.radians(10)
for f in list(range(1,nfr+1,8))+[nfr]:
    u=(f-1)/max(1,nfr-1); u=u*u*(3-2*u)
    x=x0+(x1-x0)*u; z=z0+(z1-z0)*u; d=d0+(d1-d0)*u; az=az0+(az1-az0)*u
    tg.location=(x,0,z); key(tg,"location",f,'LINEAR')
    cam.location=(x+d*math.sin(az)*math.cos(el),-d*math.cos(az)*math.cos(el),z+d*math.sin(el)); key(cam,"location",f,'LINEAR')
for o in list(sc.objects):
    if o.type=='FONT':
        c=o.constraints.new('COPY_ROTATION'); c.target=cam
out=pathlib.Path(outdir)/sid; out.mkdir(parents=True,exist_ok=True)
sc.render.filepath=str(out/"f_")
if maxf: sc.frame_end=min(nfr,maxf)
if len(argv)>6: sc.frame_start=int(argv[6])
bpy.ops.render.render(animation=True)
print("DONE",sid,nfr)
