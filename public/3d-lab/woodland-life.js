import * as T from 'three';
// Original procedural wildlife; no downloaded assets. Local +X points forward.
export function buildWoodlandLife(parent,p,quality){
 const root=new T.Group();root.name='Forest wildlife';parent.add(root);
 const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.83});
 const sphere=new T.SphereGeometry(1,12,8);
 const part=(g,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
 const wingGeo=new T.BufferGeometry();wingGeo.setAttribute('position',new T.Float32BufferAttribute([.05,0,0,-.25,0,.12,-.35,.03,.65,-.12,.01,1,.12,0,.72,.21,0,.20],3));wingGeo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);wingGeo.computeVertexNormals();
 const birds=[],insects=[],animals=[];const birdCount=quality==='Low'?3:quality==='High'?8:5;
 const palettes=[0x596673,0x8d674b,0x3d5260,0x6a7546];
 for(let i=0;i<birdCount;i++){
  const g=new T.Group();g.name='Woodland bird';root.add(g);const body=mat(palettes[i%4]),feather=new T.MeshStandardMaterial({color:palettes[i%4],side:T.DoubleSide,roughness:.9}),belly=mat(0xc2b5a0);
  part(g,sphere,body,0,0,0,.20,.09,.09);part(g,sphere,belly,.035,-.038,0,.13,.056,.075);part(g,sphere,body,.16,.055,0,.084,.075,.07);
  const beak=part(g,new T.ConeGeometry(.023,.10,8),mat(0x987448),.255,.048,0);beak.rotation.z=-Math.PI/2;
  const wings=[];for(const sign of [-1,1]){const pivot=new T.Group();pivot.position.z=sign*.055;g.add(pivot);const w=part(pivot,wingGeo,feather,0,0,0,.45,.45,sign*.45);wings.push({pivot,sign})}
  part(g,sphere,body,-.23,-.012,0,.13,.025,.07);birds.push({g,wings,phase:i*2.399});
 }
 const count=quality==='Low'?8:quality==='High'?24:15;
 const wingShape=new T.Shape();wingShape.moveTo(0,0);wingShape.bezierCurveTo(.02,.23,.29,.32,.31,.11);wingShape.bezierCurveTo(.28,-.03,.13,-.16,0,0);const butterflyGeo=new T.ShapeGeometry(wingShape,8);butterflyGeo.rotateX(-Math.PI/2);
 for(let i=0;i<count;i++){const dragon=i%4===0,g=new T.Group();g.name=dragon?'Dragonfly':'Butterfly';root.add(g);const body=mat(dragon?0x284f43:0x33291c),wm=new T.MeshStandardMaterial({color:dragon?0xc2e3dd:[0xf1bb61,0xece4bd,0x92a4e1,0xd6906b][i%4],side:T.DoubleSide,transparent:dragon,opacity:dragon?.69:1,roughness:.65});
 part(g,sphere,body,0,0,0,dragon?.17:.075,.016,.017);const wings=[];for(const sign of [-1,1]){const pivot=new T.Group();g.add(pivot);const m=part(pivot,butterflyGeo,wm,0,0,0,dragon?.65:.48,1,sign*(dragon?1.05:.62));wings.push({pivot,sign})}insects.push({g,wings,dragon,phase:i*2.399})}
 const animalCount=quality==='Low'?1:3;for(let i=0;i<animalCount;i++){const g=new T.Group();root.add(g);const squirrel=i===1,m=mat(squirrel?0x89613b:0x9d9380),light=mat(0xc9c2ae);g.name=squirrel?'Woodland squirrel':'Woodland rabbit';
 part(g,sphere,m,0,.16,0,.25,.17,.13);part(g,sphere,m,.19,.25,0,.12,.11,.10);for(const side of [-1,1]){const ear=part(g,sphere,m,.17,.39,side*.048,.043,squirrel?.09:.17,.033);ear.rotation.z=.12;part(g,sphere,light,.18,.39,side*.049,.018,squirrel?.055:.12,.023);part(g,sphere,m,-.11,.075,side*.12,.12,.05,.075)}
 const tail=part(g,sphere,m,-.26,.20,0,squirrel?.19:.085,squirrel?.25:.085,squirrel?.12:.085);tail.rotation.z=-.65;animals.push({g,phase:i*2.3})}
 const glowCount=quality==='Low'?16:quality==='High'?65:34;const data=new Float32Array(glowCount*3),sizes=new Float32Array(glowCount),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(data,3));fg.setAttribute('spark',new T.BufferAttribute(sizes,1));const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'attribute float spark;varying float vSpark;void main(){vSpark=spark;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(100./max(1.,-mv.z),2.,12.);}',fragmentShader:'varying float vSpark;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(0.88,1.,.46,(1.-smoothstep(0.,1.,r))*vSpark);}'});
 const fireflies=new T.Points(fg,fm);fireflies.frustumCulled=false;root.add(fireflies);
 function update(t,night){
  birds.forEach(({g,wings,phase},i)=>{g.visible=!night;const a=t*.13+phase,x=Math.cos(a)*(11+i*.6),z=Math.sin(a)*(9+i*.4);g.position.set(x,5.8+i*.21+Math.sin(a*2)*.62,z);g.rotation.y=-Math.atan2(Math.cos(a)*(9+i*.4),-Math.sin(a)*(11+i*.6));wings.forEach(({pivot,sign})=>pivot.rotation.x=sign*Math.sin(t*10+phase)*.63)});
  insects.forEach(({g,wings,dragon,phase},i)=>{g.visible=!night;const a=t*(dragon?.65:.26)+phase,rx=p[2]+(dragon?-.12:2.15),rz=p[3]+(dragon?-.08:2.0);g.position.set(p[0]+Math.cos(a)*rx,.42+i%4*.17+Math.sin(a*3+phase)*.22,p[1]+Math.sin(a)*rz);g.rotation.y=-Math.atan2(Math.cos(a)*rz,-Math.sin(a)*rx);wings.forEach(({pivot,sign})=>pivot.rotation.x=sign*Math.sin(t*(dragon?36:13)+phase)*.92)});
  animals.forEach(({g,phase},i)=>{g.visible=!night;const a=t*.045+phase,rx=11.5,rz=9.5;g.position.set(Math.cos(a)*rx,.05+Math.max(0,Math.sin(t*5+phase))*.035,Math.sin(a)*rz);g.rotation.y=-Math.atan2(Math.cos(a)*rz,-Math.sin(a)*rx)});
  fireflies.visible=night;for(let i=0;i<glowCount;i++){const a=i*2.399963+t*.035,rx=p[2]+1.2+(i%7)*.30,rz=p[3]+1.1+(i%5)*.45;data[i*3]=p[0]+Math.cos(a)*rx+Math.sin(t*.3+i)*.55;data[i*3+1]=.45+(i%9)*.17+Math.sin(t*.5+i)*.15;data[i*3+2]=p[1]+Math.sin(a)*rz;sizes[i]=.15+.75*Math.pow(.5+.5*Math.sin(t*1.2+i*1.7),3)}fg.attributes.position.needsUpdate=true;fg.attributes.spark.needsUpdate=true;
 }
 update(0,false);return {root,update};
}
