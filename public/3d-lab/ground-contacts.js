import * as T from 'three';
import {contactVertex} from './ground-contact-profile.js';
export function contactGeometry(points,heightAt,pond,quality){
 const pos=[],uv=[],alpha=[],index=[],n=quality==='High'?6:4;
 for(const p of points){
  if(![p.x,p.z,p.rx,p.rz].every(Number.isFinite)||p.rx<=0||p.rz<=0)continue;
  const base=pos.length/3;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const v=contactVertex(p,i/n,j/n,heightAt,pond);
   pos.push(...v.position);uv.push(...v.uv);alpha.push(v.opacity);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const a=base+j*(n+1)+i,b=a+n+1;index.push(a,b,a+1,a+1,b,b+1);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('contactAlpha',new T.Float32BufferAttribute(alpha,1));g.setIndex(index);g.computeBoundingSphere();return g;
}
export function collectGroundContacts(world,quality){
 const result=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),e=new T.Euler();
 world.updateMatrixWorld(true);
 world.traverse(o=>{
  if(!o.isInstancedMesh)return;
  const shore=o.name.startsWith('Weathered shore stones'),path=o.name.startsWith('Worn slate path'),trunk=o.name==='Woodland · tapered trunks and branches';
  if(!shore&&!path&&!trunk)return;
  for(let i=0;i<o.count;i++){
   if(path&&quality==='Medium'&&i%2)continue;
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);m.decompose(p,q,s);e.setFromQuaternion(q,'YXZ');
   if(trunk){if(s.y<1.8||p.y>5||Math.abs(e.x)>.28||Math.abs(e.z)>.28)continue;
    const bottom=new T.Vector3(0,-.5,0).applyMatrix4(m);result.push({x:bottom.x,z:bottom.z,rx:Math.max(.25,s.x*2.8),rz:Math.max(.25,s.z*2.8),opacity:.85});
   }else result.push({x:p.x,z:p.z,rx:s.x*(shore?1.5:1.25),rz:s.z*(shore?1.5:1.25),rotation:e.y,opacity:shore?.8:.57});
  }
 });
 return result.slice(0,quality==='High'?750:380);
}
