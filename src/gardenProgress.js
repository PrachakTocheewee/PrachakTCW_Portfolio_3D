import {ARCHIVE_KEY,validGardenEvent,mergeGardenEvents} from './gardenEventArchive.js';
import {DRAGON_KEY,DRAGON_IDS,validDragonId} from './dragonGate.js';
// Local, versioned progress backup. Never exports browser credentials or analytics data.
export const PROGRESS_KEYS=['portfolio-garden-discoveries-v1','portfolio-garden-discovery-dates-v2','pt-flowers','pt-areas','pt-doors','portfolio-creator-postcards-v1','portfolio-finale-history-v1',ARCHIVE_KEY,DRAGON_KEY];
const [discoveries,dates,flowers,areas,doors,postcards,finales]=PROGRESS_KEYS;
const zones=['about','projects','skills','experience','contact'];
const kinds=['Dandelion','Daisy','Tulip','Lavender','Baby’s Breath','Cosmos','🌼','🌷','🌸','🌻'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
function array(v,allowed,max=256){if(!Array.isArray(v)||v.length>max||v.some(x=>!allowed(x)))throw Error('Invalid progress list');return v}
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
function validate(key,value,validDiscovery){
 if(key===dates){if(!plain(value)||Object.keys(value).length>256)throw Error('Invalid discovery dates');const result={};for(const [k,v] of Object.entries(value)){if(!validDiscovery(k)||typeof v!=='string'||v.length>40||!Number.isFinite(Date.parse(v)))throw Error('Invalid discovery date');result[k]=v}return result}
 if(key===discoveries)return array(value,validDiscovery);
 if(key===flowers)return array(value,x=>kinds.includes(x),12);
 if(key===areas||key===doors)return array(value,x=>zones.includes(x),5);
 if(key===postcards)return array(value,id);
 if(key===finales)return array(value,x=>[20,40,60].includes(x),3);
 if(key===ARCHIVE_KEY)return mergeGardenEvents(array(value,validGardenEvent,80));
 if(key===DRAGON_KEY)return array(value,validDragonId,DRAGON_IDS.length+1);
 throw Error('Unknown progress key')
}
function local(storage,key,valid){const raw=storage.getItem(key);if(raw===null)return key===dates?{}:[];return validate(key,JSON.parse(raw),valid)}
export function exportProgress(storage,validDiscovery){const data={};for(const key of PROGRESS_KEYS)data[key]=local(storage,key,validDiscovery);return {format:'portfolio-garden-progress',version:1,exportedAt:new Date().toISOString(),data}}
function mergeFlowers(a,b){const result=[...a],seen=new Map();for(const x of b){const n=(seen.get(x)||0)+1;seen.set(x,n);if(result.filter(y=>y===x).length<n)result.push(x)}if(result.length>12)throw Error('Combined flower beds exceed 12 slots; no changes saved');return result}
export function restoreProgress(storage,backup,validDiscovery){
 if(!plain(backup)||backup.format!=='portfolio-garden-progress'||backup.version!==1||!plain(backup.data))throw Error('Not a supported Garden Progress backup');
 const changes=[],previous=new Map();
 for(const key of PROGRESS_KEYS){
  if(!own(backup.data,key))continue;
  const next=validate(key,backup.data[key],validDiscovery),current=local(storage,key,validDiscovery);
  let merged;
  if(key===dates){merged={...current};for(const [k,v] of Object.entries(next)){if(!own(merged,k)||Date.parse(v)<Date.parse(merged[k]))merged[k]=v}}
  else if(key===flowers)merged=mergeFlowers(current,next);
  else if(key===ARCHIVE_KEY)merged=mergeGardenEvents(current,next);
  else merged=[...new Set([...current,...next])];
  previous.set(key,storage.getItem(key));changes.push([key,JSON.stringify(merged)]);
 }
 if(!changes.length)throw Error('Backup contains no recognized progress');
 const written=[];try{for(const [key,value] of changes){storage.setItem(key,value);written.push(key)}}catch(error){for(const key of written.reverse()){try{const old=previous.get(key);if(old===null)storage.removeItem(key);else storage.setItem(key,old)}catch{}}throw Error('Could not save restored progress; browser storage may be unavailable')}
 return changes.length;
}
