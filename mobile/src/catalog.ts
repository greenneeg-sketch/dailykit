import tools from './tools.json';
export type Tool=typeof tools[number];
export const ONLINE_TOOLS=new Set(['exchange','gold','crypto','market-dashboard']);
const ids=new Set(tools.map(t=>t.id));
export function cleanIds(v:unknown):string[]{return Array.isArray(v)?[...new Set(v)].filter((id):id is string=>typeof id==='string'&&ids.has(id)):[];}
export function filterTools(query:string,category:string,lang:'ko'|'en',scope:'all'|'saved'|'recent',favorites:string[],recent:string[],offlineOnly:boolean):Tool[]{const base=scope==='recent'?recent.map(id=>tools.find(t=>t.id===id)).filter((t):t is Tool=>!!t):tools;const q=query.trim().toLocaleLowerCase();return base.filter(t=>(scope!=='saved'||favorites.includes(t.id))&&(!offlineOnly||!ONLINE_TOOLS.has(t.id))&&(category==='all'||(lang==='ko'?t.categoryKo:t.categoryEn)===category)&&`${t.ko} ${t.en} ${t.descriptionKo} ${t.descriptionEn}`.toLocaleLowerCase().includes(q));}
export function toolDeepLink(url:string):Tool|null{try{const u=new URL(url);if(u.protocol!=='dailykit:'||u.hostname!=='tool')return null;const id=u.pathname.replace(/^\//,'');return tools.find(t=>t.id===id)||null;}catch{return null;}}
export default tools;
