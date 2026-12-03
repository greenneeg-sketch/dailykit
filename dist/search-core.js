/* Curated bilingual intent lookup. No remote API and no claim of an AI model. */
(function(root){
 'use strict';
 const normal=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
 const GROUPS=[
  {categories:['생활 계산','금융·시세','Everyday math','Money & markets'],words:['돈','금전','금융','재테크','자산','money','finance','financial','cash','wealth','budget']},
  {categories:['사진 도구','Image tools'],words:['사진','이미지','파일','문서파일','문서','서류','photo','image','picture','file','document']},
  {categories:['시간·날짜','Time & date','Time & dates'],words:['시간','날짜','일정','달력','time','date','calendar','schedule']},
  {categories:['글자 도구','Text tools'],words:['글자','글쓰기','문장','텍스트','단어','문서','서류','text','writing','word','sentence']},
  {categories:['선택·추첨','Random picks'],words:['추첨','랜덤','무작위','선택','뽑기','random','pick','draw','choose']}
 ];
 const ALIASES={
 keyboard:['한영타','한영키','한영변환','영타','영문한글','한글영문','자판','한글깨짐','잘못입력','dkssud','keyboard','mistyped','wrong keyboard','korean keyboard','english keys'],
 'market-dashboard':['주식','증시','지수','야간선물','해외선물','나스닥','코스피','수급','공매도','VIX','국채','금리','시장','market','stocks','futures','indices','bonds','yield','sentiment'],
  timer:['집중','공부시간','카운트다운','알람','타이머','focus','countdown','cookingtime'],
  stopwatch:['기록측정','시간재기','랩타임','운동기록','stopwatch','laptime','elapsed'],
  clock:['현재시간','큰시계','시계','clock','whattime'],
  dday:['디데이','며칠남','남은날','시험날','기념일','dday','daysuntil','countdays'],
  date:['기간','날짜차이','며칠뒤','며칠지났','dategap','daysbetween','adddays'],
  age:['나이','생일','몇살','age','birthday','howold'],
  world:['시차','해외시간','세계시간','timezone','worldtime','jetlag'],
  discount:['싸게','가격할인','할인','세일','쿠폰','쇼핑','discount','saleprice','coupon','shopping'],
  unit:['가성비','단가','어느게싸','뭐가싸','가격비교','unitprice','valueformoney','cheaper','pricecomparison'],
  bundle:['묶음','덤','편의점행사','원플러스원','투플러스원','2+1','1+1','bundle','buyonegetone','bogo'],
  split:['정산','밥값','회비','모임정산','더치페이','엔빵','각자얼마','나눠내','식사비','bill','splitbill','dinnerbill','sharecost','reimburse'],
  compress:['용량','압축','사진가볍게','파일줄이','사진줄이','사진이커','compress','filesize','smallerphoto','reduceimagesize'],
  resize:['해상도','픽셀','사진크기','이미지크기','resize','resolution','pixels','dimensions'],
  crop:['자르기','크롭','불필요한부분','crop','cutphoto','trimimage'],
  convert:['사진형식','이미지변환','png','jpeg','webp','convertimage','imageformat'],
  redact:['가리기','모자이크','개인정보','얼굴가리','번호가리','redact','blur','hideface','privacy'],
  wheel:['룰렛','돌림판','사다리대신','wheel','spin','roulette'],
  draw:['제비','당첨자','추첨번호','lotdrawing','winner','raffle'],
  teams:['팀','조편성','반나누기','팀나누기','teams','groupassignment','dividegroups'],
  food:['뭐먹','밥메뉴','점심','저녁','음식','food','lunch','dinner','whattoeat','meal'],
  count:['글자수','몇자','자소서','원고분량','charactercount','wordcount','essaylength'],
  clean:['공백','빈줄','줄바꿈정리','띄어쓰기정리','whitespace','blanklines','cleanup'],
  dedupe:['중복','같은줄','반복삭제','duplicates','deduplicate','repeatedlines'],
  compound:['복리','투자','수익','적립식','불리기','얼마모','compound','invest','investment','return','interest'],
  exchange:['환율','달러','엔화','유로','환전','외화','여행예산','currency','exchange','dollar','forex','yen','euro'],
  gold:['금값','금시세','금한돈','골드','gold','bullion','goldprice'],
  crypto:['코인','비트코인','이더리움','리플','가상자산','crypto','bitcoin','ethereum','xrp'],
  morse:['모스','신호','점선','암호해독','morse','dotdash'],
  units:['단위','길이','무게','온도','인치','센티','킬로','섭씨','화씨','measure','convertunits','inch','centimeter','kilogram','celsius','fahrenheit'],
  qr:['큐알','qr','와이파이공유','링크이미지','wificode','urlcode'],
  percent:['퍼센트','비율','몇프로','증감','증가율','하락률','percent','percentage','ratio','changeinpercent'],
  savings:['저축','목돈','돈모으','목표금액','몇달모','적금','saving','savingsgoal','savemoney'],
  loan:['대출','이자','상환','원리금','빚','부채','loan','mortgage','repayment','debt'],
  'photo-pdf':['사진pdf','사진을pdf','이미지pdf','사진문서','phototopdf','imagetopdf','photosaspdf'],
  color:['색상','색깔','색추출','컬러','hex','rgb','color','colour','palette'],
  password:['비밀번호','패스워드','보안','password','securepassword'],
  interval:['인터벌','운동시간','반복타이머','타바타','interval','tabata','workouttimer'],
  checklist:['할일','준비물','체크','할것','checklist','todo','packing'],
  'pdf-jpg':['pdf사진','pdf를사진','pdf이미지','pdf를이미지','pdfjpg','pdftojpg','pdftoimage','pdfpicture','pdfasimage'],
  'pdf-merge':['pdf합','pdf묶','문서합치','pdfmerge','combinepdf'],
  'pdf-split':['pdf분리','페이지추출','문서나누','pdfsplit','extractpages'],
  'pdf-delete':['pdf삭제','페이지삭제','deletepages','removepages'],
  'batch-images':['일괄','여러사진','여러이미지','batch','multipleimages','bulkimages'],
  'id-photo':['증명사진','여권사진','이력서사진','idphoto','passportphoto'],
  signature:['서명','사인','싸인','signature','autograph'],
  vat:['세금','부가세','부가가치세','세금계산서','vat','salestax'],
  pay:['월급','시급','급여','알바','연봉','주급','salary','wage','paycheck','hourlypay'],
  'business-days':['영업일','근무일','평일','휴일제외','businessdays','workingdays','weekdays'],
  'text-diff':['비교','다른글자','차이','수정내용','textdiff','comparetext','textchanges'],
  replace:['치환','바꾸기','찾아바꾸','일괄수정','replace','findandreplace'],
  metadata:['메타데이터','촬영정보','위치정보','exif','metadata','camerainfo','geotag'],
  'stock-average':['물타기','평단','평균단가','주식','매수','stock','averagecost','averagedown','shares'],
  fortune:['운세','별자리','띠','요일','오늘운세','이번주운세','행운','쥐띠','소띠','호랑이띠','토끼띠','용띠','뱀띠','말띠','양띠','원숭이띠','닭띠','개띠','돼지띠','양자리','황소자리','쌍둥이자리','게자리','사자자리','처녀자리','천칭자리','전갈자리','사수자리','염소자리','물병자리','물고기자리','horoscope','zodiac','fortune','weekday','star sign','aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'],
  'saju-lottery':['연금복권','연금복권720','pensionlottery','복권','로또','파워볼','사주','운세','lottery','lotto','powerball','saju'],
  lunar:['음력','양력','윤달','제사','lunar','solardate','leapmonth'],
  'capital-gains':['양도','양도세','양도소득','세금','주식세금','부동산세금','tax','capitalgains','propertytax','stocktax']
 };
 const matches=(query,phrase)=>{const key=normal(phrase);return (key.length>=2||/^[가-힣]$/.test(key))&&query.includes(key);};
 function search(tools,input,options={}){
  const query=normal(input).slice(0,250),lang=options.lang||'ko';
  const numeric=String(input||'').trim().match(/^(?:#\s*|(?:도구|tool)\s*#?\s*)?0*(\d{1,4})(?:\s*번)?$/i);
  if(numeric){const numbers=root.DailyToolNumbers||(typeof require==='function'?require('./tool-numbers.js'):{});return{items:tools.filter(t=>numbers[t[0]]===Number(numeric[1])),expanded:false,categories:[],lang};}
  if(!query)return{items:tools.slice(),expanded:false,categories:[]};
  const categories=new Set();
  for(const group of GROUPS)if(group.words.some(w=>matches(query,w)))group.categories.forEach(c=>categories.add(c));
  const ranked=[];let aliasUsed=false;
  for(const [index,t]of tools.entries()){
   const title=normal(t[1]),description=normal(t[4]);let score=0;
   if(query===title||query===normal(t[0]))score=1000;
   else if(title.includes(query))score=400+Math.min(query.length,40);
   else if(title.length>=3&&query.includes(title))score=350+title.length;
   const hits=(ALIASES[t[0]]||[]).filter(w=>matches(query,w));
   if(hits.length){score=Math.max(score,150+Math.min(80,Math.max(...hits.map(w=>normal(w).length))*4));aliasUsed=true;}
   if(description.includes(query))score=Math.max(score,60);
   if(categories.has(t[2]))score=Math.max(score,30);
   // PDF searches cover the PDF tools even when descriptions differ by language.
   if(query.includes('pdf')&&['photo-pdf','pdf-jpg','pdf-merge','pdf-split','pdf-delete'].includes(t[0]))score=Math.max(score,70);
   if(score)ranked.push({tool:t,score,index});
  }
  ranked.sort((a,b)=>b.score-a.score||a.index-b.index);
  const items=ranked.map(x=>x.tool);
  return{items,expanded:aliasUsed||categories.size>0,categories:[...new Set(items.map(t=>t[2]))],lang};
 }
 const api={search,normal,ALIASES,GROUPS};if(typeof module==='object'&&module.exports)module.exports=api;else root.DailySearch=api;
})(typeof globalThis!=='undefined'?globalThis:this);
