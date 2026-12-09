// Ground height shared by landscape, trees, and the edge vegetation.
// The inner authored garden remains level; the underlying landscape stays
// below the pond and approaches the garden edge without a visible cliff.
const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function terrainEdge(x,z){return Math.max(Math.abs(x)/15,Math.abs(z)/14)}
export function landscapeHeight(x,z){
 const edge=terrainEdge(x,z),t=smooth(edge,.72,.96),outer=Math.max(0,edge-1.12);
 const hills=(Math.sin(x*.103+z*.061)*1.3+Math.cos(z*.18-x*.07)*.7+1.8)*Math.min(1,outer*.8);
 return -1.55*(1-t)-.035*t+hills;
}
export function gardenGroundHeight(x,z){return terrainEdge(x,z)<=1?0:landscapeHeight(x,z);}
export function landscapeTint(x,z){const edge=terrainEdge(x,z);return smooth(edge,1.15,2.5);}
