// Three.js r180 Water2 reads vec3(2*r-1,b,2*g-1).
// Unlike an ordinary tangent-space normal, blue is a nonnegative vertical
// component, not a signed component remapped to [0,1].
export function encodeWaterNormal(data,offset,dx,dz){
 const length=Math.hypot(dx,dz,1);
 data[offset]=Math.round(127.5*(1-dx/length));
 data[offset+1]=Math.round(127.5*(1-dz/length));
 data[offset+2]=Math.round(255/length);
 data[offset+3]=255;
}
export function tuneWaterFragment(source){
 const pattern=/vec2\s+uv\s*=\s*coord\.xy\s*\+\s*coord\.z\s*\*\s*normal\.xz\s*\*\s*0\.05\s*;/;
 const shader=source.replace(pattern,'vec2 uv = coord.xy + coord.z * normal.xz * 0.012;');
 return {shader,applied:shader!==source};
}
