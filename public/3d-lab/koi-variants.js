// Eight procedural colour and facial profiles for the F+B review.
export const koiVariants=Object.freeze([
 ['Kohaku',0xf2e6d0,0xc64424],['Sanke',0xf4e8d7,0xd4542b],
 ['Showa',0x343c3c,0xe5a46b],['Asagi',0x7897a8,0xd88b55],
 ['Butterfly Koi',0xe3b84e,0xf8e4ad],['Platinum',0xd5e6df,0xf5f8ed],
 ['Yamabuki Ogon',0xe7b63f,0xffe38e],['Shusui',0x91b6cb,0xe67b4c]
].map(Object.freeze));
export const dragonProfiles=Object.freeze([
 {horn:1,muzzle:1.1,mane:1.15,brow:1,whisker:1.1},
 {horn:1.25,muzzle:.9,mane:.85,brow:1.25,whisker:.9},
 {horn:.85,muzzle:1.3,mane:1.3,brow:1.4,whisker:.85},
 {horn:1.1,muzzle:1,mane:.9,brow:.85,whisker:1.25},
 {horn:1.4,muzzle:.85,mane:1.5,brow:.8,whisker:1.5},
 {horn:1.05,muzzle:.95,mane:.75,brow:1.1,whisker:1.35},
 {horn:1.3,muzzle:1.2,mane:1.05,brow:1.15,whisker:1},
 {horn:.95,muzzle:1.05,mane:1.2,brow:.95,whisker:1.4}
].map(Object.freeze));
export function koiOrbit(index,count){return {phase:index*2*Math.PI/count,radiusX:.47+.21*(index%3)/2,radiusZ:.51+.17*(index%3)/2};}
