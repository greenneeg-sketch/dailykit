(function(root){'use strict';
const LEVEL_COUNT=120,DIFFICULTIES=4;
function rng(seed){let n=Number(seed)>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function validGrid(b){return Array.isArray(b)&&b.length===81&&b.every(n=>Number.isInteger(n)&&n>=0&&n<=9)}
function peers(a,b){return a!==b&&(Math.floor(a/9)===Math.floor(b/9)||a%9===b%9||Math.floor(a/27)===Math.floor(b/27)&&Math.floor(a%9/3)===Math.floor(b%9/3))}
function options(b,i){if(b[i])return[];const used=new Set();for(let j=0;j<81;j++)if(peers(i,j)&&b[j])used.add(b[j]);return [1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n))}
function conflicts(b){if(!validGrid(b))return[];return b.map((n,i)=>n&&b.some((m,j)=>m===n&&peers(i,j))?i:-1).filter(i=>i>=0)}
function solutions(input,limit=2){if(!validGrid(input)||conflicts(input).length)return{count:0,solution:null};const b=input.slice();let count=0,solution=null;function visit(){if(count>=limit)return;let best=-1,choices=null;for(let i=0;i<81;i++)if(!b[i]){const a=options(b,i);if(!a.length)return;if(!choices||a.length<choices.length){best=i;choices=a;if(a.length===1)break}}if(best<0){count++;solution??=b.slice();return}for(const n of choices){b[best]=n;visit();if(count>=limit)break}b[best]=0}visit();return{count,solution}}
function solved(board,given){return validGrid(board)&&validGrid(given)&&board.every((n,i)=>n>0&&(!given[i]||n===given[i]))&&!conflicts(board).length}
function generate(seed,difficulty,clueTarget){const r=rng(seed),rows=shuffle([0,1,2],r).flatMap(b=>shuffle([0,1,2],r).map(x=>b*3+x)),cols=shuffle([0,1,2],r).flatMap(b=>shuffle([0,1,2],r).map(x=>b*3+x)),digits=shuffle([1,2,3,4,5,6,7,8,9],r);const solution=rows.flatMap(y=>cols.map(x=>digits[(y*3+Math.floor(y/3)+x)%9])),given=solution.slice();const target=clueTarget??[42,35,29,25][Math.max(0,Math.min(3,difficulty|0))];let clues=81;for(const i of shuffle(Array.from({length:81},(_,i)=>i),r)){if(clues<=target)break;const n=given[i];given[i]=0;if(solutions(given,2).count!==1)given[i]=n;else clues--}return{given,solution,clues}}
function stage(n){if(!Number.isInteger(n)||n<1||n>LEVEL_COUNT)throw Error('Invalid stage');const catalog=root.SudokuCatalog||(typeof require==='function'?require('./sudoku-catalog.js'):null);return{level:n,difficulty:Math.floor((n-1)/30),given:catalog[n-1].split('').map(Number)}}
function practice(difficulty,seed){const g=generate(seed,difficulty);return{level:0,difficulty,given:g.given}}
function rating(hints){return hints===0?3:hints===1?2:1}
const api={LEVEL_COUNT,DIFFICULTIES,rng,peers,options,conflicts,solutions,solved,generate,stage,practice,rating,validGrid};root.SudokuCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
