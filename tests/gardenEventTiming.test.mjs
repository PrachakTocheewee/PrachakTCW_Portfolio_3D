import test from 'node:test';
import assert from 'node:assert/strict';
import {dueGardenMinutes,takeGardenMinute,advanceVisibleClock} from '../src/gardenEventTiming.js';
test("all thirty milestones are due by one hour",()=>assert.ok((()=>{const x=dueGardenMinutes(2,3600000);return x.minutes.length===30&&x.minutes[0]===2&&x.minutes.at(-1)===60&&x.next===62})()));
test("catch up does not duplicate due events",()=>assert.ok((()=>{const x=dueGardenMinutes(22,1440000);return JSON.stringify(x.minutes)==="[22,24]"&&dueGardenMinutes(x.next,1440000).minutes.length===0})()));
test("finale defers queued milestones",()=>assert.ok((()=>takeGardenMinute([22,24],true,1500000,1200000)===null)()));
test("deferred milestones resume without overlap",()=>assert.ok((()=>takeGardenMinute([22,24],false,1500000,1200000)===22&&takeGardenMinute([24],false,1505000,1500000)===null&&takeGardenMinute([24],false,1518000,1500000)===24)()));
test("hidden time and reversed clocks do not advance",()=>assert.ok((()=>advanceVisibleClock(100,10000,false)===0&&advanceVisibleClock(100,50,true)===0)()));
test("visible time uses monotonic elapsed duration",()=>assert.ok((()=>advanceVisibleClock(100,3100,true)===3000)()));
