from build_pixel_mascots import Sprite
from pathlib import Path
from math import sin,cos,pi
out=Path('dist/pixel-art');out.mkdir(exist_ok=True)
B=('#f6da92','#bd8a4c','#74512c');T=('#6c9996','#396263','#203f45');C=('#e3ae7a','#a46942','#66432f');P=('#fff1be','#d5bc81','#977747')
def sprite():return Sprite(B)
def gear(s,x,y,r):
 s.ellipse(x,y,r,r,B)
 for i in range(8):s.box(round(x+(r-1)*cos(i*pi/4))-2,round(y+(r-1)*sin(i*pi/4))-2,4,4,B)
 s.ellipse(x,y,max(2,r-4),max(2,r-4),T);s.box(x-1,y-1,3,3,B)
def save(name,s): (out/(name+'.svg')).write_text(s.svg())
s=sprite();s.box(10,36,7,22,T);s.box(47,36,7,22,T);s.box(10,51,44,4,C);s.box(6,30,52,8,C);s.box(13,19,16,11,T);s.box(10,17,22,4,B);s.line(20,22,20,34,'#d4b578',2);s.box(35,21,4,9,T);s.box(38,17,15,5,T);gear(s,43,28,7);save('workbench',s)
s=sprite();s.ellipse(32,22,15,16,('#c4e3be','#85b79c','#567e73'));s.box(17,21,30,27,('#c4e3be','#85b79c','#567e73'));s.box(15,48,35,5,B);s.box(20,53,25,5,C);s.line(32,10,32,46,'#dbbe7a',2);s.line(32,44,28,31,'#365847',2);s.poly([(29,36),(21,27),(20,34)],('#a0c778','#609564','#3c6247'));s.poly([(32,33),(40,23),(42,30)],('#a0c778','#609564','#3c6247'));gear(s,48,47,9);save('terrarium',s)
s=sprite();s.box(17,54,31,5,B);s.line(32,53,24,35,'#634a2e',5);s.line(24,35,38,20,'#634a2e',5);s.line(32,53,24,35,'#dab66e',2);s.line(24,35,38,20,'#dab66e',2);s.box(22,32,7,7,C);s.poly([(31,17),(44,10),(54,28),(33,36)],T);s.poly([(33,33),(53,26),(54,30),(36,39)],('#fff5c3','#e5c67c','#a78346'));gear(s,32,54,7);save('lamp',s)
s=sprite();s.ellipse(32,32,25,25,B);s.ellipse(32,32,20,20,T);s.ellipse(32,32,16,16,('#bfdfcf','#8cb9b0','#537e7b'));s.poly([(18,37),(26,29),(32,35),(38,28),(47,35),(43,45),(23,46)],T);s.ellipse(38,25,5,5,P)
for i in range(8):s.box(round(32+22*cos(i*pi/4))-1,round(32+22*sin(i*pi/4))-1,3,3,C)
s.box(4,28,7,9,C);s.box(54,28,7,9,C);save('porthole',s)
s=sprite();s.ellipse(32,45,27,9,C);s.box(5,39,54,6,T);s.ellipse(32,39,27,10,B);s.ellipse(32,39,21,6,T);gear(s,32,37,9);save('gear-platform',s)
s=sprite();s.box(18,23,29,31,T);s.ellipse(32,54,17,5,C);s.line(22,26,22,14,'#bd8c56',4);s.line(22,14,32,14,'#bd8c56',4);s.line(45,44,55,44,'#bd8c56',4);s.line(55,44,55,27,'#bd8c56',4);s.ellipse(36,26,12,12,B);s.ellipse(36,26,8,8,P);s.line(36,26,40,21,'#64452a',2);s.box(26,41,14,2,B);s.box(26,47,14,2,B);gear(s,50,17,8);s.rect(33,4,3,5,'#cbdfc7');save('pressure-engine',s)
for name,color in [('clock',T),('coin',C),('pencil',('#829199','#526067','#303d43'))]:
 s=sprite();s.box(21,41,7,16,C);s.box(37,41,7,16,C);s.box(16,56,14,5,('#78664f','#4d4438','#332e29'));s.box(36,56,14,5,('#78664f','#4d4438','#332e29'));s.line(19,29,10,43,'#b38e5b',4);s.line(45,29,54,43,'#b38e5b',4);s.box(6,42,8,6,B);s.box(51,42,8,6,B);s.poly([(21,24),(43,24),(48,45),(17,45)],color);s.box(26,26,12,15,C);s.box(27,36,10,8,('#9d7b50','#755639','#503b2b'));s.rect(23,27,2,2,'#e0ba75');s.rect(40,27,2,2,'#e0ba75');save('folk-body-'+name,s)
# A pixel festival medallion for the draggable lottery shortcut.
s=Sprite(('#f4d787','#b87539','#74472b'));s.ellipse(32,32,29,29);s.ellipse(32,32,25,25,('#aa4f5a','#792d49','#4d253d'));s.box(14,21,37,26,('#1d7779','#19565d','#153a48'));s.poly([(6,23),(19,19),(32,9),(45,19),(59,23)]);s.box(15,25,35,5,('#db6950','#a94142','#702c3a'));s.box(23,33,18,15,('#f5dfad','#bd9b5b','#836336'));s.line(32,33,32,47,'#745535',1);s.rect(28,39,2,2,'#78482f');s.rect(35,39,2,2,'#78482f');save('fortune-badge',s)
print('Built 6 pixel props, 3 Toolfolk bodies and fortune medallion')
