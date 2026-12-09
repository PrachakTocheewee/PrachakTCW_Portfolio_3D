// Shared flow and bed profile. Each tier starts exactly at the preceding outlet.
export function cascadeTiers(x,z){
 return [{x:x-1.1,y:1.86,z,w:1.88,drop:.57,run:.62},{x:x-.48,y:1.29,z,w:1.88,drop:.56,run:.58},{x:x+.10,y:.73,z,w:1.88,drop:.785,run:.64}];
}
export function cascadePoint(t,u,v){
 const edge=Math.sin(Math.PI*u),width=t.w*(.88+.12*edge);
 return [t.x+t.run*(.72*v+.28*v*v),t.y-t.drop*(.30*v+.70*v*v),t.z+(u-.5)*width];
}
// Invert the monotonically descending water route to find the rock face.
export function cliffFrontAt(y,tiers){
 const t=tiers.find(a=>y<=a.y&&y>=a.y-a.drop);
 if(!t)return y>tiers[0].y?tiers[0].x:tiers.at(-1).x+tiers.at(-1).run;
 const k=(t.y-y)/t.drop,v=(-.30+Math.sqrt(.09+2.8*k))/1.4;
 return cascadePoint(t,.5,v)[0];
}
export function cliffFacePoint(x,z,y,u,tiers){
 const edge=Math.abs(u*2-1);
 const shoulder=Math.pow(edge,3);
 const strata=Math.sin(y*15+Math.sin(u*11)*1.4);
 const texture=.045*strata+.035*Math.sin(u*31+y*8)+.025*Math.cos(u*59-y*17);
 // The wet central channel is recessed so the surface stays above the rock.
 const recess=.11+.08*(1-shoulder);
 return [cliffFrontAt(y,tiers)-recess+shoulder*(.21+texture)+texture*.25,y,z+(u-.5)*(3.5+.38*Math.sin(y*2.3)+.16*Math.cos(y*7))];
}
