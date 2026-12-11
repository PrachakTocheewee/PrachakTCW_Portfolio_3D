import {markAnimal,reactAnimal,reactionPulse,findAnimal,visibleInTree} from './animal-reaction.js';
import * as T from 'three';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {buildDandelionDrift} from './dandelion-drift.js';
// Original procedural wildlife; no downloaded assets. Local +X points forward.
export function buildWoodlandLife(parent,p,quality){
 const root=new T.Group();root.name='Forest wildlife';parent.add(root);
 const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.83});
 const sphere=new T.SphereGeometry(1,quality==='High'?24:16,quality==='High'?16:12);
 // Procedural fur microtexture, shared by mammals; no external asset.
 const pixels=new Uint8Array(128*128*4);let seed=8271;
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const grain=(seed>>>24)/255;const strand=.5+.5*Math.sin(x*2.8+Math.sin(y*.18)*1.8);const v=Math.round(145+strand*52+grain*45),i=(y*128+x)*4;pixels.set([v,v,v,255],i);}
 const fur=new T.DataTexture(pixels,128,128,T.RGBAFormat);fur.wrapS=fur.wrapT=T.RepeatWrapping;fur.repeat.set(3,2);fur.magFilter=T.LinearFilter;fur.minFilter=T.LinearMipmapLinearFilter;fur.generateMipmaps=true;fur.needsUpdate=true;
 const furMat=c=>new T.MeshStandardMaterial({color:c,roughness:.94,map:fur,bumpMap:fur,bumpScale:.012});
 const part=(g,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
 const wingGeo=new T.BufferGeometry();wingGeo.setAttribute('position',new T.Float32BufferAttribute([.05,0,0,-.25,0,.12,-.35,.03,.65,-.12,.01,1,.12,0,.72,.21,0,.20],3));wingGeo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);wingGeo.computeVertexNormals();
 const birds=[],insects=[],animals=[];const eye=mat(0x171611),foot=mat(0x8b7760),cone=new T.ConeGeometry(1,1,8);const birdCount=quality==='Low'?3:quality==='High'?8:5;
 const palettes=[0x596673,0x8d674b,0x3d5260,0x6a7546];
 for(let i=0;i<birdCount;i++){
  const g=new T.Group();g.name='Woodland bird';markAnimal(g,'bird');root.add(g);const body=mat(palettes[i%4]),feather=new T.MeshStandardMaterial({color:palettes[i%4],side:T.DoubleSide,roughness:.9}),belly=mat(0xc2b5a0);
  part(g,sphere,body,0,0,0,.20,.09,.09);part(g,sphere,belly,.035,-.038,0,.13,.056,.075);part(g,sphere,body,.16,.055,0,.084,.075,.07);
  const beak=part(g,new T.ConeGeometry(.023,.10,8),mat(0x987448),.255,.048,0);beak.rotation.z=-Math.PI/2;
  const wings=[];for(const sign of [-1,1]){part(g,sphere,eye,.195,.083,sign*.059,.012,.013,.009);const pivot=new T.Group();pivot.position.z=sign*.055;g.add(pivot);part(pivot,wingGeo,feather,0,0,0,.45,.45,sign*.45);const tip=new T.Group();tip.position.z=sign*.21;pivot.add(tip);for(let j=0;j<6;j++){const plume=part(tip,sphere,feather,-.065-j*.018,0,sign*(.065+j*.018),.105,.009,.029);plume.rotation.y=sign*(.22+j*.085)}wings.push({pivot,sign,tip});const leg=part(g,sphere,foot,.02,-.10,sign*.042,.012,.044,.012);part(g,sphere,foot,.045,-.135,sign*.042,.043,.009,.015)}
  part(g,sphere,body,-.23,-.012,0,.13,.025,.07);birds.push({g,wings,phase:i*2.399});
 }
 const count=quality==='Low'?8:quality==='High'?24:15;
 // Four wings per insect; original curved silhouettes and vertex-coloured markings.
 function insectWing(dragon,hind){
  const shape=new T.Shape();shape.moveTo(0,0);
  if(dragon){shape.bezierCurveTo(.025,.12,.045,.26,.01,.34);shape.bezierCurveTo(-.035,.38,-.065,.23,-.055,.10);shape.quadraticCurveTo(-.04,.02,0,0);}
  else if(hind){shape.bezierCurveTo(-.10,.045,-.16,.13,-.115,.19);shape.bezierCurveTo(-.06,.25,.045,.15,0,0);}
  else{shape.bezierCurveTo(.07,.04,.17,.15,.12,.22);shape.bezierCurveTo(.065,.28,-.055,.21,-.045,.10);shape.quadraticCurveTo(-.035,.03,0,0);}
  const geo=new T.ShapeGeometry(shape,12);geo.rotateX(Math.PI/2);const v=geo.attributes.position,colors=[];
  for(let j=0;j<v.count;j++){const x=v.getX(j),z=v.getZ(j),r=Math.hypot(x,z),edge=T.MathUtils.smoothstep(r,dragon?.23:.15,dragon?.36:.24),stripe=.5+.5*Math.sin(x*52+z*23);const shade=dragon?.85+stripe*.15:1-edge*.70-(1-edge)*stripe*.12;colors.push(shade,shade,shade);v.setY(j,Math.sin(z*9)*.012);}
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
 }
 // Fine membrane veins follow the same curved wing surface and share geometry across insects.
 function veinGeometry(dragon,hind){
  const lines=[];const tips=dragon?[[.01,.32],[-.025,.29],[-.04,.21]]:hind?[[-.115,.18],[-.08,.20],[-.12,.12]]:[[.12,.21],[.08,.24],[-.025,.18]];
  const point=(x,z)=>[x,Math.sin(z*9)*.012+.002,z];
  for(const [x,z] of tips){let prev=point(0,0);for(let k=1;k<=8;k++){const u=k/8,next=point(x*u*u,z*u);lines.push(...prev,...next);prev=next;}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));return geo;
 }
 const veinGeos=[veinGeometry(false,false),veinGeometry(false,true),veinGeometry(true,false),veinGeometry(true,true)];
 const veinMats=[new T.LineBasicMaterial({color:0x49372b,transparent:true,opacity:.48,depthWrite:false}),new T.LineBasicMaterial({color:0x72958b,transparent:true,opacity:.55,depthWrite:false})];
 const wingGeos=[insectWing(false,false),insectWing(false,true),insectWing(true,false),insectWing(true,true)];
 for(let i=0;i<count;i++){const dragon=i%4===0,g=new T.Group();g.name=dragon?'Dragonfly':'Butterfly';markAnimal(g,dragon?'dragonfly':'butterfly');root.add(g);
 const body=mat(dragon?0x284f43:0x33291c),wm=new T.MeshStandardMaterial({color:dragon?0xc2e3dd:[0xf1bb61,0xece4bd,0x92a4e1,0xd6906b][i%4],vertexColors:true,side:T.DoubleSide,transparent:dragon,opacity:dragon?.58:1,depthWrite:!dragon,roughness:dragon?.28:.8});
 part(g,sphere,body,-.035,0,0,dragon?.14:.065,.016,.017);part(g,sphere,body,.035,0,0,.038,.025,.024);part(g,sphere,eye,.075,.008,0,.022,.021,.024);
 const wings=[];for(const sign of [-1,1]){const pivot=new T.Group();g.add(pivot);for(let j=0;j<2;j++){const w=part(pivot,wingGeos[(dragon?2:0)+j],wm,dragon?-.065*j:0,0,0,dragon?.75:.65,1,sign*(dragon?.72:.55));if(dragon)w.rotation.y=sign*(j?.45:-.15);if(quality!=='Low'){const vein=new T.LineSegments(veinGeos[(dragon?2:0)+j],veinMats[dragon?1:0]);w.add(vein);}}wings.push({pivot,sign});if(!dragon){const antenna=part(g,sphere,body,.092,.021,sign*.016,.039,.004,.004);antenna.rotation.y=-sign*.45;antenna.rotation.z=.45;}}
 insects.push({g,wings,dragon,phase:i*2.399});}
 const animalCount=quality==='Low'?1:3;for(let i=0;i<animalCount;i++){const g=new T.Group();root.add(g);const squirrel=i===1,m=furMat(squirrel?0xa7794d:0xb3a38e),light=furMat(0xe0d4bd);g.name=squirrel?'Woodland squirrel':'Woodland rabbit';markAnimal(g,squirrel?'squirrel':'rabbit');
 part(g,sphere,m,0,.16,0,.25,.17,.13);part(g,sphere,light,.045,.095,0,.19,.085,.105);part(g,sphere,m,.19,.25,0,.12,.11,.10);part(g,sphere,light,.265,.215,0,.065,.055,.075);for(const side of [-1,1]){const ear=part(g,sphere,m,.17,.39,side*.048,.043,squirrel?.09:.17,.033);ear.rotation.z=.12;part(g,sphere,light,.18,.39,side*.049,.018,squirrel?.055:.12,.023);}
 const tail=part(g,sphere,m,-.26,.20,0,squirrel?.19:.085,squirrel?.25:.085,squirrel?.12:.085);tail.rotation.z=-.65;if(squirrel){for(let j=0;j<5;j++){const tuft=part(tail,sphere,m,-.12-j*.09,.18+j*.12,0,.72-j*.065,.48,.72-j*.07);tuft.rotation.z=.35;}}const legs=[];for(const sign of [-1,1]){const hind=new T.Group();hind.position.set(-.12,.10,sign*.105);g.add(hind);part(hind,sphere,m,-.035,-.025,0,.105,.075,.064);part(hind,sphere,light,.035,-.075,0,.105,.025,.045);part(g,sphere,eye,.246,.275,sign*.077,.015,.018,.012);if(quality!=='Low'){for(let j=0;j<3;j++){const whisker=part(g,sphere,light,.295,.226+j*.009,sign*.075,.003,.003,.065);whisker.rotation.y=sign*(.25+j*.22);whisker.rotation.x=sign*(j-1)*.17;}}const leg=new T.Group();leg.position.set(.13,.12,sign*.09);g.add(leg);part(leg,sphere,m,0,-.057,0,.034,.073,.035);part(leg,sphere,light,.025,-.11,0,.06,.024,.037);legs.push({leg,sign,hind})}part(g,sphere,eye,.302,.23,0,.022,.019,.024);animals.push({g,phase:i*2.3,legs,tail,squirrel})}
 const glowCount=quality==='Low'?16:quality==='High'?65:34;const data=new Float32Array(glowCount*3),sizes=new Float32Array(glowCount),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(data,3));fg.setAttribute('spark',new T.BufferAttribute(sizes,1));const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'attribute float spark;varying float vSpark;void main(){vSpark=spark;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(100./max(1.,-mv.z),2.,12.);}',fragmentShader:'varying float vSpark;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(0.88,1.,.46,(1.-smoothstep(0.,1.,r))*vSpark);}'});
 const fireflies=markAnimal(new T.Points(fg,fm),'firefly');fireflies.frustumCulled=false;root.add(fireflies);
 // Discover real branch surfaces from the already-built garden, without modifying other modules.
 parent.updateMatrixWorld(true);
 const perches=[],trunks=[];const mx=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),axis=new T.Vector3();
 parent.traverse(o=>{if(!o.isInstancedMesh||! /tapered trunks and branches/i.test(o.name))return;for(let j=0;j<o.count;j++){o.getMatrixAt(j,mx);mx.decompose(pos,rot,scale);axis.set(0,1,0).applyQuaternion(rot);if(scale.y>.65&&Math.abs(axis.y)<.65&&pos.y>2.2&&pos.y<6.5){const v=pos.clone().addScaledVector(axis,scale.y*.20);v.y+=scale.x+.15;v.applyMatrix4(new T.Matrix4().copy(parent.matrixWorld).invert().multiply(o.matrixWorld));perches.push(v)}if(scale.y>1.8&&axis.y>.85&&pos.y<4){const transform=new T.Matrix4().copy(parent.matrixWorld).invert().multiply(o.matrixWorld);const center=pos.clone().applyMatrix4(transform),end=pos.clone().addScaledVector(axis,scale.y).applyMatrix4(transform),radial=pos.clone().add(new T.Vector3(scale.x,0,0).applyQuaternion(rot)).applyMatrix4(transform);trunks.push({center,axis:end.clone().sub(center).normalize(),length:end.distanceTo(center),radius:radial.distanceTo(center)})}}});
 // Small twig cups rest on real branch anchors, not floating in the canopy.
 const nests=[],nestMat=mat(0x82664a),twigMat=mat(0x69563d),nestGeo=new T.TorusGeometry(.15,.033,6,16),twigGeo=new T.CylinderGeometry(.007,.010,.22,5);
 const nestCount=Math.min(perches.length,quality==='Low'?1:quality==='High'?4:3);
 for(let i=0;i<nestCount;i++){const anchor=perches[Math.floor((i+.5)*perches.length/nestCount)],nest=new T.Group();nest.name='Woven woodland bird nest';nest.position.copy(anchor);nest.position.y-=.09;root.add(nest);const rim=part(nest,nestGeo,nestMat,0,.02,0);rim.rotation.x=-Math.PI/2;part(nest,sphere,nestMat,0,-.04,0,.145,.062,.145);for(let j=0;j<14;j++){const a=j*2.39996,twig=part(nest,twigGeo,twigMat,Math.cos(a)*.105,-.007+Math.sin(j*3)*.018,Math.sin(a)*.105);twig.rotation.set(Math.PI/2,a,.35*Math.sin(j));}const seat=anchor.clone();seat.y+=.035;nests.push({nest,seat});}
 // Discover actual meadow flower centres using the existing instance scale signature.
 const drift=buildDandelionDrift(parent,quality);
 const flowers=[];const inv=new T.Matrix4().copy(parent.matrixWorld).invert(),local=new T.Matrix4();
 parent.traverse(o=>{if(!o.isInstancedMesh||o.geometry?.type!=='SphereGeometry')return;for(let j=0;j<o.count;j++){o.getMatrixAt(j,mx);mx.decompose(pos,rot,scale);if(o.name==='Border flower centres'){if(Math.abs(scale.y-.018)>.0001)continue;}else if(Math.abs(scale.y-.028)>.0001||scale.x<.035||scale.x>.055||Math.abs(scale.x-scale.z)>.0001)continue;local.multiplyMatrices(inv,o.matrixWorld);const v=pos.clone().applyMatrix4(local);if(v.y>.20&&v.y<.85&&Math.pow((v.x-p[0])/(p[2]+.4),2)+Math.pow((v.z-p[1])/(p[3]+.4),2)>1)flowers.push(v);if(flowers.length>=240)break;}});
 // Keep ground routes outside the pond, including when the pond is off-centre.
 const groundPoint=(x,z)=>{const dx=x-p[0],dz=z-p[1],rx=p[2]+.65,rz=p[3]+.65,q=Math.hypot(dx/rx,dz/rz);if(q<1){const a=q>1e-5?Math.atan2(dz/rz,dx/rx):0;return [p[0]+Math.cos(a)*rx,p[1]+Math.sin(a)*rz]}return [x,z]};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const owl=new T.Group();owl.name='Night owl';markAnimal(owl,'owl');root.add(owl);const om=mat(0x76624e),face=mat(0xc7b69a),iris=mat(0xd3a347);
 part(owl,sphere,om,0,.23,0,.19,.27,.17);
 const owlHead=new T.Group();owlHead.position.set(.04,.48,0);owl.add(owlHead);part(owlHead,sphere,om,0,0,0,.19,.17,.19);
 for(const sign of [-1,1]){part(owlHead,sphere,face,.135,.01,sign*.085,.075,.115,.095);part(owlHead,sphere,iris,.195,.025,sign*.085,.023,.039,.039);part(owlHead,sphere,eye,.212,.025,sign*.085,.012,.024,.024);part(owl,sphere,om,-.065,.23,sign*.145,.12,.22,.055)}
 const ob=part(owlHead,cone,foot,.205,-.055,0,.032,.075,.035);ob.rotation.z=-2.3;
 // A small, instanced petal drift; no external textures or per-frame allocations.
 const petalCount=quality==='Low'?0:quality==='High'?36:18;
 const petalShape=new T.Shape();petalShape.moveTo(0,-.045);petalShape.bezierCurveTo(-.045,-.015,-.04,.045,-.012,.052);petalShape.quadraticCurveTo(0,.035,.012,.052);petalShape.bezierCurveTo(.04,.045,.045,-.015,0,-.045);
 const petalGeo=new T.ShapeGeometry(petalShape,8),petalMat=new T.MeshStandardMaterial({color:0xf2b6cb,roughness:.88,side:T.DoubleSide});
 const petals=new T.InstancedMesh(petalGeo,petalMat,petalCount);petals.name='Drifting blossom petals';petals.frustumCulled=false;root.add(petals);const petalDummy=new T.Object3D();
 const owlPerch=perches.length?perches[Math.floor(perches.length*.64)]:null;
  let frozenTime=0,paused=false;
  // Plant the lowest animated paw on the terrain; retain airborne hop clearance.
  const pawMatrix=new T.Matrix4(),pawParent=new T.Matrix4();
  const climbRadial=new T.Vector3(),climbSide=new T.Vector3(),climbBasis=new T.Matrix4();
  function plantPaws(g,legs,clearance){
   g.position.y=0;g.updateMatrix();
   let support=-Infinity;
   for(const {leg,hind} of legs)for(const limb of [leg,hind]){
    const paw=limb.children[1];limb.updateMatrix();paw.updateMatrix();
    pawParent.multiplyMatrices(g.matrix,limb.matrix);
    pawMatrix.multiplyMatrices(pawParent,paw.matrix);
    const e=pawMatrix.elements,radius=Math.hypot(e[1],e[5],e[9]);
    if(radius<1e-8)continue;
    const x=e[12]-(e[0]*e[1]+e[4]*e[5]+e[8]*e[9])/radius;
    const z=e[14]-(e[2]*e[1]+e[6]*e[5]+e[10]*e[9])/radius;
    support=Math.max(support,gardenSurfaceHeight(x,z,p)-e[13]+radius);
   }
   g.position.y=Number.isFinite(support)?support+clearance:gardenSurfaceHeight(g.position.x,g.position.z,p)+clearance;
  }
  function update(t,night){
  if(paused)return; // No transforms, particle uploads or drift work while suspended.
  if(!Number.isFinite(t))t=frozenTime;else frozenTime=t;drift.update(t,night);
  birds.forEach(({g,wings,phase},i)=>{g.visible=!night;if(night)return;const a=t*.13+phase,x=Math.cos(a)*(11+i*.6),z=Math.sin(a)*(9+i*.4);g.position.set(x,5.8+i*.21+Math.sin(a*2)*.62,z);g.rotation.y=-Math.atan2(Math.cos(a)*(9+i*.4),-Math.sin(a)*(11+i*.6));const flap=.5+.5*Math.sin(t*.62+phase);wings.forEach(({pivot,sign,tip})=>{pivot.rotation.x=sign*Math.sin(t*12+phase)*.75*flap;tip.rotation.x=sign*Math.sin(t*12+phase-.7)*.36*flap});g.rotation.z=Math.atan2(1.24*Math.cos(a*2),Math.hypot(Math.sin(a)*(11+i*.6),Math.cos(a)*(9+i*.4)));const rx=11+i*.6,rz=9+i*.4,omega=.13,speedFactor=Math.hypot(rx*Math.sin(a),rz*Math.cos(a));const lateralAcceleration=omega*omega*rx*rz/Math.max(speedFactor,1e-6);g.rotation.x=-Math.atan2(lateralAcceleration,9.81);
   if(perches.length&&i%2===0){const home=nests.length&&i%4===0?nests[Math.floor(i/2)%nests.length].seat:null,perch=home||perches[(i*17)%perches.length],cycle=(t+phase*3+12)%52,blend=(cycle<5?0:cycle<12?smooth((cycle-5)/7):cycle<43?1:cycle<50?1-smooth((cycle-43)/7):0)*(1-reactionPulse(g,t,-1,4));const fly=g.position.clone();fly.y=T.MathUtils.lerp(fly.y,Math.max(fly.y,perch.y+1.4),blend);g.position.copy(fly).lerp(perch,blend);g.position.y+=Math.sin(blend*Math.PI)*.65;g.rotation.z*=1-blend;g.rotation.x*=1-blend;const heading=phase;g.rotation.y+=Math.atan2(Math.sin(heading-g.rotation.y),Math.cos(heading-g.rotation.y))*blend;wings.forEach(({pivot,sign,tip})=>{pivot.rotation.x=T.MathUtils.lerp(pivot.rotation.x,sign*1.38,blend);tip.rotation.x*=1-blend;});}
  });
  insects.forEach(({g,wings,dragon,phase},i)=>{g.visible=!night;if(night)return;const a=t*(dragon?.48:.20)+phase,rx=p[2]+(dragon?-.35:2.15),rz=p[3]+(dragon?-.35:2.0);const flutter=dragon?0:.045*Math.sin(t*2.7+phase),radial=dragon?0:.045*Math.sin(t*1.9+phase);const angle=a+flutter,ax=rx+radial,az=rz+radial;const vx=-Math.sin(angle)*ax*((dragon?.48:.20)+(dragon?0:.1215*Math.cos(t*2.7+phase)))+Math.cos(angle)*(dragon?0:.0855*Math.cos(t*1.9+phase)),vz=Math.cos(angle)*az*((dragon?.48:.20)+(dragon?0:.1215*Math.cos(t*2.7+phase)))+Math.sin(angle)*(dragon?0:.0855*Math.cos(t*1.9+phase));g.position.set(p[0]+Math.cos(angle)*ax,.55+i%4*.12+Math.sin(a*3+phase)*.15,p[1]+Math.sin(angle)*az);g.rotation.y=-Math.atan2(vz,vx);
   let rest=0;if(!dragon&&flowers.length){const cycle=(t+phase*5)%24,flower=flowers[(i*17)%flowers.length];rest=cycle<8?0:cycle<12?smooth((cycle-8)/4):cycle<19?1:cycle<23?1-smooth((cycle-19)/4):0;const target=flower.clone();target.y+=.048;g.position.lerp(target,rest);g.position.y+=Math.sin(rest*Math.PI)*.30;}
   // Follow the raised terrain even during flower approach; preserve the exact perch at rest.
   const surface=gardenSurfaceHeight(g.position.x,g.position.z,p);
   const clearance=dragon?.18:.24*(1-rest)+.035*rest;
   g.position.y=Math.max(g.position.y,surface+clearance)+reactionPulse(g,t)*.27;
   wings.forEach(({pivot,sign})=>{const flap=Math.sin(t*(dragon?29:12)+phase)* (dragon?.34:.90);pivot.rotation.x=sign*T.MathUtils.lerp(flap,1.12+.08*Math.sin(t*2+phase),rest);});});

  animals.forEach(({g,phase,legs,tail,squirrel},i)=>{g.visible=!night;if(night)return;const cycle=(t+phase*4)%18,travel=Math.min(cycle,12),a=(Math.floor((t+phase*4)/18)*12+travel)*.045+phase,rx=11.5,rz=9.5,moving=cycle<12,hop=moving?Math.pow(Math.max(0,Math.sin(travel*5)),1.4):0;const [gx,gz]=groundPoint(Math.cos(a)*rx,Math.sin(a)*rz);g.position.set(gx,gardenSurfaceHeight(gx,gz,p)+.035+hop*(squirrel?.065:.13),gz);g.rotation.y=-Math.atan2(Math.cos(a)*rz,-Math.sin(a)*rx);g.rotation.set(0,g.rotation.y,moving?Math.cos(travel*5)*.12:Math.sin(t*2+phase)*.025);legs.forEach(({leg,sign,hind})=>{const stride=travel*5;leg.rotation.z=moving?Math.sin(stride+(squirrel?sign*.8:0))*.48:0;hind.rotation.z=moving?Math.sin(stride+Math.PI+(squirrel?sign*.8:0))*.32:0;});tail.rotation.z=-.65+Math.sin(t*3+phase)*.14+reactionPulse(g,t)*.35*Math.sin(t*8);if(!moving){g.rotation.z=Math.sin(t*2+phase)*.012;}
   if(!squirrel||!trunks.length){plantPaws(g,legs,hop*(squirrel?.065:.13));g.position.y+=reactionPulse(g,t,-1,2)*.18;g.rotation.y+=reactionPulse(g,t,-1,2)*.35;}
   if(squirrel&&trunks.length){const tr=trunks[0],u=(t+phase)%24,climb=u<8?smooth(u/8):u<16?1:1-smooth((u-16)/8),h=.18+climb*tr.length*.75,az=t*.16;const center=tr.center.clone().addScaledVector(tr.axis,h-tr.length*.5);const radial=climbRadial.set(Math.cos(az),0,Math.sin(az));radial.addScaledVector(tr.axis,-radial.dot(tr.axis)).normalize();g.position.copy(center).addScaledVector(radial,tr.radius+.16);climbSide.crossVectors(tr.axis,radial).normalize();climbBasis.makeBasis(tr.axis,radial,climbSide);g.quaternion.setFromRotationMatrix(climbBasis);legs.forEach(({leg,sign,hind})=>{const active=u<8||u>=16;leg.rotation.z=active?Math.sin(t*7+sign*1.5)*.4:0;hind.rotation.z=active?Math.sin(t*7+sign*1.5+Math.PI)*.28:0;});}
  });
  owl.visible=night&&!!owlPerch;if(owlPerch){owl.position.copy(owlPerch);owl.position.y-=.12;owl.rotation.y=.8;owlHead.rotation.y=Math.sin(t*.25)*.65+reactionPulse(owl,t,-1,4)*.8;owlHead.rotation.z=Math.sin(t*.41)*.045;}
  petals.visible=!night;if(!night)for(let i=0;i<petalCount;i++){const anchor=perches.length?perches[(i*13)%perches.length]:null;const age=(t*.12+i*.61803398875)%1;const h=anchor?Math.max(2,anchor.y):4;petalDummy.position.set((anchor?anchor.x:-7)+age*1.8+Math.sin(t*.7+i)*.24,.12+(1-age)*h,(anchor?anchor.z:6)+Math.sin(age*5+i)*.45);petalDummy.rotation.set(t*.9+i,Math.sin(t*.6+i),t*.5+i);const fade=Math.min(1,age*12,(1-age)*12);petalDummy.scale.setScalar(fade*(.65+(i%5)*.09));petalDummy.updateMatrix();petals.setMatrixAt(i,petalDummy.matrix);}petals.instanceMatrix.needsUpdate=true;
  fireflies.visible=night;if(night)for(let i=0;i<glowCount;i++){const a=i*2.399963+t*.035,rx=p[2]+1.2+(i%7)*.30,rz=p[3]+1.1+(i%5)*.45;data[i*3]=p[0]+Math.cos(a)*rx+Math.sin(t*.3+i)*.55;data[i*3+1]=.45+(i%9)*.17+Math.sin(t*.5+i)*.15;data[i*3+2]=p[1]+Math.sin(a)*rz;sizes[i]=Math.min(1,.15+.75*Math.pow(.5+.5*Math.sin(t*1.2+i*1.7),3)+reactionPulse(fireflies,t,i)*.8);data[i*3+1]+=reactionPulse(fireflies,t,i)*.35}fg.attributes.position.needsUpdate=true;fg.attributes.spark.needsUpdate=true;
 }
 function dispose(){drift.dispose();const gs=new Set(),ms=new Set();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of [].concat(o.material))ms.add(m)});root.removeFromParent();veinGeos.forEach(g=>gs.add(g));veinMats.forEach(m=>ms.add(m));gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());fur.dispose()}update(0,false);return {root,update,dispose,nestCount:nests.length,perchCount:perches.length,fireflyCount:glowCount,seedCount:drift.count,setPaused(value){paused=!!value;}};
}
