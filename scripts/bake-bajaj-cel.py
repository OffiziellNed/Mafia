import bpy,bmesh,math,json,base64,struct,sys,mathutils
argv=sys.argv[sys.argv.index('--')+1:];T=int(argv[0]);TW=int(argv[1]);OUT=argv[2]
sc=bpy.context.scene;dg=bpy.context.evaluated_depsgraph_get()
WHEELS=['Cylinder.171','Cylinder.002','Cylinder.001']  # depan, kiri(x kecil), kanan
SKIP={'Helper Cube'}
def key(mn):
    if mn is None: return 'hitam'
    if mn.startswith('Outline'): return None
    if mn.startswith('Prism Glass'): return 'kaca'
    if mn=='Velg_Silver': return 'velg'
    if mn in('HEAD LIGHT.001','Material.017'): return 'lampuK'
    if mn=='RED LIGHT': return 'lampuO'
    if mn=='Material.008': return 'lampuM'
    if mn=='Material.004': return 'oranyeTua'
    if mn in('Material.002','Material.005','Material.013','Material.014','Material.020'): return 'oranye'
    return 'hitam'
objs=[o for o in sc.objects if o.type=='MESH' and o.name not in SKIP and o.visible_get()]
for o in objs:
    for m in o.modifiers:
        if m.type=='SOLIDIFY': m.show_viewport=False;m.show_render=False
dg.update()
S=1.42/2.363
def bake(o):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg)
    me.transform(o.matrix_world)
    if o.matrix_world.determinant()<0: me.flip_normals()
    bm=bmesh.new();bm.from_mesh(me)
    mats=[s.material.name if s.material else None for s in o.material_slots]
    dead=[f for f in bm.faces if mats and key(mats[min(f.material_index,len(mats)-1)]) is None]
    bmesh.ops.delete(bm,geom=dead,context='FACES')
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5)
    area=sum(f.calc_area() for f in bm.faces);n=len(bm.faces)
    bm.to_mesh(me);bm.free()
    t=bpy.data.objects.new(o.name+'_x',me);sc.collection.objects.link(t)
    for s in o.material_slots: me.materials.append(s.material)
    return t,area,n
items=[]
for o in objs:
    t,a,n=bake(o)
    if n==0: continue
    items.append((o.name,t,a,n))
def decim(t,target,n):
    if target<n:
        m=t.modifiers.new('d','DECIMATE');m.ratio=max(target/n,1e-4);m.use_collapse_triangulate=True
        bpy.context.view_layer.update();d2=bpy.context.evaluated_depsgraph_get()
        me=bpy.data.meshes.new_from_object(t.evaluated_get(d2),depsgraph=d2);t.modifiers.clear();t.data=me
    me=t.data;me.set_sharp_from_angle(angle=math.radians(38));me.calc_loop_triangles();return me
body=[i for i in items if i[0] not in WHEELS];W=lambda i:(i[2]**.8)*(3 if i[0]=="Cube.228" else 1);sa=sum(W(i) for i in body)
G={};WH=[]
def tf(v):return ((v[0]-.7925)*S,(v[2]+.009)*S,-(v[1]+2.196)*S+.77)
def tn(n):return (n[0],n[2],-n[1])
def emit(dst,me,mats,sub=None):
    cn=me.corner_normals
    for lt in me.loop_triangles:
        k=key(mats[lt.material_index] if mats else None)
        if k is None: continue
        g=dst.setdefault(k,{'v':{},'P':[],'N':[],'I':[]})
        for li,vi in zip(lt.loops,lt.vertices):
            p=tf(me.vertices[vi].co);
            if sub:p=(p[0]-sub[0],p[1]-sub[1],p[2]-sub[2])
            nn=tn(cn[li].vector)
            q=tuple(round(c*20000) for c in p)+tuple(round(c*127) for c in nn)
            if q not in g['v']:g['v'][q]=len(g['P']);g['P'].append(q[:3]);g['N'].append(q[3:])
            g['I'].append(g['v'][q])
stat=[]
for nm,t,a,n in body:
    tgt=max(16,int(T*W((nm,t,a,n))/sa));me=decim(t,tgt,n)
    mats=[m.name if m else None for m in me.materials];emit(G,me,mats);stat.append((nm,n,len(me.loop_triangles)))
for wn in WHEELS:
    nm,t,a,n=[i for i in items if i[0]==wn][0]
    bb=[t.matrix_world@mathutils.Vector(c) for c in t.bound_box]
    me=decim(t,TW,n);cs=[min(v.co[i] for v in me.vertices)/2+max(v.co[i] for v in me.vertices)/2 for i in range(3)]
    c=tf(cs);D={};mats=[m.name if m else None for m in me.materials];emit(D,me,mats,sub=c)
    WH.append({'c':[round(x,4) for x in c],'g':D});stat.append((nm,n,len(me.loop_triangles)))
def pack(g):
    P=base64.b64encode(struct.pack('<%dh'%(len(g['P'])*3),*[c for p in g['P'] for c in p])).decode()
    N=base64.b64encode(struct.pack('<%db'%(len(g['N'])*3),*[max(-127,min(127,c)) for p in g['N'] for c in p])).decode()
    I=base64.b64encode(struct.pack('<%dH'%len(g['I']),*g['I'])).decode()
    return {'p':P,'n':N,'i':I}
out={'g':{k:pack(v) for k,v in G.items()},'w':[{'c':w['c'],'g':{k:pack(v) for k,v in w['g'].items()}} for w in WH]}
json.dump(out,open(OUT,'w'),separators=(',',':'))
tot=0
for k,v in G.items():print('GRP',k,'tris',len(v['I'])//3,'verts',len(v['P']));tot+=len(v['I'])//3
print('BODYTRIS',tot)
for w in WH:print('WHEEL',w['c'],{k:len(v['I'])//3 for k,v in w['g'].items()})
for s in sorted(stat,key=lambda s:-s[2])[:15]:print('OBJ',s)
