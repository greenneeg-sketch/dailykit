(function(root){
 const symbols=['BTC','ETH','XRP','SOL','DOGE'];
 const api='https://data-api.binance.vision/api/v3/ticker/24hr?symbols='+encodeURIComponent(JSON.stringify(symbols.map(s=>s+'USDT')));
 function mount(host,en){
  const T=(a,b)=>en?b:a,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=n=>new Intl.NumberFormat(en?'en-US':'ko-KR',{maximumFractionDigits:Math.abs(n)<1?6:2}).format(n);
  const time=n=>new Intl.DateTimeFormat(en?'en-US':'ko-KR',{dateStyle:'short',timeStyle:'medium'}).format(n);
  host.innerHTML='<div class="market-heading"><h3>'+T('주요 코인','Major crypto')+' <small>Binance · USDT</small></h3><button type="button" class="secondary" data-coin-refresh>'+T('새로고침','Refresh')+'</button></div><p role="status" data-coin-status></p><div data-coin-table></div><p class="market-note">'+T('바이낸스 현물 · 최근 24시간 등락률 · 30초마다 조회 · USDT는 달러 현금과 다릅니다.','Binance spot · Rolling 24h change · Refreshes every 30s · USDT is not USD cash.')+' <a href="https://www.binance.com/en/markets/overview" target="_blank" rel="noopener noreferrer">'+T('출처 ↗','Source ↗')+'</a></p>';
  const button=host.querySelector('[data-coin-refresh]'),status=host.querySelector('[data-coin-status]'),table=host.querySelector('[data-coin-table]');
  let rows=[],busy=false,last=0,attempt=0,error=false;
  function render(){
   button.disabled=busy;host.setAttribute('aria-busy',String(busy));
   table.classList.toggle('market-outdated',error||navigator.onLine===false);
   status.textContent=navigator.onLine===false?T('오프라인 · 표시된 값은 이전 조회값입니다.','Offline · Displayed values are from an earlier request.'):error?T('최신 조회 실패 · 표시된 값은 이전 조회값입니다. 다시 시도해 주세요.','Refresh failed · Displayed values are from an earlier request. Please retry.'):busy?T('시세를 불러오는 중…','Loading prices…'):T('최근 조회: ','Last fetched: ')+time(last)+(rows.length<symbols.length?T(' · 일부 종목 누락',' · Some coins unavailable'):'');
   table.innerHTML=rows.length?'<table class="market-quote-table"><thead><tr><th>'+T('코인','Coin')+'</th><th>USDT</th><th>'+T('24시간','24h')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r.symbol)+'<small>'+T('집계 ','As of ')+esc(time(r.at))+(Date.now()-r.at>300000?T(' · 지연',' · Delayed'):'')+'</small></th><td>'+num(r.price)+'</td><td class="'+(r.change>0?'market-up':r.change<0?'market-down':'')+'">'+(r.change>0?'▲ +':r.change<0?'▼ ':'')+num(r.change)+'%</td></tr>').join('')+'</tbody></table>': '<p class="muted">'+(error||navigator.onLine===false?T('시세를 표시할 수 없습니다. 연결 후 다시 시도해 주세요.','Quotes unavailable. Reconnect and try again.'):T('실제 시세를 조회하고 있어요.','Fetching actual market quotes.'))+'</p>';
  }
  async function refresh(){if(busy||document.hidden||host.hidden||Date.now()-attempt<10000)return;if(navigator.onLine===false){render();return}attempt=Date.now();busy=true;render();const control=new AbortController(),timeout=setTimeout(()=>control.abort(),10000);try{const r=await fetch(api,{signal:control.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const parsed=root.HaruCrypto.parse('binance',await r.json());if(!parsed.length)throw Error('empty');rows=parsed;last=Date.now();error=false}catch{error=true}finally{clearTimeout(timeout);busy=false;render()}}
  button.onclick=refresh;document.addEventListener('visibilitychange',refresh);window.addEventListener('online',refresh);window.addEventListener('offline',render);new MutationObserver(refresh).observe(host,{attributes:true,attributeFilter:['hidden']});let interval=setInterval(refresh,30000);window.addEventListener('pagehide',()=>{clearInterval(interval);interval=null});window.addEventListener('pageshow',e=>{if(e.persisted){if(!interval)interval=setInterval(refresh,30000);refresh()}});refresh();
 }
 root.MarketCoins={mount,api};
})(typeof globalThis!=='undefined'?globalThis:this);
