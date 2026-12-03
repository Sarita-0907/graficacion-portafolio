# Original, independently exported assets for the educational workshop.
import trimesh as t, numpy as np
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public/models'; out.mkdir(parents=True,exist_ok=True)
def build(name,parts):
 s=t.Scene()
 for i,(kind,size,pos,color) in enumerate(parts):
  if kind=='box': m=t.creation.box(extents=size)
  else:
   m=t.creation.cylinder(radius=size[0],height=size[1],sections=24); m.apply_transform(t.transformations.rotation_matrix(np.pi/2,[1,0,0]))
  m.apply_translation(pos);m.visual.face_colors=color;s.add_geometry(m,node_name=f'{name}_{i}')
 s.export(out/f'{name}.glb')
def b(d,p,c): return ('box',d,p,c)
def cy(d,p,c): return ('cyl',d,p,c)
black=[30,36,41,255];steel=[165,174,181,255];gold=[210,170,77,255];green=[22,106,87,255];blue=[35,105,155,255];yellow=[238,164,28,255]
parts=[b((1.5,.06,.88),(0,.03,0),green),b((.53,.12,.52),(-.18,.12,0),black),b((.42,.04,.42),(-.18,.20,0),steel),b((.27,.13,.25),(.61,.11,0),steel),b((.25,.08,.65),(-.57,.11,0),black)]
for i in range(18):
 x=-.68+i*.08
 for z in [-.37,.37]:parts += [b((.052,.12,.065),(x,.13,z),black),b((.018,.07,.018),(x,.22,z),gold)]
for i in range(6): parts.append(b((.06,.05,.07),(.13+i*.07,.08,.14),gold))
build('esp32',parts)
parts=[b((.7,.48,.5),(0,.24,0),blue),b((.7,.12,.5),(0,.52,0),black),cy((.14,.09),(0,.61,0),steel),b((.58,.05,.1),(0,.66,0),yellow),b((.1,.06,.4),(.23,.68,0),steel)]
for x in [-.26,.26]:parts.append(b((.09,.08,.68),(x,.04,0),steel))
build('servo',parts)
parts=[b((.8,.05,.36),(0,.025,0),green),b((.28,.1,.28),(-.17,.1,0),black)]
for x in [-.2,.2]:parts += [cy((.15,.12),(x,.13,.04),steel),cy((.12,.025),(x,.205,.04),black)]
for i in range(4):parts.append(b((.025,.08,.025),(-.12+i*.08,.09,-.15),gold))
build('sensor',parts)
parts=[cy((.48,.65),(0,.325,0),steel),cy((.35,.08),(0,.69,0),black),cy((.12,.22),(0,.84,0),steel)]
for i in range(12):
 a=i*np.pi/6;parts.append(b((.08,.58,.08),(.46*np.cos(a),.32,.46*np.sin(a)),black))
build('motor',parts)
