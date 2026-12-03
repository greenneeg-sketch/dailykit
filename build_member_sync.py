from pathlib import Path
import re
P=Path(__file__).resolve().parent/'dist'
for p in P.rglob('index.html'):
 s=p.read_text()
 if '/member.js' not in s:continue
 en='<html lang="en"' in s;T=lambda a,b:b if en else a;pre='/en' if en else ''
 if p.parent.name=='account':
  start=s.index('<section id="memberCloud"');end=s.index('</section>',start)+len('</section>')
  section=s[start:end]
  section=section.replace(T('진행 중인 판은 이 기기에 남습니다. 계정 저장본은 공식 순위표로 등록되지 않으며, 기존 순위표는 기기별로 유지됩니다.','In-progress games stay on this device. Cloud copies do not create verified scores. Existing leaderboards remain device-based.'),T('한 번 연결하면 완료 단계와 즐겨찾기가 기기 사이에서 자동으로 합쳐져요. 진행 중인 판은 이 기기에 남고, 새 기록은 게임을 마친 뒤 계정 화면에서 반영됩니다.','Connect once to merge completed stages and favorites automatically across devices. Unfinished games stay on this device; new progress is applied on your account page after playing.'))
  if 'id="memberSyncHelp"' not in section:
   help='<details id="memberSyncHelp" class="mission-help"><summary>'+T('자동 동기화 안내','About automatic sync')+'</summary><p>'+T('완료 단계는 더 좋은 기록을 유지하고, 즐겨찾기 추가·삭제를 함께 반영합니다. 양쪽 기기에서 보유 아이템 수량이 동시에 달라지면 사용할 저장본을 직접 선택합니다. 연결이 끊겨도 기기 기록은 유지되며 재연결 시 다시 저장합니다. 계정 저장본을 가져와도 공식 순위 점수나 GP가 만들어지지는 않습니다.','Better completed-stage records are kept, and favorite additions and removals are merged. If puzzle inventory changes on both devices, choose which save to use. Offline progress stays on your device and sync resumes on reconnect. Restoring a save does not create verified leaderboard scores or GP.')+'</p></details>'
   section=section.replace('<div id="cloudChoices"',help+'<div id="cloudChoices"')
  s=s[:start]+section+s[end:]
 if p.parent.name=='terms':
  s=s.replace('여러 기기에서 동시에 변경하면 저장 방향을 다시 선택해야 합니다.','연결한 기기의 완료 기록과 즐겨찾기는 자동으로 합칩니다. 보유 아이템이 양쪽에서 동시에 변경되면 사용할 저장본을 선택해야 합니다.').replace('Concurrent changes require choosing a save direction.','Connected devices merge completed progress and favorites automatically. Concurrent inventory changes require choosing a save copy.')
 if p.parent.name=='privacy' and 'id="memberSyncPrivacy"' not in s:
  s=s.replace('</main>','<section id="memberSyncPrivacy"><h2>'+T('기기 간 기록 동기화','Progress sync across devices')+'</h2><p>'+T('계정 저장을 연결한 경우에만 완료 단계·즐겨찾기·기기 최고 기록·퍼즐 보유 아이템을 자동 동기화합니다. 변경 비교를 위한 직전 저장본은 기기에 보관합니다. 진행 중인 게임판, 게임 검증 비밀키, 도구 입력 내용은 동기화하지 않습니다. 로그아웃하면 연결 정보를 지우고 연결 전 비회원 기록으로 돌아갑니다.','Only after you connect cloud saving, completed stages, favorites, personal records and puzzle inventory sync automatically. The last save used for comparison is stored on your device. Active boards, game verification secrets and tool inputs are excluded. Signing out clears the link and restores the guest progress from before connecting.')+'</p></section></main>')
 # Calm inline notice, only visible for a deferred pull or a save problem.
 if p.relative_to(P).as_posix() in ['puzzle/index.html','en/puzzle/index.html','sudoku/index.html','en/sudoku/index.html','apple/index.html','en/apple/index.html','play/index.html','en/play/index.html'] and 'id="memberCloudHint"' not in s:
  hint='<p id="memberCloudHint" class="member-cloud-hint" role="status" hidden><span id="memberCloudHintText"></span> <a href="'+pre+'/account/#memberCloud">'+T('계정에서 확인','Open account')+'</a></p>'
  s=s.replace('</header>','</header>'+hint,1)
 p.write_text(s)
p=P/'sw.js';p.write_text(re.sub(r'haru-v\d+','haru-v97',p.read_text()))
print('Cloud sync guidance updated (KO/EN)')
