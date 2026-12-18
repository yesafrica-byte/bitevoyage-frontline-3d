(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FrontlineAudio=api})(globalThis,function(){
'use strict';
// Original procedural synthesizer: no downloaded audio, music samples, or external requests.
const THEMES={
 ridge:{notes:[48,55,60,62,55,53,50,55],beat:.92,filter:640,wind:.010},
 dune:{notes:[45,52,53,57,60,57,53,52],beat:1.03,filter:450,wind:.013},
 metro:{notes:[43,55,50,58,55,50,46,55],beat:.74,filter:330,wind:.008},
 frost:{notes:[50,57,62,65,62,57,53,57],beat:1.13,filter:1050,wind:.011},
 night:{notes:[40,52,47,55,52,47,43,47],beat:1.18,filter:260,wind:.007}
};
const hz=n=>440*Math.pow(2,(n-69)/12);
function create(env=globalThis){
 let ctx=null,master=null,musicBus=null,ambBus=null,ambient=null,noise=null,active=false,muted=false,music=true,wind=true,key='ridge',next=0,index=0,stopped=false,step=0;
 const ramp=(node,v,t=.08)=>{if(!node||!ctx)return;const p=node.gain,now=ctx.currentTime;p.cancelScheduledValues(now);p.setTargetAtTime(v,now,t)};
 function unlock(){try{if(!ctx){const C=env.AudioContext||env.webkitAudioContext;if(!C)return false;ctx=new C();master=ctx.createGain();master.gain.value=muted?0:.56;master.connect(ctx.destination);musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(master);ambBus=ctx.createGain();ambBus.gain.value=0;ambBus.connect(master)}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}}
 function getNoise(){if(noise)return noise;const size=Math.min(ctx.sampleRate*2,96000);noise=ctx.createBuffer(1,size,ctx.sampleRate);const a=noise.getChannelData(0);let seed=61731,prev=0;for(let i=0;i<size;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;prev=.92*prev+.08*(seed/4294967296*2-1);a[i]=prev};return noise}
 function stopAmbient(){if(ambient){try{ambient.src.stop();ambient.src.disconnect();ambient.filter.disconnect()}catch{}ambient=null}}
 function updateAmbient(){if(!ctx)return;const t=THEMES[key];if(active&&!muted&&wind&&!ambient){try{let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=getNoise();src.loop=true;filter.type='lowpass';filter.frequency.value=t.filter;src.connect(filter);filter.connect(ambBus);src.start();ambient={src,filter}}catch{}}
 if(ambient)ambient.filter.frequency.setTargetAtTime(t.filter,ctx.currentTime,.2);
 ramp(ambBus,active&&!muted&&wind?t.wind*4:0);if(!active||muted||!wind)stopAmbient()}
 function configure(o={}){if(o.map&&THEMES[o.map]&&key!==o.map){key=o.map;index=0;next=0;}if(typeof o.muted==='boolean')muted=o.muted;if(typeof o.music==='boolean')music=o.music;if(typeof o.wind==='boolean')wind=o.wind;
  if(typeof o.active==='boolean'&&active!==o.active){active=o.active;next=0;index=0}if(!ctx)return;ramp(master,muted?0:.56);ramp(musicBus,active&&!muted&&music?.55:0);updateAmbient()}
 function tone(freq,at,dur,amp,type,bus,end=freq){if(!ctx||!bus)return;let osc=ctx.createOscillator(),g=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+dur);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(amp,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+dur);osc.connect(g);g.connect(bus);osc.start(at);osc.stop(at+dur+.02);osc.onended=()=>{try{osc.disconnect();g.disconnect()}catch{}}}
 function effect(type,weapon=0){if(muted||!ctx||ctx.state==='closed')return;try{const now=ctx.currentTime;if(type==='shot'){let f=[185,121,226,93][weapon]||180;tone(f,now,.12,.055,'triangle',master,f*.48)}else if(type==='blast')tone(82,now,.24,.073,'sawtooth',master,30);else if(type==='hit')tone(730,now,.08,.035,'sine',master,980);else if(type==='clear'){tone(440,now,.32,.057,'sine',master);tone(660,now+.14,.38,.048,'triangle',master)}else if(type==='over')tone(250,now,.38,.045,'triangle',master,80);else tone(520,now,.13,.038,'sine',master,310)}catch{}}
 function tick(){if(!ctx||ctx.state!=='running'||!active||muted||!music)return;try{const t=THEMES[key],now=ctx.currentTime;if(next<now-.2)next=now+.02;if(next===0)next=now+.02;if(next>now+.06)return;
  let note=t.notes[index++%t.notes.length];tone(hz(note),next,t.beat*.84,.033,'sine',musicBus);if(index%4===1)tone(hz(note-12),next,t.beat*1.4,.023,'triangle',musicBus);next+=t.beat;
 }catch{}}
 function dispose(){stopAmbient();if(ctx)try{ctx.close().catch(()=>{})}catch{}ctx=null;master=null;musicBus=null;ambBus=null;noise=null;active=false}
 return {unlock,configure,effect,tick,dispose,info:()=>({active,muted,music,wind,map:key,supported:!!(env.AudioContext||env.webkitAudioContext),noiseFrames:noise?.length||0})}
}
return {create,THEMES};
});
