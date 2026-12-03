/* Shared deterministic rules for browser and server replay. */
(function(root,factory){const C=factory();if(typeof module==='object'&&module.exports)module.exports=C;root.AppleCore=C})(globalThis,()=>{'use strict';
 const W=8,H=10,LIMIT=120000,CHARS=['timer','compound','spelling','lunar','pdf-jpg','morse'];
 function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
 function initial(seed){const r=rng(seed),board=Array.from({length:W*H},()=>1+Math.floor(r()*9));if(!find(board)){board[0]=4;board[1]=6}return board}
 function rectangle(a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=W*H||b>=W*H)return[];const x1=Math.min(a%W,b%W),x2=Math.max(a%W,b%W),y1=Math.min(a/W|0,b/W|0),y2=Math.max(a/W|0,b/W|0),out=[];for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)out.push(y*W+x);return out}
 function selection(board,a,b){const cells=rectangle(a,b).filter(i=>board[i]>0);return{cells,sum:cells.reduce((n,i)=>n+board[i],0)}}
 function clear(board,a,b){const s=selection(board,a,b);if(s.sum!==10)return null;const next=board.slice();s.cells.forEach(i=>next[i]=0);return{board:next,cells:s.cells,points:s.cells.length}}
 function find(board){for(let y1=0;y1<H;y1++)for(let x1=0;x1<W;x1++)for(let y2=y1;y2<H;y2++){let sum=0;for(let x2=x1;x2<W;x2++){for(let y=y1;y<=y2;y++)sum+=board[y*W+x2];if(sum===10)return[y1*W+x1,y2*W+x2];if(sum>10)break}}return null}
 function replay(seed,moves,elapsed){if(!Number.isInteger(elapsed)||elapsed<0||elapsed>LIMIT||!Array.isArray(moves)||moves.length>40)throw Error('Invalid replay');let board=initial(seed),score=0,last=-100;for(const m of moves){if(!Array.isArray(m)||m.length!==3||!m.every(Number.isInteger)||m[2]<last+80||m[2]<0||m[2]>=LIMIT||m[2]>elapsed)throw Error('Invalid move time');const r=clear(board,m[0],m[1]);if(!r)throw Error('Invalid selection');board=r.board;score+=r.points;last=m[2]}return{board,score,elapsed}}
 return{W,H,LIMIT,CHARS,initial,rectangle,selection,clear,find,replay};
});
