export const seasonOptions=Object.freeze({
 spring:{label:'Spring',description:'Sakura petals',color:0xffc1d5,shape:0,speed:.65},
 summer:{label:'Summer',description:'Golden pollen',color:0xffd77d,shape:1,speed:.3},
 rain:{label:'Rainy',description:'Rainfall',color:0xb7d7ed,shape:2,speed:6},
 autumn:{label:'Autumn',description:'Maple leaves',color:0xe9a266,shape:3,speed:.9},
 winter:{label:'Winter',description:'Cool-season sparkles (artistic)',color:0xe1efff,shape:1,speed:.35}
});
const monthFormatter=new Intl.DateTimeFormat('en',{timeZone:'Asia/Bangkok',month:'numeric'});
export function seasonFor(date,mode='auto'){
 if(!(date instanceof Date)||!Number.isFinite(date.getTime()))throw new TypeError('Valid date required');
 if(Object.hasOwn(seasonOptions,mode))return mode;
 const m=Number(monthFormatter.format(date));return m>=3&&m<=5?'summer':m>=6&&m<=10?'rain':'winter';
}
