"""Cool, clean UI edition of the shared pixel silhouettes. Game art stays in v2."""
from pathlib import Path
import build_pixel_characters_v2 as art
art.OUT=Path('dist/pixel-mascots/v2-ui');art.OUT.mkdir(parents=True,exist_ok=True)
art.INK='#263c5a';art.CREAM='#ffffff';art.BLUSH='#f2a9bd'
art.RAMPS.update({
 'blue':['#f5fcff','#d6efff','#87caf4','#4e9dd9','#326bb1'],
 'mint':['#f5fffc','#d2f4ea','#86d9c4','#47b69c','#298578'],
 'pink':['#fff8fc','#ffe1ee','#f4aecb','#d979a9','#a94e88'],
 'orange':['#fff9f3','#ffe2c6','#ffc087','#ee9860','#bf6b42'],
 'purple':['#fcfaff','#ece2ff','#c7aff1','#a181d4','#7556ad'],
 'gold':['#fffdf3','#fff0bb','#ffdb76','#eab744','#bb8430'],
 'paper':['#ffffff','#f5f9ff','#e5edf6','#c7d7e8','#95adc8'],
 'metal':['#fbfdff','#e4eff7','#bfd2e4','#8faec9','#607e9f'],
})
if __name__=='__main__':art.build()
