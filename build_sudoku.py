from pathlib import Path
import json,re
D=Path('dist')
for en in [False,True]:
 t=lambda a,b:b if en else a
 pre='/en' if en else ''; path=D/pre.lstrip('/')/'sudoku';path.mkdir(parents=True,exist_ok=True)
 page='''<!doctype html><html lang="LANG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#597c69"><title>TITLE · BRAND</title><meta name="description" content="DESC"><link rel="canonical" href="https://dailykit.sitePRE/sudoku/"><link rel="alternate" hreflang="ko" href="https://dailykit.site/sudoku/"><link rel="alternate" hreflang="en" href="https://dailykit.site/en/sudoku/"><link rel="manifest" href="PRE/sudoku/manifest.webmanifest"><link rel="icon" href="/favicon-toolbox-32.png"><link rel="apple-touch-icon" href="/icon-toolbox-180.png"><link rel="stylesheet" href="/sudoku.css"><script src="/sudoku-catalog.js" defer></script><script src="/sudoku-core.js" defer></script><script src="/sudoku.js" defer></script></head><body><header><a href="PRE/">← BRAND</a><span class="brand">TOOL PAL SUDOKU</span><a href="ALT">ALTLANG</a></header><main><section id="lobby" class="panel"><div class="intro"><img src="/puzzle-pals/lunar.svg" alt=""><div><p class="eyebrow">120 STAGES · DAILY KIT</p><h1>TITLE</h1><p>INTRO</p></div></div><div id="difficulty" class="difficulty" role="group" aria-label="DIFFICULTYLABEL">DIFFICULTIES</div><label class="name-label" for="playerName">NAMELABEL<input id="playerName" maxlength="12" autocomplete="nickname" aria-describedby="nameNote"></label><p id="nameNote" class="quiet">NAMENOTE</p><div class="lobby-actions"><button id="continue" class="primary"></button><button id="practice">PRACTICE</button><button id="openRank" class="soft">RANK</button></div><p id="difficultyNote" class="quiet"></p><div class="progress"><strong id="mapHeading"></strong><span id="mapStars"></span></div><div id="levelMap" class="level-grid"></div><p id="lobbyStatus" class="status" role="status"></p><details class="help"><summary>HELP</summary><ul><li>RULE1</li><li>RULE2</li><li>RULE3</li><li>RULE4</li></ul><p>STORAGE</p></details><div class="back-links"><a href="PRE/puzzle/">PUZZLE</a><a href="PRE/apple/">APPLE</a><a href="PRE/play/">CHALLENGE</a></div></section><section id="arena" class="panel" hidden><div class="game-top"><button id="back" class="soft">BACK</button><div><small id="modeLabel"></small><strong id="stageTitle"></strong></div></div><div class="stats"><div><small>TIME</small><strong id="timer">0:00</strong></div><div><small>FILLED</small><strong id="filled">0 / 81</strong></div><button id="pause">PAUSE</button></div><div class="board-wrap"><div id="board" class="sudoku-board" data-quiet-interactions role="group" aria-label="BOARDLABEL"></div><div id="pauseOverlay" class="pause-overlay" hidden><strong>PAUSED</strong><p class="quiet">PAUSENOTE</p><button id="resume" class="primary">RESUME</button></div></div><div id="keypad" class="keypad" role="group" aria-label="NUMBERLABEL"></div><div class="controls"><button id="notes" aria-pressed="false">NOTES</button><button id="erase">ERASE</button><button id="undo">UNDO</button><button id="hint">HINT</button></div><p id="boardStatus" class="board-status" role="status" aria-live="polite"></p><p id="sessionNote" class="session-note"></p><div class="arena-bottom"><button id="arenaRank" class="soft">STAGERANK</button><button id="restart" class="soft">RESTART</button></div></section><dialog id="resultDialog" aria-labelledby="resultTitle"><img class="result-art" src="/puzzle-pals/compound.svg" alt=""><div class="center"><p class="eyebrow" id="resultKicker"></p><h2 id="resultTitle">COMPLETE</h2><div id="resultStars" class="stars"></div><p id="resultTime" class="result-time"></p><p id="resultNote" class="quiet"></p><p id="resultStatus" class="status" role="status"></p></div><div class="dialog-actions"><button id="next" class="primary">NEXT</button><button id="resultRank">RANK</button><button id="resultMap" class="soft">MAP</button></div></dialog><dialog id="restartDialog" aria-labelledby="restartTitle"><h2 id="restartTitle">RESTARTTITLE</h2><p>RESTARTNOTE</p><div class="dialog-actions"><button id="restartConfirm" class="primary">RESTART</button><button id="restartCancel">CANCEL</button></div></dialog><dialog id="rankDialog" aria-labelledby="rankTitle"><h2 id="rankTitle">RANKTITLE</h2><div class="rank-tabs"><button id="rankOverall" aria-pressed="true">OVERALL</button><button id="rankStage" aria-pressed="false">STAGERANK</button></div><select id="rankScope" class="rank-select" aria-label="RANKSCOPE"></select><p id="rankRules" class="rank-note"></p><p id="rankMine" class="rank-mine"></p><ol id="rankTop" class="rank-list"></ol><section id="nearby" hidden><h3>NEARBY</h3><ol id="rankNearby" class="rank-list"></ol></section><p id="rankStatus" class="status" role="status"></p><p class="rank-note">RANKNOTE</p><div class="dialog-actions"><button id="rankRefresh">REFRESH</button><button id="rankClose" class="primary">CLOSE</button></div></dialog></main></body></html>'''
 words={
 'LANG':'en' if en else 'ko','TITLE':t('도구친구 스도쿠','Tool Pal Sudoku'),'BRAND':t('하루도구','Daily Kit'),'PRE':pre,'ALT':'/sudoku/' if en else '/en/sudoku/','ALTLANG':'한국어' if en else 'EN',
 'DESC':t('무료 스도쿠 120단계와 4가지 난이도. 정답이 하나인 퍼즐, 메모·힌트·이어서 풀기와 전체·단계별 순위표를 즐겨보세요.','Free sudoku with 120 stages and four difficulties. Unique-solution puzzles, pencil notes, hints, autosave and global and stage leaderboards.'),
 'INTRO':t('차근차근 채우는 숫자 한 판.<br>4가지 난이도, 나만의 속도로 도전해요.','A little focus, one number at a time.<br>Four difficulties. Find your own rhythm.'),
 'DIFFICULTYLABEL':t('난이도 선택','Choose difficulty'),'DIFFICULTIES':''.join('<button data-difficulty="'+str(i)+'" aria-pressed="false">'+label+'</button>' for i,label in enumerate(t(['쉬움','보통','어려움','전문가'],['Easy','Normal','Hard','Expert']))),
 'NAMELABEL':t('순위표에 표시할 이름','Leaderboard name'),'NAMENOTE':t('가입 없이 참여 · 이름은 순위표에 공개돼요.','No account needed · Your name is public on the leaderboard.'),
 'PRACTICE':t('랜덤 연습','Random practice'),'RANK':t('전체·내 순위','Global & my rank'),'HELP':t('처음이라면? 규칙과 기록 안내','New here? Rules and records'),
 'RULE1':t('각 가로줄·세로줄·굵은 선의 3×3 상자에 1~9를 한 번씩 넣으세요. 처음 주어진 숫자는 바꿀 수 없어요.','Fill every row, column and 3×3 box with 1–9, once each. Given numbers cannot be changed.'),
 'RULE2':t('칸을 누른 뒤 숫자를 입력해요. 메모는 후보 숫자를 적는 기능이고, 같은 줄의 중복은 빨간색으로 표시해요. 키보드 숫자·방향키·Delete도 지원해요.','Select a cell, then a digit. Notes hold candidates; duplicate numbers are highlighted. Number keys, arrows and Delete work too.'),
 'RULE3':t('난이도마다 30단계가 있고 첫 단계부터 순서대로 열려요. 뒤로 갈수록 단서가 줄어요. 모든 판은 정답이 하나인지 검증했지만 같은 난이도 안에서도 체감 난이도는 다를 수 있어요.','Each difficulty has 30 stages, unlocked in order, with fewer clues later. All boards have a unique solution; perceived difficulty can vary within a tier.'),
 'RULE4':t('힌트는 최대 3번. 사용하지 않으면 별 3개, 1번은 2개, 2~3번은 1개예요. 순위 시간은 서버 경과시간에 힌트당 30초를 더해요. 일시정지·다른 앱 사용 시간도 포함됩니다. 랜덤 연습·오프라인 판은 전체 순위에 반영되지 않아요.','Up to three hints: no hints earns 3 stars, one earns 2, two or three earns 1. Ranked time uses server elapsed time plus 30 seconds per hint, including pauses and time away. Random practice and offline games do not enter global rankings.'),
 'STORAGE':t('진행과 메모는 이 브라우저에 저장돼요. 기기 간 자동 동기화는 없으며 브라우저 데이터를 지우면 내 진행·순위 연결이 사라져요. 처음 방문해 저장한 뒤에는 오프라인에서도 즐길 수 있어요.','Progress and notes are saved in this browser, without cross-device sync. Clearing browser data removes progress and your ranking link. Offline play is available after the first visit has cached the game.'),
 'PUZZLE':t('매치3 퍼즐 →','Match-3 puzzle →'),'APPLE':t('사과게임 →','Make 10 →'),'CHALLENGE':t('챌린지 →','Challenge →'),'BACK':t('← 단계','← Stages'),
 'TIME':t('경과시간','ELAPSED'),'FILLED':t('채운 칸','FILLED'),'PAUSE':t('잠시 가리기','Hide board'),'BOARDLABEL':t('9 곱하기 9 스도쿠 판','9 by 9 sudoku board'),'PAUSED':t('퍼즐을 잠시 가렸어요','Your puzzle is hidden'),'PAUSENOTE':t('기록 시간은 계속 흐르고 있어요.','The record timer keeps running.'),'RESUME':t('계속 풀기','Resume'),'NUMBERLABEL':t('숫자 입력','Enter a number'),
 'NOTES':t('✎ 메모','✎ Notes'),'ERASE':t('지우기','Erase'),'UNDO':t('되돌리기','Undo'),'HINT':t('힌트','Hint'),'STAGERANK':t('단계별 순위','Stage ranking'),'RESTART':t('새로 시작','Restart'),'COMPLETE':t('멋지게 풀었어요!','Nicely solved!'),'NEXT':t('다음 단계 →','Next stage →'),'MAP':t('단계 지도','Stage map'),
 'RESTARTTITLE':t('이 판을 새로 시작할까요?','Restart this puzzle?'),'RESTARTNOTE':t('현재 입력과 메모를 초기화해요. 완료한 단계와 별은 유지돼요.','Current entries and notes will reset. Completed stages and stars are kept.'),'CANCEL':t('계속 풀기','Keep playing'),
 'RANKTITLE':t('스도쿠 순위표','Sudoku rankings'),'OVERALL':t('전체 순위','Overall ranking'),'RANKSCOPE':t('순위 범위 선택','Ranking scope'),'NEARBY':t('내 주변 순위','Around my rank'),'RANKNOTE':t('온라인으로 시작하고 서버에서 완성 판을 확인한 기록만 등록돼요. 순위는 기기별로 구분합니다. 시작 후 7일 이내에 완료해야 해요.','Only online-started games with a valid completed board count. Rankings are per device. Finish within seven days of starting.'),'REFRESH':t('새로고침','Refresh'),'CLOSE':t('돌아가기','Back')}
 # Replace only standalone uppercase placeholders, not substrings in CSS classes or content.
 page=re.sub(r'\b('+'|'.join(sorted(words,key=len,reverse=True))+r')\b',lambda m:words[m.group()],page)
 (path/'index.html').write_text(page)
 manifest={'id':'/sudoku/','name':words['TITLE']+' · '+words['BRAND'],'short_name':t('스도쿠','Sudoku'),'lang':words['LANG'],'start_url':pre+'/sudoku/','scope':'/','display':'standalone','background_color':'#edf0e3','theme_color':'#597c69','icons':[{'src':f'/icon-toolbox-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in [192,512]]}
 (path/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False))
# Temporarily replace the room entrances. Existing local room/collection data are untouched.
for en in [False,True]:
 pre='/en' if en else '';t=lambda a,b:b if en else a
 for route in ['','puzzle/','apple/']:
  p=D/pre.lstrip('/')/route/'index.html';s=p.read_text()
  if route=='':
   pattern=r'<a class="game-hub-option" href="'+re.escape(pre)+r'/play/#toolbox">.*?</a>'
   replacement='<a class="game-hub-option" href="'+pre+'/sudoku/"><img src="/puzzle-pals/lunar.svg" width="48" height="48" alt=""><span><strong>'+t('스도쿠','Sudoku')+'</strong><small>'+t('4가지 난이도 · 120단계','4 difficulties · 120 stages')+'</small></span><b aria-hidden="true">→</b></a>'
   s=re.sub(pattern,replacement,s,flags=re.S)
  s=re.sub(r'(<a\b[^>]*href=")'+re.escape(pre)+r'/play/#toolbox("[^>]*>).*?</a>',lambda m:m[1]+pre+'/sudoku/'+m[2]+t('스도쿠도 풀기 ↗','Play Sudoku ↗')+'</a>',s,flags=re.S)
  if route=='puzzle/':
   s=s.replace('퍼즐을 풀고 별로 나만의 도구함을 꾸며요.','퍼즐을 풀고 별과 최고 기록에 도전해요.').replace('Solve puzzles and earn stars for your cozy room.','Solve puzzles, collect stars and beat your best.')
  p.write_text(s)
 p=D/pre.lstrip('/')/'play/index.html';s=p.read_text().replace('★ 내 도구함·별 미션', '▦ 스도쿠 · 120단계').replace('★ My toolbox & missions','▦ Sudoku · 120 stages').replace('도구함 놀이터','미니게임 놀이터').replace('Toolbox playground','Mini-game playground')
 # English button may have a different legacy label; replace by id instead.
 s=re.sub(r'(<button id="toolboxButton"[^>]*>).*?(</button>)',lambda m:m[1]+t('▦ 스도쿠 · 120단계','▦ Sudoku · 120 stages')+m[2],s)
 if 'sudoku-room-pause' not in s:s=s.replace('</head>','<style id="sudoku-room-pause">#engagementLobby{display:none!important}</style></head>')
 s=s.replace('<p>별로 친구들을 초대해 도구함을 채우고, 별 미션을 달성해 추가 보상을 받으세요. 수집한 친구를 누르면 실제 도구를 열 수 있어요.</p>','')
 p.write_text(s)
 p=D/pre.lstrip('/')/'privacy/index.html';s=p.read_text()
 title=t('스도쿠 기록','Sudoku records')
 if '<h2>'+title+'</h2>' not in s:
  body=t('스도쿠 순위에 참여하면 기기 식별값의 해시, 닉네임, 단계, 시작 시각, 힌트 사용 횟수, 검증용 완성 판이 서버로 전송됩니다. 서버에는 시작 세션과 단계별 최단시간·최고 별을 저장합니다. 닉네임, 완료 단계 수, 별과 기록 시간은 순위표에 공개됩니다. 완성 판은 검증 후 별도로 저장하지 않습니다. 랜덤 연습과 오프라인 판은 기기에만 저장됩니다. 공개 기록 삭제 요청은 문의 페이지를 이용해 주세요.','Sudoku rankings send a hashed device identifier, nickname, stage, start time, hint use and completed grid for validation. The server stores play sessions and best times/stars per stage. Nicknames, stages cleared, stars and record times appear publicly. Completed grids are validated without being separately stored. Random practice and offline runs stay on your device. Use Contact to request public record deletion.')
  s=s.replace('</main>','<section><h2>'+title+'</h2><p>'+body+'</p></section></main>')
 p.write_text(s)
p=D/'game.js';s=p.read_text()
if 'const TOOLBOX_PAUSED=true;' not in s:s=s.replace("'use strict';","'use strict';\nconst TOOLBOX_PAUSED=true;",1)
if 'function toolbox(){\n  if(TOOLBOX_PAUSED)' not in s:s=s.replace('function toolbox(){','function toolbox(){\n  if(TOOLBOX_PAUSED){location.assign((en?\'/en\':\'\')+\'/sudoku/\');return;}')
p.write_text(s)
p=D/'sitemap.xml';s=p.read_text()
for route in ['/sudoku/','/en/sudoku/']:
 if 'https://dailykit.site'+route+'</loc>' not in s:s=s.replace('</urlset>','<url><loc>https://dailykit.site'+route+'</loc></url></urlset>')
p.write_text(s)
p=D/'sw.js';s=p.read_text();s=re.sub(r"const CACHE='haru-v\d+'","const CACHE='haru-v91'",s)
new=['/sudoku/','/en/sudoku/','/sudoku-core.js','/sudoku-catalog.js','/sudoku.js','/sudoku.css','/sudoku/manifest.webmanifest','/en/sudoku/manifest.webmanifest']
for route in new:
 if json.dumps(route) not in s:s=s.replace('const CORE=[','const CORE=['+json.dumps(route)+',',1)
p.write_text(s)
