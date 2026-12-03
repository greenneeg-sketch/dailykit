"""Idempotent KO/EN overlay; preserves existing generated tool and account pages."""
from pathlib import Path
import re
P=Path(__file__).parent/'dist'
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/member.js' not in s:continue
 en='<html lang="en"' in s
 T=lambda a,b:b if en else a
 pre='/en' if en else ''
 if '/daily-engagement.js' not in s:s=s.replace('<script src="/member.js"','<link rel="stylesheet" href="/daily-engagement.css"><script src="/daily-engagement.js" defer></script><script src="/member.js"',1)
 home=p in (P/'index.html',P/'en/index.html');account=p.parent.name=='account'
 if (home or account) and 'id="dailyReturn"' not in s:
  visits=f'''<div><div class="visit-counts"><span>{T('오늘 방문','Today’s visits')}<strong id="visitorToday">—</strong></span><span>{T('총 방문','Total visits')}<strong id="visitorTotal">—</strong></span></div><small id="visitorSince" class="visit-foot">{T('방문 집계 연결 중…','Connecting visit counts…')}</small> <button id="visitorRefresh" class="member-text" type="button">{T('새로고침','Refresh')}</button></div>''' if home else ''
  card=f'''<section id="dailyReturn" class="daily-return" aria-labelledby="dailyReturnTitle"><div class="daily-return-head"><div><span class="member-eyebrow">EVERYDAY REWARDS</span><h2 id="dailyReturnTitle">{T('도구 쓰는 일상이, 작은 보상으로','Everyday tools, little rewards')}</h2></div>{visits}</div><div class="daily-return-grid"><div><strong id="dailyToolProgress">{T('로그인하면 이용 보상을 모을 수 있어요.','Sign in to collect tool rewards.')}</strong><progress id="dailyToolMeter" max="5" value="0" aria-label="{T('오늘 보상받은 도구 수','Tools rewarded today')}"></progress><p id="dailyToolBonus">{T('서로 다른 도구 3개 이용하면 보너스 +5 GP','Use 3 different tools for a +5 GP bonus')}</p><small>{T('도구별 하루 3 GP · 최대 5개 + 보너스로 20 GP. 각 도구에서 15초 이용 후 ‘사용 완료’로 받아요. 한국 시간 자정에 새로 시작합니다.','3 GP per tool per day, up to 5 tools plus a bonus: 20 GP. Spend 15 seconds on a tool, then tap Complete use. Resets at midnight in Korea.')}</small><p><button id="dailyToolRefresh" class="member-text" type="button">{T('오늘 진행 확인','Refresh today’s progress')}</button></p></div><div><strong>{T('오늘은 이 도구부터 써보세요','Try a useful tool today')}</strong><div class="daily-tool-links"><a href="{pre}/timer/">{T('집중 타이머','Focus timer')}</a><a href="{pre}/discount/">{T('할인 계산','Discount calculator')}</a><a href="{pre}/count/">{T('글자 수 세기','Word counter')}</a></div><p>{T('모은 GP로 추가 하트·무제한 하트 이용권·프로필 테두리를 골라요. 15분 이용권은 40 GP부터!','Spend GP on extra hearts, unlimited-heart passes and profile frames. A 15-minute pass costs 40 GP.')}</p><a href="{pre}/account/#memberPasses">{T('GP 사용처 · 내 보상 보기','GP shop · My rewards')} →</a></div></div><p id="dailyToolsStatus" class="member-status" role="status"></p>'''
  if home:card+=f'''<details class="visit-foot"><summary>{T('방문 집계 기준','How visits are counted')}</summary><p>{T('한국 시간 기준 같은 브라우저는 하루 한 번 집계합니다. 총 방문은 일별 방문의 합이며 실제 사람 수와 다를 수 있습니다. 집계 시작 전 기록은 포함하지 않습니다. 쿠키·저장소 삭제나 기기 변경 시 새 방문으로 집계될 수 있습니다.','One visit per browser per Korea calendar day. Total visits sum daily counts and may differ from actual people. Earlier visits are not included. Clearing browser storage or changing devices can count as a new visit.')}</p></details>'''
  if home:
   card=card.replace('<div class="daily-return-grid">','<details class="daily-reward-details"><summary>'+T('도구 쓰고 하루 최대 20 GP · 적립 방법과 사용처','Earn up to 20 GP daily · Rewards and shop')+'</summary><div class="daily-return-grid">',1)
   card=card.replace('<p id="dailyToolsStatus"','</details><p id="dailyToolsStatus"',1)
  card+='</section>' 
  anchor='<section id="attendance"' if home else '<section id="memberMissions"'
  assert anchor in s,p
  s=s.replace(anchor,card+anchor,1)
 tool=re.search(r'<body[^>]*data-tool="([^"]+)"',s)
 if tool and 'id="workspace"' in s and 'id="toolRewardClaim"' not in s:
  strip=f'''<section class="tool-reward-strip" aria-label="{T('도구 이용 보상','Tool rewards')}"><div><strong>⚙ {T('이 도구 이용하고 +3 GP','Use this tool and earn 3 GP')}</strong><p>{T('15초 이용 후 직접 받기 · 같은 도구 하루 한 번 · 하루 5개까지','Collect after 15 seconds · Once per tool per day · Up to 5 tools daily')}</p></div><button id="toolRewardClaim" class="primary" type="button">{T('로그인하고 GP 모으기','Sign in to collect GP')}</button><p id="toolRewardStatus" role="status"></p></section>'''
  s=re.sub(r'(<(?:div|section) id="workspace")',lambda m:strip+m.group(1),s,count=1)
 if p.parent.name in ('privacy','terms') and 'id="dailyToolRules"' not in s:
  notice=T('일반 도구 이용 보상은 로그인·별명 설정 후 각 도구에서 15초 이상 머물고 직접 수령합니다. 도구별 하루 3 GP, 서로 다른 5개까지이며 3개 달성 보너스 5 GP를 포함해 하루 최대 20 GP입니다. 한국 시간 자정에 초기화되고 입력 파일·계산값·본문은 전송하지 않습니다. 보상 확인을 위해 계정별 도구 식별자·이용 시작 시각·수령 이력을 저장하며 탈퇴 시 삭제합니다. 방문 집계에는 브라우저에 저장한 무작위 식별자를 사용하고 서버에는 날짜별 해시를 보관하며 이후 방문 집계 때 3일 이전 기록을 삭제합니다. 계정과 연결하지 않으며 이후에는 일별 합계만 남깁니다. 브라우저 저장소를 사용할 수 없으면 방문 집계에 추가하지 않습니다.','Tool rewards require a signed-in account with a nickname, 15 seconds on a tool and an explicit claim. Earn 3 GP each for up to 5 different tools plus 5 GP for the third: at most 20 GP per Korea calendar day. Input files, calculations and text are not sent. Account tool IDs, visit start times and reward history are retained for reward checks and deleted with the account. Visit counts use a random browser identifier; server-side daily hashes are kept separately from accounts and hashes older than 3 days are removed when subsequent visits are counted; only daily totals remain afterward. Browsers without storage are not added to counts.')
  s=s.replace('</main>','<section id="dailyToolRules"><h2>'+T('도구 이용 보상과 방문 집계','Tool rewards and visit counts')+'</h2><p>'+notice+'</p></section></main>',1)
 p.write_text(s)
p=P/'member.js';s=p.read_text();s=s.replace('window.DailyGP?.attach({client,','window.DailyEngagement?.attach({client,user:()=>user,profile:()=>profile,balance:updateGP});window.DailyGP?.attach({client,') if 'DailyEngagement?.attach' not in s else s
s=s.replace('window.DailyGP?.start();','window.DailyEngagement?.start();window.DailyGP?.start();') if 'DailyEngagement?.start' not in s else s
s=s.replace('window.DailyGP?.reset();','window.DailyEngagement?.reset();window.DailyGP?.reset();') if 'DailyEngagement?.reset' not in s else s
p.write_text(s)
p=P/'member-rewards.js';s=p.read_text();s=s.replace("row.kind==='pass_purchase'?","row.kind==='tool_use'?T('도구 이용 보상','Tool use reward'):row.kind==='tool_bonus'?T('도구 3개 이용 보너스','3-tool bonus'):row.kind==='pass_purchase'?") if "row.kind==='tool_use'" not in s else s;p.write_text(s)
p=P/'member-activity.js';s=p.read_text();s=s.replace('const labels={',"const labels={tool_use:T('도구 이용 보상','Tool use reward'),tool_bonus:T('도구 3개 이용 보너스','3-tool bonus'),") if 'tool_use:T' not in s else s;p.write_text(s)
p=P/'sw.js';s=re.sub(r'haru-v\d+','haru-v103',p.read_text());p.write_text(s)
print('Daily tool rewards + visit counts integrated (KO/EN)')

# Apply the requested compact header and contextual reward presentation last.
import runpy
runpy.run_path(str(Path(__file__).parent/"refine_engagement_layout.py"))
