// Continuous multiscale meadow field, sampled identically by vegetation and ground.
// No regular grid of grass clumps: broad moisture patches and small irregular gaps.
const smooth=t=>t*t*(3-2*t);
function hash(x,z){const v=Math.sin(x*127.1+z*311.7)*43758.5453123;return v-Math.floor(v)}
function noise(x,z){
 const ix=Math.floor(x),iz=Math.floor(z),u=smooth(x-ix),v=smooth(z-iz);
 const a=hash(ix,iz)*(1-u)+hash(ix+1,iz)*u,b=hash(ix,iz+1)*(1-u)+hash(ix+1,iz+1)*u;
 return a*(1-v)+b*v;
}
export function meadowField(x,z){return .60*noise(x*.43+19,z*.43-11)+.28*noise(x*1.05-4,z*1.05+7)+.12*noise(x*3.4,z*3.4)}
export function meadowProfile(x,z){const v=meadowField(x,z);return {density:.38+.62*v,height:.12+.36*v,moisture:v};}
