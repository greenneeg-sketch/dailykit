"""Pixel-native special tiles matching the toolbox character palette."""
from pathlib import Path
from build_pixel_characters_v2 import Pixel,RAMPS,INK,CREAM
O=Path('dist/puzzle-items');O.mkdir(exist_ok=True)
def save(name,s):(O/(name+'.svg')).write_text(s.svg())
s=Pixel('rocket-row','orange');s.poly([(13,37),(30,37),(30,60),(13,60),(21,49)],RAMPS['gold']);s.poly([(22,31),(35,31),(35,67),(22,67),(29,49)],RAMPS['pink']);s.box(28,35,41,28,RAMPS['paper'],3);s.poly([(63,35),(84,49),(63,63)],RAMPS['mint']);s.box(39,36,6,26,RAMPS['orange'],1);s.oval(53,49,7,7,RAMPS['blue']);s.rect(50,45,4,3,CREAM);save('row',s)
s2=Pixel('rocket-col','orange');s2.g={(95-y,x):c for (x,y),c in s.g.items()};save('col',s2)
s=Pixel('helper-plane','mint');s.poly([(47,15),(56,35),(82,54),(78,61),(56,52),(54,69),(64,78),(61,83),(48,78),(34,83),(31,78),(41,69),(39,52),(18,61),(14,54),(40,35)],RAMPS['mint']);s.box(43,34,12,34,RAMPS['paper'],3);s.oval(48,36,5,8,RAMPS['blue']);s.line(22,54,33,49,RAMPS['gold'][1],3);s.line(63,49,74,55,RAMPS['gold'][1],3);s.rect(44,70,9,5,RAMPS['gold'][2]);save('fly',s)
s=Pixel('area-bomb','purple');s.line(56,25,62,15,INK,5);s.line(62,15,72,16,RAMPS['orange'][2],3);s.oval(46,55,27,28,RAMPS['purple']);s.box(46,23,17,10,RAMPS['metal'],2);s.oval(44,53,15,16,RAMPS['metal']);s.box(40,43,8,20,RAMPS['gold'],1);s.box(34,49,20,8,RAMPS['gold'],1);s.line(27,40,32,35,CREAM,2);s.line(72,7,72,13,RAMPS['gold'][2],3);s.line(79,14,84,14,RAMPS['gold'][2],3);s.line(76,19,80,24,RAMPS['gold'][2],2);save('bomb',s)
s=Pixel('star-toolbox','gold');s.box(31,17,34,8,RAMPS['gold'],2);s.box(27,24,8,9,RAMPS['gold'],1);s.box(61,24,8,9,RAMPS['gold'],1);s.box(16,36,65,43,RAMPS['mint'],4);s.box(13,30,70,12,RAMPS['gold'],2)
for x,col in [(22,'blue'),(33,'pink'),(44,'purple'),(55,'mint'),(66,'orange')]:s.box(x,48,7,20,RAMPS[col],1)
s.box(39,37,19,14,RAMPS['paper'],1);s.rect(46,40,5,3,RAMPS['gold'][3]);s.rect(43,43,11,3,RAMPS['gold'][3]);s.rect(46,46,5,2,RAMPS['gold'][3]);s.line(20,72,75,72,RAMPS['mint'][4],2);save('rainbow',s)
print('Built 5 pixel special items')
