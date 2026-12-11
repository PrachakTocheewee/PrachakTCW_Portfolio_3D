// Original eastern-dragon silhouettes inspired by approved A (sculpted face),
 // B (flowing mane) and F (long antlers). No third-party model assets copied.
export const guardianArt=Object.freeze([
 {muzzle:1.10,width:.94,crest:1.15,antler:1.10,forks:2,sweep:.94,mane:1.08,skin:0xc6523d,fur:0xffdbad,horn:0xe8c18b,eye:0xeec15c},
 {muzzle:.86,width:1.17,crest:1.22,antler:1.18,forks:1,sweep:1.23,mane:.96,skin:0xba5333,fur:0xff9252,horn:0xd4a568,eye:0xffcb62},
 {muzzle:1.05,width:1.22,crest:1.05,antler:.92,forks:1,sweep:.81,mane:1.22,skin:0x35474b,fur:0xdce5e6,horn:0x434950,eye:0xc9e7e9},
 {muzzle:1.24,width:.83,crest:.88,antler:1.36,forks:3,sweep:1.05,mane:1.13,skin:0x4c8793,fur:0xc6e3d8,horn:0xc8b28b,eye:0x8ee8d0},
 {muzzle:1.16,width:.78,crest:1.10,antler:1.46,forks:1,sweep:1.53,mane:1.60,skin:0xd9b25b,fur:0xf6e7c4,horn:0xe9d7b0,eye:0xf8dd8c},
 {muzzle:.92,width:.89,crest:1.32,antler:1.02,forks:2,sweep:.88,mane:.87,skin:0xd5e0df,fur:0xf7f4e7,horn:0xc4d0d8,eye:0x89d0e3},
 {muzzle:1.17,width:1.12,crest:1.41,antler:1.36,forks:3,sweep:1.10,mane:1.35,skin:0xc68f30,fur:0xffde85,horn:0xf1d28a,eye:0xffcf5c},
 {muzzle:1.27,width:.88,crest:1.02,antler:1.24,forks:2,sweep:1.42,mane:1.46,skin:0x91aebd,fur:0xe9f5f6,horn:0xe3e8e9,eye:0x9bd9ff}
].map(Object.freeze));
export function skullRings(index){
 const p=guardianArt[index];if(!p)throw RangeError('Unknown guardian');
 // x, vertical centre, vertical radius, transverse radius. Closed sculpted loft.
 return [[-.17,.004,.008,.008],[-.13,.014,.085*p.crest,.092*p.width],[-.065,.025,.108*p.crest,.110*p.width],[.015,.018,.085,.105*p.width],[.085*p.muzzle,-.006,.053,.073*p.width],[.17*p.muzzle,-.018,.046,.069*p.width],[.218*p.muzzle,-.019,.032,.054*p.width],[.234*p.muzzle,-.02,.006,.006]];
}
