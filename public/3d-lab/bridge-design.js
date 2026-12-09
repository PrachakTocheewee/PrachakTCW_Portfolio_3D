// Arch profile: deck end heights and walkway width preserve the approved layout.
export function bridgeProfile(t,length){return {y:.22+.95*Math.sin(Math.PI*t),z:(t-.5)*length,tilt:-Math.atan(.95*Math.PI/length*Math.cos(Math.PI*t))}}
export function bridgePlan(length){
 if(!Number.isFinite(length)||length<=0)throw new TypeError('Positive bridge length required');
 const count=Math.max(32,Math.ceil(length/.29)),planks=[],posts=[];
 for(let i=0;i<count;i++){const t=i/(count-1);planks.push({...bridgeProfile(t,length),t,width:1.45,depth:length/(count-1)-.012})}
 for(let i=0;i<=8;i++)posts.push({...bridgeProfile(i/8,length),t:i/8});
 return {length,planks,posts};
}
