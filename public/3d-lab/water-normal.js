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
 const shader=source.replace(pattern,'vec2 waterEdge = min(coord.xy, vec2(1.0) - coord.xy);\n float waterEdgeFade = smoothstep(0.0, 0.035, min(waterEdge.x, waterEdge.y));\n vec2 uv = clamp(coord.xy + coord.z * normal.xz * 0.012 * waterEdgeFade, vec2(0.001), vec2(0.999));');
 return {shader,applied:shader!==source};
}
