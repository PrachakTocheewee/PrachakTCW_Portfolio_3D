import test from 'node:test';import assert from 'node:assert/strict';import {navigationDelta} from '../public/3d-lab/garden-navigation.js';
const d=(keys,yaw=0,dt=.1)=>navigationDelta(new Set(keys),yaw,dt,4);
test('WASD follows camera heading rather than world axes',()=>{assert.deepEqual(d(['KeyW']),[0,-.4]);assert.deepEqual(d(['KeyD']),[.4,0]);assert.ok(Math.abs(d(['KeyW'],Math.PI/2)[0]-.4)<1e-9);assert.ok(Math.abs(d(['KeyD'],Math.PI/2)[1]-.4)<1e-9)});
test('diagonal normalized, opposing keys cancel, long frames bounded',()=>{assert.ok(Math.abs(Math.hypot(...d(['KeyW','KeyD']))-.4)<1e-9);assert.deepEqual(d(['KeyW','KeyS']),[0,0]);assert.deepEqual(d(['KeyW'],0,10),[0,-.4]);assert.deepEqual(d(['KeyW'],0,-1),[0,0]);});
