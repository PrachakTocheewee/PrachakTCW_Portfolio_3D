import {markAnimal,reactAnimal,reactionPulse,findAnimal,visibleInTree} from './animal-reaction.js';
import * as T from 'three';
import {gardenSurfaceHeight} from './garden-surface-profile.js';
import {ecologyCounts,medakaPosition,turtlePosition,deerPosition} from './forest-ecology-profile.js';
export function buildForestEcology(parent,p,quality){
 const root=new T.Group();root.name='Quiet forest and shallow-water wildlife';parent.add(root);
 const counts=ecologyCounts(quality),geo=new T.SphereGeometry(1,12,8),dummy=new T.Object3D();
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.82});
 function part(g,m,x,y,z,sx,sy,sz){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o}
 // Small, subdued silver fish, about 7–9 cm long, rather than another colourful koi school.
 const fish=new T.InstancedMesh(geo,mat(0x9cae9c),counts.medaka),tails=new T.InstancedMesh(new T.ConeGeometry(1,1,5),mat(0x8d9d91),counts.medaka);
 fish.name='Tiny medaka in the shallows';markAnimal(fish,'medaka');markAnimal(tails,'medaka');tails.name='Medaka tail fins';root.add(fish,tails);fish.frustumCulled=tails.frustumCulled=false;
 const shell=new T.Group();shell.name='Small freshwater turtle';markAnimal(shell,'turtle');root.add(shell);
 const shellMat=mat(0x59664a),skin=mat(0x65734c),dark=mat(0x242b23);
 part(shell,shellMat,0,0,0,.115,.052,.086);part(shell,mat(0x8c8060),0,-.032,0,.105,.025,.081);
 part(shell,skin,.12,-.013,0,.049,.027,.031);const flippers=[];
 for(const side of [-1,1]){part(shell,dark,.15,.001,side*.023,.008,.008,.005);for(const x of [-.075,.07])flippers.push({o:part(shell,skin,x,-.027,side*.087,.048,.012,.036),side,x});}
 const frogs=[];for(let i=0;i<counts.frogs;i++){const g=new T.Group();g.name='Pond-edge tree frog';markAnimal(g,'frog');root.add(g);const green=mat(i?0x697a46:0x527b37);
 part(g,green,0,.047,0,.065,.042,.05);part(g,green,.045,.078,0,.049,.035,.043);
 for(const side of [-1,1]){part(g,green,-.04,.022,side*.047,.049,.025,.029);part(g,mat(0xc4b676),.06,.102,side*.028,.016,.014,.015);part(g,dark,.071,.104,side*.034,.007,.009,.008);}
 frogs.push(g);}
 let deer=null,legs=[];if(counts.deer){deer=new T.Group();deer.name='Distant spotted deer';markAnimal(deer,'deer');root.add(deer);const fur=mat(0x957049),cream=mat(0xd1bd94);
 part(deer,fur,0,.82,0,.39,.27,.19);part(deer,cream,.035,.67,0,.29,.10,.15);const neck=part(deer,fur,.31,1.02,0,.125,.33,.115);neck.rotation.z=-.31;part(deer,fur,.44,1.30,0,.20,.11,.11);part(deer,dark,.59,1.27,0,.05,.045,.065);
 for(const side of [-1,1]){const ear=part(deer,fur,.35,1.44,side*.10,.043,.108,.044);ear.rotation.x=side*.58;part(deer,dark,.48,1.34,side*.088,.018,.018,.012);for(let j=0;j<7;j++)part(deer,cream,-.26+(j%4)*.15,.87+Math.floor(j/4)*.13,side*(.175-.016*Math.floor(j/4)),.025,.022,.008);
 for(const x of [-.25,.24]){const limb=new T.Group();limb.position.set(x,.65,side*.13);deer.add(limb);part(limb,fur,0,-.25,0,.039,.28,.037);part(limb,dark,.017,-.57,0,.05,.055,.043);legs.push({limb,side,x});}}
 part(deer,cream,-.40,.84,0,.07,.09,.065);}
 function update(t,night=false,season='spring'){
  for(let i=0;i<counts.medaka;i++){const pulse=Math.max(reactionPulse(fish,t,i,2),reactionPulse(tails,t,i,2)),q=medakaPosition(p,i,t+pulse*.8),n=medakaPosition(p,i,t+pulse*.8+.08),yaw=-Math.atan2(n.z-q.z,n.x-q.x);dummy.position.set(q.x,q.y,q.z);dummy.rotation.set(0,yaw,0);dummy.scale.set(.032,.012,.010);dummy.updateMatrix();fish.setMatrixAt(i,dummy.matrix);dummy.position.set(q.x-.039*Math.cos(yaw),q.y,q.z+.039*Math.sin(yaw));dummy.rotation.set(0,yaw,-Math.PI/2+.12*Math.sin(t*8+i));dummy.scale.set(.014,.025,.006);dummy.updateMatrix();tails.setMatrixAt(i,dummy.matrix);}
  fish.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true;
  const q=turtlePosition(p,t),n=turtlePosition(p,t+.2);shell.position.set(q.x,q.y,q.z);shell.rotation.y=-Math.atan2(n.z-q.z,n.x-q.x)+reactionPulse(shell,t)*.55;for(const {o,side,x} of flippers)o.rotation.y=side*.36*Math.sin(t*2.1+x*9);
  frogs.forEach((g,i)=>{const a=.9+i*.6,r=1.045,x=p[0]+Math.cos(a)*p[2]*r,z=p[1]+Math.sin(a)*p[3]*r;g.visible=season==='rain'||!night;g.position.set(x,gardenSurfaceHeight(x,z,p)+.028,z);g.rotation.y=-a+.15*Math.sin(t*.8+i);g.scale.y=1+.045*Math.sin(t*2+i);g.position.y+=reactionPulse(g,t,-1,1.4)*.28;});
  if(deer){deer.visible=!night;const q=deerPosition(t),n=deerPosition(t+.1);deer.position.set(q.x,gardenSurfaceHeight(q.x,q.z,p),q.z);deer.rotation.y=-Math.atan2(n.z-q.z,n.x-q.x)+reactionPulse(deer,t,-1,4)*.65;for(const {limb,side,x} of legs)limb.rotation.z=.17*Math.sin(t*1.9+side*Math.sign(x)*Math.PI*.5);}
 }
 update(0);return {root,counts,update};
}
