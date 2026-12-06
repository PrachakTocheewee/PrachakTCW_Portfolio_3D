export const DRAGON_KEY='garden-dragon-gate-v1';
export const DRAGON_VARIANTS=Object.freeze([
 {id:'kohaku',name:'Kohaku',main:'#fff8e6',light:'#fffdf5',dark:'#a93d2e',accent:'#d9513b',mark:'patch'},
 {id:'sanke',name:'Taisho Sanke',main:'#fff5e2',light:'#e45e42',dark:'#313d45',accent:'#e45e42',mark:'tri'},
 {id:'shiro',name:'Shiro Utsuri',main:'#26363e',light:'#f5f3e9',dark:'#14252d',accent:'#f5f3e9',mark:'band'},
 {id:'asagi',name:'Asagi',main:'#91b4c9',light:'#c4e1ef',dark:'#41647e',accent:'#d88149',mark:'net'},
 {id:'butterfly',name:'Butterfly koi',main:'#eec35b',light:'#ffe2a0',dark:'#977027',accent:'#dba33f',mark:'fin'},
 {id:'platinum',name:'Platinum Ogon',main:'#e9f4ef',light:'#fffef3',dark:'#63827f',accent:'#c8dedb',mark:'pearl'}
].map(Object.freeze));
export const DRAGON_IDS=Object.freeze(DRAGON_VARIANTS.map(v=>v.id));
export const validDragonId=id=>id==='dragon'||DRAGON_IDS.includes(id);
export function dragonDiscoveries(storage){try{const v=JSON.parse(storage.getItem(DRAGON_KEY)||'[]');return Array.isArray(v)?[...new Set(v.filter(validDragonId))]:[]}catch{return []}}
export const dragonUnlocked=storage=>dragonDiscoveries(storage).length>0;
export function unlockDragon(storage,id='dragon'){if(!validDragonId(id))return false;try{storage.setItem(DRAGON_KEY,JSON.stringify([...new Set([...dragonDiscoveries(storage),id])]));return true}catch{return false}}
export function dragonVariant(id,night=false){return DRAGON_VARIANTS.find(v=>v.id===id)||{id:'dragon',name:night?'Silver Dragon':'Golden Dragon',main:night?'#b8d9e8':'#dca942',light:night?'#efffff':'#fff2b3',dark:night?'#527d93':'#977027',accent:night?'#b8d9e8':'#dca942',mark:'bonus'}}
export function dragonFishIndex(id){const index=DRAGON_IDS.indexOf(id);return index<0?4:index}
