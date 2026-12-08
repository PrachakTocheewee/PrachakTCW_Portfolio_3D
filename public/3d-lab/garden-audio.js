import {audioProfile,shouldPlaySound} from './garden-extras-state.js';
// Original synthesized natural ambience; no third-party recordings or music.
export function createGardenAudio(){
 const $=id=>document.getElementById(id);
 let context=null,master=null,channels=null,enabled=false,playing=true,season='winter',night=false,volume=.35,timer=null,busy=false,disposed=false;
 const C=window.AudioContext||window.webkitAudioContext;
 function status(message){$('audio-toggle').textContent=enabled?'Mute ambience':'Enable ambience';$('audio-toggle').setAttribute('aria-pressed',String(enabled));$('audio-status').textContent=message;}
 function init(){
  context=new C();master=context.createGain();master.gain.value=0;master.connect(context.destination);
  const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate),data=noise.getChannelData(0);
  let brown=0,seed=84331;
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const w=seed/4294967296*2-1;brown=(brown+.035*w)/1.035;data[i]=w*.22+brown*3;}
  channels={};
  for(const [key,type,freq,q] of [['water','bandpass',780,.6],['wind','lowpass',320,.5],['rain','highpass',1450,.5]]){
   const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
   src.buffer=noise;src.loop=true;filter.type=type;filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=0;src.connect(filter).connect(gain).connect(master);src.start();channels[key]=gain;
  }
 }
 function sync(){
  if(!context||disposed)return;
  const live=shouldPlaySound({enabled,visible:!document.hidden,playing}),p=audioProfile(season,night),now=context.currentTime;
  master.gain.setTargetAtTime(live?volume:0,now,.12);
  for(const key of ['water','wind','rain'])channels[key].gain.setTargetAtTime(p[key],now,.25);
  if(live){if(!timer)timer=setInterval(chirp,2600)}else if(timer){clearInterval(timer);timer=null;}
  status(enabled?(live?'Ambience on':'Ambience paused'):'Ambience muted');
 }
 function chirp(){
  if(!context||context.state!=='running'||!shouldPlaySound({enabled,visible:!document.hidden,playing}))return;
  const profile=audioProfile(season,night);if(profile.chirp==='.quiet'&&Math.random()<.7)return;
  const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain(),f=night?2900+Math.random()*500:1450+Math.random()*550;
  osc.type='sine';osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(f*1.18,now+.06);osc.frequency.exponentialRampToValueAtTime(f*.84,now+.16);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(night?.012:.022,now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+.19);osc.connect(gain).connect(master);osc.start(now);osc.stop(now+.2);
 }
 $('audio-toggle').onclick=async()=>{
  if(disposed||busy)return;
  if(enabled){enabled=false;sync();return}
  busy=true;
  try{if(!C)throw Error('Web Audio unavailable');if(!context)init();await context.resume();if(disposed)return;enabled=true;sync();}
  catch(e){enabled=false;status('Sound unavailable on this device');}finally{busy=false;}
 };
 $('audio-volume').oninput=e=>{volume=Math.max(0,Math.min(1,Number(e.target.value)/100));sync()};
 document.addEventListener('visibilitychange',sync);
 function setEnvironment(s,n,p){if(season===s&&night===n&&playing===p)return;season=s;night=n;playing=p;sync();}
 function dispose(){disposed=true;enabled=false;clearInterval(timer);timer=null;document.removeEventListener('visibilitychange',sync);if(context){context.close().catch(()=>{});context=null}}
 status('Ambience muted');return {setEnvironment,dispose};
}
