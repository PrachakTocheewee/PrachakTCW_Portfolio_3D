// Lightweight Bangkok horizon estimates for decorative timing, not an observational ephemeris.
// Solar equation is the same low-precision J2000 model used by RealSky.
// Moon uses osculating mean elements and leading lunar longitude/latitude corrections.
const R=Math.PI/180,D=180/Math.PI,mod=(n,d=360)=>(n%d+d)%d,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),atan=(y,x)=>Math.atan2(y,x)*D;
const site={lat:13.7563,lon:100.5018};
export function altAz(ra,dec,date){const d=date.getTime()/86400000+2440587.5-2451545,T=d/36525,lst=mod(280.46061837+360.98564736629*d+.000387933*T*T-T*T*T/38710000+site.lon),H=lst-ra,L=site.lat;return {alt:Math.asin(sin(dec)*sin(L)+cos(dec)*cos(L)*cos(H))*D,az:mod(atan(-sin(H)*cos(dec),sin(dec)*cos(L)-cos(dec)*sin(L)*cos(H)))}}
function equatorial(lon,lat,ob){return {ra:mod(atan(sin(lon)*cos(ob)-Math.tan(lat*R)*sin(ob),cos(lon))),dec:Math.asin(sin(lat)*cos(ob)+cos(lat)*sin(ob)*sin(lon))*D}}
export function sunPosition(date){const d=date.getTime()/86400000+2440587.5-2451545,g=mod(357.529+.98560028*d),q=mod(280.459+.98564736*d),L=q+1.915*sin(g)+.020*sin(2*g),e=equatorial(L,0,23.439-.00000036*d);return altAz(e.ra,e.dec,date)}
export function moonPosition(date){const d=date.getTime()/86400000+2440587.5-2451543.5,N=mod(125.1228-.0529538083*d),i=5.1454,w=mod(318.0634+.1643573223*d),M=mod(115.3654+13.0649929509*d),e=.0549;let E=M;for(let k=0;k<5;k++)E-=((E*R-e*sin(E)-M*R)/(1-e*cos(E)))*D;const x=cos(E)-e,y=Math.sqrt(1-e*e)*sin(E),v=atan(y,x),u=v+w;let lon=mod(atan(sin(N)*cos(u)+cos(N)*sin(u)*cos(i),cos(N)*cos(u)-sin(N)*sin(u)*cos(i))),lat=Math.asin(sin(u)*sin(i))*D;const Ms=mod(356.0470+.9856002585*d),Ls=mod(282.9404+.0000470935*d+Ms),Lm=mod(N+w+M),elong=mod(Lm-Ls),F=mod(Lm-N);lon+=-1.274*sin(M-2*elong)+.658*sin(2*elong)-.186*sin(Ms)-.059*sin(2*M-2*elong)-.057*sin(M-2*elong+Ms)+.053*sin(M+2*elong)+.046*sin(2*elong-Ms)+.041*sin(M-Ms)-.035*sin(elong)-.031*sin(M+Ms)-.015*sin(2*F-2*elong)+.011*sin(M-4*elong);lat+=-.173*sin(F-2*elong)-.055*sin(M-F-2*elong)-.046*sin(M+F-2*elong)+.033*sin(F+2*elong)+.017*sin(2*M+F);const p=equatorial(lon,lat,23.4393-3.563e-7*d);return altAz(p.ra,p.dec,date)}
export function skyPhase(date=new Date()){const a=sunPosition(date).alt;if(a<-.833)return 'night';if(a>=12)return 'daylight';return sunPosition(new Date(date.getTime()+600000)).alt>a?'sunrise':'golden'}

// North is -Z, east is +X. The horizon model is approximate, not a precision ephemeris.
export function direction({alt,az}){const a=alt*R,b=az*R;return [Math.cos(a)*Math.sin(b),Math.sin(a),-Math.cos(a)*Math.cos(b)]}
export function skyState(date,override=null){
 if(!(date instanceof Date)||!Number.isFinite(date.getTime()))throw new TypeError('Valid date required');
 const solar=sunPosition(date),lunar=moonPosition(date);
 const night=override??solar.alt<-.833;
 return {night,solar,lunar,sunVisible:!night&&solar.alt>=0,moonVisible:night&&lunar.alt>=0,manual:override!==null};
}
