// Adapted from the Classic Garden's original chapter names; independent 3D presentation.
export const finaleChapters=Object.freeze({
 20:['Garden Awakening','Petals of curiosity','Growing connections','A moment of wonder','A garden in harmony'],
 40:['Harmony of Nature','Waves of light','Patterns in nature','A sky full of possibility','The quiet return'],
 60:['A Garden of Curiosity','The beauty of patterns','Constellation of insights','Every discovery matters','Thank you for exploring my world']
});
export function finaleState(event){
 if(!event?.kind?.startsWith('finale'))return null;
 const minute=Object.hasOwn(finaleChapters,event.minute)?Number(event.minute):60;
 const fraction=Math.max(0,Math.min(1,event.age/Math.max(1,event.duration)));
 const chapter=Math.min(4,Math.floor(fraction*5)),progress=fraction*5-chapter;
 return {minute,chapter,progress,fraction,title:minute===60?'Grand Finale':minute+'-minute finale',text:finaleChapters[minute][chapter]};
}
// Distinct trajectories for each nature event and each chapter of the performances.
export function eventParticle(kind,i,count,u,minute=60,chapter=0){
 const f=i/Math.max(1,count-1),a=i*2.399963,r=2+((i*37)%100)/100*8;
 let x,y,z,hue=null;
 switch(kind){
  case 'sunbeams':{const ray=i%5,d=(Math.floor(i/5)/Math.ceil(count/5));x=-8+d*12+ray*.9;y=9-d*8;z=-5+ray*2+Math.sin(u*6)*.45;break}
  case 'petals':{const fall=(f+u*.9)%1;x=-9+((i*31)%100)*.18+fall*2;y=.25+5*(1-fall);z=-5+((i*17)%100)*.12+Math.sin(a+u*8)*.35;break}
  case 'golden':{const b=a+u*3;x=Math.cos(b)*r;y=.15+((i*11)%100)*.022;z=Math.sin(b)*r;break}
  case 'birds':{const b=-8+u*16,row=Math.ceil(i/2);x=b-row*.16;y=6+Math.sin(u*6)*.6+row*.025;z=-5+(i%2?1:-1)*row*.25;break}
  case 'rainbow':{const band=i%5,b=Math.PI*Math.floor(i/5)/Math.max(1,Math.ceil(count/5)-1),radius=8+band*.13;x=Math.cos(b)*radius;y=Math.sin(b)*radius+.2;z=-7;hue=band*.145;break}
  case 'fireflies':{x=Math.cos(a+u*2)*r;y=.25+(i%7)*.15+.13*Math.sin(a+u*10);z=Math.sin(a+u*2)*r;break}
  case 'aurora':{x=-20+40*f;y=13+2.3*Math.sin(f*10+u*4)+(i%4)*.9;z=-25+2*Math.sin(f*7);hue=.36+.20*f;break}
  case 'stars':{x=-22+44*((i*31)%101)/100;y=7+18*((i*43)%101)/100;z=-27;break}
  case 'moonbeam':{const ray=i%5,d=Math.floor(i/5)/Math.ceil(count/5);x=9-d*10+ray*.6;y=13-d*12;z=-8+ray*.9;break}
  default:{
   const b=a+u*6,scale=minute===60?1.25:minute===40?1.05:.8;
   if(chapter===0){x=Math.cos(b)*r*scale;y=.3+f*4;z=Math.sin(b)*r*scale}
   else if(chapter===1){x=(f-.5)*20*scale;y=3+2*Math.sin(f*12+u*12);z=Math.cos(f*12+u*12)*3}
   else if(chapter===2){x=Math.cos(f*6.283*3+u*4)*(2+f*10)*scale;y=2+f*8;z=Math.sin(f*6.283*3+u*4)*(2+f*10)*scale}
   else if(chapter===3){x=(f-.5)*25*scale;y=5+5*Math.sin(Math.PI*f)+Math.sin(f*22+u*4);z=-10+2*Math.cos(f*12)}
   else{x=Math.cos(b)*r*scale*(1-u*.35);y=1+5*(1-f)+Math.sin(b)*.4;z=Math.sin(b)*r*scale*(1-u*.35)}
   hue=(minute===20?.08:minute===40?.34:.57)+.12*Math.sin(f*8+u*6);
  }
 }
 return {x,y,z,hue:hue===null?null:(hue%1+1)%1};
}
