// Type indices match buildGardenBorders: lavender, daisies, golden flowers,
 // pink cosmos, dandelion seed heads, white flowering clusters.
export const borderFlowerColors=Object.freeze({
 1:[0xffffff,0xfff9e8,0xf1eadd],2:[0xf7d34c,0xeeb940,0xffe77d],3:[0xf3a2b8,0xf9c5d8,0xda789b]
});
export function borderFlowerColor(type,variation=0){
 const palette=borderFlowerColors[type]||[0xffffff];return palette[((Math.floor(variation)%palette.length)+palette.length)%palette.length];
}
// Slightly broader maple blades and a narrower upward ginkgo crown; no extra tree count.
export function featureLeafProfile(kind){
 return kind==='ginkgo'?{spread:.26,cluster:.105,size:.030,vertical:1.12}: {spread:.42,cluster:.115,size:.030,vertical:.86};
}
