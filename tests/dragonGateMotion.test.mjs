import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dragonFrame,DRAGON_DURATION,DRAGON_FRAME_MS} from '../src/dragonGateMotion.js';
test('starts at the actual fish position and ends invisible',()=>{const a=dragonFrame(0,{x:123,y:234});assert.deepEqual(a.koi,[123,234,-70,1,1]);const end=dragonFrame(DRAGON_DURATION);assert.equal(end.done,true);assert.equal(end.koi[4],0);assert.equal(end.creature[3],0);assert.equal(end.flash,0)});
test('gold/silver transformation timeline has a visible flash and dragon',()=>{assert.equal(dragonFrame(.4*DRAGON_DURATION).flash,1);assert.equal(dragonFrame(.68*DRAGON_DURATION).creature[3],1);assert.equal(dragonFrame(.68*DRAGON_DURATION).done,false)});
test('reduced motion is static and can expire',()=>{assert.deepEqual(dragonFrame(500,{},true).creature,[400,70,1.1,1]);assert.equal(dragonFrame(DRAGON_DURATION,{},true).creature[3],0)});
test('frame values are finite and opacity bounded across complete playback',()=>{for(let t=0;t<=DRAGON_DURATION;t+=DRAGON_FRAME_MS){const f=dragonFrame(t,{x:NaN,y:Infinity});assert.ok([...f.koi,...f.creature,f.flash].every(Number.isFinite));for(const a of [f.koi[4],f.creature[3],f.flash])assert.ok(a>=0&&a<=1)}});
test('overshoot and invalid time are safe',()=>{assert.deepEqual(dragonFrame(1e6),dragonFrame(DRAGON_DURATION));assert.deepEqual(dragonFrame(NaN),dragonFrame(0))});
