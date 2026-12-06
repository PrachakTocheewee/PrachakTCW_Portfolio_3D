import * as T from 'three';
// Layered cascades, foamy impact and ripples, using the same pond coordinate system.
// No external assets, no ray-traced claims. Caller owns and disposes group resources.
export function buildCascade(parent,x,z,quality,stone){
 const group=new T.Group();group.name='Tiered natural cascade';parent.add(group);
 const count=quality==='Low'?95:quality==='High'?420:220;
 let seed=7301;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rockGeo=new T.IcosahedronGeometry(1,2);
 const rock=(px,py,pz,sx,sy,sz)=>{const m=new T.Mesh(rockGeo,stone);m.position.set(px,py,pz);m.scale.set(sx,sy,sz);m.rotation.y=rnd()*6.28;m.castShadow=true;m.receiveShadow=true;group.add(m)};
 const tiers=[{x:x-1.10,y:1.86,z:z-.08,w:2.05,drop:.57,run:.62},{x:x-.48,y:1.29,z:z,w:1.85,drop:.56,run:.58},{x:x+.10,y:.73,z:z+.03,w:1.65,drop:.78,run:.64}];
 for(const t of tiers){rock(t.x-.22,t.y-.35,t.z,.66,.46,t.w*.5);for(const side of [-1,1])rock(t.x-.11,t.y-.22,t.z+side*t.w*.57,.55+rnd()*.18,.4+rnd()*.18,.38+rnd()*.22)}
 const time={value:0},waterMat=new T.MeshPhysicalMaterial({color:0xcbe5e0,roughness:.26,metalness:0,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false});
 waterMat.onBeforeCompile=shader=>{shader.uniforms.flowTime=time;shader.vertexShader='varying vec2 flowUV;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflowUV=uv;');shader.fragmentShader='varying vec2 flowUV; uniform float flowTime;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float f=sin(flowUV.x*116.0+sin(flowUV.y*14.0-flowTime*8.0)*1.5);
 float detail=sin(flowUV.x*233.0+flowUV.y*19.0-flowTime*16.0);
 float streak=smoothstep(.28,.95,f*.72+detail*.28);
 diffuseColor.rgb=mix(diffuseColor.rgb*.70,vec3(.92,.97,.96),streak*.78);
 diffuseColor.a*=.68+.32*streak;`)};
 const surfaces=[];for(const t of tiers){const g=new T.PlaneGeometry(1,1,32,18),a=g.attributes.position,uv=g.attributes.uv;const mesh=new T.Mesh(g,waterMat);mesh.frustumCulled=false;mesh.renderOrder=5;group.add(mesh);surfaces.push({g,a,uv,t})}
 const foamGeo=new T.BufferGeometry(),positions=new Float32Array(count*3),foamData=Array.from({length:count},()=>[rnd(),rnd(),rnd(),rnd()]);foamGeo.setAttribute('position',new T.BufferAttribute(positions,3));const foam=new T.Points(foamGeo,new T.PointsMaterial({color:0xe0f4ee,size:.045,transparent:true,opacity:.63,depthWrite:false}));foam.frustumCulled=false;foam.renderOrder=6;group.add(foam);
 const rings=[];for(let i=0;i<4;i++){const mat=new T.MeshBasicMaterial({color:0xd6ece8,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false});const m=new T.Mesh(new T.RingGeometry(.94,1,64),mat);m.rotation.x=-Math.PI/2;m.position.set(x+.89,-.045,z+.04);m.renderOrder=6;group.add(m);rings.push(m)}
 function update(t){time.value=t;for(const {g,a,uv,t:stage} of surfaces){for(let i=0;i<a.count;i++){const u=uv.getX(i),v=1-uv.getY(i);a.setXYZ(i,stage.x+stage.run*v,stage.y-stage.drop*v*v+.016*Math.sin(u*34+v*14-t*8),stage.z+(u-.5)*stage.w*(.90+.10*v)+.025*Math.sin(v*9+u*21-t*7))}a.needsUpdate=true;g.computeVertexNormals()}
 foamData.forEach(([u,v,w,q],i)=>{const f=(u+t*(.45+.35*q))%1;const stage=tiers[i%3];positions[i*3]=stage.x+stage.run+f*.58;positions[i*3+1]=Math.max(-.025,stage.y-stage.drop)+Math.sin(f*Math.PI)*(.06+.22*v);positions[i*3+2]=stage.z+(w-.5)*stage.w*(1+.24*f)});foamGeo.attributes.position.needsUpdate=true;
 rings.forEach((m,i)=>{const f=(t*.32+i*.25)%1;m.scale.setScalar(.17+f*1.5);m.material.opacity=.14*(1-f)*(1-f)})}
 update(0);return {group,update};
}
