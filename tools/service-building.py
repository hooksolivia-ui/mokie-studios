# Option D, "The Section": an architectural model cut open, one storey per service.
# Every storey is drawn from the same cutting line, so the five pictures stack into one building.
# Needs Python 3.13 and `pip install bpy`. Usage: python service-building.py <1-5> <width> <samples> /full/path/out.png
import bpy, sys, math, random
from mathutils import Vector
which, W, SPP, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
HS={'1':3.7,'2':3.5,'3':5.2,'4':4.3,'5':3.5}; h=HS[which]; T=.26; IN=10.; WALL=.26; FW=IN+2*WALL; H=round(W*(h+T)/FW)
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'; c = S.cycles
c.device='CPU'; c.samples=SPP; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=0.03
c.max_bounces=10; c.transmission_bounces=10; c.glossy_bounces=5; c.diffuse_bounces=3; c.caustics_refractive=False; c.caustics_reflective=False; c.sample_clamp_indirect=6
S.render.resolution_x, S.render.resolution_y = W, H
S.view_settings.view_transform='AgX'
try: S.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes=True
bg = S.world.node_tree.nodes.get('Background') or S.world.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value=(0.02,0.008,0.004,1); bg.inputs[1].default_value=0.15
EMBER=(1.0,0.13,0.015); WARM=(1.0,0.42,0.14); GOLD=(1.0,0.6,0.3)

def mat(name, color=(0,0,0), rough=0.5, metal=0, trans=0, ior=1.45, coat=0, sheen=0, sheenc=None, emit=None, power=0, bump=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; b=n.get('Principled BSDF')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',(*color,1)); s('Roughness',rough); s('Metallic',metal); s('Transmission Weight',trans); s('IOR',ior); s('Coat Weight',coat); s('Coat Roughness',0.06)
    s('Sheen Weight',sheen); s('Sheen Roughness',0.35)
    if sheenc: s('Sheen Tint',(*sheenc,1))
    if emit: s('Emission Color',(*emit,1)); s('Emission Strength',power)
    if bump:
        scale,strength,dist=bump; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=strength; u.inputs['Distance'].default_value=dist
        co=n.new('ShaderNodeTexCoord'); l=m.node_tree.links; l.new(co.outputs['Object'],t.inputs['Vector']); l.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],u.inputs['Height']); l.new(u.outputs['Normal'],b.inputs['Normal'])
        if rough>0.02 and rough<0.35:
            r=n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rough*0.4; r.inputs['To Max'].default_value=rough*1.9; l.new(t.outputs[0],r.inputs['Value']); l.new(r.outputs[0],b.inputs['Roughness'])
    return m
def mesh(name,v,f,m,smooth=True,loc=(0,0,0)):
    d=bpy.data.meshes.new(name); d.from_pydata(v,[],f); d.update(); o=bpy.data.objects.new(name,d); S.collection.objects.link(o); d.materials.append(m); o.location=loc
    if smooth:
        for p in d.polygons: p.use_smooth=True
    return o
def box(x,y,z,w,d,h,m,bev=0.006,rot=(0,0,0)):
    v=[(sx*w/2,sy*d/2,sz*h/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    o=mesh('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False,(x,y,z+h/2)); o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def lathe(prof,m,loc,seg=64,scale=1):
    v=[];f=[]
    for r,z in prof:
        for j in range(seg): a=j/seg*math.tau; v.append((r*math.cos(a)*scale,r*math.sin(a)*scale,z*scale))
    for i in range(len(prof)-1):
        for j in range(seg): k=(j+1)%seg; f.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    return mesh('l',v,f,m,True,loc)
def grid(fn,nx,ny,m,loc=(0,0,0)):
    v=[fn(i/nx,j/ny) for j in range(ny+1) for i in range(nx+1)]
    f=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    return mesh('g',v,f,m,True,loc)
def area(loc,to,size,power,color,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=color; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,power,color,r=0.02):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=color; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); S.collection.objects.link(o); o.location=loc
def cam(loc,to,lens,f=None,focus=None,shift=-0.17):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); d.lens=lens; d.shift_x=shift; S.camera=o
    if f: d.dof.use_dof=True; d.dof.aperture_fstop=f; d.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
def ribbon(pts,width,m,axis='Y',cyc=False,tilt=0,loc=(0,0,0),rz=0):
    d=bpy.data.curves.new('r','CURVE'); d.dimensions='3D'; d.resolution_u=24; s=d.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'; p.tilt=tilt
    s.use_cyclic_u=cyc; d.extrude=width/2; d.bevel_depth=0.0015; d.twist_mode='Z_UP'; d.materials.append(m); o=bpy.data.objects.new('r',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rz); return o


bg.inputs[0].default_value=(.5,.55,.62,1); bg.inputs[1].default_value=.012
CUT=(.80,.775,.735); WHITE=(1,.80,.60); LOW=(1,.60,.32); DAY=(1,.92,.82)
S.view_settings.look='AgX - Medium High Contrast'
plas=mat('plas',(.62,.585,.54),.85,bump=(9,.10,.004)); floor=mat('floor',(.40,.375,.345),.42,bump=(2.2,.10,.004)); dark=mat('dark',(.018,.016,.015),.38); walnut=mat('wal',(.13,.062,.030),.42,bump=(6,.12,.002)); steel=mat('st',(.10,.095,.09),.32,1); linen=mat('lin',(.74,.70,.64),.9,bump=(160,.1,.001)); red=mat('red',(.60,.055,.012),.34,coat=.4); glass=mat('gl',(1,1,1),.0,trans=1); brass=mat('br',(.70,.44,.20),.24,1)
cut=mat('cut',(0,0,0),1,emit=CUT,power=1.0)
D=5.6
# the shell
box(0,D/2,-T,IN+2,D+.0,T,floor,0); box(0,D/2,h,IN+2,D,T,plas,0); box(0,D+.1,-T,IN+2,.2,h+2*T,plas,0)
for s in(-1,1): box(s*(IN/2+WALL/2),D/2,-T,WALL,D,h+2*T,plas,0)
# the cut faces, flat and even, like ink on a section drawing
def face(x0,x1,z0,z1): mesh('f',[(x0,-.004,z0),(x1,-.004,z0),(x1,-.004,z1),(x0,-.004,z1)],[(0,1,2,3)],cut,False)
face(-FW/2,FW/2,-T,0); face(-FW/2,FW/2,h,h+T); face(-FW/2,-IN/2,-T,h+T); face(IN/2,FW/2,-T,h+T)
def glow(x,y,z,r,c,p,sq=False):
    m=mat('gw',(0,0,0),1,emit=c,power=p); return lathe([(0,r),(r*.38,r*.92),(r*.71,r*.71),(r*.92,r*.38),(r,0),(r*.92,-r*.38),(r*.71,-r*.71),(r*.38,-r*.92),(0,-r)],m,(x,y,z),32)
def chair(x,y,z,rz,m=dark):
    e=bpy.data.objects.new('ch',None); S.collection.objects.link(e); ps=[box(0,0,.43,.42,.42,.03,m,.01),box(0,-.2,.62,.42,.025,.2,m,.008)]
    for a in(-.19,.19):
        ps+=[box(a,.19,0,.02,.02,.44,m,0),box(a,-.2,0,.02,.02,.82,m,0)]
    for p in ps: p.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,rz)
def vase(x,y,z,s,m): lathe([(0,0),(.10,.0),(.15,.08),(.16,.2),(.10,.34),(.045,.42),(.05,.52),(.0,.52)],m,(x,y,z),48,s)
if which=='1': # an installation under construction by nobody: one disc of light, a wall of ribs, objects to discover
    for i in range(44): box(-4.7+i*.115,D-.35-.0,0,.045,.36,h,plas,0)
    # a half-round room you walk into
    n=44
    for i in range(n+1):
        a=math.pi*(-.10+1.20*i/n)
        if .40<i/n<.60: continue
        box(2.15+1.95*math.cos(a),2.55+1.95*math.sin(a),0,.045,.15,2.85,walnut,0,(0,0,a))
    area((2.15,1.6,h-.05),(2.15,3.2,.4),1.5,75,LOW); lathe([(0,0),(.42,0),(.42,.34),(.36,.40),(0,.40)],linen,(2.15,2.9,0),64); o=lathe([(0,0),(.92,0),(.92,.03),(0,.03)],mat('sun',(0,0,0),1,emit=(1,.36,.12),power=5),(2.15,D-.5,1.72),96); o.rotation_euler=(math.pi/2,0,0)
    for x,y,hh,m,s in((-3.5,2.6,.95,red,1.0),(-2.45,3.3,1.25,linen,.8),(-1.55,2.2,.7,red,.72)): box(x,y,0,.42,.42,hh,plas); vase(x,y,hh,s,m); area((x,y-.4,h-.05),(x,y,hh),.18,26,WHITE)
    box(-2.5,3.0,.0,3.4,2.4,.07,floor,0)
    area((-2.4,2.2,h-.02),(-2.4,3.2,0),2.6,70,DAY,.4); area((0,1.2,h-.02),(0,2,0),6,28,DAY,.3)
if which=='2': # a long table, set
    for i in range(5): # tall niches
        x=-4+i*2.0; box(x,D-.02,.55,1.02,.1,2.35,mat('n%d'%i,(.20,.17,.145),.8),0); area((x,D-.35,3.2),(x,D,1.2),.5,9,LOW)
    box(0,2.75,.70,7.4,1.05,.05,walnut,.01); box(0,2.75,.752,7.45,.52,.006,linen,0)
    for x in(-3.1,0,3.1): box(x,2.75,0,.09,.8,.70,dark)
    for i in range(10):
        x=-3.3+i*.733; chair(x,1.98,0,0,walnut); chair(x,3.55,0,math.pi,walnut)
        for y in(2.40,3.10):
            lathe([(0,.002),(.10,.002),(.13,.014),(0,.008)],linen,(x,y,.752),32); lathe([(0,0),(.03,.002),(.004,.01),(.004,.09),(.036,.13),(.034,.2),(.032,.2),(.03,.13),(0,.1)],glass,(x+.15,y+.03,.752),20)
    fl=mat('fl',(0,0,0),1,emit=(1,.45,.13),power=40)
    for i in range(15):
        x=-3.3+i*.471+random.uniform(-.07,.07); hh=random.choice((.14,.2,.28,.36)); lathe([(0,0),(.011,0),(.011,hh),(0,hh)],linen,(x,2.75+random.uniform(-.09,.09),.755),14); lathe([(0,0),(.008,.012),(.006,.03),(0,.055)],fl,(x,2.75,.76+hh),12); point((x,2.72,.83+hh),2.2,LOW,.02)
    for i in range(6): x=-3.25+i*1.3; box(x,2.75,2.28,.006,.006,h-2.28,dark,0); glow(x,2.75,2.16,.13,(1,.62,.34),7); point((x,2.75,1.98),13,LOW,.13)
    area((0,1.0,h-.02),(0,2.6,.6),7,26,LOW,.3)
if which=='3': # seen from the side: a rake of seats, a curtain, the thing nobody has seen yet
    vel=mat('ve',(.36,.020,.008),.75,sheen=1,sheenc=(1,.3,.12),bump=(200,.1,.002)); step=mat('sp',(.17,.15,.13),.6); seat=mat('seat',(.20,.035,.018),.7)
    for r in range(6):
        x=-4.65+r*.86; top=1.86-r*.31
        box(x,D/2,0,.86,D,top+.001,step,.004)
        for i in range(7): chair(x-.02,.55+i*.72,top,-math.pi/2,seat)
    box(3.05,D/2,0,3.9,D,.62,walnut,.01)
    grid(lambda u,v:(1.75+.13*math.sin(u*55+.5*math.sin(v*3))+.05*math.sin(u*23)+(v*.0), 3.35+u*(D-3.35), .62+v*(h-.62)),500,20,vel) # drawn back
    grid(lambda u,v:(4.86+.10*math.sin(u*70)+.04*math.sin(u*31), u*D, .62+v*(h-.62)),500,20,vel)
    grid(lambda u,v:(1.5+u*3.5, D-.25+.10*math.sin(u*75)+.04*math.sin(u*29), .62+v*(h-.62)),600,20,vel)
    # under the cloth
    def cloth(u,v):
        a=u*math.tau; r=.50*min(1,v*2.6) if v<.38 else .50+(v-.38)*(.36+.12*math.sin(a*7+1)+.07*math.sin(a*11)); z=1.42+.16*(1-min(1,v*2.6)**2) if v<.38 else 1.42*(1-((v-.38)/.62)**.92)
        sq=1/max(abs(math.cos(a)),abs(math.sin(a)))**.55; return (3.05+r*sq*math.cos(a),2.5+r*sq*math.sin(a),.625+z)
    grid(cloth,220,90,linen)
    l=bpy.data.lights.new('s','SPOT'); l.energy=1500; l.color=WHITE; l.spot_size=.42; l.spot_blend=.35; l.shadow_soft_size=.05; o=bpy.data.objects.new('s',l); S.collection.objects.link(o); o.location=(.4,1.4,h-.25); o.rotation_euler=(Vector((3.1,2.6,1.2))-Vector(o.location)).to_track_quat('-Z','Y').to_euler()
    for i in range(5): lathe([(0,0),(.09,0),(.11,.26),(0,.26)],dark,(.1+i*.55,1.3,h-.42),20)
    box(1.2,1.3,h-.12,3.2,.05,.05,dark,0)
    area((3.0,1.0,h-.1),(3.0,3,1),2.4,60,LOW,.4); area((-2.6,2.0,h-.05),(-2.8,2.4,1),4,120,DAY,.6); area((-1.5,-2.2,3.4),(-2.8,1.0,.8),2,70,DAY)
    for r in range(6): box(-4.65+r*.86+.42,D/2,1.86-r*.31-.05,.012,D,.012,mat('ed',(0,0,0),1,emit=(1,.5,.2),power=3),0)
if which=='4': # a hall: stands of different heights, one of them impossible to miss
    for i in range(6): # roof lights
        x=-4.2+i*1.68; box(x,2.7,h-.03,.10,D-.6,.03,mat('t',(0,0,0),1,emit=(1,.88,.74),power=5),0)
    area((0,2.6,h-.05),(0,2.7,0),8,170,DAY,3.5)
    def frame(x,y,w,d,hh,m,t=.07):
        for a in(-1,1):
            for b in(-1,1): box(x+a*(w-t)/2,y+b*(d-t)/2,0,t,t,hh,m,0)
            box(x,y+a*(d-t)/2,hh-t,w-2*t,t,t,m,0); box(x+a*(w-t)/2,y,hh-t,t,d-2*t,t,m,0)
    frame(-3.45,2.4,2.3,2.2,2.6,dark); box(-3.45,3.45,.1,2.1,.05,2.2,linen,0); box(-3.45,2.0,0,1.3,.42,.98,walnut); box(-3.1,2.0,.98,.34,.03,.24,dark,0,(-.2,0,0)); box(-3.45,2.4,0,2.3,2.2,.05,floor,0)
    # the one you remember: an arch
    R=1.02; N=48; pr=[(-R,0)]+[(-R*math.cos(i/N*math.pi),1.55+R*math.sin(i/N*math.pi)) for i in range(N+1)]+[(R,0)]; ou=[(-1.45,0),(-1.45,3.3)]+[(-1.45+2.9*i/(N-2),3.3) for i in range(1,N-2)]+[(1.45,3.3),(1.45,0)]
    while len(ou)<len(pr): ou.insert(2,ou[1])
    ou=ou[:len(pr)-1]+[(1.45,0)]; M=len(pr); y0,y1=1.5,3.4; v=[(x-.1,y,z) for y in(y0,y1) for x,z in pr]+[(x-.1,y,z) for y in(y0,y1) for x,z in ou]; f=[]
    for i in range(M-1): f+=[(i,i+1,2*M+i+1,2*M+i),(M+i,3*M+i,3*M+i+1,M+i+1),(i,M+i,M+i+1,i+1),(2*M+i,2*M+i+1,3*M+i+1,3*M+i)]
    mesh('arch',v,f,red,False); area((-.1,-1.6,3.6),(-.1,1.5,1.7),1.6,95,WHITE).visible_glossy=False; area((-.1,2.4,2.5),(-.1,2.5,0),.8,60,LOW); box(-.1,3.0,0,.5,.5,.95,plas); glow(-.1,3.0,1.17,.2,(1,.75,.52),4)
    box(3.35,3.4,0,2.7,.12,2.9,plas,0); box(3.35,3.3,.75,1.75,.05,1.0,mat('scr',(0,0,0),.3,emit=(1,.55,.30),power=1.5),0); box(3.0,2.0,0,.95,.95,.42,linen,.05); box(4.1,1.75,0,.75,.75,.42,walnut,.04); box(2.15,2.3,0,.06,.06,2.5,steel,0); box(3.35,2.35,0,2.7,2.2,.05,floor,0)
    lathe([(0,0),(.34,0),(.34,.03),(0,.03)],walnut,(1.95,1.35,1.02),48); lathe([(0,0),(.2,0),(.2,.02),(.02,.03),(.02,1.02),(0,1.02)],dark,(1.95,1.35,0),32)
    for x,w in((-3.45,1.2),(3.35,1.4)): area((x,1.6,3.2),(x,3.2,1.2),.9,38,WHITE)
if which=='5': # the room where everything is wrapped
    kr=mat('kr',(.36,.235,.135),.8); cols=[linen,linen,kr,dark,red,linen,kr]
    box(-1.0,D-.08,0,7.7,.04,h,mat('bk',(.22,.20,.18),.85),0)
    for r in range(6): box(-1.0,D-.35,.30+r*.52,7.7,.52,.035,walnut,0)
    for i in range(7): box(-4.85+i*1.283,D-.35,0,.035,.52,2.95,walnut,0)
    for r in range(5):
        for c in range(6):
            x=-4.78+c*1.283; e=x+1.2; 
            while x<e-.18:
                w=random.uniform(.16,.44); w=min(w,e-x); hh=random.uniform(.12,.42); m=random.choice(cols)
                if random.random()<.84:
                    y=D-.38+random.uniform(-.03,.03); z=.337+r*.52; box(x+w/2,y,z,w-.03,.36,hh,m,.004)
                    if random.random()<.55: box(x+w/2,y-.0,z,.022,.366,hh+.004,red if m in(linen,kr) else linen,0)
                x+=w
    box(-.6,2.35,.86,4.6,1.05,.06,walnut,.01); 
    for x in(-2.7,1.5): box(x,2.35,0,.08,.95,.86,dark,0)
    def gift(x,y,w,d,hh,m,r,rz=0,open_=False):
        e=bpy.data.objects.new('g',None); S.collection.objects.link(e); ps=[box(0,0,0,w,d,hh,m,.004)]
        if not open_: ps+=[box(0,0,hh-.05,w+.014,d+.014,.055,m,.003),box(0,0,0,.035,d+.02,hh+.009,r,0),box(0,0,0,w+.02,.035,hh+.009,r,0)]
        for p in ps: p.parent=e
        e.location=(x,y,.921); e.rotation_euler=(0,0,rz)
    gift(-2.2,2.3,.46,.46,.3,linen,red,.2); gift(-1.55,2.5,.3,.3,.42,dark,linen,-.1); gift(-.75,2.2,.62,.44,.2,red,linen,.06); gift(.15,2.45,.36,.36,.24,linen,red,.3); gift(.9,2.25,.42,.32,.34,kr,red,-.2)
    for x,m in((-2.5,red),(.55,linen)): o=lathe([(.05,0),(.11,0),(.11,.05),(.05,.05)],m,(x,1.98,.921),32)
    for i in range(3): x=-2.0+i*1.4; box(x,2.35,2.2,.006,.006,h-2.2,dark,0); lathe([(.02,.22),(.05,.2),(.24,0),(.235,0),(.04,.19)],dark,(x,2.35,2.02),40); glow(x,2.35,2.06,.05,(1,.7,.42),26); point((x,2.35,1.97),46,LOW,.05)
    # parcels by the open door
    box(4.05,D-.05,0,1.35,.12,2.5,mat('door',(0,0,0),1,emit=(1,.78,.55),power=1.6),0); box(3.33,D-.12,0,.09,.2,2.6,dark,0); box(4.77,D-.12,0,.09,.2,2.6,dark,0); box(4.05,D-.12,2.5,1.5,.2,.1,dark,0); area((4.05,D-.4,1.4),(3.4,1.5,0),1.2,60,DAY,2.2)
    for x,y,z,w,d,hh,m in((2.75,3.7,0,.7,.6,.5,kr),(2.8,3.7,.5,.5,.45,.36,linen),(3.0,2.7,0,.5,.5,.42,linen),(2.7,3.7,.86,.3,.3,.24,red)): box(x,y,z,w,d,hh,m,.006)
    area((-1,2.2,h-.03),(-1,D,1.2),6,85,WHITE,.4)
# everyone looks from the same distance, straight on, at the height of the room
DIST=15.; zc=(h-T)/2; d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); S.collection.objects.link(o)
eye=1.75 if h<4 else 2.1; o.location=(0,-DIST,eye); o.rotation_euler=(math.pi/2,0,0); d.sensor_fit='HORIZONTAL'; d.sensor_width=36; d.lens=36*DIST/FW; d.shift_y=(zc-eye)/FW; S.camera=o
S.render.filepath=out; S.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
