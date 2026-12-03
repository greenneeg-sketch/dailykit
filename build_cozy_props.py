"""Furniture designed directly on a 48x48 pixel grid; no filtered smooth art."""
from pathlib import Path
OUT=Path('dist/pixel-art')
PAL={'outline':'#535c58','wood':'#c7aa85','wood-light':'#e7d1ae','wood-dark':'#a58a6e','sage':'#a8bd9f','sage-light':'#d1ddbb','sage-dark':'#7f9f88','cream':'#f4e9cc','blue':'#b4d2d0','blue-dark':'#88aaa8','pink':'#d7b5ae','pink-light':'#efdbcd','gold':'#d8be8e','glass':'#cfdfd7'}
class P:
 def __init__(self):self.g={}
 def r(self,x,y,w,h,c):
  c=PAL.get(c,c)
  for yy in range(y,y+h):
   for xx in range(x,x+w):
    if 0<=xx<48 and 0<=yy<48:self.g[xx,yy]=c
 def box(self,x,y,w,h,c):self.r(x-1,y-1,w+2,h+2,'outline');self.r(x,y,w,h,c)
 def save(self,name):
  runs=[]
  for y in range(48):
   x=0
   while x<48:
    c=self.g.get((x,y));a=x
    while x<48 and self.g.get((x,y))==c:x+=1
    if c:runs.append(f'<rect x="{a}" y="{y}" width="{x-a}" height="1" fill="{c}"/>')
  (OUT/(name+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" shape-rendering="crispEdges">'+''.join(runs)+'</svg>')
p=P();p.box(8,27,4,15,'wood-dark');p.box(36,27,4,15,'wood-dark');p.box(5,22,38,7,'wood');p.r(6,22,36,2,'wood-light');p.box(10,29,12,7,'cream');p.r(15,32,3,1,'wood-dark');p.box(25,29,12,7,'sage');p.r(30,32,3,1,'sage-dark');p.box(12,12,8,9,'blue');p.r(13,12,6,2,'cream');p.box(28,15,9,6,'pink');p.r(29,15,7,2,'pink-light');p.save('cozy-desk')
p=P();p.box(17,28,16,5,'wood-light');p.box(19,33,12,9,'pink');p.r(20,33,10,2,'pink-light');p.r(24,16,2,12,'sage-dark');p.box(17,17,6,5,'sage');p.r(16,16,5,3,'sage-light');p.box(27,12,6,6,'sage');p.r(28,12,4,2,'sage-light');p.r(25,21,5,2,'sage-dark');p.save('cozy-plant')
p=P();p.box(17,38,16,3,'wood');p.box(24,19,3,18,'sage-dark');p.box(17,11,18,3,'cream');p.box(14,14,24,10,'cream');p.r(15,14,22,2,'pink-light');p.box(12,23,28,3,'pink');p.r(14,23,24,1,'pink-light');p.box(23,27,5,3,'gold');p.save('cozy-lamp')
p=P();p.box(9,8,30,29,'wood');p.box(12,11,24,23,'blue');p.r(13,12,22,10,'glass');p.r(25,14,5,4,'cream');p.r(14,27,20,6,'sage');p.r(22,11,3,23,'wood-light');p.r(12,22,24,2,'wood-light');p.box(6,36,36,4,'wood-light');p.r(7,8,3,25,'cream');p.r(38,8,3,25,'cream');p.save('cozy-window')
p=P();p.box(5,17,38,18,'pink');p.r(8,19,32,14,'pink-light');p.r(10,21,28,10,'cream');p.r(12,23,24,6,'sage-light');p.r(2,20,3,2,'wood-light');p.r(2,25,3,2,'wood-light');p.r(2,30,3,2,'wood-light');p.r(43,20,3,2,'wood-light');p.r(43,25,3,2,'wood-light');p.r(43,30,3,2,'wood-light');p.save('cozy-rug')
p=P();p.box(8,19,33,20,'cream');p.box(6,14,37,7,'sage');p.r(7,14,35,2,'sage-light');p.r(9,21,31,3,'wood-light');p.box(20,23,9,8,'gold');p.r(23,25,3,3,'wood-dark');p.r(11,31,27,2,'pink-light');p.box(17,5,15,4,'wood');p.box(15,8,4,6,'wood');p.box(30,8,4,6,'wood');p.save('cozy-chest')
print('Built 6 pastel pixel-native furniture sprites')
