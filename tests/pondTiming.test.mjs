import test from 'node:test';
import assert from 'node:assert/strict';
import {pondInterval,pondFrame,safePoint} from '../src/pondTiming.js';
test('performance modes target 15, 60 and up to 240 fps',()=>{assert.equal(pondInterval({saver:true}),1000/15);assert.equal(pondInterval(),1000/60);assert.equal(pondInterval({maximum:true}),1000/240)});
test('initial frame and backwards clock do not advance simulation',()=>{assert.deepEqual(pondFrame(null,10,16),{paint:true,last:10,dt:0});assert.deepEqual(pondFrame(50,10,16),{paint:true,last:10,dt:0})});
test('throttle skips fast frames and caps long gaps',()=>{assert.equal(pondFrame(0,5,16).paint,false);assert.equal(pondFrame(0,5000,16).dt,.1)});
test('120 hz display can paint every frame in maximum mode',()=>{let last=null,paintAt=null,painted=0,time=0;for(let i=0;i<=120;i++){const now=i*1000/120;const f=pondFrame(last,now,pondInterval({maximum:true}),paintAt);if(f.paint){painted++;time+=f.dt;last=f.last;paintAt=now}}assert.equal(painted,121);assert.ok(Math.abs(time-1)<1e-9)});
test('saver preserves timing at 60 hz',()=>{let last=null,paintAt=null,n=0,time=0;for(let i=0;i<=60;i++){const now=i*1000/60;const f=pondFrame(last,now,pondInterval({saver:true}),paintAt);if(f.paint){n++;time+=f.dt;last=f.last;paintAt=now}}assert.ok(n>=15&&n<=17);assert.ok(Math.abs(time-1)<.07)});
test('non-finite coordinates cannot create false water interactions',()=>{assert.equal(safePoint(NaN,12),null);assert.equal(safePoint(3,Infinity),null);assert.deepEqual(safePoint(400,184),{x:400,y:184})});

test('balanced paints every frame on a steady 60 Hz display',()=>{let last=null,paintAt=null,n=0;for(let i=0;i<=600;i++){const now=i*1000/60,f=pondFrame(last,now,pondInterval(),paintAt);if(f.paint){n++;last=f.last;paintAt=now}}assert.equal(n,601)});
