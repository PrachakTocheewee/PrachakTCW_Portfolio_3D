// Perspective projection of fixed horizontal sky coordinates into a rotatable camera.
// Azimuth: north=0, east=90; altitude: degrees above horizon; FOV: vertical.
export function wrapYaw(yaw){return ((yaw%360)+360)%360}
export function normalizeCamera(yaw=0,pitch=0,fov=75){return {yaw:wrapYaw(Number.isFinite(yaw)?yaw:0),pitch:Math.max(-90,Math.min(90,Number.isFinite(pitch)?pitch:0)),fov:Math.max(25,Math.min(110,Number.isFinite(fov)?fov:75))}}
export function horizontalVector(az,alt){const a=az*Math.PI/180,h=alt*Math.PI/180;return [Math.cos(h)*Math.sin(a),Math.sin(h),Math.cos(h)*Math.cos(a)]}
export function projectHorizontal(az,alt,camera,width,height){if(![az,alt,width,height].every(Number.isFinite)||width<=0||height<=0)return null;const c=normalizeCamera(camera?.yaw,camera?.pitch,camera?.fov),r=c.yaw*Math.PI/180,p=c.pitch*Math.PI/180,[x,y,z]=horizontalVector(az,alt);const right=x*Math.cos(r)-z*Math.sin(r),forward=x*Math.sin(r)+z*Math.cos(r),up=y*Math.cos(p)-forward*Math.sin(p),depth=y*Math.sin(p)+forward*Math.cos(p);if(depth<=1e-6)return null;const focal=height/(2*Math.tan(c.fov*Math.PI/360)),sx=width/2+focal*right/depth,sy=height/2-focal*up/depth;return {x:sx,y:sy,depth,inView:sx>=0&&sx<=width&&sy>=0&&sy<=height}}
export function dragCamera(camera,dx,dy,height){const c=normalizeCamera(camera?.yaw,camera?.pitch,camera?.fov);if(![dx,dy,height].every(Number.isFinite)||height<=0)return c;const scale=c.fov/height;return normalizeCamera(c.yaw-dx*scale,c.pitch+dy*scale,c.fov)}

// Perspective-correct pinch: spreading fingers narrows the vertical field of view.
export function pinchCamera(camera,before,after){const c=normalizeCamera(camera?.yaw,camera?.pitch,camera?.fov);if(![before,after].every(Number.isFinite)||before<=5||after<=5)return c;const fov=2*Math.atan(Math.tan(c.fov*Math.PI/360)*before/after)*180/Math.PI;return normalizeCamera(c.yaw,c.pitch,fov)}
