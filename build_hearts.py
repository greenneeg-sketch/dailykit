from pathlib import Path
import re
P=Path(__file__).resolve().parent/'dist'
RULE_KO='기본 하트는 5개까지, 15분마다 1개 회복됩니다. 온라인 도전 시작 시 1개를 사용하고 서버가 성공을 확인하면 반환합니다. 실패·중단·보유 아이템 사용 퍼즐은 반환하지 않습니다. 추가 하트는 1개당 20 GP로 구매하며 기본 하트와 별도로 보관합니다. 무료 연습은 하트·GP·전체 순위에 반영되지 않습니다. 사과게임은 1단계 이상, 클래식은 10점 이상, 챌린지는 3미션과 1,000점 이상이면 하트를 반환합니다. 퍼즐·스도쿠는 해당 단계를 완료하면 반환합니다.'
RULE_EN='Base hearts recover by 1 every 15 minutes, up to 5. An online challenge uses 1 heart at start; server-verified success returns it. Failed, abandoned and inventory-assisted puzzle runs do not return hearts. Extra hearts cost 20 GP each and are stored separately. Free practice uses no hearts and grants no GP or global ranking. Return goals: apple — at least 1 stage; classic — at least 10 points; challenge — at least 3 missions and 1,000 points; puzzle/sudoku — complete the stage.'
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/member.js' not in s:continue
 en='<html lang="en"' in s;pre='/en' if en else '';T=lambda a,b:b if en else a
 if '/member-hearts.js' not in s:s=s.replace('<script src="/member.js"','<script src="/member-hearts.js" defer></script><script src="/member.js"',1)
 if p.parent.name=='account' and 'id="memberHearts"' not in s:
  card='<section id="memberHearts" class="member-card heart-card"><div class="heart-title"><div><span class="member-eyebrow">PLAY & RECHARGE</span><h2>'+T('다음 도전을 위한 하트','Hearts for your next challenge')+'</h2></div><strong data-hearts-value>♥ 5/5</strong></div><p data-hearts-next class="member-small">'+T('로그인하면 기본 하트 5개로 시작해요.','Sign in to start with 5 hearts.')+'</p><div class="gp-actions"><button id="heartBuy" class="member-primary">'+T('로그인하고 하트 받기','Sign in for hearts')+'</button><button id="heartRefresh" class="member-text">'+T('새로고침','Refresh')+'</button></div><p id="heartStatus" role="status" class="member-status"></p><details class="gp-rules"><summary>'+T('하트 사용과 회복 안내','Using and recovering hearts')+'</summary><p>'+T(RULE_KO,RULE_EN)+'</p></details></section>'
  s=s.replace('<section id="memberRewards"',card+'<section id="memberRewards"',1)
 if p.parent.name in ['puzzle','sudoku','play','apple'] and 'id="heartGameBar"' not in s:
  bar='<section id="heartGameBar" class="heart-game-bar" aria-label="'+T('게임 하트','Game hearts')+'"><div class="heart-game-top"><strong data-hearts-value>'+T('회원 하트','Member hearts')+'</strong><span data-hearts-next>'+T('15분마다 1개 회복','1 heart every 15 minutes')+'</span><button id="heartBuy" type="button">'+T('하트 +','Hearts +')+'</button></div><label id="heartPracticeWrap" class="heart-practice" hidden><input id="heartPractice" type="checkbox">'+T('무료 연습 · 하트·GP·순위 미반영','Free practice · No hearts, GP or ranking')+'</label><details><summary>'+T('온라인 도전 1♥ · 성공하면 반환','Online challenge 1♥ · Returned on success')+'</summary><p>'+T(RULE_KO,RULE_EN)+'</p></details><p id="heartGameStatus" role="status"></p></section>'
  s=s.replace('</header>','</header>'+bar,1)
 s=s.replace('출석과 검증된 게임 완료로 GP를 모으세요. 하트와 GP 사용처는 다음 단계에서 연결합니다.','출석과 검증된 게임 완료로 GP를 모으고, 추가 하트로 다음 도전에 사용하세요.').replace('Collect GP from check-ins and verified game completions. Hearts and GP spending will follow.','Collect GP from check-ins and verified game completions, then use it for extra hearts.')
 s=s.replace('GP 사용 기능은 아직 제공하지 않습니다.','GP는 추가 하트 구매에 사용할 수 있습니다. 하트는 15분마다 최대 5개까지 회복되며, 추가 구매분은 별도로 보관됩니다.').replace('Spending is not yet available.','GP can be spent on extra hearts. Base hearts recover every 15 minutes up to 5; purchased hearts are stored separately.')
 if p.parent.name=='privacy' and 'id="heartsPrivacy"' not in s:
  s=s.replace('</main>','<section id="heartsPrivacy"><h2>'+T('하트 및 GP 사용 내역','Hearts and GP spending')+'</h2><p>'+T('계정별 하트 잔량, 회복 기준 시각, 게임별 하트 사용·반환 여부와 GP 구매 내역을 보관합니다. 본인만 조회할 수 있으며 회원 탈퇴 시 삭제됩니다.','We store your heart balance, recovery time, game heart usage/returns and GP purchases. Only you can view these records; they are removed on account deletion.')+'</p></section></main>')
 if p.parent.name=='terms' and 'id="heartsTerms"' not in s:s=s.replace('</main>','<section id="heartsTerms"><h2>'+T('게임 하트 안내','Game hearts')+'</h2><p>'+T(RULE_KO,RULE_EN)+'</p></section></main>')
 p.write_text(s)
p=P/'sw.js';s=p.read_text();s=re.sub(r'haru-v\d+','haru-v91',s);s=s.replace('const CORE=[','const CORE=["/member-hearts.js",',1) if '"/member-hearts.js"' not in s else s;p.write_text(s)
print('Hearts pages and game controls updated')
