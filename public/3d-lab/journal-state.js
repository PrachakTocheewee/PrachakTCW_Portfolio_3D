import {names} from './event-schedule.js';
import {koiVariants} from './koi-variants.js';
export const JOURNAL_KEY='portfolio-3d-journal-v1';
export const discoveries=Object.freeze({...Object.fromEntries(koiVariants.map(([name])=>['dragon:'+name,name+' · Rare dragon encounter'])),bridge:'Timber bridge',pond:'Koi pond',lotus:'Lotus shallows',waterfall:'Waterfall',headwater:'Forest river',grove:'Hidden grove',clearing:'Sky clearing',trees:'Tree canopy',path:'Wildflower path',maple:'Japanese maple',ginkgo:'Ginkgo',sky:'Sky explorer',lantern:'Secret stone lantern',birthday:'Birthday garden wish',anniversary:'Garden anniversary'});
const validId=id=>typeof id==='string'&&(Object.hasOwn(discoveries,id)||id.startsWith('event:')&&Object.hasOwn(names,id.slice(6))||/^finale:(20|40|60)$/.test(id));
export function cleanJournal(value){
 if(!Array.isArray(value))return [];
 const seen=new Set();
 return value.filter(x=>x&&validId(x.id)&&Number.isFinite(x.at)&&x.at>=0&&x.at<=8640000000000000)
 .sort((a,b)=>a.at-b.at).filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true}).map(x=>({id:x.id,at:x.at}));
}
export function createJournal(storage){
 let rows=[];let persistent=true;
 try{rows=cleanJournal(JSON.parse(storage.getItem(JOURNAL_KEY)||'[]'))}catch{persistent=false}
 function unlock(id,at=Date.now()){
  if(!validId(id)||!Number.isFinite(at)||at<0||at>8640000000000000||rows.some(x=>x.id===id))return false;
  rows.push({id,at});try{storage.setItem(JOURNAL_KEY,JSON.stringify(rows));persistent=true}catch{persistent=false}return true;
 }
 function event(e){
  if(!e||e.preview||!Object.hasOwn(names,e.kind))return false;
  let changed=unlock('event:'+e.kind);
  if(e.kind.startsWith('finale')&&[20,40,60].includes(e.minute))changed=unlock('finale:'+e.minute)||changed;
  return changed;
 }
 function label(id){return discoveries[id]||names[id.slice(6)]||(id.startsWith('finale:')?'Finale · '+id.slice(7)+' minutes':id)}
 return {unlock,event,label,has:id=>rows.some(x=>x.id===id),canReplay:minute=>[20,40,60].includes(minute)&&rows.some(x=>x.id==='finale:'+minute),read:()=>rows.map(x=>({...x})),get persistent(){return persistent}};
}
