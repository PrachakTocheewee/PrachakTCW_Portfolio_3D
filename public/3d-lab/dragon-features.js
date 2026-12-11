import * as T from 'three';
import {guardianArt,skullRings} from './dragon-art-profile.js';
import {plumeGeometry} from './dragon-plume.js';
// A sculpted loft for the head instead of disconnected round snout blobs.
function loft(rings,sides=28){
 const pos=[],uv=[],idx=[];
 for(let i=0;i<rings.length;i++){const [x,y,h,w]=rings[i];for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2;const c=Math.cos(a),s=Math.sin(a);pos.push(x,y+h*c,w*s*(.94+.06*Math.cos(a*4)));uv.push(i/(rings.length-1),j/sides)}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function taper(points,r0,r1,segments=18,sides=9){
 const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),frames=c.computeFrenetFrames(segments,false),pos=[],idx=[];
 for(let i=0;i<=segments;i++){const t=i/segments,o=c.getPointAt(t),r=r1+(r0-r1)*Math.pow(1-t,.86);for(let j=0;j<=sides;j++){const a=j/sides*2*Math.PI,p=o.clone().addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],r*Math.sin(a));pos.push(p.x,p.y,p.z)}}
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function createDragonFeatures(color,index){
 const p=guardianArt[index],group=new T.Group();group.name='Sculpted eastern guardian '+(index+1);group.visible=false;
 const skin=new T.MeshStandardMaterial({color:p.skin,roughness:.48,metalness:.09}),horn=new T.MeshStandardMaterial({color:p.horn,roughness:.42,metalness:.14}),fur=new T.MeshStandardMaterial({color:p.fur,roughness:.78}),dark=new T.MeshStandardMaterial({color:0x202727,roughness:.65}),iris=new T.MeshStandardMaterial({color:p.eye,roughness:.22,emissive:p.eye,emissiveIntensity:.12}),ivory=new T.MeshStandardMaterial({color:0xe9dfca,roughness:.45});
 const tendrils=[],mane=[],ball=new T.SphereGeometry(1,16,12);
 function mesh(geo,mat,parent=group){const m=new T.Mesh(geo,mat);parent.add(m);return m}
 function oval(mat,x,y,z,sx,sy,sz){const m=mesh(ball,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m}
 function strand(points,r0,r1,mat,parent=group){return mesh(taper(points,r0,r1),mat,parent)}
 mesh(loft(skullRings(index)),skin);
 mesh(loft([[-.07,-.042,.005,.005],[0,-.057,.039,.084*p.width],[.09*p.muzzle,-.072,.022,.060*p.width],[.19*p.muzzle,-.065,.018,.046*p.width],[.22*p.muzzle,-.06,.004,.004]],22),skin);
 for(const side of [-1,1]){
  const w=p.width, s=side;
  // Recessed eyes, angular lids and brow ridges; no oversized cartoon eyeballs.
  oval(dark,.005,.042,s*.092*w,.043,.024,.019);
  oval(iris,.009,.043,s*.105*w,.023,.014,.008);
  oval(dark,.013,.043,s*.111*w,.006,.014,.003);
  strand([[-.06,.075*p.crest,s*.086*w],[.005,.079,s*.104*w],[.056,.057,s*.082*w]],.023,.006,skin);
  strand([[-.09,-.02,s*.084*w],[-.027,-.041,s*.111*w],[.058,-.043,s*.068*w]],.032,.006,skin);
  oval(dark,.188*p.muzzle,.006,s*.048*w,.018,.010,.006);
  strand([[.034,-.046,s*.078*w],[.115*p.muzzle,-.053,s*.06*w],[.213*p.muzzle,-.046,s*.035*w]],.005,.002,dark);
  for(let j=0;j<3;j++)strand([[.075+j*.034,-.048,s*.05*w],[.079+j*.034,-.074-(j===1?.009:0),s*.05*w]],.008,.001,ivory);
  const root=[-.067,.076*p.crest,s*.070*w],mid=[-.12*p.sweep,.19*p.antler,s*.115],tip=[-.29*p.sweep,.34*p.antler,s*.145];
  strand([root,mid,[-.20*p.sweep,.28*p.antler,s*.139],tip],.029,.002,horn);
  for(let j=0;j<p.forks;j++){const t=.30+j*.21,xx=-.10-.12*t*p.sweep,yy=(.16+.13*t)*p.antler,zz=s*(.10+.04*t);strand([[xx,yy,zz],[xx+.035,yy+.066,zz+s*.032],[xx+.014-j*.017,yy+.108,zz+s*.055]],.015-j*.002,.001,horn)}
  // Tapered moustache and long fine whiskers follow the animated root.
  const joint=new T.Group();joint.position.set(.155*p.muzzle,-.025,s*.062*w);group.add(joint);
  strand([[0,0,0],[.13,-.04,s*.085],[.25,.02,s*.14],[.38*p.sweep,.105,s*.19]],.009,.0008,fur,joint);tendrils.push({joint,side:s});
  const locks=Array.from({length:3},(_,j)=>plumeGeometry(.26+j*.10,.021+j*.003,.09+j*.035,s,16));
  for(let j=0;j<16;j++){const m=mesh(locks[j%3],fur),scale=p.mane*(.8+.09*(j%5)),a=j*.41;m.position.set(-.07-.018*j,.035+.07*Math.sin(a),s*(.074+.035*Math.cos(a)));m.scale.set(scale,scale*.73,scale);m.rotation.x=s*(.40+.20*Math.cos(a));m.rotation.z=-.17+.15*Math.sin(a);mane.push({fin:m,side:s,j,rx:m.rotation.x,rz:m.rotation.z})}
 }
 for(let j=0;j<5;j++)strand([[-.04-j*.026,.075,0],[-.075-j*.035,.14*p.crest,0],[-.16-j*.035,.17*p.crest,0]],.025,.001,fur);
 return {group,update(t,amount){group.visible=amount>.001;if(!group.visible)return;group.scale.setScalar(Math.max(.001,amount));for(const {joint,side} of tendrils){joint.rotation.y=side*Math.sin(t*2.7)*.20;joint.rotation.z=.10*Math.sin(t*2.1)}for(const {fin,side,j,rx,rz} of mane){fin.rotation.x=rx+side*.19*Math.sin(t*3.1-j*.41);fin.rotation.z=rz+.13*Math.sin(t*3.4-j*.48);fin.rotation.y=side*.12*Math.sin(t*2.6-j*.32)}}};
}
