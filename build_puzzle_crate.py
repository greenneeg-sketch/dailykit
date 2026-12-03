"""Detailed pixel-grid crate; local deterministic SVG asset, no external image dependency."""
from pathlib import Path
import random
r=random.Random(271028);a=[]
def path(d,c):a.append(f'<path d="{d}" fill="{c}"/>')
def rect(x,y,w,h,c):a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>')
path('M12 6h94l16 12v96l-12 10H12l-8-8V16z','#352e30')
# Top bevel and dark side give a shallow three-dimensional wooden case.
path('M12 10h92l12 10H22z','#e0b37a');path('M106 14l12 8v88l-10 8z','#674632')
rect(12,20,94,96,'#9a653d');rect(16,22,86,90,'#b8814d')
for y in [24,42,60,78,96]:
 rect(18,y,82,15,'#bd8a53');rect(18,y,82,3,'#d3a46b');rect(18,y+14,82,2,'#65432c')
 for k in range(8):
  x=r.randrange(20,85);w=r.randrange(4,16);yy=r.randrange(y+4,y+13)
  rect(x,yy,min(w,98-x),1,r.choice(['#966236','#a67140','#dbad72','#c9975c']))
# Small wood knots on three planks; colour bands remain legible at game size.
for x,y in [(31,31),(79,67),(37,103)]:
 rect(x,y,10,2,'#895a35');rect(x-2,y+2,3,3,'#895a35');rect(x+9,y+2,3,3,'#895a35');rect(x,y+5,10,1,'#e1b982');rect(x+2,y+2,5,2,'#785030')
# Framing posts, end-grain shadows and two diagonal reinforcing planks.
rect(12,18,9,98,'#d5a46c');rect(12,18,3,98,'#efc58d');rect(20,22,2,92,'#70482e')
rect(96,20,10,96,'#cc965d');rect(96,20,3,92,'#e6b980');rect(104,22,3,92,'#6a452f')
path('M20 24h8v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v14h-8v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6z','#593e30')
path('M22 22h7v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v6h6v13h-7v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6v-6h-6z','#e1b278')
for k in range(10):rect(25+k*6,28+k*6,3,2,'#b37e49')
# Steel corner guards, holes, screw heads and a front inspection stamp.
for x,y in [(10,18),(90,18),(10,100),(90,100)]:
 rect(x,y,16,15,'#4b5158');rect(x,y,16,3,'#abb9ba');rect(x,y+3,3,11,'#7e9094');rect(x+13,y+4,3,11,'#343d43')
 for sx,sy in [(x+5,y+5),(x+10,y+9)]:
  rect(sx,sy,4,4,'#c3c9bc');rect(sx+1,sy+1,2,2,'#4c585a')
rect(48,46,19,15,'#b5824f');rect(50,48,15,11,'#926844');rect(53,50,9,2,'#d6b17d');rect(53,54,6,2,'#d6b17d')
rect(108,32,3,60,'#8f633f');rect(114,38,2,44,'#3b342d');rect(22,13,68,2,'#f0c990')
Path('dist/puzzle-items/box.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" shape-rendering="crispEdges">'+''.join(a)+'</svg>')
