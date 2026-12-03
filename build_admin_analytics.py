from pathlib import Path
import json,re
P=Path(__file__).parent/'dist';ids=[t[0] for t in json.loads((P/'tools.json').read_text())]
p=P/'analytics.js';s=p.read_text().replace('TOOL_IDS',json.dumps(ids));p.write_text(s)
p=P/'admin/index.html';p.parent.mkdir(exist_ok=True)
s=(P/'about/index.html').read_text();s=re.sub(r'<title>.*?</title>','<title>관리자 통계 | 하루도구</title>',s);s=re.sub(r'<meta name="robots"[^>]*>','',s);s=s.replace('</head>','<meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/admin-analytics.css"></head>');s=re.sub(r'<link rel="canonical"[^>]*>','',s)
content='''<section id="adminPage"><p class="member-eyebrow">DAILY KIT · ANALYTICS</p><h1>관리자 통계</h1><p>하루도구의 방문 흐름과 이용 현황을 확인하세요.</p><div class="admin-controls"><label>기간 <select id="adminRange"><option value="1">오늘</option><option value="7" selected>최근 7일</option><option value="30">최근 30일</option><option value="90">최근 90일</option></select></label><button id="adminRefresh" type="button" class="primary">새로고침</button><a id="adminLogin" href="/account/">관리자 계정으로 로그인</a></div><p id="adminStatus" role="status">관리자 계정으로 로그인해 주세요.</p><div id="adminData" hidden></div></section>'''
s=re.sub(r'<main[^>]*>.*?</main>','<main>'+content+'</main>',s,flags=re.S);s=re.sub(r'data-tool="[^"]*"','data-tool="admin"',s);s=re.sub(r'<div class="language-switch".*?</div>','',s,flags=re.S);p.write_text(s)
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/member.js' not in s:continue
 if '/analytics.js' not in s:s=s.replace('<script src="/member.js"','<script src="/analytics.js" defer></script><script src="/admin-analytics.js" defer></script><script src="/member.js"',1)
 if p.parent.name=='account' and 'id="adminAccountLink"' not in s:s=s.replace('<section id="memberSigned"','<p id="adminAccountLink" hidden><a href="/admin/">관리자 통계 →</a></p><section id="memberSigned"',1)
 if p.parent.name=='privacy' and 'id="usagePrivacy"' not in s:s=s.replace('</main>','''<section id="usagePrivacy"><h2>익명 이용 통계 / Anonymous usage statistics</h2><p>서비스 개선을 위해 도구·게임 식별자, 조회·조작·게임 시작·종료 이벤트, 유입 사이트의 도메인, 기기 종류를 집계합니다. 입력값·파일·계정 ID·전체 URL·검색어는 수집하지 않습니다. 날짜별 해시는 이후 집계 시 7일 이전 기록을 삭제하며, 식별자가 없는 일별 합계는 보관합니다. 브라우저의 추적 금지 설정 또는 아래 버튼으로 상세 수집을 거부할 수 있습니다. 기존 방문 합계와는 별도입니다.</p><p>We aggregate tool/game IDs, view/use/start/end events, referring domains and device categories. Inputs, files, account IDs, full URLs and search terms are excluded. Daily hashes older than 7 calendar dates are removed during later collection; anonymous daily totals remain. Do Not Track and the choice below disable this detailed collection.</p><button id="analyticsChoice" type="button">상세 이용 통계 설정 / Usage analytics preference</button><p id="analyticsChoiceStatus" role="status"></p><script src="/analytics-choice.js" defer></script></section></main>''',1)
 p.write_text(s)
p=P/'member.js';s=p.read_text();s=s.replace('window.DailyEngagement?.attach({client,','window.DailyAdmin?.attach({client,user:()=>user});window.DailyEngagement?.attach({client,') if 'DailyAdmin?.attach' not in s else s;s=s.replace('window.DailyEngagement?.start();','window.DailyAdmin?.start();window.DailyEngagement?.start();') if 'DailyAdmin?.start' not in s else s;s=s.replace('window.DailyEngagement?.reset();','window.DailyAdmin?.reset();window.DailyEngagement?.reset();') if 'DailyAdmin?.reset' not in s else s
# Even a signed-in account without a profile must be able to enter its admin dashboard.
s=s.replace("render();syncState();if(account&&profile", "render();syncState();window.DailyAdmin?.start();if(account&&profile")
p.write_text(s)
# Explicit hooks run only after game state is actually created. No proof tokens or user names are transmitted.
patches={
 'puzzle.js':[("hud();board();storeActive(true);","window.DailyAnalytics?.gameStart('puzzle');hud();board();storeActive(true);"),("function finish(){","function finish(){window.DailyAnalytics?.gameFinish('puzzle');")],
 'sudoku.js':[("function launch(){","function launch(){"),("$('lobby').hidden=true;$('arena').hidden=false;","window.DailyAnalytics?.gameStart('sudoku');$('lobby').hidden=true;$('arena').hidden=false;"),("function finish(){","function finish(){window.DailyAnalytics?.gameFinish('sudoku');")],
 'apple-stage.js':[("begin();busy=false;","window.DailyAnalytics?.gameStart('apple');begin();busy=false;"),("function finish(reason){if(!run)return;","function finish(reason){if(!run)return;window.DailyAnalytics?.gameFinish('apple');")],
  'friend-puzzle.js':[("hud();board();storeActive(true);","window.DailyAnalytics?.gameStart('friends');hud();board();storeActive(true);"),("function finish(){","function finish(){window.DailyAnalytics?.gameFinish('friends');")],
 'apple-duel.js':[("room=r;serverAt=","if(!prev&&r.phase!=='finished')window.DailyAnalytics?.gameStart('apple-duel');room=r;serverAt="),("shownResult=room.id;const noContest=","shownResult=room.id;window.DailyAnalytics?.gameFinish('apple-duel');const noContest=")],
 'game.js':[( "run={mode:friend?","window.DailyAnalytics?.gameStart('play');run={mode:friend?"),("function results(){","function results(){window.DailyAnalytics?.gameFinish('play');")]
}
for f,changes in patches.items():
 p=P/f;s=p.read_text()
 if 'DailyAnalytics?.gameStart' in s:continue
 for old,new in changes:
  assert old in s,(f,old)
  s=s.replace(old,new,1)
 p.write_text(s)
p=P/'sw.js';s=re.sub(r'haru-v\d+','haru-v105',p.read_text());p.write_text(s)
print('Admin analytics installed')
