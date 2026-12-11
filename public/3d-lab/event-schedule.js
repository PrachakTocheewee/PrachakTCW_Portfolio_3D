// Active, visible exploration only; previews never unlock timed milestones.
export const regularDay=['sunbeams','petals','golden','birds','rainbow'];
export const regularNight=['fireflies','aurora','meteors','stars','moonbeam'];
export const names={sunbeams:'Dancing Sunbeams',petals:'Petal Breeze',golden:'Golden Light',birds:'Birds in Flight',rainbow:'Rainbow Arc',fireflies:'Firefly Waltz',aurora:'Aurora Veil',meteors:'Meteor Shower',stars:'Starlight Waves',moonbeam:'Moonbeam',lotus:'Golden Lotus Bloom',comet:'Halley’s Comet (artistic preview)',solar:'Solar Halo (artistic preview)',lunar:'Lunar Eclipse (artistic preview)',finaleday:'Day Garden Finale',finalenight:'Night Garden Finale'};
export function createEventSchedule(){
 let elapsed=0,regular=2,special=new Set(),active=null,preview=null,queue=[];
 const milestones=new Set([20,40,60]);
 function tick(dt,{playing=true,visible=true,night=false,livePaused=false}={}){
  const delta=playing&&visible&&Number.isFinite(dt)?Math.max(0,dt):0;
  // Manual previews and replays consume their own time, not the live clock.
  const liveDelta=livePaused?0:delta;
  if(!preview)elapsed+=liveDelta;
  while(regular<=60&&elapsed>=regular*60){
   const minute=regular;regular+=2;
   const kinds=night?regularNight:regularDay;
   queue.push({kind:milestones.has(minute)?(night?'finalenight':'finaleday'):kinds[(minute/2-1)%kinds.length],minute,duration:milestones.has(minute)?300:14});
  }
  for(const minute of [3,13])if(!special.has(minute)&&elapsed>=minute*60){special.add(minute);queue.push({kind:minute===3?(night?'comet':'lotus'):(night?'lunar':'solar'),minute,duration:18});}
  queue.sort((a,b)=>a.minute-b.minute);
  if(preview){preview.age+=delta;if(preview.age>=preview.duration)preview=null;}
  else if(active){active.age+=liveDelta;if(active.age>=active.duration)active=null;}
  // Timed finales take precedence over regular effects, without interrupting another finale.
  // A manual preview remains separate; its active time cannot unlock a timed performance.
  if(!preview&&liveDelta>0){const due=queue.findIndex(e=>milestones.has(e.minute));if(active&&!milestones.has(active.minute)&&due>=0){queue.push({...active,resumeAge:active.age});active={...queue.splice(due,1)[0],age:0,preview:false};queue.sort((a,b)=>a.minute-b.minute);}}
  if(!preview&&liveDelta>0&&!active&&queue.length){const next=queue.shift();active={...next,age:next.resumeAge||0,preview:false};}
  return snapshot();
 }
 function snapshot(){return {elapsed,active:preview?{...preview}:active?{...active}:null,queued:queue.length};}
 function show(kind,minute=60){if(!Object.hasOwn(names,kind))return false;preview={kind,minute:kind.startsWith('finale')&&[20,40,60].includes(minute)?minute:null,duration:kind.startsWith('finale')?25:18,age:0,preview:true};return true}
 function replay(kind,minute){if(!['finaleday','finalenight'].includes(kind)||!milestones.has(minute))return false;preview={kind,minute,duration:300,age:0,preview:true,replay:true};return true}
 function stop(){if(preview)preview=null;else active=null;}
 return {tick,snapshot,show,replay,stop};
}
