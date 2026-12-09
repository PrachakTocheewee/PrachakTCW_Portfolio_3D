export function celestialEffectPosition(kind,celestial){
 if(kind!=='solar'&&kind!=='lunar')return null;
 const lunar=kind==='lunar',d=lunar?celestial?.lunar:celestial?.solar;
 const useCurrent=Number.isFinite(d?.az)&&Number.isFinite(d?.alt)&&d.alt>=0&&(lunar?celestial?.moonVisible:celestial?.sunVisible);
 return {az:useCurrent?d.az:0,alt:useCurrent?d.alt:38,simulation:!useCurrent};
}
