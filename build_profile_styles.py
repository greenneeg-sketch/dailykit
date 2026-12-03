from pathlib import Path
import re
P=Path(__file__).resolve().parent/'dist'
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/member.js' not in s:continue
 en='<html lang="en"' in s;T=lambda a,b:b if en else a
 if '/member-styles.js' not in s:s=s.replace('<script src="/member.js"','<script src="/member-styles.js" defer></script><script src="/member.js"',1)
 if p.parent.name=='account' and 'id="memberStyles"' not in s:
  card='<section id="memberStyles" class="member-card style-shop"><div class="style-shop-heading"><div><span class="member-eyebrow">MY LITTLE STYLE</span><h2>'+T('내 도구 친구 꾸미기','Dress up your tool pal')+'</h2></div><span id="styleBalance" class="member-small"></span></div><div class="style-preview"><div id="styleHero" class="style-art" data-profile-frame="plain"><img id="styleHeroImage" src="/pixel-mascots/v2-ui/timer.svg" width="72" height="72" alt=""></div><div><strong id="styleNick">'+T('나만의 도구 친구','Your own tool pal')+'</strong><small id="styleCurrent">'+T('기본 도구함','Classic toolbox')+'</small></div></div><p class="member-small">'+T('GP로 한 번 구매하면 계속 보관해요. 계정 프로필과 상단 계정 버튼에 표시됩니다.','Unlock once with GP and keep it. Your frame appears on your account profile and the top account button.')+'</p><div id="styleGrid" class="style-grid"></div><div class="style-shop-bottom"><p id="styleStatus" class="member-status" role="status"></p><button id="styleRefresh" class="member-text" type="button">'+T('새로고침','Refresh')+'</button></div></section>'
  s=s.replace('<div class="member-columns">',card+'<div class="member-columns">',1)
 s=s.replace('최근 적립 내역','최근 적립·사용 내역')
 if p.parent.name=='privacy' and 'id="stylesPrivacy"' not in s:s=s.replace('</main>','<section id="stylesPrivacy"><h2>'+T('프로필 꾸미기','Profile styles')+'</h2><p>'+T('구매한 테두리, 착용 설정과 GP 구매 내역을 계정에 보관합니다. 계정 데이터는 본인만 조회할 수 있으며, 회원 탈퇴 시 삭제됩니다.','Purchased frames, equipped style and GP purchase activity are stored in your account. Only you can read this account data; it is deleted on account removal.')+'</p></section></main>')
 if p.parent.name=='terms' and 'id="stylesTerms"' not in s:s=s.replace('</main>','<section id="stylesTerms"><h2>'+T('프로필 테두리','Profile frames')+'</h2><p>'+T('기본 테두리는 무료입니다. GP로 구매한 테두리는 해당 계정에 보관되며 다시 착용할 때 GP가 들지 않습니다. 구매 전 표시된 GP 금액을 확인할 수 있습니다. 테두리는 현금 가치가 없고 양도·현금 교환을 제공하지 않습니다.','The base frame is free. GP-unlocked frames stay in the purchasing account and can be re-equipped without spending GP. The GP cost is shown before confirmation. Frames have no cash value and cannot be transferred or exchanged for cash.')+'</p></section></main>')
 p.write_text(s)
p=P/'sw.js';s=re.sub(r'haru-v\d+','haru-v91',p.read_text());s=s.replace('const CORE=[','const CORE=["/member-styles.js",',1) if '"/member-styles.js"' not in s else s;p.write_text(s)
print('Profile frame shop updated')
