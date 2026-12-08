export function isRadianceHeader(bytes){
 const header=new TextDecoder().decode(new Uint8Array(bytes,0,Math.min(bytes.byteLength,128)));
 return /^#\?(RADIANCE|RGBE)(\r?\n)/.test(header);
}
export function normalizeSkyView(yaw,pitch,fov){
 const finite=(x,d)=>Number.isFinite(x)?x:d;
 return {yaw:((finite(yaw,0)%360)+360)%360,pitch:Math.max(-89,Math.min(89,finite(pitch,15))),fov:Math.max(25,Math.min(100,finite(fov,65)))};
}
