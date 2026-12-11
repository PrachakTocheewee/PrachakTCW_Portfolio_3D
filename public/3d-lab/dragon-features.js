import * as T from 'three';
import {dragonProfiles} from './koi-variants.js';
import {plumeGeometry} from './dragon-plume.js';
// Original procedural morphology. Mesh details grow from the transforming fish head.
export function createDragonFeatures(color,index){
 const p=dragonProfiles[index],group=new T.Group();group.name='Emerging dragon head';group.visible=false;
 const horn=new T.MeshStandardMaterial({color:0xe8d7a6,roughness:.42}),crest=new T.MeshStandardMaterial({color,roughness:.55,side:T.DoubleSide}),whisker=new T.MeshStandardMaterial({color:0xf3e6c2,roughness:.48}),eyeMat=new T.MeshStandardMaterial({color:0xe7b356,emissive:0x99601b,emissiveIntensity:.3}),pupil=new T.MeshStandardMaterial({color:0x101b20,roughness:.2});
 const tendrils=[],mane=[],ball=new T.SphereGeometry(1,16,12);const locks=[plumeGeometry(.22,.025,.07,1),plumeGeometry(.22,.025,.07,-1)];const maneMat=new T.MeshStandardMaterial({color,roughness:.68,side:T.DoubleSide});
 function blob(parent,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(ball,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 function curve(points,r,material,parent=group){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),12,r,6,false),material);parent.add(m);}
 blob(group,crest,.105*p.muzzle,-.018,0,.115*p.muzzle,.052,.083);
 blob(group,crest,.07,-.058,0,.09,.024,.071);
 for(const side of [-1,1]){
  const width=.085+.009*(index%3);
  curve([[0,.06,side*width],[-.025,.16*p.horn,side*.11],[-.10,.23*p.horn,side*.13],[-.15,.27*p.horn,side*.105]],.016,horn);
  curve([[-.08,.20*p.horn,side*.12],[-.04,.26*p.horn,side*.16],[-.04,.29*p.horn,side*.17]],.009,horn);
  blob(group,eyeMat,-.018,.055,side*.088,.035,.027,.016);
  blob(group,pupil,-.006,.055,side*.101,.012,.019,.008);
  const brow=blob(group,crest,-.025,.083,side*.084,.058,.014*p.brow,.025);brow.rotation.z=-.3;
  const joint=new T.Group();joint.position.set(.10*p.muzzle,-.025,side*.06);group.add(joint);
  curve([[0,0,0],[.12*p.whisker,-.04,side*.09],[.27*p.whisker,.02,side*.16],[.34*p.whisker,.10,side*.18]],.008,whisker,joint);tendrils.push({joint,side});
  for(let j=0;j<9;j++){
   const fin=new T.Mesh(locks[side===1?0:1],maneMat),scale=p.mane*(.78+.11*(j%4));
   fin.scale.set(scale*(.8+.09*j),scale,scale);fin.position.set(-.035-j*.032,.055+.045*Math.sin(j*.65),side*(.085+.007*j));fin.rotation.z=-.12;fin.rotation.x=side*.38;group.add(fin);mane.push({fin,side,j});
  }
 }
 return {group,update(t,amount){group.visible=amount>.001;group.scale.setScalar(Math.max(.001,amount));for(const {joint,side} of tendrils)joint.rotation.y=side*Math.sin(t*3.5)*.24;for(const {fin,side,j} of mane){fin.rotation.x=side*(.38+.21*Math.sin(t*3.8-j*.48));fin.rotation.z=-.12+.16*Math.sin(t*3.8-j*.48+.7);fin.rotation.y=side*.11*Math.sin(t*2.7-j*.32);}}};
}
