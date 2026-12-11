import * as T from 'three';
import {seasonOptions} from './season-state.js';
// One bounded point cloud. The garden geometry and approved models stay unchanged.
export function createSeasonParticles(scene){
 const max=220,positions=new Float32Array(max*3),seeds=new Float32Array(max);
 let seed=8531;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<max;i++){positions[i*3]=(rand()-.5)*27;positions[i*3+1]=rand()*12;positions[i*3+2]=(rand()-.5)*24;seeds[i]=rand();}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('seed',new T.BufferAttribute(seeds,1));
 const uniforms={clock:{value:0},tint:{value:new T.Color(0xe1efff)},shape:{value:1},speed:{value:.35},night:{value:0}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`attribute float seed;uniform float clock,speed,shape;varying float vSeed,vFade;void main(){vSeed=seed;vec3 p=position;float fall=speed*mix(.65,1.35,seed);p.y=mod(p.y-clock*fall,12.);float gust=sin(clock*.37+p.z*.22);p.x+=sin(clock*.5+seed*31.+p.y*.4)*(shape==2.?0.15:0.9)+gust*(shape==2.?0.25:0.65);p.z+=cos(clock*.41+seed*19.)*(shape==2.?0.08:0.45);vFade=smoothstep(0.,.65,p.y)*(1.-smoothstep(11.35,12.,p.y));vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((shape==2.?180.:120.)/max(1.,-mv.z),2.,14.);}`,
 fragmentShader:`uniform vec3 tint;uniform float shape,clock,night;varying float vSeed,vFade;void main(){vec2 q=gl_PointCoord-.5;float a=0.;if(shape==2.){a=(1.-smoothstep(.035,.12,abs(q.x+q.y*.15)))*(1.-smoothstep(.32,.49,abs(q.y)));}else if(shape==1.){a=(1.-smoothstep(.08,.48,length(q)))*(.55+.45*sin(clock*1.6+vSeed*30.));}else{float r=clock*(.35+vSeed*.45)+vSeed*6.283;vec2 z=mat2(cos(r),-sin(r),sin(r),cos(r))*q;float tilt=.38+.62*abs(cos(clock*(.8+vSeed)+vSeed*31.));z.x/=tilt;float taper=mix(.65,1.15,smoothstep(-.35,.25,z.y));float edge=length(vec2(z.x/taper,z.y*.98));a=(1.-smoothstep(.36,.48,edge))*(.65+.35*tilt);}gl_FragColor=vec4(tint,a*vFade*mix(.65,.9,night)); #include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 // Three shader include directives must start on their own line.
 material.fragmentShader=material.fragmentShader.replace('; #include',';\n#include');
 const cloud=new T.Points(geometry,material);cloud.frustumCulled=false;cloud.name='Seasonal atmosphere particles';scene.add(cloud);
 let quality='Medium',season='winter';
 function sync(){const count=quality==='Low'?0:season==='rain'?(quality==='High'?220:100):(quality==='High'?70:30);geometry.setDrawRange(0,count);cloud.visible=count>0;}
 function setSeason(s){if(!Object.hasOwn(seasonOptions,s))return;season=s;const p=seasonOptions[s];uniforms.tint.value.set(p.color);uniforms.shape.value=p.shape;uniforms.speed.value=p.speed;sync();}
 function setQuality(q){quality=q;sync();}
 function update(t,n){uniforms.clock.value=t;uniforms.night.value=n?1:0;}
 function dispose(){cloud.removeFromParent();geometry.dispose();material.dispose();}
 sync();return {setSeason,setQuality,update,dispose};
}
