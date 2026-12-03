import json, pathlib, html
P=pathlib.Path(__file__).parent/'dist'
TOOLS=[
('timer','타이머','시간·날짜','◷','집중할 시간, 요리할 시간을 간편하게 맞춰요.','분과 초를 입력하고 시작하세요. 자주 쓰는 시간은 프리셋으로 바로 설정할 수 있습니다.','화면 잠금이나 다른 앱 사용 중에는 소리가 제한될 수 있습니다. 다시 열면 실제 경과 시간을 반영합니다.'),
('stopwatch','스톱워치','시간·날짜','◴','흐르는 시간을 재고 구간 기록을 남겨요.','시작을 누른 후 기록 버튼으로 구간별 누적 시간을 저장하세요.','초기화하면 현재 화면의 기록이 지워집니다.'),
('clock','전체화면 시계','시간·날짜','◷','멀리서도 잘 보이는 커다란 디지털 시계.','전체화면 버튼을 누르면 책상이나 교실에서 시계로 사용할 수 있습니다.','기기의 시간 설정을 기준으로 표시하며 브라우저에 따라 전체화면 지원이 다릅니다.'),
('dday','디데이 계산기','시간·날짜','▦','기다리는 날까지 얼마나 남았을까요?','목표 날짜를 선택하면 오늘과의 날짜 차이를 계산합니다.','오늘은 D-DAY, 미래는 D−, 과거는 D+로 표시합니다. 시작일은 포함하지 않습니다.'),
('date','날짜 계산기','시간·날짜','▦','두 날짜 사이의 기간과 N일 뒤 날짜.','시작일과 종료일 또는 더할 일수를 입력하세요.','달력 날짜 기준으로 계산합니다. 공휴일과 영업일 계산은 포함하지 않습니다.'),
('age','나이 계산기','시간·날짜','⌁','생일을 기준으로 만 나이를 확인해요.','생년월일과 기준일을 입력하면 생일 경과 여부를 반영한 만 나이를 계산합니다.','연 나이는 기준 연도에서 출생 연도를 뺀 값입니다.'),
('world','세계 시간','시간·날짜','◎','서울부터 뉴욕까지, 한눈에 시간 비교.','기준 날짜와 시간을 바꾸면 주요 도시의 현지 시간이 함께 바뀝니다.','입력 시간은 현재 기기의 현지 시간이며 각 도시의 서머타임을 반영합니다.'),
('discount','할인 계산기','생활 계산','%','할인과 쿠폰을 적용한 최종 가격.','정가, 할인율, 추가 정액 쿠폰을 입력하세요.','비율 할인을 먼저 적용한 후 쿠폰을 차감합니다. 실제 상점의 적용 순서를 확인하세요.'),
('unit','단위 가격 비교','생활 계산','≋','용량이 달라도 더 저렴한 쪽을 찾아요.','각 상품의 가격, 개수, 한 개 용량을 입력하고 같은 단위를 선택하세요.','총가격을 총용량으로 나눕니다. 배송비가 있으면 가격에 포함하세요. 무게와 부피는 서로 비교할 수 없습니다.'),
('bundle','2+1 비교','생활 계산','＋','묶음 행사와 할인, 어떤 쪽이 이득일까요?','개당 가격, 지불하는 개수, 무료 개수를 입력해 실제 개당 가격을 비교하세요.','동일 상품과 동일 용량일 때 비교하세요. 필요 이상의 구매 비용은 별도로 고려해야 합니다.'),
('split','더치페이','생활 계산','÷','차수별 참석자가 달라도 정확하게 정산.','참가자 이름을 한 줄씩 입력하고 차수마다 금액과 참석자를 선택하세요.','각 차수의 나머지 1원은 명단 앞쪽 참석자에게 배분해 총액을 맞춥니다.'),
('compress','사진 용량 줄이기','사진 도구','▧','목표 용량에 맞춰 사진을 가볍게.','사진을 선택하고 목표 KB를 입력하세요. 품질과 크기를 조절해 JPEG로 저장합니다.','사진은 서버에 업로드되지 않습니다. JPEG 변환 시 투명 영역은 흰색이 되며, 매우 작은 목표에서는 해상도가 줄어듭니다.'),
('resize','사진 크기 변경','사진 도구','⤢','가로·세로 픽셀을 원하는 크기로.','사진을 선택하고 원하는 가로·세로 크기를 입력하세요.','원본과 다른 비율로 지정하면 이미지가 늘어납니다. 비율 유지 버튼으로 원본 비율을 맞출 수 있습니다.'),
('crop','사진 자르기','사진 도구','⌗','정사각형부터 16:9까지 깔끔하게.','사진을 고르고 비율을 선택하면 중앙을 기준으로 자릅니다.','중앙 기준 자르기이므로 가장자리에 있는 피사체는 잘릴 수 있습니다. 저장 전 미리보기를 확인하세요.'),
('convert','사진 형식 변환','사진 도구','⇄','PNG, JPEG, WebP로 간단히 변환.','사진을 선택하고 저장할 형식을 고르세요.','브라우저가 읽을 수 있는 정지 이미지를 지원합니다. GIF 애니메이션은 유지되지 않으며 HEIC는 기기별로 지원이 다릅니다.'),
('redact','사진 가리기','사진 도구','▨','공유하기 전 이름과 민감한 부분 가리기.','사진 위에서 드래그하여 가릴 영역을 지정하고 저장하세요.','자동 인식이 아닌 직접 선택 방식입니다. 불투명한 사각형으로 덮으며 저장 전 모든 영역을 확인하세요.'),
('wheel','돌려돌려 룰렛','선택·추첨','◉','고민되는 후보를 넣고 하나를 골라요.','후보를 한 줄에 하나씩 입력한 후 돌리기를 누르세요.','동일한 항목을 여러 번 입력하면 그 항목이 뽑힐 확률이 커집니다. 재미를 위한 무작위 선택 도구입니다.'),
('draw','제비뽑기','선택·추첨','⚑','명단에서 중복 없이 당첨자를 뽑아요.','명단과 당첨 인원을 입력하세요. 이름이 같은 참가자는 구분 표시를 추가하세요.','줄 단위로 참가자를 구분하고 중복 없이 뽑습니다. 공인 추첨이나 보안 목적에는 사용하지 마세요.'),
('teams','랜덤 팀 나누기','선택·추첨','⊞','명단만 넣으면 균등한 팀 완성.','참가자를 한 줄씩 입력하고 팀 수를 선택하세요.','무작위로 섞은 뒤 순서대로 배분합니다. 실력이나 성별 등은 고려하지 않습니다.'),
('food','오늘 뭐 먹지?','선택·추첨','♧','한식, 중식, 일식 중 오늘의 메뉴 찾기.','먹고 싶은 종류를 고른 뒤 메뉴 뽑기를 누르세요.','메뉴 아이디어를 제공하며 주변 음식점, 가격, 알레르기 정보는 제공하지 않습니다.'),
('count','글자 수 세기','글자 도구','T','글자 수와 단어 수를 실시간으로.','텍스트를 붙여넣으면 공백 포함·제외 글자 수와 단어 수를 확인할 수 있습니다.','유니코드 코드 포인트 기준입니다. 일부 조합 이모지는 여러 글자로 계산될 수 있습니다.'),
('clean','공백·빈 줄 정리','글자 도구','¶','지저분한 텍스트를 한 번에 정리.','정리할 텍스트를 넣고 공백 정리 또는 빈 줄 삭제를 선택하세요.','줄 안의 연속 공백은 하나로 줄이고 각 줄 앞뒤 공백을 제거합니다.'),
('dedupe','중복 줄 제거','글자 도구','≡','같은 내용은 한 줄만 남겨요.','목록을 붙여넣으면 처음 나온 순서를 유지하면서 중복 줄을 제거합니다.','각 줄 앞뒤 공백은 제거하며 대소문자가 다르면 별도 항목으로 취급합니다.')]
TOOLS += [('compound', '복리계산기', '금융·시세', '↗', '초기 투자금과 매월 적립금이 만드는 복리의 차이.', '초기 금액, 매월 적립금, 연 수익률, 투자 기간을 입력하면 원금과 예상 수익을 나눠 계산합니다. 연 수익률은 실효 연 수익률이며 월 수익률은 (1 + 연 수익률)^(1/12) − 1로 환산합니다.', '매월 일정한 수익률과 적립을 가정한 시뮬레이션입니다. 세금·수수료·물가 상승은 제외하며 실제 수익을 보장하지 않습니다.'), ('exchange', '세계통화 환율 계산기', '금융·시세', '⇄', '달러·엔·유로부터 세계통화까지 간편하게 환산.', '금액과 통화 두 개를 선택하세요. USD 기준 환율을 교차 계산해 환산하며 금액은 외부로 전송하지 않습니다. 주요 통화 표는 1단위당 원화 가격을 표시합니다.', 'ExchangeRate-API의 하루 단위 참고환율입니다. 실시간 은행 매매기준율이나 현찰 매입·매도 가격이 아니며 실제 환전 수수료와 우대율은 반영하지 않습니다.'), ('gold', '금시세 · 금 한 돈 계산', '금융·시세', '◇', '국제 금값과 1g·한 돈의 원화 환산액.', '국제 금 현물 가격(USD/트로이온스)을 기준으로 1g과 1돈(3.75g)의 참고 가치를 계산합니다. 1트로이온스는 31.1034768g이며 원화 환산에는 표시된 참고환율을 사용합니다.', '금은방의 살 때·팔 때 가격이나 KRX 금시장 체결가가 아닙니다. 부가세·유통 마진·세공비는 제외하며 18K와 14K는 순도 비율만 적용한 이론적 금 함량 가치입니다.'), ('crypto', '코인시세', '금융·시세', '₿', '비트코인·이더리움·리플 등 주요 코인의 원화 가격.', '업비트 원화 마켓의 주요 코인 가격과 전일 대비 등락률을 확인하세요. 화면이 열려 있는 동안 60초마다 갱신하며 마지막 조회와 체결 시각을 함께 표시합니다.', '거래소별 가격은 다를 수 있습니다. 전일 대비는 UTC 0시 기준이며 24시간 등락률과 다릅니다. 통신 장애나 거래 지연 시 오래된 시세임을 표시합니다.'), ('morse', '모스부호 변환기', '글자 도구', '·−', '영문·숫자를 모스부호로, 모스부호를 다시 문자로.', '영문 A–Z, 숫자 0–9 및 지원 문장부호를 입력해 변환하세요. 문자 사이는 공백, 단어 사이는 / 로 구분합니다. 반대 방향으로 해독하거나 소리로 들을 수 있습니다.', '국제 모스부호 방식이며 한글은 지원하지 않습니다. 지원하지 않는 문자와 잘못된 부호는 오류로 표시합니다. 소리 재생은 화면을 켠 상태에서 사용하세요.')]
TOOLS += json.loads((P.parent/'i18n/new-tools-ko.json').read_text())
TOOLS += [('lunar', '음력 계산기', '시간·날짜', '☾', '양력과 한국 음력을 변환하고 윤달을 확인하세요.', '양력 → 음력은 날짜를 선택하세요. 음력 → 양력은 음력 연·월·일과 평달·윤달을 정확히 지정하세요. 존재하지 않는 윤달은 오류로 표시합니다.', '양력 1000-02-13~2050-12-31, 음력 1000-01-01~2050-11-18을 지원합니다. 한국 음력 전용 라이브러리를 이용하며 공식 조회 서비스가 아닙니다. 과거 역법과 달력 체계는 현재 달력과 다를 수 있으니 중요한 날짜는 한국천문연구원 자료와 대조하세요.')]
TOOLS += [('capital-gains', '양도소득세 계산기', '금융·시세', '', '주식·부동산 양도차익과 예상 세금을 단계별로 확인하세요.', '한국 세법 또는 직접 세율 입력을 선택하고 주식·부동산 조건을 입력하세요. 공제와 본세·지방세 내역을 분리해 표시합니다.', '한국 모드는 2026년 과세대상 거주자용 참고 계산입니다. 비과세·중과 여부는 직접 확인해야 하며 국가별 신고액을 자동 산출하지 않습니다.')]
from market_content import KO as MARKET_TOOL
TOOLS += [MARKET_TOOL]
# Unique tool characters; keep the original six illustrations.
from build_mascots import ORIGINAL
def mascot_asset(t):
 return t[0]+".svg"
TOOLS=[(*t[:3], f'<img class="mascot-icon" src="/pixel-mascots/v2-ui/{mascot_asset(t)}" width="64" height="64" alt="" loading="lazy" decoding="async">', *t[4:]) for t in TOOLS]
(P/'tools.json').write_text(json.dumps(TOOLS,ensure_ascii=False))
GUIDES=json.loads((P.parent/'i18n/tool-guides.json').read_text())
from seo_content import DETAILS, CATEGORIES, CONTACT, APP_PRIVACY, PAIRS, category_html
from tax_content import TAX_DETAIL, TAX_PAIRS
DETAILS["capital-gains"]=TAX_DETAIL
PAIRS.update(TAX_PAIRS)
from editorial_content import GUIDES as EDITORIAL_GUIDES, INDEX as EDITORIAL_INDEX, HOME as EDITORIAL_HOME, QUALITY, EP, EXTRA_ROUTES
PAIRS.update(EP)
from ux_content import UX_PAIRS, PRIMARY_TOOLS
PAIRS.update(UX_PAIRS)
origin='https://dailykit.site'
def page(slug='', title='하루에 필요한 도구, 한곳에.', desc='복리계산기, 달러 환율, 금·코인 시세, 타이머, 사진 편집, 모스부호까지. 일상에 필요한 57개 무료 도구를 한곳에서 이용하세요.', cat='', guide='', note='', extra_body=''):
 istool=bool(cat)
 ad_code='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9523010957194768" crossorigin="anonymous"></script>' if not slug or slug in {'compound','stock-average','capital-gains','pdf-jpg','pdf-merge','pdf-split','compress','resize','crop','split','spelling','lunar'} or slug in EDITORIAL_GUIDES else ''
 content=f'<div class="eyebrow">{html.escape(cat) if cat else "EVERYDAY, MADE SIMPLE"}</div><h1>{title}</h1><p class="intro">{desc}</p>'
 if not slug: content='<h1>필요한 도구, 바로 찾으세요.</h1><p class="intro">검색하거나 자주 쓰는 도구를 꺼내세요.</p>'
 if istool: content=f'<a class="back" href="/">전체 도구</a>'+content+'<section id="workspace" class="work"></section>'+f'<article class="guide"><h2>{title} 사용법</h2><p>{guide}</p><h3>알아두세요</h3><p>{note}</p></article><div class="ad-placement" data-ad-placement="after-guide" hidden aria-label="광고"></div><section><h2>다른 도구도 필요하세요?</h2><div id="related" class="cards related"></div></section>'
 elif not slug: content+='''<div class="searchbox"><span>⌕</span><input id="search" type="search" placeholder="돈, 사진 용량, 밥값처럼 검색해 보세요" aria-label="도구 검색"><kbd>/</kbd></div><div class="chips" id="filters"></div><section id="favorites" hidden><h2>내 도구</h2><div class="cards" id="favoriteCards"></div></section><section><div class="section-title"><h2 id="listTitle">매일 쓰기 좋은 도구</h2><span id="countLabel">57개의 작은 도움</span></div><div id="toolCards" class="cards"></div><p id="empty" hidden>검색 결과가 없어요. 다른 단어로 찾아보세요.</p></section><aside class="install-banner"><div class="install-icon"><img src="/icon-toolbox-192.png" width="48" height="48" alt=""></div><div><h2>필요할 때, 앱처럼 꺼내 쓰세요.</h2><p>홈 화면에 하루도구를 추가해 보세요.</p></div><button class="secondary install-trigger">홈 화면에 추가</button></aside>'''
 elif extra_body:
  content+='<article class="guide">'+extra_body+'</article>'
 else:
  texts={
  'about': '<h2>DailyKit과 하루도구</h2><p>DailyKit(dailykit.site)은 하루도구의 공식 도메인입니다. 한국어에서는 하루도구, 영어에서는 Daily Kit이라는 이름으로 같은 57개 도구를 제공합니다.</p><h2>작은 일들을 더 간단하게</h2><p>하루도구는 일상에서 잠깐 필요한 계산, 시간 측정, 사진 편집, 무작위 선택, 텍스트 정리를 한곳에서 제공하는 무료 웹 도구 모음입니다. 계정 없이 사용할 수 있고 즐겨찾기는 현재 기기에 저장됩니다.</p><h2>도구의 기준</h2><p>각 도구에 계산 방식과 제한사항을 함께 안내합니다. 사진과 입력 문장은 브라우저 안에서 처리합니다. 계산 결과가 계약, 제출 또는 구매에 중요한 경우 원래 기준과 다시 확인하세요.</p><h2>설명과 계산 결과를 읽는 방법</h2><p>각 페이지는 도구 실행, 사용법, 입력 예시, 결과 해석과 제한사항 순으로 구성합니다. 예시의 금액과 시세는 계산을 설명하기 위한 가정이며 현재 가격이나 수익 전망이 아닙니다. 외부 시세는 제공자와 조회 시각을 확인할 수 있도록 표시합니다.</p><h2>오류를 확인하는 방법</h2><p>예상과 다른 결과가 나오면 단위, 날짜 기준, 포함 여부, 적립·상환 시점을 먼저 확인하세요. 비교할 때는 같은 조건을 사용해야 합니다. 설명과 결과가 일치하지 않으면 해당 도구의 주소, 입력 조건, 예상 결과와 실제 결과를 기록해 두세요. 비밀번호나 비공개 사진은 기록에 포함하지 마세요.</p><h2>광고와 편집 기준</h2><p>광고는 무료 운영을 지원할 수 있지만 도구의 계산 기준이나 무작위 결과를 바꾸지 않습니다. 안내·설치·약관·개인정보 페이지에는 광고 스크립트를 넣지 않습니다. 이미지와 텍스트 작업은 기기 안에서 처리하며, 외부 시세와 광고 서비스의 정보 처리는 개인정보 안내에 별도로 공개합니다.</p>',
  'privacy':'<h2>입력한 자료</h2><p>일반 도구에 입력한 사진, 문장, 계산 값은 브라우저 안에서 처리하며 하루도구 서버로 전송하지 않습니다. 미니게임 전체 순위표의 전송 항목은 아래에서 별도로 안내합니다. 페이지 제공 과정에서 호스팅 서비스는 IP 주소, 접속 시간, 요청 경로 등 접속 정보를 처리할 수 있습니다.</p><h2>기기에 저장되는 정보</h2><p>즐겨찾기와 최근 사용 기록은 브라우저 로컬 저장소에 보관합니다. 화면 모드 선택도 이 기기에 저장하며 다른 기기와 공유하지 않습니다. 오프라인 사용을 위해 페이지 파일이 캐시될 수 있습니다. 아래 버튼 또는 브라우저 사이트 데이터 삭제 기능으로 삭제할 수 있습니다.</p><button id="clearData" class="secondary">즐겨찾기·최근 기록 삭제</button><h2>광고</h2><p>Google AdSense 사이트 확인 및 광고 제공을 위한 스크립트를 사용합니다. 광고 게재 여부는 Google의 사이트 승인 및 광고 설정에 따라 달라집니다. Google 및 광고 파트너는 광고 제공·측정을 위해 쿠키와 IP 주소 등 정보를 처리할 수 있습니다. 자세한 내용과 광고 개인 최적화 설정은 Google 개인정보처리방침 및 광고 설정에서 확인할 수 있습니다.</p><p><a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google 광고 및 개인정보 안내</a> · <a href="https://adssettings.google.com/" target="_blank" rel="noopener">Google 광고 설정</a></p><h2>시세 서비스 연결</h2><p>환율은 ExchangeRate-API, 금값은 Gold API, 코인 가격은 업비트 API에 브라우저가 직접 요청합니다. 이때 해당 제공자는 IP 주소와 요청 정보를 처리할 수 있습니다. 입력한 금액·모스부호·사진은 전송하지 않습니다. 환율 응답은 기기에 최대 24시간 캐시하며 기준 시각을 표시합니다. 금·코인 가격은 현재 화면 메모리에만 보관합니다.</p><h2>외부 링크와 변경</h2><p>외부 사이트를 방문하면 해당 사이트의 개인정보 정책이 적용됩니다. 처리 방식이 바뀌면 이 안내도 업데이트합니다.</p><p>업데이트: 2026년 10월 1일</p>',
  'terms':'<h2>서비스 이용</h2><p>하루도구는 일반적인 생활 편의를 위한 도구입니다. 계산 및 편집 결과는 사용자가 확인한 후 이용해야 합니다. 타이머는 잠금 화면과 백그라운드에서 알람을 보장하지 않으므로 중요한 일정의 유일한 알림 수단으로 사용하지 마세요.</p><h2>사진과 콘텐츠</h2><p>사용할 권한이 있는 자료만 처리하세요. 사진 변환 시 품질, 투명도, 애니메이션 또는 메타데이터가 바뀔 수 있습니다. 원본은 따로 보관하세요.</p><h2>서비스 변경</h2><p>기능은 개선 과정에서 변경될 수 있으며 브라우저와 기기에 따라 지원 범위가 다를 수 있습니다.</p>',
  'install':'<h2>도구 하나만 홈 화면에 추가하기</h2><p>원하는 도구를 열고 이 도구 바로가기 추가를 누르세요. 도구 이름과 캐릭터 아이콘으로 추가되며, 다시 누르면 해당 도구 페이지가 열리도록 구성했습니다. 설치 메뉴와 바로가기 처리 방식은 기기·브라우저마다 다를 수 있습니다.</p><h2>iPhone · iPad</h2><p>Safari에서 이 사이트를 열고 공유 버튼을 누른 다음 ‘홈 화면에 추가’를 선택하세요. 메뉴 위치는 운영체제 버전에 따라 다를 수 있습니다.</p><h2>Android</h2><p>Chrome 메뉴에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택하세요. 설치 버튼이 표시되면 아래 버튼으로 진행할 수도 있습니다.</p><button class="primary install-trigger">설치 안내 / 앱 설치</button><h2>인터넷 없이 사용하기</h2><p>한 번 방문한 계산·변환 도구 페이지는 준비가 끝나면 오프라인에서도 사용할 수 있습니다. 최신 환율·금·코인 시세 조회에는 인터넷 연결이 필요합니다. 브라우저가 저장 공간을 정리하면 다시 연결해야 합니다. 타이머 알람은 화면이 켜진 상태에서 사용하세요.</p>'}
  content+=f'<article class="guide">{texts[slug]}</article>'

 def static_card(t):
  return f'<div class="card" data-cat="{t[2]}"><a href="/{t[0]}/"><span class="tool-icon" aria-hidden="true">{t[3]}</span><div class="card-content"><span class="card-category">{t[2]}</span><h3>{t[1]}</h3><p>{t[4]}</p></div></a></div>'
 if not slug:
  browse=[('math','생활 계산','percent.svg'),('markets','금융·시세','compound.svg'),('time','시간·날짜','timer.svg'),('images','사진 도구','pdf-jpg.svg'),('text','글자 도구','spelling.svg'),('random','선택·추첨','morse.svg')]
  static_categories='<div class="category-grid">'+''.join('<a class="chip category-item" href="/category/'+code+'/"><img src="/pixel-mascots/v2-ui/'+icon+'" width="30" height="30" alt=""><span>'+label+'</span></a>' for code,label,icon in browse)+'</div>'
  content=content.replace('<div class="chips" id="filters"></div>','<h2 class="browse-heading">분야로 찾기</h2><div class="chips" id="filters">'+static_categories+'</div><p id="searchMeaning" class="search-meaning" role="status" aria-live="polite" hidden></p>')
  preferred=[next(t for t in TOOLS if t[0]==key) for key in PRIMARY_TOOLS]
  rest=[t for t in TOOLS if t[0] not in PRIMARY_TOOLS]
  content=content.replace('매일 쓰기 좋은 도구','먼저 꺼내 쓰기 좋은 도구')
  content=content.replace('<div id="toolCards" class="cards"></div>','<div id="toolCards" class="cards">'+''.join(static_card(t) for t in preferred)+'</div><details id="moreTools" class="more-tools"><summary>나머지 도구 펼쳐보기 <span id="moreToolsCount">'+str(len(rest))+'</span></summary><div id="moreToolCards" class="cards">'+''.join(static_card(t) for t in rest)+'</div></details>')
 if istool:
  group=[t for t in TOOLS if t[2]==cat]
  at=next(i for i,t in enumerate(group) if t[0]==slug)
  siblings=[group[(at+i)%len(group)] for i in range(1,min(4,len(group)))]
  content=content.replace('<div id="related" class="cards related"></div>','<div id="related" class="cards related">'+''.join(static_card(t) for t in siblings)+'</div>')
  content=content.replace('<section id="workspace" class="work"></section>','<section id="workspace" class="work"><noscript>이 도구를 실행하려면 브라우저에서 자바스크립트를 켜 주세요. 사용법은 아래에서 확인할 수 있습니다.</noscript></section>')
 extras={
 'compound':'<h2>복리는 어떻게 계산하나요?</h2><p>복리는 이전에 발생한 수익까지 다음 기간의 원금에 포함하는 계산 방식입니다. 추가 적립이 없으면 미래 금액은 초기 원금 × (1 + 연 수익률)^기간입니다. 예를 들어 100만 원을 연 5%로 2년간 유지하면 세전 110만 2,500원이 됩니다.</p><h3>월초 적립과 월말 적립의 차이</h3><p>월초 적립은 새로 넣은 금액도 그 달부터 수익 계산에 포함하고, 월말 적립은 그 달 수익을 계산한 다음 적립금을 더합니다. 같은 조건에서 양의 수익률이라면 월초 적립의 결과가 더 큽니다.</p>',
 'exchange':'<h2>환율 계산 방법</h2><p>달러 기준 환율표에서 대상 통화 환율을 출발 통화 환율로 나눈 뒤 금액을 곱합니다. 달러·유로·엔·위안·파운드 등 제공자가 지원하는 통화를 선택할 수 있습니다. 엔화는 표에서 1엔 기준으로 표시하므로 은행의 100엔 고시와 구분하세요.</p><h3>은행 환율과 왜 다른가요?</h3><p>은행의 현찰 환전과 송금에는 매입·매도 차이와 수수료가 반영됩니다. 이 도구는 여행 예산이나 통화 간 대략적인 가치 비교에 사용하세요.</p><p><a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a> · 하루 단위 갱신</p>',
 'gold':'<h2>금 한 돈은 몇 g인가요?</h2><p>한 돈은 3.75g입니다. 국제 금값은 일반 온스가 아닌 트로이온스 기준이며, 1트로이온스는 31.1034768g입니다. 한 돈의 원화 참고 가치는 온스당 달러 가격 ÷ 31.1034768 × 3.75 × 달러/원 환율로 계산합니다.</p><h3>24K·18K·14K의 차이</h3><p>이 계산기는 24K를 순금으로 보고 18K는 18/24, 14K는 14/24의 금 함량 비율을 적용합니다. 실제 제품의 매입 가격에는 감정, 정련 비용과 업체 기준이 반영되므로 이 결과와 다릅니다.</p><p>금값 출처: <a href="https://gold-api.com/">Gold API</a> · 환산 환율: <a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a></p>',
 'crypto':'<h2>코인 가격은 어디를 기준으로 하나요?</h2><p>업비트 원화(KRW)와 바이낸스 현물 USDT 마켓을 탭으로 전환합니다. 한국에서는 업비트, 그 외 국가에서는 바이낸스가 기본입니다. USDT는 미국 달러 현금과 다릅니다. 비트코인 BTC, 이더리움 ETH, 리플 XRP, 솔라나 SOL, 도지코인 DOGE를 한 화면에서 비교할 수 있습니다. 거래소 간 가격 차이와 거래 수수료는 반영하지 않습니다.</p><h3>전일 대비와 24시간 거래대금</h3><p>등락률은 UTC 0시를 기준으로 한 전일 종가 대비 값입니다. 거래대금은 직전 24시간 누적 원화 거래대금이므로 두 지표의 기준 구간이 다릅니다.</p><p>출처: <a href="https://upbit.com/">업비트</a> · <a href="https://docs.upbit.com/kr/reference/list-tickers">현재가 API 안내</a></p>',
 'morse':'<h2>모스부호 읽는 방법</h2><p>점(.)은 짧은 신호, 선(-)은 긴 신호입니다. 선의 길이는 점의 3배이며 문자 안 신호 사이는 1단위, 문자 사이는 3단위, 단어 사이는 7단위를 둡니다. 화면 표기에서 SOS는 ... --- ... 입니다.</p><h3>어떤 문자를 지원하나요?</h3><p>영문 알파벳, 숫자, 마침표·쉼표·물음표·작은따옴표·슬래시·괄호·콜론·등호·더하기·하이픈·따옴표·골뱅이를 지원합니다. 한글은 영문으로 바꿔 입력하세요. 지원하지 않는 문자는 임의로 지우지 않고 알려줍니다.</p><p>기준: <a href="https://www.itu.int/rec/R-REC-M.1677">ITU 국제 모스부호 권고</a></p>'}
 if slug=='saju-lottery': content=content.replace('</article>','<p>번호 범위 기준: <a href="https://www.dhlottery.co.kr/lt645/intro">동행복권 로또 소개</a> · <a href="https://www.dhlottery.co.kr/pt720/intro">연금복권720+ 공식 안내</a> · <a href="https://www.powerball.com/media-center">Powerball 공식 안내</a></p><p>달력 엔진: <a href="https://github.com/6tail/lunar-javascript">lunar-javascript</a> · <a href="/vendor/lunar/LICENSE">MIT 라이선스</a></p></article>',1)
 if slug=='split': content=content.replace('</article>','<section class="practical-guide"><h2>차수별 정산 예시</h2><p>한국 원화(KRW) 정수 금액을 정산하는 도구입니다. 식사 30,000원은 세 명, 카페 20,000원은 두 명이 참석했다면 다음처럼 계산합니다.</p><div class="table-wrap"><table><thead><tr><th>참가자</th><th>식사 부담</th><th>카페 부담</th><th>최종 부담</th></tr></thead><tbody><tr><td>A</td><td>10,000 KRW</td><td>10,000 KRW</td><td>20,000 KRW</td></tr><tr><td>B</td><td>10,000 KRW</td><td>10,000 KRW</td><td>20,000 KRW</td></tr><tr><td>C</td><td>10,000 KRW</td><td>0 KRW</td><td>10,000 KRW</td></tr></tbody></table></div><h3>계산 방식과 반올림</h3><p>각 차수의 금액을 참석자 수로 나눈 몫을 먼저 배분합니다. 남은 1원씩은 명단 앞쪽 참석자에게 하나씩 더해 전체 금액을 맞춥니다. 예를 들어 10,000원을 세 명이 나누면 명단 순서대로 3,334원, 3,333원, 3,333원입니다.</p><h3>참석자가 달라질 때 입력하는 방법</h3><p>명단을 적용한 뒤 차수 추가를 누르고 해당 차수에 참석하지 않은 사람의 체크를 해제하세요. 모든 참가자를 남겨두면 불참자에게도 금액이 배분됩니다. 명단 자체를 변경하고 다시 적용하면 기존 차수는 초기화되므로 먼저 기록을 보관하세요.</p><h3>이 결과로 알 수 없는 것</h3><p>결과는 각자의 부담액입니다. 누가 먼저 결제했는지 입력하지 않으므로 누구에게 얼마를 송금할지는 계산하지 않습니다. 팁·세금·할인은 차수 금액에 직접 포함하세요. 현재는 원화 단위이며 외화 환산은 하지 않습니다.</p></section>'+'</article>',1)
 if slug in DETAILS: content=content.replace('</article>',DETAILS[slug]+'</article>',1)
 if istool:
  related_guides=[(route,data[0]) for route,data in EDITORIAL_GUIDES.items() if slug in [v[0] for v in data[3]]]
  if related_guides: content=content.replace('</article>','<h2>활용 가이드</h2><ul>'+''.join('<li><a href="/'+route+'/">'+title+'</a></li>' for route,title in related_guides)+'</ul></article>',1)
 if istool: content=content.replace('</article>','<p><a href="/contact/#tool='+slug+'">문의·오류 신고</a></p></article>',1)
 if slug in extras: content=content.replace('</article>',extras[slug]+'</article>',1)
 if istool:
  a,b=GUIDES[slug]['ko']
  detail='<section class="practical-guide"><h2>입력 예시와 결과 해석</h2><p>'+html.escape(a)+'</p><h3>결과를 사용할 때 확인할 점</h3><p>'+html.escape(b)+'</p></section>'
  content=content.replace('</article>',detail+'</article>',1)
 if istool:
  import re
  content=re.sub(r'(<article class="guide">.*?</article>)',r'<details class="tool-help"><summary>사용법·계산 기준·입력 예시</summary>\1</details>',content,count=1,flags=re.S)
  content=content.replace('<section><h2>다른 도구도 필요하세요?</h2>','<details class="related-help"><summary>다른 도구 찾아보기</summary><section><h2>다른 도구도 필요하세요?</h2>')
  content=content.replace('<div id="related" class="cards related">','<div id="related" class="cards related">')
  content=re.sub(r'(<details class="related-help">.*?</section>)',r'\1</details>',content,count=1,flags=re.S)
  essential='참고 계산입니다. 적용 조건과 결과를 확인하세요.' if slug=='capital-gains' else '화면 잠금·백그라운드에서는 알림이 제한될 수 있어요.' if slug in ['timer','interval','stopwatch','clock'] else '파일은 기기에서 처리합니다. 원본은 따로 보관하세요.' if cat=='사진 도구' else ''
  content=content.replace('<section id="workspace"',('<p class="tool-essential">'+essential+'</p>' if essential else '')+'<div class="tool-quick-actions"><button class="secondary" id="pinTool" aria-pressed="false">내 도구에 저장</button><button class="secondary install-trigger">이 도구 바로가기 추가</button></div><section id="workspace"',1)
 seo_title=(title+' | 하루도구') if slug else '하루도구 | 무료 복리계산기·환율·타이머·사진 편집'
 if slug in ['about','privacy','terms','install']:
  desc={'about':'무료 생활 도구 모음 하루도구의 서비스 목적과 계산 기준, 이용 방법을 알아보세요.','privacy':'하루도구의 기기 내 처리, 즐겨찾기 저장, 외부 시세 제공자 연결 및 개인정보 처리 안내입니다.','terms':'하루도구 계산 결과와 사진 편집, 타이머 및 시세 정보 이용 시 확인할 사항을 안내합니다.','install':'아이폰 Safari와 안드로이드 Chrome에서 하루도구를 홈 화면에 추가하고 앱처럼 사용하는 방법입니다.'}[slug]
 if slug in ['compound','stock-average','pdf-jpg','resize','split']:
  seo_title={'compound':'월 적립식 복리 계산기 · 결과 JPG 저장 | 하루도구','stock-average':'주식 물타기 계산기 · 평균 단가와 평가손익 | 하루도구','pdf-jpg':'PDF JPG 변환 · 페이지 선택·ZIP 저장 | 하루도구','resize':'사진 크기 변경 · 픽셀·비율 조절 | 하루도구','split':'더치페이 계산기 · 차수별 참석자 정산 | 하루도구'}[slug]
 url=origin+'/'+(slug+'/' if slug else '')
 schema={'@context':'https://schema.org','@type':'WebPage' if slug else 'CollectionPage','name':seo_title,'description':desc,'url':url,'inLanguage':'ko-KR','isPartOf':{'@type':'WebSite','name':'하루도구','url':origin+'/'}}
 if not slug:
  schema['mainEntity']={'@type':'WebSite','@id':origin+'/#website','name':'하루도구','alternateName':['DailyKit','Haru Tools'],'url':origin+'/','inLanguage':['ko-KR','en']}
 if istool: schema['breadcrumb']={'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'하루도구','item':origin+'/'},{'@type':'ListItem','position':2,'name':title,'item':url}]}
 if slug in EDITORIAL_GUIDES:
  schema.update({'@type':'Article','datePublished':'2026-10-13','dateModified':'2026-10-13','author':{'@type':'Organization','name':'하루도구','url':origin+'/about/'},'mainEntityOfPage':url})
 meta=f'<meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:url" content="{url}"><meta property="og:site_name" content="하루도구"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="{seo_title}"><meta name="twitter:description" content="{desc}"><script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':[schema,schema['mainEntity']]} if not slug else schema,ensure_ascii=False)+'</script>'
 if not slug:
  start,end=content.split('<div class="chips" id="filters">',1)
  heading,search=start.split('<div class="searchbox">',1)
  content='<section class="home-intro"><div class="home-heading">'+heading+'</div><div class="searchbox">'+search+'</section><div class="chips" id="filters">'+end
 category_navigation='<section class="category-navigation"><h2>도구별로 찾아보기</h2><div class="category-links">'+''.join('<a href="/category/'+code+'/">'+v[0]+'</a>' for code,v in CATEGORIES.items())+'</div></section>'
 if not slug:
  import re
  banner=re.search(r'<aside class="install-banner">.*?</aside>',content).group()
  content=content.replace(banner,'')
  content+='<details class="home-help"><summary>가이드·사이트 안내</summary>'+EDITORIAL_HOME+category_navigation+banner+'</details>'
 if slug=='saju-lottery':
  content=content.replace('<h1>'+title+'</h1>', '<h2>'+title+'</h2>')
  content='<section class="fortune-hero"><div class="fortune-roof" aria-hidden="true"></div><p class="fortune-kicker">오행의 색을 따라 여는 작은 놀이</p><h1>신비한 사주 복권당</h1><p>문을 열고, 오늘의 숫자를 만나보세요.</p><div class="fortune-tags"><span>로또 6/45</span><span>연금복권720+</span><span>파워볼</span></div><small>재미용 번호 추천 · 당첨 확률 향상 없음</small></section>'+content
 if not slug:
  content='<a class="fortune-orb" href="/saju-lottery/" aria-label="사주 복권당 이벤트 열기"><span aria-hidden="true">福</span><strong>사주 복권당</strong><small>로또 · 연금복권</small></a>'+content
 if not slug:
  content=content.replace('<div class="chips" id="filters">','<a class="arcade-entry" href="/play/"><img src="/pixel-mascots/v2-ui/timer.svg" width="60" height="60" alt=""><div><small>잠깐 쉬어가기 · 도구함 놀이터</small><strong>딱! 하루도구 챌린지</strong><span>시간을 벌며 버티는 랜덤 생존 게임</span></div><b aria-hidden="true">→</b></a><div class="chips" id="filters">')
 if slug=='privacy': content=content.replace('</article>',APP_PRIVACY+'<p>문의 이메일로 보낸 내용은 선택한 메일 서비스에서 처리됩니다. 재현 가능한 가상 예시만 보내고 비밀번호·계좌정보·원본 문서는 보내지 마세요.</p></article>')
 if slug=='about': content+= '<p><a class="secondary" href="/quality/">운영·검증 기록</a> · <a href="mailto:green591@naver.com">green591@naver.com</a></p>'
 if slug=='about': content=content.replace('</article>','<h2>계산 기준과 품질 관리</h2><p>하루도구는 계산식·반올림·지원 범위를 설명하고 예시 값을 검증합니다. 금융 예시는 가정이며 투자 권유가 아닙니다. 외부 정보는 출처와 기준 시각을 확인하세요. 오류 보고서에는 재현 가능한 조건만 포함해 주세요.</p><p><a href="/contact/">문의·오류 신고</a></p></article>')
 body=f'''<!doctype html><html lang="ko"><head><meta name="naver-site-verification" content="411e29d1adf4cd6ac66497b155764e43a78ac3e9" /><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{seo_title}</title>{meta}<meta name="description" content="{desc}"><meta name="theme-color" content="#2854e8"><link rel="canonical" href="{origin}/{slug+'/' if slug else ''}"><meta property="og:title" content="{title} | 하루도구"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/favicon-toolbox-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/icon-toolbox-180.png" sizes="180x180"><meta name="color-scheme" content="light dark"><script src="/theme.js"></script><link rel="stylesheet" href="/style.css"><script src="/finance-core.js" defer></script><script src="/search-core.js" defer></script><script src="/app.js" defer></script><script src="/extras.js" defer></script><script src="/new-core.js" defer></script><script src="/new-tools.js" defer></script><script src="/share.js" defer></script><script src="/pdf-pages.js" defer></script><script src="/pdf-jpg.js" defer></script><script src="/upgrade-core.js" defer></script><script src="/upgrade-tools.js" defer></script><script src="/investment-tools.js" defer></script><script src="/lottery-core.js" defer></script><script src="/lottery-tools.js" defer></script>{ad_code}</head><body data-tool="{slug}"><header><a class="brand" href="/"><span class="brand-mark"><img src="/icon-toolbox-192.png" width="40" height="40" alt=""></span>하루도구<span class="brand-en">Daily Kit</span></a><nav><a href="/" class="nav-home">전체 도구</a><a href="/guides/" class="nav-guides">활용 가이드</a><a href="/#saved">즐겨찾기</a><button class="install-trigger nav-install">앱으로 쓰기 <span>＋</span></button><label class="theme-control"><span class="sr-only">화면 모드</span><select id="themeChoice" aria-label="화면 모드"><option value="system">기기 설정</option><option value="light">밝게</option><option value="dark">어둡게</option></select></label></nav></header><div class="layout"><aside class="sidebar"><p>나의 작은 도구함</p><a href="/" class="active">▦ &nbsp; 전체 도구 <small>56</small></a><a href="/#category=time">◷ &nbsp; 시간·날짜</a><a href="/#category=math">% &nbsp; 생활 계산</a><a href="/#category=markets">↗ &nbsp; 금융·시세</a><a href="/#category=images">▧ &nbsp; 사진 도구</a><a href="/#category=random">◉ &nbsp; 선택·추첨</a><a href="/#category=text">T &nbsp; 글자 도구</a><div class="side-note"><strong>가볍게, 간편하게.</strong><p>가입 없이 바로 쓰는<br>일상의 작은 도구들.</p><span>✦</span></div></aside><main>{content}</main></div><footer><a class="brand" href="/">하루도구</a><p>일상의 작은 일을, 조금 더 쉽게.</p><div><a href="/about/">서비스 소개</a><a href="/privacy/">개인정보 안내</a><a href="/terms/">이용 안내</a><a href="/install/">앱 설치</a><a href="/guides/">활용 가이드</a><a href="/quality/">운영·검증 기록</a><a href="/contact/">문의·오류 신고</a></div><small>© 2026 하루도구</small></footer><div id="toast" role="status"></div><dialog id="installDialog"><button class="close" aria-label="닫기">×</button><h2>홈 화면에서 바로 만나요</h2><p>iPhone: Safari의 공유 메뉴 → 홈 화면에 추가</p><p>Android: Chrome 메뉴 → 앱 설치 또는 홈 화면에 추가</p><p class="muted">설치 메뉴가 보이지 않으면 기본 브라우저에서 열어 주세요.</p><button class="primary close-dialog">알겠어요</button></dialog></body></html>'''
 for code in CATEGORIES: body=body.replace('href="/#category='+code+'"','href="/category/'+code+'/"')
 if istool:
  body=body.replace('<a class="back" href="/">전체 도구</a>', '<nav class="breadcrumbs" aria-label="탐색 경로"><a href="/">전체 도구</a><span aria-hidden="true"> / </span><span aria-current="page">'+html.escape(title)+'</span></nav>')
 if cat:
  body=body.replace('href="/" class="active"','href="/"')
  category_code={'시간·날짜':'time','생활 계산':'math','금융·시세':'markets','사진 도구':'images','선택·추첨':'random','글자 도구':'text'}[cat]
  body=body.replace('href="/category/'+category_code+'/"','href="/category/'+category_code+'/" class="active"')
 if slug.startswith('category/'):
  body=body.replace('href="/" class="active"','href="/"')
  body=body.replace('href="/'+slug+'/"','href="/'+slug+'/" class="active"',1)
 if slug=='market-dashboard': body=body.replace('</head>','<link rel="stylesheet" href="/market-dashboard.css"><script src="/crypto-quotes.js" defer></script><script src="/market-coins.js" defer></script><script src="/market-dashboard.js" defer></script></head>')
 if slug=='crypto': body=body.replace('<script src="/extras.js"', '<script src="/crypto-quotes.js" defer></script><script src="/extras.js"')
 if slug=='capital-gains': body=body.replace('</head>','<script src="/tax-core.js" defer></script><script src="/tax-tools.js" defer></script></head>')
 if slug=='lunar': body=body.replace('</head>','<script src="/vendor/korean-lunar/calendar.min.js" defer></script><script src="/lunar-core.js" defer></script><script src="/lunar-tools.js" defer></script></head>')
 # Load specialized modules only on routes that need them; shared helpers retain their order.
 optional={
  'pdf-pages.js':['pdf-jpg'], 'pdf-jpg.js':['pdf-jpg'],
  'upgrade-core.js':['pdf-merge','pdf-split','pdf-delete','batch-images','id-photo','signature','vat','pay','business-days','text-diff','replace','metadata'],
  'upgrade-tools.js':['pdf-merge','pdf-split','pdf-delete','batch-images','id-photo','signature','vat','pay','business-days','text-diff','replace','metadata'],
  'investment-tools.js':['compound','stock-average'],
  'lottery-core.js':['saju-lottery'], 'lottery-tools.js':['saju-lottery']}
 for file, routes in optional.items():
  if slug not in routes: body=body.replace('<script src="/'+file+'" defer></script>','')
 if istool:
  body=body.replace('href="/manifest.webmanifest"',f'href="/{slug}/manifest.webmanifest"')
  body=body.replace('href="/icon-toolbox-180.png"',f'href="/tool-icons/{slug}-180.png"')
  body=body.replace('</head>',f'<meta name="apple-mobile-web-app-title" content="{html.escape(title,quote=True)}"></head>')
  body=body.replace('<h2>홈 화면에서 바로 만나요</h2>','<h2>이 도구를 홈 화면에서 바로 열기</h2><p>지금 열린 도구 페이지에서 홈 화면에 추가하세요. 추가한 아이콘을 누르면 이 도구로 바로 들어옵니다.</p>')
  body=body.replace('<p class="muted">설치 메뉴가 보이지 않으면 기본 브라우저에서 열어 주세요.</p>','<p class="muted">기존 하루도구 아이콘은 전체 도구 화면을 계속 엽니다. 도구별로 새로 추가하세요. 설치 메뉴와 표시 방식은 브라우저·기기에 따라 다릅니다.</p>')
  body=body.replace('앱으로 쓰기 <span>＋</span>','이 도구 바로가기 추가')
 body=body.replace('</head>','<script src="/focus-ux.js" defer></script></head>')
 if not slug: body=body.replace('</head>','<script src="/fortune-drag.js" defer></script></head>')
 if slug=='contact': body=body.replace('</head>','<script src="/feedback.js" defer></script></head>')
 out=P/slug if slug else P;out.mkdir(parents=True,exist_ok=True);(out/'index.html').write_text(body)
page()
for code,v in CATEGORIES.items(): page('category/'+code,v[2],v[4],extra_body=category_html(code,TOOLS))
page('guides','활용 가이드','계산·파일 작업을 끝내는 예시와 주의사항',extra_body=EDITORIAL_INDEX)
page('quality','운영·검증 기록','계산 기준과 품질 관리',extra_body=QUALITY)
for slug,(title,desc,body,_) in EDITORIAL_GUIDES.items(): page(slug,title,desc,extra_body=body)
page('contact','문의·오류 신고','문의와 오류 재현 정보를 기기에서 작성·저장하는 방법을 안내합니다.',extra_body=CONTACT)
for s,t,c,i,d,g,n in TOOLS: page(s,t,d,c,g,n)
for s,t in [('about','하루도구 소개'),('privacy','개인정보 안내'),('terms','이용 안내'),('install','홈 화면에 추가')]:page(s,t,'하루도구 이용에 필요한 안내입니다.')
(P/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')
(P/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+origin+'/'+s+'</loc></url>' for s in ['']+[x[0]+'/' for x in TOOLS]+['about/','privacy/','terms/','install/','contact/']+['category/'+c+'/' for c in CATEGORIES]+EXTRA_ROUTES)+'</urlset>')
(P/'manifest.webmanifest').write_text(json.dumps({'id':'/','name':'하루도구 — 일상의 작은 도구함','short_name':'하루도구','lang':'ko','start_url':'/','scope':'/','display':'standalone','background_color':'#f4f6fa','theme_color':'#2854e8','icons':[{'src':f'/icon-toolbox-{s}.png','sizes':f'{s}x{s}','type':'image/png','purpose':'any maskable'} for s in [192,512]]},ensure_ascii=False))
(P/'icon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="26" fill="#2854e8"/><path d="M29 29v42M71 29v42M29 50h42" stroke="#fff" stroke-width="11" stroke-linecap="round"/></svg>')
from PIL import Image
# Opaque source, generous safe area; no rounded mask baked into the app icon.
logo=Image.open(P.parent/'branding/toolbox.png').convert('RGB')
for size in [180,192,512]:
 logo.resize((size,size),Image.Resampling.LANCZOS).save(P/f'icon-toolbox-{size}.png',optimize=True)
logo.resize((32,32),Image.Resampling.LANCZOS).save(P/'favicon-toolbox-32.png',optimize=True)

from build_interaction_feedback import inject_feedback
inject_feedback()

# Preserve the puzzle routes and arcade entry points on future rebuilds.
import runpy
runpy.run_path('build_puzzle.py',run_name='__main__')

# Preserve the live world clock, metadata and assets.
runpy.run_path('build_world_clock.py',run_name='__main__')

# Replace the retired checker and preserve weekday fortunes.
runpy.run_path('build_fortune.py',run_name='__main__')

# Keep optional accounts, private cloud saves and login links on future rebuilds.
runpy.run_path('build_membership.py',run_name='__main__')
