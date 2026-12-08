import * as T from 'three';
// Original procedural prototype, not a third-party rig.
export function createDragonFeatures(color,index){
 const group=new T.Group();group.name='Emerging dragon head';group.visible=false;
 const horn=new T.MeshStandardMaterial({color:0xe8d7a6,roughness:.42}),crest=new T.MeshStandardMaterial({color,roughness:.6,side:T.DoubleSide}),whisker=new T.MeshStandardMaterial({color:0xf3e6c2,roughness:.48}),tendrils=[];
 function curve(points,r,material,parent=group){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),9,r,5,false),material);parent.add(m);}
 for(const side of [-1,1]){
  const width=.085+.009*(index%3);
  curve([[0,.06,side*width],[-.025,.16,side*.11],[-.10,.23+index*.008,side*.13],[-.15,.27+index*.01,side*.105]],.016,horn);
  curve([[-.08,.20,side*.12],[-.04,.26,side*.16],[-.04,.29,side*.17]],.009,horn);
  const joint=new T.Group();joint.position.set(.035,-.025,side*.06);group.add(joint);
  curve([[0,0,0],[.12,-.04,side*.09],[.27,.02,side*.16],[.34,.10,side*.18]],.008,whisker,joint);tendrils.push({joint,side});
  for(let j=0;j<4;j++){const fin=new T.Mesh(new T.ConeGeometry(.028,.15+j*.018,5),crest);fin.position.set(-.045-j*.055,.065,side*(.10+j*.011));fin.rotation.z=-.9;fin.rotation.x=side*.62;group.add(fin);}
 }
 return {group,update(t,amount){group.visible=amount>.001;group.scale.setScalar(Math.max(.001,amount));for(const {joint,side} of tendrils)joint.rotation.y=side*Math.sin(t*3.5)*.24}};
}
