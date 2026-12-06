export function pathGeometry(width,height){const w=Math.max(1,width),h=Math.max(1,height),end=Math.max(h*.7,h-66),start=w*72/860,mid=start*1.16,center=t=>w/2+Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI)*Math.min(22,w*.027),half=t=>(start+(mid-start)*Math.sin(t*Math.PI/2))/2;return {w,h,end,start,mid,center,half}}
export function stoneRows(width,height){const g=pathGeometry(width,height),rows=[],n=Math.max(1,Math.ceil(g.end/Math.max(11,Math.min(32,g.start*.19))));for(let i=0;i<n;i++){const t=(i+.5)/n,cy=t*g.end,half=g.half(t)-2,cellH=g.end/n;const split=Math.sin(i*2.39)*half*.36;for(let j=0;j<2;j++){const a=j===0?-half:split,b=j===0?split:half;rows.push({x:g.center(t)+a+1,y:cy-cellH/2+1,width:Math.max(1,b-a-2),height:Math.max(1,cellH-2),shade:(i*3+j*2)%5,rotate:Math.sin(i*3.1+j)*3})}}return rows}

// Rounded, individually shaped flagstones, confined to the original cell bounds.
export function flagstoneOutline(w,h,seed=0){
 const a=(n)=>.11+.13*(.5+.5*Math.sin(seed*2.37+n*3.71)), x=w,y=h;
 const l=a(1)*x,r=a(2)*x,t=a(3)*y,b=a(4)*y;
 return `M${l} 0 Q${x*.48} ${y*a(5)*.2} ${x-r} 0 Q${x} 0 ${x} ${t} L${x*(1-a(6)*.1)} ${y-b} Q${x} ${y} ${x-r} ${y} L${l} ${y*(1-a(7)*.12)} Q0 ${y} 0 ${y-b} L${x*a(8)*.08} ${t} Q0 0 ${l} 0Z`;
}
