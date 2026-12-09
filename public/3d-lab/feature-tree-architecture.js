// Species-specific tree architecture in normalized height units.
const configs={sakura:{trunk:.075,leaders:4,spread:.46,start:.24,end:.88,lean:.12},maple:{trunk:.065,leaders:3,spread:.45,start:.27,end:.86,lean:.09},ginkgo:{trunk:.060,leaders:1,spread:.23,start:.25,end:1.02,lean:.035}};
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function featureTreeArchitecture(kind,quality='Medium',random=Math.random){
 const c=configs[kind]||configs.maple,paths=[],tips=[];
 const az0=random()*Math.PI*2,dir=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 const stem=[0,0,0],fork=dir(az0,c.lean*.4,c.start),mainTip=dir(az0,c.lean,c.end);
 function path(points,r0,r1){paths.push({points,r0,r1});}
 path([stem,mix(stem,fork,.55),fork],c.trunk,c.trunk*.66);
 for(let i=0;i<6;i++){const a=az0+i*1.047;path([dir(a,.13,-.015),dir(a,.075,.025),dir(a,.025,.13)],.008,c.trunk*.44);}
 const branches=quality==='Low'?7:quality==='High'?15:11;
 for(let k=0;k<c.leaders;k++){
  const az=az0+k*2.399963,top=c.leaders===1?mainTip:dir(az,c.spread*(.26+.15*random()),c.end-(k%2)*.09);
  const middle=add(mix(fork,top,.5),dir(az,c.lean*.35,0));
  path([fork,middle,top],c.trunk*.60/Math.sqrt(c.leaders),.008);
  const n=Math.ceil(branches/c.leaders);
  for(let j=0;j<n;j++){
   const t=.16+.76*(j+.5)/n,a=az+j*2.399963+(random()-.5)*.5;
   const base=t<.5?mix(fork,middle,t*2):mix(middle,top,(t-.5)*2);
   const spread=c.spread*(kind==='ginkgo'?(1-.75*t):(.90-.42*t))*(.8+.4*random());
   const mid=add(base,dir(a,spread*.47,.035+.06*random()));
   const end=add(base,dir(a,spread,.10+.10*random()));
   path([base,mid,end],.023*(1-.48*t),.006);
   for(let q=0;q<4;q++){
    const at=mix(mid,end,.25+.20*q),angle=a+(q-1.5)*.62;
    const tip=add(at,dir(angle,.065+.055*random(),.045+.07*random()));
    path([at,mix(at,tip,.52),tip],.005,.0018);
    for(let r=0;r<3;r++){
     const start=mix(at,tip,.46+r*.23),u=angle+(r-1)*1.1;
     const finish=add(start,dir(u,.036+.026*random(),.028+.038*random()));
     path([start,finish],.0018,.0007);
     tips.push({point:finish,axis:u,spread:kind==='sakura'?.070:kind==='ginkgo'?.073:.086});
    }
   }
  }
 }
 return {paths,tips};
}
