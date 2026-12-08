import {altAz,direction} from './bangkok-sky.js';
import {constellationGroups} from './constellation-catalog.js';
// The bright-star atlas is illustrative, not a complete astronomical catalog.
export function constellationPositions(date,state){
 const moon=direction(state.lunar);
 return constellationGroups.map(([name,stars,edges])=>{
  const points=stars.map(([ra,dec])=>{
   const p=altAz(ra*15,dec,date),v=direction(p),dot=v.reduce((a,x,i)=>a+x*moon[i],0);
   const visible=state.night&&p.alt>=0&&!(state.moonVisible&&dot>Math.cos(2*Math.PI/180));
   return {...p,v,visible};
  });
  return {name,points,edges:edges.filter(([a,b])=>points[a].visible&&points[b].visible)};
 });
}
export function constellationCenter(group){
 const visible=group?.points.filter(x=>x.visible)||[];
 if(!visible.length)return null;
 const [x,y,z]=visible.reduce((acc,p)=>acc.map((v,i)=>v+p.v[i]),[0,0,0]);
 const length=Math.hypot(x,y,z);if(length<1e-6)return null;
 return {az:(Math.atan2(x,-z)*180/Math.PI+360)%360,alt:Math.asin(y/length)*180/Math.PI,count:visible.length};
}
