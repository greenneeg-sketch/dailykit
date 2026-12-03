/* Public notification channel. Never accepts scores/state from broadcast payloads. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.DuelWire=api})(globalThis,()=>{'use strict';
 const URL='wss://ndyiuefcvhnqnfdziacv.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_WoCDnb211e-mP15H69mrow_6C81x81x';
 function connect(topic,onChange,onStatus){let ws=null,closed=false,retry=null,heartbeat=null,attempt=0,serial=0,ref=1,lastRx=0;
  const status=v=>onStatus?.(v);
  function clear(){if(heartbeat)clearInterval(heartbeat);heartbeat=null}
  function open(){if(closed)return;const generation=++serial;try{ws=new WebSocket(URL)}catch{retry=setTimeout(open,5000);status(false);return}
   const current=ws;current.onopen=()=>{if(closed||generation!==serial)return;ref=1;lastRx=Date.now();current.send(JSON.stringify({topic:'realtime:'+topic,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}},ref:'1',join_ref:'1'}));heartbeat=setInterval(()=>{if(current.readyState!==1)return;if(Date.now()-lastRx>35000){current.close();return}current.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)}))},20000)};
   current.onmessage=e=>{if(closed||generation!==serial)return;lastRx=Date.now();let m;try{m=JSON.parse(e.data)}catch{return}if(m.event==='phx_reply'&&m.ref==='1'){if(m.payload?.status==='ok'){attempt=0;status(true);onChange()}else current.close()}else if(m.event==='broadcast'&&m.topic==='realtime:'+topic)onChange();else if(m.event==='phx_error'||m.event==='phx_close')current.close()};
   current.onerror=()=>{if(generation===serial)status(false)};
   current.onclose=()=>{if(generation!==serial)return;clear();status(false);if(!closed)retry=setTimeout(open,[1000,2000,5000,10000][Math.min(attempt++,3)])};
  }
  open();return{close(){closed=true;serial++;clear();clearTimeout(retry);if(ws){ws.onclose=null;ws.close()}status(false)}};
 }
 return{connect};
});
