// All launch coordinates are viewport CSS pixels, not meadow-local pixels.
const rnd=i=>{const n=Math.sin(i*132.63+2.6)*43758.54;return n-Math.floor(n)};
export const SEED_COUNT=18, SEED_MAX=36, SEED_LIFETIME=9600;
export function seedFlight(x,y,width,height,serial=0){
 if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return [];
 const direction=rnd(serial+22)<.5?-1:1;
 return Array.from({length:SEED_COUNT},(_,i)=>{
 const a=i*2.39996,spread=3+rnd(i+serial*19)*8;
 const drift=direction*(width*.16+width*.35*rnd(i+serial*31+8))+(rnd(i+7)-.5)*width*.23;
 const lift=Math.max(y+50,height*.62)+rnd(i+19)*height*.18;
 return {id:serial+'-'+i,x:x+Math.cos(a)*spread,y:y+Math.sin(a)*spread,dx:drift,dy:-lift,delay:i*22,duration:6100+Math.round(rnd(i+serial*13+44)*2800),rotation:direction*(60+rnd(i+45)*230),size:.65+rnd(i+32)*.65};
 });
}
// Plants occupy both side banks; reserve the centre path and the controls.
export function meadowWildflowers(count=216){const kinds=['daisy','white','yellow','pink','lavender','dandelion'];return Array.from({length:count},(_,i)=>{const side=i%2,j=Math.floor(i/2),cols=9,rows=Math.ceil(Math.ceil(count/2)/cols),col=j%cols,row=Math.floor(j/cols),depth=.09+.87*(row+.15+.7*rnd(i+88))/rows;const u=(col+.15+.7*rnd(i+17))/cols;const x=side?510+380*u:10+380*u;return {x,y:depth*280,scale:.46+depth*.49+rnd(i+8)*.34,kind:kinds[(Math.floor(col/2)+Math.floor(row/2)*2+Math.floor(rnd(i+41)*3))%kinds.length],tilt:(rnd(i+44)-.5)*26}})}

// Near-path flowers follow the real responsive paving geometry.
export function meadowBorderFlowers(g,count=72){const kinds=['daisy','white','yellow','pink','lavender','dandelion'];return Array.from({length:count},(_,i)=>{const side=i%2?1:-1,j=Math.floor(i/2),n=Math.ceil(count/2),t=.025+.95*(j+.2+.6*rnd(i+64))/n;const scale=.76+rnd(i+7)*.65,offset=5+rnd(i+23)*(i%6<2?9:Math.min(34,g.w*.055));return {x:g.center(t)+side*(g.half(t)+offset),y:t*g.end,scale,kind:kinds[(j+Math.floor(rnd(i+49)*3))%6],side,t,offset}})}
