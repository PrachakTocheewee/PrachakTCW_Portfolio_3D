export const specialDates=Object.freeze({'02-20':'birthday','11-27':'anniversary'});
const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',month:'2-digit',day:'2-digit'});
export function specialDate(date){
 if(!(date instanceof Date)||!Number.isFinite(date.getTime()))return null;
 const parts=Object.fromEntries(dateFormat.formatToParts(date).map(x=>[x.type,x.value]));
 return specialDates[parts.month+'-'+parts.day]||null;
}
export function audioProfile(season,night){
 return {water:season==='rain'?.17:.10,wind:season==='winter'?.12:.055,rain:season==='rain'?.18:0,chirp:night?'.insects':season==='winter'?'.quiet':'.birds'};
}
export function shouldPlaySound({enabled,visible,playing}){return Boolean(enabled&&visible&&playing)}
