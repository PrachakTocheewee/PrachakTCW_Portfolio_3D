import test from 'node:test';
import assert from 'node:assert/strict';
import {DRAGON_KEY,DRAGON_IDS,DRAGON_VARIANTS,dragonDiscoveries,dragonFishIndex,dragonUnlocked,dragonVariant,unlockDragon} from '../src/dragonGate.js';
const store=initial=>{const m=new Map(initial===undefined?[]:[[DRAGON_KEY,JSON.stringify(initial)]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('six named koi match six independent indices and markings',()=>{assert.equal(DRAGON_IDS.length,6);assert.deepEqual(DRAGON_IDS.map(dragonFishIndex),[0,1,2,3,4,5]);assert.equal(new Set(DRAGON_VARIANTS.map(v=>v.mark)).size,6);assert.equal(new Set(DRAGON_VARIANTS.map(v=>v.main)).size,6)});
test('gold and silver bonus retain legacy butterfly index',()=>{assert.equal(dragonFishIndex('dragon'),4);assert.equal(dragonVariant('dragon').name,'Golden Dragon');assert.equal(dragonVariant('dragon',true).name,'Silver Dragon');assert.notEqual(dragonVariant('dragon').main,dragonVariant('dragon',true).main)});
test('old bonus migration preserves achievements and avoids duplicate unlocks',()=>{const s=store(['dragon']);for(const id of DRAGON_IDS){assert.equal(unlockDragon(s,id),true);unlockDragon(s,id)}assert.deepEqual(dragonDiscoveries(s),['dragon',...DRAGON_IDS]);assert.equal(dragonUnlocked(s),true)});
test('invalid storage and invalid variants are safe',()=>{const s=store({foo:1});assert.deepEqual(dragonDiscoveries(s),[]);assert.equal(unlockDragon(s,'invalid'),false);assert.equal(unlockDragon(s,'kohaku'),true);assert.deepEqual(dragonDiscoveries(s),['kohaku']);assert.equal(dragonUnlocked(s),true)});
test('denied storage does not throw',()=>{const s={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};assert.equal(dragonUnlocked(s),false);assert.equal(unlockDragon(s,'asagi'),false)});
