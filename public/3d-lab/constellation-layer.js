import * as T from 'three';
import {constellationGroups} from './constellation-catalog.js';
import {constellationPositions,constellationCenter} from './constellation-positions.js';
export function createConstellationLayer(scene,invalidate){
 const $=id=>document.getElementById(id),host=new T.Group();host.name='Selected astronomical constellations';scene.add(host);host.visible=false;
 const maxStars=constellationGroups.reduce((n,g)=>n+g[1].length,0),maxEdges=constellationGroups.reduce((n,g)=>n+g[2].length,0);
 function makeGeometry(max){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage));geo.setDrawRange(0,0);return geo}
 const pointsGeo=makeGeometry(maxStars),lineGeo=makeGeometry(maxEdges*2);
 const pointMat=new T.PointsMaterial({size:3.5,sizeAttenuation:false,color:0xffedc4,depthWrite:false,fog:false,toneMapped:false});
 const lineMat=new T.LineBasicMaterial({color:0x97c1df,transparent:true,opacity:.58,depthWrite:false,fog:false,toneMapped:false});
 const points=new T.Points(pointsGeo,pointMat),lines=new T.LineSegments(lineGeo,lineMat);points.frustumCulled=lines.frustumCulled=false;host.add(points,lines);
 let groups=[],selected='',enabled=false,lastKey='';
 const select=$('sky-constellation');for(const [name] of constellationGroups){const o=document.createElement('option');o.value=name;o.textContent=name;select.append(o)}
 function refresh(){
  let p=0,l=0;const pa=pointsGeo.attributes.position,la=lineGeo.attributes.position;
  for(const g of groups){if(selected&&g.name!==selected)continue;for(const point of g.points){if(point.visible){pa.setXYZ(p++,point.v[0]*65,point.v[1]*65,point.v[2]*65);}}
   for(const edge of g.edges)for(const index of edge){const v=g.points[index].v;la.setXYZ(l++,v[0]*65,v[1]*65,v[2]*65)}
  }
  pa.needsUpdate=la.needsUpdate=true;pointsGeo.setDrawRange(0,p);lineGeo.setDrawRange(0,l);lines.visible=$('sky-lines').checked;
  host.visible=enabled&&p>0;$('sky-constellation-status').textContent=p?p+' selected bright stars above the horizon':'No selected stars visible in this mode/time';
  $('viewport').dataset.catalogStars=String(p);invalidate();
 }
 function setDate(date,state){const key=[Math.floor(date.getTime()/60000),state.night,state.moonVisible].join('|');if(key===lastKey)return;lastKey=key;groups=constellationPositions(date,state);refresh()}
 function setEnabled(on){enabled=on;refresh()}
 function choose(name){selected=name;refresh();return constellationCenter(groups.find(x=>x.name===name))}
 function center(camera){host.position.copy(camera.position)}
 function dispose(){host.removeFromParent();pointsGeo.dispose();lineGeo.dispose();pointMat.dispose();lineMat.dispose()}
 $('sky-lines').onchange=refresh;
 return {host,setDate,setEnabled,choose,center,dispose};
}
