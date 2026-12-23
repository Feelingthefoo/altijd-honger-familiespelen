"""Run from this directory with manifold3d, matplotlib, numpy and trimesh."""
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
from manifold3d import CrossSection as C
import trimesh

def box(w,h,y):
    return C.square((w,h),True).translate((0,y))

def oval(w,h,x,y):
    return C.circle(1,128).scale((w/2,h/2)).translate((x,y))

def text(s,w,y):
    p=TextPath((0,0),s,prop=FontProperties(family='DejaVu Sans',weight='bold'))
    b=p.get_extents()
    a=w/b.width
    return C([(q[::-1]-[b.x0+b.width/2,b.y0+b.height/2])*a+[0,y] for q in p.to_polygons()])

def export(m,name):
    raw=m.to_mesh()
    mesh=trimesh.Trimesh(raw.vert_properties[:,:3],raw.tri_verts)
    mesh.export(name+'.stl')
    check=trimesh.load(name+'.stl')
    assert check.is_volume and check.is_watertight and len(check.split())==1
    print(name,check.extents)

# Stem, plinth and hidden mounting tab
body=box(64,14,7)+box(96,34,30).offset(3)
body+=C([[(-38,49),(38,49),(12,61),(10,77),(-10,77),(-12,61)]])
cup=oval(112,142,0,139)^box(120,76,106)
body+=cup+box(115,6,144).offset(2)
for x in [-50,50]:
    body+=oval(58,54,x,114)-oval(44,40,x,114)
body+=box(28,4,70).offset(1)
ink=box(112,2,144)+box(26,2,70)
ink+=text('SARAH',82,118)+text('2026',36,98)
ink+=text('FAMILIESPELEN',84,35)+text('KAMPIOEN',49,21)
ink+=box(92,27,30).offset(2)-box(92,27,30).offset(0.6)
for x in [-33,33]:
    ink+=box(11,1.4,98).translate((x,0))
    ink+=box(10,1.4,21).translate((x,0))
assert (ink-body).area()<0.001
export(body.extrude(5)+ink.extrude(1).translate((0,0,5)),'Sarah')
slot=box(64.6,5.5,0)
base=box(106,45,0).offset(8).extrude(15)-slot.extrude(14).translate((0,0,2))
export(base,'Voet')
export((box(73,13,0)-slot).extrude(4),'Pastest')
fig,ax=plt.subplots(figsize=(6,6))
ax.set_aspect('equal')
ax.axis('off')
fig.patch.set_facecolor('#ede8e0')
def paint(shape,color,under):
    for q in sorted(shape.to_polygons(),key=lambda q:-abs(np.sum(q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)))):
        x,y=q.T
        ax.fill(x,y,color=color if np.sum(x*np.roll(y,-1)-y*np.roll(x,-1))>0 else under,lw=0)
paint(body,'#29233f','#ede8e0')
paint(ink,'#fffefa','#29233f')
paint(box(122,15,2.5),'#161529','#ede8e0')
plt.savefig('Sarah.png',bbox_inches='tight',pad_inches=.25)


