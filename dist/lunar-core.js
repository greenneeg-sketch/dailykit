'use strict';
const HaruLunar={convert(mode,year,month,day,leap,Calendar){
 if(!['solar','lunar'].includes(mode)||![year,month,day].every(Number.isInteger)||typeof leap!=='boolean')throw Error('DATE');
 const calendar=new Calendar();const ok=mode==='solar'?calendar.setSolarDate(year,month,day):calendar.setLunarDate(year,month,day,leap);if(!ok)throw Error('DATE');
 const solar={...calendar.getSolarCalendar()},lunar={...calendar.getLunarCalendar()};const actual=mode==='solar'?solar:lunar;
 if(actual.year!==year||actual.month!==month||actual.day!==day||mode==='lunar'&&actual.intercalation!==leap)throw Error('DATE');
 return {solar,lunar};
}};
if(typeof module!=='undefined')module.exports=HaruLunar;
