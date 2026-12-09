import {createJournal,discoveries} from './journal-state.js';
import {names} from './event-schedule.js';
export function createJournalPanel(){
 const $=id=>document.getElementById(id);
 let storage;try{storage=window.localStorage}catch{storage={getItem(){throw Error('Unavailable')},setItem(){throw Error('Unavailable')}}}
 const journal=createJournal(storage),host=$('journal-list'),count=$('journal-count'),notice=$('journal-notice');
 const total=Object.keys(discoveries).length+Object.keys(names).length+3;
 const replayButtons=[20,40,60].map(minute=>({minute,button:$('replay-'+minute)}));let onReplay=null;
 for(const {minute,button} of replayButtons)button.onclick=()=>{if(journal.canReplay(minute))onReplay?.(minute)};
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'});
 function render(){
  const rows=journal.read();count.textContent=rows.length+' / '+total+' discoveries';
  host.replaceChildren();
  if(!rows.length){const li=document.createElement('li');li.textContent='Explore camera views or discover a timed event to begin.';host.append(li)}
  for(const row of rows.slice().reverse()){
   const li=document.createElement('li'),label=document.createElement('strong'),date=document.createElement('time');
   label.textContent=journal.label(row.id);date.dateTime=new Date(row.at).toISOString();date.textContent=format.format(row.at)+' ICT';li.append(label,date);host.append(li);
  }
  for(const {minute,button} of replayButtons){const available=journal.canReplay(minute);button.disabled=!available;button.textContent=minute+' min · '+(available?'Replay':'Locked');}
  $('journal-storage').textContent=journal.persistent?'Saved locally in this browser.':'Storage unavailable; discoveries last for this visit.';
 }
 function discover(id){if(journal.unlock(id)){notice.textContent='Discovered: '+journal.label(id);render();return true}return false}
 function event(e){if(journal.event(e)){notice.textContent='Discovered: '+names[e.kind];render();}}
 render();return {discover,event,canReplay:minute=>journal.canReplay(minute),setReplayHandler(fn){onReplay=fn}};
}
