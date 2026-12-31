# Blender scenes behind the Services pictures. Needs Python 3.13 and `pip install bpy`.
# Usage: python service-scenes.py <1-5> 1920 1080 110 /full/path/out.png
import bpy, sys, math, random
from mathutils import Vector
which, W, H, SPP, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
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

if which=='1': # a pop-up: a room of light standing on its own in the dark
    floor=mat('floor',(0.012,0.010,0.009),0.13,bump=(1.6,0.12,0.03)); grid(lambda u,v:((u-.5)*40,(v-.3)*40,0),1,1,floor)
    glass=mat('glass',(1,0.93,0.88),0.03,trans=1,ior=1.42); steel=mat('steel',(0.02,0.018,0.016),0.3,1)
    X,Y,Z=1.9,1.4,2.7
    def flute(u,v): return (-X+u*1.75, 0.028*abs(math.sin(u*math.pi*20)), v*Z)
    box(-.15,-Y,0,.05,.05,Z+.1,steel); a=grid(flute,400,1,glass,(0,-Y,0.06)); a.modifiers.new('s','SOLIDIFY').thickness=0.012
    def fluteS(u,v): return (0.028*abs(math.sin(u*math.pi*32)), (u-.5)*2*Y, v*Z)
    for sx in(-1,1): b=grid(fluteS,640,1,glass,(sx*X,0,0.06)); b.modifiers.new('s','SOLIDIFY').thickness=0.012
    for x in(-X,X):
        for y in(-Y,Y): box(x,y,0,0.06,0.06,Z+0.12,steel)
    box(0,0,Z+0.08,2*X+0.1,2*Y+0.1,0.07,steel); box(0,0,0,2*X+0.1,2*Y+0.1,0.05,steel)
    back=mat('back',(0.5,0.06,0.01),0.7,emit=(1,.07,.004),power=0.7); mesh('bk',[(-X,Y-.1,.06),(X,Y-.1,.06),(X,Y-.1,Z),(-X,Y-.1,Z)],[(0,1,2,3)],back,False)
    area((0,-.1,Z),(0,0,0),1.6,120,(1,.5,.22)); area((.9,-.9,2.55),(.9,-.2,.8),.5,70,(1,.55,.28)); lathe([(0,0),(.62,0),(.62,.02),(0,.02)],mat('disc',(0,0,0),1,emit=(1,.4,.1),power=2.6),(0,Y-.16,1.55)).rotation_euler=(math.pi/2,0,0)
    white=mat('pl',(0.62,0.42,0.32),0.5); red=mat('ob',(0.42,0.02,0.004),0.12,coat=1)
    for x,h in((-1.15,0.8),(.32,.72),(.92,1.08),(1.5,.55)): box(x,-.2,0.05,0.4,0.4,h,white); lathe([(0,0),(.12,.01),(.15,.12),(.09,.26),(.04,.33),(.045,.4),(0,.41)],red,(x,-.2,h+.05),64,1.35)
    area((-5,-3,5),(0,0,1),2,40,(1,.5,.3)); cam((-2.2,-9.4,1.2),(0,0,1.28),41,2.8,(0,-1.4,1.3),-.2)
if which=='2': # a table, late, still going
    lac=mat('lac',(0.012,0.006,0.005),0.09,coat=1,bump=(3,0.04,0.01)); grid(lambda u,v:((u-.5)*2.4,(v-.12)*5,0),1,1,lac)
    wax=mat('wax',(0.86,0.72,0.58),0.45); wax.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=0.4; wax.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(.06,.02,.01)
    brass=mat('brass',(0.75,0.42,0.16),0.18,1); glass=mat('g',(1,1,1),0.0,trans=1,ior=1.45); wine=mat('w',(0.42,0.008,0.012),0.0,trans=1,ior=1.33); fl=mat('fl',(0,0,0),1,emit=(1,.42,.1),power=26)
    def candle(x,y,h):
        lathe([(0,0),(.042,0),(.044,.006),(.02,.012),(.011,.02),(.010,.06),(.017,.075),(.017,.1),(.0125,.1),(.0125,.085)],brass,(x,y,0)); lathe([(0,.085),(.0105,.085),(.0095,.085+h),(.007,.09+h),(0,.088+h)],wax,(x,y,0))
        lathe([(0,0),(.0045,.004),(.0068,.012),(.0052,.024),(.0022,.037),(0,.046)],fl,(x,y,.094+h),24); point((x,y,.118+h),2.3,GOLD,.012)
    def coupe(x,y,s=1):
        lathe([(0,0),(.036,.001),(.036,.003),(.006,.007),(.0035,.02),(.0035,.09),(.008,.1),(.03,.112),(.047,.135),(.05,.158),(.0488,.158),(.0457,.136),(.029,.1145),(.004,.104),(0,.104)],glass,(x,y,0),72,s); lathe([(0,.1045),(.0285,.115),(.0452,.1365),(.047,.146),(0,.146)],wine,(x,y,0),72,s)
    plate=mat('pt',(0.03,0.02,0.018),0.22,coat=1); linen=mat('ln',(0.35,0.025,0.012),0.85,sheen=1,sheenc=(1,.4,.2),bump=(400,.15,.001)); silver=mat('sv',(.8,.7,.62),.12,1)
    for i,(x,h) in enumerate([(0.03,.27),(-.07,.2),(.05,.31),(-.04,.23),(.06,.28),(-.03,.33),(.05,.22),(-.05,.29),(.03,.25)]): candle(x,-.05+i*.27,h)
    for y in(-.12,.42,.96,1.5):
        for s in(-1,1):
            lathe([(0,.004),(.09,.004),(.13,.016),(.134,.018),(.13,.02),(.088,.009),(0,.008)],plate,(s*.33,y,0),96); coupe(s*.17,y+.13); 
            grid(lambda u,v,s=s:((u-.5)*.09,(v-.5)*.2,.022+.012*math.sin(u*9+v*2)+.004*math.sin(v*14)),40,60,linen,(s*.33,y,0)).modifiers.new('s','SOLIDIFY').thickness=.002
            box(s*.33+.155,y,.001,.012,.2,.003,silver,.001); box(s*.33-.155,y,.001,.012,.2,.003,silver,.001)
    for i in range(26): point((random.uniform(-3,3),random.uniform(4,7),random.uniform(.2,2)),.01,GOLD); lathe([(0,-.016),(.016,0),(0,.016)],fl,(random.uniform(-3,3),random.uniform(4,7.5),random.uniform(.1,1.9)),12)
    area((-1.5,.5,1.6),(0,.4,0),1,7,EMBER); area((1.8,2.5,1.4),(0,.6,0),.8,9,WARM); cam((-.46,-1.0,.36),(.03,.36,.215),42,2.4,(-.02,.2,.2),-.18)
if which=='3': # the second before the curtain
    vel=mat('vel',(0.33,0.008,0.004),0.75,sheen=1,sheenc=(1,.22,.08),bump=(260,.12,.002)); fl=mat('f',(0.014,0.009,0.008),0.11,bump=(2,0.06,.01)); grid(lambda u,v:((u-.5)*24,(v-.6)*24,0),1,1,fl)
    def cur(side):
        ph=[random.uniform(0,6) for _ in range(6)]
        def f(u,v):
            open_=0.05+0.5*(1-v)**2.0*(1-u)**1.4; x=open_+u*4.6+ .03*math.sin(v*5+u*20+ph[0]); q=u*4.6*10.5+.5*math.sin(u*9+ph[1])+.25*math.sin(v*3+u*7+ph[2])
            amp=(.15+.05*math.sin(u*13+ph[3]))*(.75+.4*(1-v)); y=amp*math.sin(q)+.035*math.sin(q*2.1+v*2+ph[4]); return (side*x,y,-.02+v*5.2)
        grid(f,900,60,vel)
    cur(-1); cur(1)
    wh=mat('wh',(.75,.4,.25),.9); mesh('gl',[(-1.6,2.6,0),(1.6,2.6,0),(1.6,2.6,5),(-1.6,2.6,5)],[(0,1,2,3)],wh,False)
    area((0,1.2,.05),(0,2.6,1.0),.5,42,(1,.25,.05)); area((0,1.7,4.6),(0,-2.2,0),.35,900,(1,.4,.13),.35); area((-1,-6,3.4),(0,0,1.4),3,60,(1,.4,.28)); area((-5.2,-1.3,3.6),(-.8,0,1.6),.7,110,(1,.36,.2)); area((4.8,-1.2,3),(1.2,0,1.6),.7,150,(1,.2,.06))
    ob=mat('ob',(0.02,.015,.012),.2,coat=1); box(0,.7,0,.34,.34,.8,ob); lathe([(0,0),(.07,.0),(.075,.02),(.03,.06),(.03,.09),(.1,.2),(.12,.32),(.08,.45),(.03,.52),(.035,.6),(0,.61)],mat('vz',(.9,.4,.2),.02,trans=1,ior=1.45),(0,.7,.8)); 
    cam((-.9,-6.2,.95),(.0,0,1.35),42,4,(0,0,1.4))
if which=='4': # a show floor, before the doors open
    fl=mat('f',(0.013,0.011,0.011),0.1,bump=(1.2,0.07,.02)); grid(lambda u,v:((u-.5)*60,(v-.1)*60,0),1,1,fl); blk=mat('b',(0.02,.016,.014),.35,bump=(9,.05,.004)); warm=mat('wm',(0,0,0),1,emit=(1,.33,.08),power=7); em=mat('em',(0,0,0),1,emit=(1,.09,.008),power=5); pan=mat('pan',(0,0,0),1,emit=(1,.08,.006),power=.8); wood=mat('wd',(.16,.05,.02),.3,coat=.4); lea=mat('le',(.2,.022,.008),.42,sheen=.5,bump=(60,.1,.002))
    for i in range(7):
        y=i*2.7
        for s in(-1,1):
            x=s*2.3; g=em if (i+(s>0))%3==0 else warm
            box(x+s*1.2,y,0,.14,2.2,3,blk); box(x,y+1.04,0,2.4,.12,3,blk); box(x,y,3,2.54,2.3,.12,blk)
            box(x,y-1.1,2.96,2.4,.025,.035,g,0); box(x-s*1.2,y-1.1,0.02,.025,.025,2.96,g,0); box(x+s*1.12,y,.9,.02,1.7,1.35,pan,0)
            box(x,y+.2,0,1.2,.42,.95,wood); lathe([(0,0),(.27,0),(.29,.08),(.29,.4),(.25,.46),(0,.46)],lea,(x-s*.62,y-.6,0))
            area((x,y,2.9),(x,y,0),1.2,34,WARM)
    ring=mat('rg',(0,0,0),1,emit=(1,.5,.2),power=8)
    for i in range(4):
        d=bpy.data.curves.new('c','CURVE'); d.dimensions='3D'; s=d.splines.new('NURBS'); 
        bpy.ops.mesh.primitive_torus_add(location=(0,1.5+i*4.4,3.5),major_radius=.85,minor_radius=.018,major_segments=128); bpy.context.object.data.materials.append(ring)
    cam((-.55,-6.2,1.35),(.12,3,1.6),32,4,(0,.5,1.4),-.15)
if which=='5': # something for you
    fl=mat('f',(0.018,0.009,0.007),0.16,coat=.4,bump=(2.5,.05,.008)); grid(lambda u,v:((u-.5)*12,(v-.3)*12,0),1,1,fl); blk=mat('b',(0.016,.012,.011),.42,bump=(420,.09,.0008)); sat=mat('s',(.62,.045,.006),.26,sheen=.6,sheenc=(1,.5,.3)); 
    sn=sat.node_tree.nodes['Principled BSDF']; sn.inputs['Anisotropic'].default_value=.6
    A=.5; h=.36; t=.012
    for s in(-1,1): box(s*(A/2-t/2),0,0,t,A,h,blk,.002); box(0,s*(A/2-t/2),0,A,t,h,blk,.002)
    box(0,0,.0,A-.01,A-.01,.01,blk,0)
    point((-.05,-.05,.385),1.7,(1,.42,.12),.03); point((.1,.1,.39),1.7,(1,.36,.1),.03); tis=mat('t',(.95,.4,.18),.7); grid(lambda u,v:((u-.5)*.476,(v-.5)*.476,.315+.012*math.sin(u*23+v*9)+.01*math.sin(v*31-u*13)+.006*abs(math.sin(u*41+v*37))),140,140,tis)
    # lid, leaning on the box
    from mathutils import Euler, Matrix
    e=bpy.data.objects.new('lid',None); S.collection.objects.link(e); parts=[]
    L=.525; parts.append(box(0,0,0,L,L,.014,blk,.003))
    for s in(-1,1): parts.append(box(s*(L/2-.006),0,-.09,.012,L,.09,blk,.002)); parts.append(box(0,s*(L/2-.006),-.09,L,.012,.09,blk,.002))
    parts.append(box(0,0,.0142,.062,L+.004,.002,sat,.0005)); parts.append(box(0,0,.0146,L+.004,.062,.002,sat,.0005))
    def loop(s): return [(0,0,.024),(s*.07,.012,.085),(s*.15,.02,.10),(s*.185,.012,.062),(s*.13,-.004,.026),(0,0,.022)]
    for s,rz in((1,.25),(-1,.25),(1,1.55),(-1,1.75)): parts.append(ribbon([(x*(1 if abs(rz)<1 else .8),y,z*(1 if abs(rz)<1 else .85)) for x,y,z in loop(s)],.058,sat,rz=rz))
    for s,rz in((1,-.5),(1,-2.4)): parts.append(ribbon([(0,0,.024),(s*.07,.01,.045),(s*.14,0,.022),(s*.21,.012,.034),(s*.265,0,.02)],.052,sat,rz=rz))
    parts.append(lathe([(0,.0),(.024,.006),(.031,.024),(.024,.042),(0,.048)],sat,(0,0,.018),32))
    for p in parts: p.parent=e
    e.location=(.012,.035,.452); e.rotation_euler=(math.radians(-10),math.radians(5),math.radians(9))
    for s in(-1,1): box(0,s*(A/2+.0012),0,.062,.002,h,sat,0); box(s*(A/2+.0012),0,0,.002,.062,h,sat,0)
    area((-1.5,.5,1.3),(0,0,.45),.5,34,(1,.5,.3)); area((1.1,-.5,1.9),(0,0,.4),.35,22,(1,.3,.1)); area((-.3,-1.9,1.7),(0,0,.4),.8,12,(1,.6,.42)); cam((-.95,-1.75,1.02),(.0,.0,.31),50,4,(-.04,-.2,.44),-.2)
S.render.filepath=out; S.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
