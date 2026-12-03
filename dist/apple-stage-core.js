/* Solvable, progressive Make 10 rules shared by browser and ranking server. */
(function(root,factory){const C=factory();if(typeof module==='object'&&module.exports)module.exports=C;root.AppleStages=C})(globalThis,()=>{'use strict';
 const W=8,H=10,STAGES=20,TRANSITION=700,MAXTIME=1400000,MAXMOVES=800,CHARS=['timer','compound','spelling','lunar','pdf-jpg','morse'];
 function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
 const mix=(seed,stage,repair=0)=>(Math.imul(seed>>>0,1664525)+Math.imul(stage,1013904223)+Math.imul(repair,2246822519))>>>0;
 const rows=stage=>Math.min(H,3+stage),budget=stage=>Math.max(40000,90000-(stage-1)*3000);
 function rectangle(a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=W*H||b>=W*H)return[];const x1=Math.min(a%W,b%W),x2=Math.max(a%W,b%W),y1=Math.min(a/W|0,b/W|0),y2=Math.max(a/W|0,b/W|0),out=[];for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)out.push(y*W+x);return out}
 function selection(board,a,b){const cells=rectangle(a,b).filter(i=>board[i]>0);return{cells,sum:cells.reduce((n,i)=>n+board[i],0)}}
 function clear(board,a,b){const s=selection(board,a,b);if(s.sum!==10)return null;const next=board.slice();s.cells.forEach(i=>next[i]=0);return{board:next,cells:s.cells,points:s.cells.length}}
 function find(board){for(let y1=0;y1<H;y1++)for(let x1=0;x1<W;x1++)for(let y2=y1;y2<H;y2++){let sum=0;for(let x2=x1;x2<W;x2++){for(let y=y1;y<=y2;y++)sum+=board[y*W+x2];if(sum===10)return[y1*W+x1,y2*W+x2];if(sum>10)break}}return null}
 function composition(n,r){const cuts=new Set();while(cuts.size<n-1)cuts.add(1+Math.floor(r()*9));const ordered=[0,...[...cuts].sort((a,b)=>a-b),10],out=ordered.slice(1).map((v,i)=>v-ordered[i]);for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
 // Peel rectangles from a mask, assign each peeled group a positive composition of 10.
 // Replaying the recorded peel order proves that every generated board can be emptied.
 function generate(seed,stage,mask=null){const r=rng(seed),occupied=mask?mask.map(Boolean):Array.from({length:W*H},(_,i)=>i<W*rows(stage)),board=Array(W*H).fill(0),solution=[];let left=occupied.map((v,i)=>v?i:-1).filter(i=>i>=0);if(left.length===1)throw Error('Cannot compose 10 with one cell');
  const target=Math.min(6,2+Math.floor((stage-1)/3));
  while(left.length){let chosen=null,value=-Infinity;
   if(left.length<=3)chosen={a:Math.min(...left.map(i=>i/W|0))*W+Math.min(...left.map(i=>i%W)),b:Math.max(...left.map(i=>i/W|0))*W+Math.max(...left.map(i=>i%W)),cells:left.slice()};
   else for(let n=0;n<48;n++){const a=left[Math.floor(r()*left.length)],b=left[Math.floor(r()*left.length)],cells=rectangle(a,b).filter(i=>occupied[i]);if(cells.length<2||cells.length>target+1||cells.length>9||left.length-cells.length===1)continue;const v=-Math.abs(cells.length-target)*100+r()*90;if(v>value){chosen={a,b,cells};value=v}}
   if(!chosen){let distance=Infinity;for(let i=0;i<left.length;i++)for(let j=i+1;j<left.length;j++){const a=left[i],b=left[j],d=Math.abs(a%W-b%W)+Math.abs((a/W|0)-(b/W|0));if(d<distance){distance=d;chosen={a,b,cells:[a,b]}}}}
   const nums=composition(chosen.cells.length,r);chosen.cells.forEach((i,n)=>{board[i]=nums[n];occupied[i]=false});solution.push([chosen.a,chosen.b]);left=left.filter(i=>occupied[i]);
  }
  return{board,solution};
 }
 function stageBoard(seed,stage){return generate(mix(seed,stage),stage)}
 function newGame(seed){return{rules:2,seed:seed>>>0,stage:1,completed:0,rows:rows(1),board:stageBoard(seed,1).board,score:0,stageAt:0,deadline:budget(1),repairs:0,done:false,lastMove:-100}}
 function turn(state,a,b,at){if(!Number.isInteger(at)||at<0||at>=state.deadline||at<state.stageAt||at<state.lastMove+80||state.done)return null;const r=clear(state.board,a,b);if(!r)return null;const s={...state,board:r.board,score:state.score+r.points,lastMove:at};let advanced=false,repaired=false;
  if(!s.board.some(Boolean)){s.completed++;advanced=true;if(s.completed===STAGES)s.done=true;else{s.stage++;s.rows=rows(s.stage);s.board=stageBoard(s.seed,s.stage).board;s.stageAt=at+TRANSITION;s.deadline=s.stageAt+budget(s.stage)}}
  else if(!find(s.board)){s.repairs++;s.board=generate(mix(s.seed,s.stage,s.repairs),s.stage,s.board).board;repaired=true}
  return{state:s,cells:r.cells,points:r.points,advanced,repaired};
 }
 function replay(seed,moves,elapsed){if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(elapsed)||elapsed<0||elapsed>MAXTIME||!Array.isArray(moves)||moves.length>MAXMOVES)throw Error('Invalid replay');let state=newGame(seed);for(const m of moves){if(!Array.isArray(m)||m.length!==3||!m.every(Number.isInteger)||m[2]>elapsed)throw Error('Invalid move');const r=turn(state,m[0],m[1],m[2]);if(!r)throw Error('Invalid selection or time');state=r.state}if(elapsed>state.deadline)throw Error('Beyond stage deadline');return{...state,elapsed}}
 function better(a,b){return!b||a.completed>b.completed||(a.completed===b.completed&&(a.score>b.score||(a.score===b.score&&a.elapsed<b.elapsed)))}
 return{W,H,STAGES,TRANSITION,MAXTIME,MAXMOVES,CHARS,rows,budget,rectangle,selection,clear,find,generate,stageBoard,newGame,turn,replay,better};
});
