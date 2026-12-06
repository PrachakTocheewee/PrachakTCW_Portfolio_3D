import test from 'node:test';
import assert from 'node:assert/strict';
import {wrapYaw,normalizeCamera,horizontalVector,projectHorizontal,dragCamera,pinchCamera} from '../src/skyDomeProjection.js';
const near=(a,b)=>Math.abs(a-b)<1e-8;
test("center of view",()=>assert.ok((()=>{let p=projectHorizontal(90,20,{yaw:90,pitch:20},800,400);return near(p.x,400)&&near(p.y,200)})()));
test("full turn invariant",()=>assert.ok((()=>{let a=projectHorizontal(12,35,{yaw:10,pitch:30},800,400),b=projectHorizontal(12,35,{yaw:370,pitch:30},800,400);return near(a.x,b.x)&&near(a.y,b.y)})()));
test("behind camera clipped",()=>assert.ok((()=>projectHorizontal(180,0,{yaw:0,pitch:0},800,400)===null)()));
test("east and west placement",()=>assert.ok((()=>{let e=projectHorizontal(15,0,{yaw:0},800,400),w=projectHorizontal(345,0,{yaw:0},800,400);return e.x>400&&w.x<400})()));
test("pitch elevates center",()=>assert.ok((()=>{let a=projectHorizontal(0,30,{yaw:0,pitch:0},800,400),b=projectHorizontal(0,30,{yaw:0,pitch:30},800,400);return a.y<b.y&&near(b.y,200)})()));
test("clamp pitch and fov",()=>assert.ok((()=>{let c=normalizeCamera(-10,120,500);return c.yaw===350&&c.pitch===90&&c.fov===110})()));
test("drag preserves camera constraints",()=>assert.ok((()=>{let c=dragCamera({yaw:2,pitch:80,fov:60},100,200,400);return c.yaw===347&&c.pitch===90})()));
test("invalid dimensions",()=>assert.ok((()=>projectHorizontal(0,0,{},0,400)===null)()));

test("zenith centers at every yaw",()=>{for(const yaw of [0,90,180,270,359]){const p=projectHorizontal(123,90,{yaw,pitch:90},800,400);assert.ok(p.inView&&near(p.x,400)&&near(p.y,200));}});
test("nadir clamps safely and centers",()=>{const c=normalizeCamera(12,-120,75);assert.equal(c.pitch,-90);const p=projectHorizontal(0,-90,c,800,400);assert.ok(p.inView&&near(p.x,400)&&near(p.y,200));});
test("drag a full turn returns fixed sky coordinates",()=>{const c=normalizeCamera(12,15,60),next=dragCamera(c,2400,0,400);assert.deepEqual(next,c);const a=projectHorizontal(15,35,c,800,400),b=projectHorizontal(15,35,next,800,400);assert.deepEqual(a,b);});

test("pinch zoom reverses without moving yaw or pitch",()=>{const c=normalizeCamera(211,44,75),a=pinchCamera(c,100,150),b=pinchCamera(a,150,100);assert.ok(a.fov<c.fov&&near(b.fov,c.fov));assert.equal(a.yaw,c.yaw);assert.equal(a.pitch,c.pitch);});
test("pinch handles invalid distances and FOV extremes",()=>{const c=normalizeCamera(21,12,75);assert.deepEqual(pinchCamera(c,0,200),c);assert.deepEqual(pinchCamera(c,100,NaN),c);assert.equal(pinchCamera(c,10,1000).fov,25);assert.equal(pinchCamera(c,1000,10).fov,110);});
