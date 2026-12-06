// The session clock counts visible active exploration; a FIFO preserves events during a finale.
export function dueGardenMinutes(next,elapsed){const minutes=[];let cursor=next;while(cursor<=60&&cursor*60000<=elapsed){minutes.push(cursor);cursor+=2}return {minutes,next:cursor}}
export function takeGardenMinute(queue,showActive,elapsed,lastPlayed){if(showActive||!queue.length||elapsed-lastPlayed<18000)return null;return queue[0]}
export function advanceVisibleClock(previous,now,visible=true){return visible&&Number.isFinite(previous)&&Number.isFinite(now)?Math.max(0,now-previous):0}
