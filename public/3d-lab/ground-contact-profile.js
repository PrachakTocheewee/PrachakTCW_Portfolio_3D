// Ground-conforming contact footprints. The exact pond boundary is masked
// so a shadow never becomes a floating dark decal on the water surface.
export function contactVertex(point,u,v,heightAt,pond){
 const a=point.rotation||0,dx=(u*2-1)*point.rx,dz=(v*2-1)*point.rz;
 const x=point.x+dx*Math.cos(a)+dz*Math.sin(a),z=point.z-dx*Math.sin(a)+dz*Math.cos(a);
 const r=pond?Math.hypot((x-pond[0])/pond[2],(z-pond[1])/pond[3]):2;
 const t=Math.max(0,Math.min(1,(r-1)/.045));
 return {position:[x,heightAt(x,z)+.022,z],uv:[u,v],opacity:(point.opacity??1)*t*t*(3-2*t)};
}
