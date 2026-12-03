from pathlib import Path
import re
P=Path(__file__).resolve().parent/'dist'
s=(P/'puzzle.js').read_text()
s=s.replace('(()=>{',"(async()=>{\nif(!await window.FriendPuzzle.ready)return;",1)
s=s.replace("KEY='haru-puzzle-v1',WALLET='haru-game-stars-v1'","KEY='haru-friend-puzzle-v1:'+window.FriendPuzzle.id,WALLET='haru-friend-stars-unused'")
a=s.index('function renderMap()');b=s.index('\nfunction map()',a)
s=s[:a]+'''function renderMap(){$('mapStars').textContent=T('친구 도전 · 일반 기록과 분리','Friend challenge · Separate practice records');$('continue').textContent=data.active?T('이어서 도전','Resume challenge'):T('같은 판으로 도전하기','Play the shared board');$('continue').disabled=window.FriendPuzzle.closed;}
'''+s[b:]
s=s.replace('if(busy||n>C.unlock(data))return;','if(busy||n!==window.FriendPuzzle.level||window.FriendPuzzle.closed)return;')
s=s.replace('online=null}busy=false;',"busy=false;$('mapStatus').textContent=T('도전을 시작하지 못했어요. 인터넷 연결이나 마감 여부를 확인해 주세요.','Could not start. Check your connection or the challenge deadline.');return}busy=false;")
s=s.replace('const drop=tool?null:C.loot(state,outcome);','const drop=null;')
a=s.index(' if(won){',s.index('function finish()'));b=s.index('\n $(\'resultMascot\')',a)
s=s[:a]+" if(won){const prior=data.stages[n];data.stages[n]={stars:Math.max(prior?.stars||0,rating),score:Math.max(prior?.score||0,state.score)};data.active=null;data.boostBag={};save();tone(3,true)}else{data.active=null;save()}"+s[b:]
a=s.index("$('resultNote').textContent=");b=s.index(";$('nextLevel')",a)
s=s[:a]+"$('resultNote').textContent=T('친구 도전 전용 기록 · 하트·GP·일반 스테이지 보상은 변하지 않아요.','Friend challenge only · Hearts, GP and normal stage rewards are unchanged.')"+s[b:]
s=s.replace("$('nextLevel').hidden=!won","$('nextLevel').hidden=true")
s=s.replace("start(C.unlock(data))","start(window.FriendPuzzle.level)")
a=s.index("$('share').onclick=async()=>");b=s.index('\nwindow.addEventListener',a)
s=s[:a]+"$('share').onclick=window.FriendPuzzle.share;"+s[b:]
assert 'C.award(' not in s and 'C.loot(' not in s
assert "localStorage.setItem(WALLET" not in s
(P/'friend-puzzle.js').write_text(s)
for en in [False,True]:
 pre='/en' if en else '';T=lambda a,b:b if en else a
 s=(P/('en/puzzle/index.html' if en else 'puzzle/index.html')).read_text()
 s=re.sub(r'<title>.*?</title>','<title>'+T('친구 퍼즐 도전 · 하루도구','Friend puzzle challenge · Daily Kit')+'</title>',s)
 s=re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)
 s=re.sub(r'<meta name="robots"[^>]*>','<meta name="robots" content="noindex,nofollow">',s)
 if '<meta name="robots"' not in s:s=s.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>')
 s=re.sub(r'<link[^>]+rel="(?:canonical|alternate|manifest)"[^>]*>','',s)
 s=re.sub(r'<script src="/puzzle-(?:legacy|v[2-6])-core\.js" defer></script>','',s)
 s=s.replace('<script src="/puzzle-core.js"','<script src="/friend-core.js"')
 s=s.replace('<script src="/puzzle-rank.js"','<script src="/friend-puzzle-rank.js"').replace('<script src="/puzzle.js"','<script src="/friend-puzzle.js"')
 s=s.replace('</head>','<link rel="stylesheet" href="/friend-puzzle.css"></head>')
 s=s.replace('<body','<body data-friend="true"',1)
 a=s.index('<header');b=s.index('</header>',a)+9
 header=s[a:b].replace('/en/puzzle/','/en/friends/').replace('/puzzle/','/friends/');s=s[:a]+header+s[b:]
 s=s.replace('TOOLBOX TUMBLE','FRIEND PUZZLE').replace(T('← 지도','← Map'),T('← 도전 안내','← Challenge'))
 s=re.sub(r'<section id="heartGameBar".*?</section>','',s,flags=re.S)
 s=re.sub(r'<dialog id="passDialog".*?</dialog>','',s,flags=re.S)
 s=s.replace('<script src="/member-passes.js" defer></script>','')
 s=re.sub(r'<p id="memberCloudHint".*?</p>','',s,flags=re.S)
 s=re.sub(r'<div class="member-league-game">.*?</div>','',s,flags=re.S)
 s=s.replace(T('도구함 대소동','Toolbox Tumble'),T('친구 퍼즐 도전','Friend puzzle challenge'))
 s=re.sub(r'<p class="lead">.*?</p>','<p class="lead">'+T('같은 시작판, 같은 이동 횟수로 기록을 겨뤄요.','Compete on the same starting board with the same move limit.')+'</p>',s,count=1,flags=re.S)
 s=re.sub(r'<p id="puzzleNameNote"[^>]*>.*?</p>','<p id="puzzleNameNote" class="quiet">'+T('별명과 클리어 기록은 이 링크의 순위표에 공개됩니다.','Your nickname and completed score appear on this link’s leaderboard.')+'</p>',s,flags=re.S)
 s=re.sub(r'<h2 id="puzzleRankTitle">.*?</h2>','<h2 id="puzzleRankTitle">'+T('이 도전의 순위표','This challenge’s leaderboard')+'</h2>',s)
 s=re.sub(r'(<p id="puzzleRankLocal"[^>]*></p>)<p class="quiet">.*?</p>',r'\1',s,flags=re.S)
 s=s.replace(T('전체·내 순위표 보기','Global & my rankings'),T('친구 도전 순위표','Challenge leaderboard')).replace(T('전체·내 순위표','Global & my rankings'),T('친구 도전 순위표','Challenge leaderboard'))
 panel=f'''<section class="friend-panel panel"><a href="{pre}/puzzle/">← {T('일반 퍼즐로 돌아가기','Back to normal puzzle')}</a><h1>{T('같은 판으로 친구에게 도전','Challenge a friend on the same board')}</h1><p>{T('가입 없이 무료로 도전해요. 하트·GP·일반 진행 기록과 분리됩니다.','Play free without signup. Hearts, GP and normal progress are separate.')}</p><div id="friendCreate"><div class="friend-fields"><label>{T('내 별명','Your nickname')}<input id="friendName" maxlength="12" autocomplete="nickname"></label><label>{T('도전 스테이지 (1~600)','Challenge level (1–600)')}<input id="friendLevel" type="number" inputmode="numeric" min="1" max="600" value="1"></label></div><p class="quiet">{T('7일간 도전 가능 · 하루 링크 5개까지 · 별명과 클리어 기록은 링크를 아는 사람에게 공개돼요.','Open for 7 days · Up to 5 new links per day · Nicknames and completed scores are visible to anyone with the link.')}</p><button id="friendMake" class="primary">{T('친구 도전 링크 만들기','Create challenge link')}</button></div><div id="friendInfo" hidden><strong id="friendSummary"></strong><p id="friendExpiry" class="quiet"></p><label for="friendURL" class="quiet">{T('친구에게 보낼 링크','Link to send to friends')}</label><input id="friendURL" type="text" readonly><div class="friend-actions"><button id="friendShare" class="primary">{T('친구에게 공유','Share with friends')}</button><button id="friendCopy" class="soft">{T('링크 복사','Copy link')}</button><a href="{pre}/friends/">{T('새 도전 만들기','Create another')}</a></div></div><p id="friendStatus" class="storage-note" role="status"></p></section>'''
 s=s.replace('<main>','<main>'+panel,1)
 # The copied long normal-stage help describes rewards that do not apply to this mode.
 s=re.sub(r'<details class="rules">.*?</details>','',s,flags=re.S)
 out=P/('en/friends' if en else 'friends');out.mkdir(parents=True,exist_ok=True);(out/'index.html').write_text(s)
 # One compact entry beside existing game controls, never another large banner.
 normal=P/('en/puzzle/index.html' if en else 'puzzle/index.html');n=normal.read_text()
 if 'class="friend-challenge-link"' not in n:n=n.replace('<button id="share"','<a class="friend-challenge-link" href="'+pre+'/friends/">'+T('친구 도전 ↗','Challenge a friend ↗')+'</a><button id="share"',1)
 normal.write_text(n)
print('Friend puzzle uses the existing animations, a separate save and no stage rewards')
