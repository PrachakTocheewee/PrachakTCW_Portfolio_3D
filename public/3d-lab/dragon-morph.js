// A continuous head-first emergence, full dragon flight and separate koi replacement.
export const DRAGON_DURATION=22;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const v=clamp(x);return v*v*(3-2*v)};
export function dragonPose(seconds){
 const t=Math.max(0,Number.isFinite(seconds)?seconds:0);
 const flight=ease((t-5.2)/15),replacement=ease((t-9)/3);
 return {rise:ease(t/2.8),stretch:ease((t-1)/4.1),details:ease((t-.7)/2.5),
  flight,replacement,scale:1-ease((t-19)/3),done:t>=DRAGON_DURATION,
  stage:t<2.8?'Emerging':t<5.2?'Transforming':t<9?'Taking flight':t<12?'New koi arriving':'Flying away'};
}
export function dragonVertex(x,y,z,pose,time){
 const u=clamp((x+.44)/.87),a=1-u;
 // Tail follows the ascending head, with a longer travelling wave as the body grows.
 const wave=time*2.1-a*5.4;
 // Keep the head stable while a travelling bend propagates down the elongated spine.
 const bend=a*a*pose.stretch;
 const taper=1-.42*pose.stretch*a;
 const airborne=pose.airborne||0;
 // A second, smaller travelling harmonic breaks the rigid single-sine silhouette.
 // It vanishes at the head and at the beginning of the morph.
 const secondary=Math.sin(wave*1.7+.6)*bend*.065;
 return [x-3.65*a*pose.stretch+.12*bend*Math.cos(wave),
  y*taper+1.85*(.05+.95*u*u)*pose.rise*(1-.65*airborne)+airborne*(.72+.35*Math.sin(wave*.8)*a)+Math.sin(wave)*bend*.32+secondary,
  z*taper+Math.sin(wave+Math.PI/2)*bend*.68+secondary*.7];
}
// Tangents attach the head, legs and tail to the same deforming centerline.
// A one-sided derivative at the endpoints prevents clamping from flattening
// the emergence angle of the head or the trailing end of the tail.
export function dragonSpineTangent(x,pose,time,phase=0){
 const lo=Math.max(-.44,Math.min(.43,x)-.006),hi=Math.min(.43,Math.max(-.44,x)+.006);
 const a=dragonVertex(lo,0,koiSwimSway(lo,time,phase),pose,time),b=dragonVertex(hi,0,koiSwimSway(hi,time,phase),pose,time);
 const d=b.map((v,i)=>v-a[i]),length=Math.hypot(...d);
 return length>1e-9?d.map(v=>v/length):[1,0,0];
}
export function dragonFlight(pose,angle){
 return {x:Math.cos(angle)*12*pose.flight,y:15*pose.flight,z:Math.sin(angle)*12*pose.flight};
}

// All secondary features grow after the head and follow the same body deformation.
export function dragonAppendagePose(seconds){
 const t=Math.max(0,Number.isFinite(seconds)?seconds:0);
 return {legs:ease((t-1.9)/3.3),tail:ease((t-2.8)/2.4),
  ripple:clamp((t-.5)/3.5),splash:ease((t-.45)/.45)*(1-ease((t-2.5)/1.1))};
}

// The replacement koi uses exactly the same continuous swim deformation as the
// original fish so switching ownership at the end cannot produce a jump.
export function koiSwimSway(x,t,phase){return .085*Math.pow(clamp((.25-x)/.69),1.5)*Math.sin(t*5.2+x*7+phase)}
export function koiTailYaw(t,phase){const wave=t*5.2-.44*7+phase;return -Math.atan(.085*(7*Math.cos(wave)-1.5/.69*Math.sin(wave)))}
export function chooseDragonIndex(selection,next,count){
 if(!Number.isInteger(count)||count<1)return null;
 if(Number.isInteger(selection)&&selection>=0&&selection<count)return {index:selection,next};
 if(selection!==null&&selection!==undefined)return null;
 const index=((next%count)+count)%count;return {index,next:index+1};
}
