"""Run from trofee/ with the same dependencies as model.py."""
from model import C, box, text, export, np, trimesh
from PIL import Image, ImageDraw

# Square pedestal with eased edges and a flat mounting face.
base = box(82,64,0).offset(5).extrude(5)
base += box(78,60,0).offset(3).extrude(32)
base += box(78,60,0).offset(4).extrude(3).translate((0,0,31))
profile = [(0,33),(32,33),(32,36),(29,38),(25,38),(17,43),
           (13,48),(10,56),(10,65),(12,68),(15,71),(15,74),
           (13,76),(15,79),(25,89),(33,99),(39,110),(43,122),
           (46,137),(47,147),(49,149),(49,153),(48,154),
           (44,154),(43,149),(42,138),(39,123),(35,111),
           (29,100),(21,90),(13,83),(0,83)]
cup = base + C([profile]).revolve(144)

# Swept round grips, overlapping the bowl wall at both ends.
from manifold3d import Manifold as M
for side in [-1,1]:
    path = [(32,101),(44,108),(55,117),(64,128),(68,138),
            (68,144),(65,149),(60,150),(55,148),(51,143),(45,140)]
    balls = [M.sphere(4.1,24).translate((side*x,0,z)) for x,z in path]
    for a,b in zip(balls,balls[1:]):
        cup += (a+b).hull()
export(cup,'Beker3D')

plate=box(69,18,0).offset(2)
trim=box(67,16,0).offset(1.7)-box(67,16,0).offset(.8)
letters=text('SARAH',37,3.3)+text('FAMILIESPELEN 2026',56,-5)
badge=plate.extrude(2)+(trim+letters).extrude(.8).translate((0,0,2))
export(badge,'Naamplaat')

# Orthographic preview from the printable meshes.
im=Image.new('RGB',(1400,1660),'#f4efe6')
draw=ImageDraw.Draw(im)
faces=[]
for panel,part in enumerate([cup,badge.rotate((90,0,0)).translate((0,-33,18))]):
    raw=part.to_mesh()
    mesh=trimesh.Trimesh(raw.vert_properties[:,:3],raw.tri_verts)
    view=np.array([.27,-.94,.26])
    right=np.array([.94,.27,0])
    up=np.cross(view,right)
    for tri,n in zip(mesh.triangles,mesh.face_normals):
        if n@view<=0: continue
        x,y,z=tri.mean(axis=0)
        white=z>150 or (panel and y < -35.01)
        light=max(0,n@[-.45,-.58,.65])
        color=np.array([235,232,224] if white else [58,42,87])*(.48+.65*light)
        color+=max(0,n@[-.1,-.84,.53])**24*52
        pts=list(zip(700+tri@right*8.6,1500-tri@up*8.6))
        faces.append((tri.mean(axis=0)@view if not panel else 200-y,pts,tuple(np.clip(color,0,255).astype(int))))
for _,pts,color in sorted(faces,key=lambda f:f[0]):
    draw.polygon(pts,fill=color)
im.resize((700,830),Image.Resampling.LANCZOS).save('Beker3D.png')

