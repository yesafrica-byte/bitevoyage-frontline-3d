(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Frontline=api;})(globalThis,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const DIFF={easy:{label:'초보',count:4,health:55,speed:1.8,damage:4,interval:2.5},normal:{label:'중수',count:6,health:80,speed:2.3,damage:6,interval:1.9},hard:{label:'고수',count:8,health:100,speed:2.8,damage:8,interval:1.5}};
const WEAPONS=[{name:'돌격소총',mag:30,reserve:180,damage:27,interval:.12,reload:1.15,range:45},{name:'정밀소총',mag:8,reserve:48,damage:78,interval:.52,reload:1.4,range:70},{name:'기관총',mag:60,reserve:180,damage:18,interval:.085,reload:1.8,range:38},{name:'유탄발사기',mag:1,reserve:9,damage:100,interval:.75,reload:1.45,range:35,blast:4.7}];
const GOALS=[{x:-18,z:-12,name:'알파 전초기지'},{x:18,z:-27,name:'브라보 관측소'},{x:0,z:-47,name:'정상 거점'}];
const OBSTACLES=[
 {x:-12,z:7,w:5,d:4,h:1.8},{x:11,z:4,w:6,d:3,h:1.8},{x:-26,z:-6,w:7,d:6,h:3.4},{x:-8,z:-17,w:5,d:4,h:2.8},{x:8,z:-12,w:8,d:4,h:2.5},{x:25,z:-20,w:6,d:5,h:3.4},{x:9,z:-34,w:4,d:6,h:2.1},{x:-20,z:-30,w:8,d:4,h:3.5},{x:-9,z:-43,w:4,d:5,h:2.8},{x:12,z:-47,w:5,d:5,h:3.2},{x:0,z:-58,w:9,d:4,h:3.6},
 {x:-19,z:0,w:3,d:1.8,h:1.1},{x:1,z:-2,w:4,d:1.5,h:1.15},{x:17,z:-17,w:4,d:1.4,h:1.2},{x:-4,z:-29,w:4,d:1.5,h:1.1},{x:26,z:-33,w:2.5,d:1.5,h:1.2},{x:-14,z:-49,w:3,d:1.5,h:1.3}
];
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function blocked(x,z,r=.48){return x<-34+r||x>34-r||z<-62+r||z>21-r||OBSTACLES.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
function move(a,dx,dz,r=.48){if(!blocked(a.x+dx,a.z,r))a.x+=dx;if(!blocked(a.x,a.z+dz,r))a.z+=dz}
function rayBox(x,z,dx,dz,o){let lo=0,hi=Infinity;for(const [p,v,min,max] of [[x,dx,o.x-o.w/2,o.x+o.w/2],[z,dz,o.z-o.d/2,o.z+o.d/2]]){if(Math.abs(v)<1e-8){if(p<min||p>max)return Infinity;continue}let a=(min-p)/v,b=(max-p)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return Infinity}return lo}
function make(diff='easy',seed=123){if(!DIFF[diff])diff='easy';const s={diff,random:rng(seed),phase:'ready',p:{x:0,z:13,yaw:0,pitch:0,hp:100},weapon:0,arms:WEAPONS.map(w=>({ammo:w.mag,reserve:w.reserve})),grenades:3,support:1,stage:0,capture:0,score:0,kills:0,elapsed:0,cd:0,reload:0,kick:0,flash:0,hurt:0,fx:[],enemies:[],last:'',shots:0,hits:0};spawn(s);return s}
function spawn(s){let g=GOALS[s.stage],d=DIFF[s.diff];s.enemies=[];for(let i=0;i<d.count;i++){let x,z;for(let j=0;j<25;j++){let th=s.random()*Math.PI*2,r=4+s.random()*9;x=clamp(g.x+Math.cos(th)*r,-31,31);z=clamp(g.z+Math.sin(th)*r,-59,18);if(!blocked(x,z,.7)&&dist({x,z},s.p)>7)break}if(blocked(x,z,.7))continue;s.enemies.push({x,z,hp:d.health,cd:1+s.random()*2,walk:s.random()*6.28,hit:0,dead:false})}}
function effect(s,x,z,r,type='blast'){if(s.fx.length>=32)s.fx.shift();s.fx.push({x,z,r,type,t:type==='beam'?.18:.55,max:type==='beam'?.18:.55})}
function harm(s,e,n){if(e.dead)return;e.hp-=n;e.hit=.15;if(e.hp<=0){e.dead=true;s.kills++;s.score+=100;effect(s,e.x,e.z,1.5,'burst');s.last='+100 · 드론 무력화'}}
function reload(s){let a=s.arms[s.weapon],w=WEAPONS[s.weapon];if(s.phase!=='play'||s.reload||a.ammo===w.mag||a.reserve<=0)return false;s.reload=w.reload;return true}
function select(s,i){if(!Number.isInteger(i)||!WEAPONS[i])return false;s.weapon=i;s.reload=0;s.cd=Math.max(.1,s.cd);return true}
function trace(s,range){const p=s.p,dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);let wall=range;for(const o of OBSTACLES)wall=Math.min(wall,rayBox(p.x,p.z,dx,dz,o));let t=wall,hit=null;
 for(const e of s.enemies){if(e.dead)continue;const x=e.x-p.x,z=e.z-p.z,along=x*dx+z*dz,side=Math.abs(x*dz-z*dx);if(along>0&&along<t&&side<.75&&Math.abs(1.62+Math.tan(p.pitch)*along-1.08)<1.0){t=along;hit=e}}
 return {hit,x:p.x+dx*t,z:p.z+dz*t,t}}
function shoot(s){if(s.phase!=='play'||s.cd>0||s.reload)return false;const a=s.arms[s.weapon],w=WEAPONS[s.weapon];if(!a.ammo){reload(s);return false}a.ammo--;s.cd=w.interval;s.shots++;s.kick=1;s.flash=.075;const q=trace(s,w.range);if(w.blast){effect(s,q.x,q.z,w.blast);let any=false;for(const e of s.enemies){if(!e.dead&&dist(e,q)<w.blast){harm(s,e,w.damage);any=true}}if(any)s.hits++}else if(q.hit){harm(s,q.hit,w.damage);s.hits++;effect(s,q.hit.x,q.hit.z,.5,'hit')}else effect(s,q.x,q.z,.28,'hit');return true}
function grenade(s){if(s.phase!=='play'||s.grenades<=0)return false;s.grenades--;let q=trace(s,14);effect(s,q.x,q.z,5.5);for(const e of s.enemies)if(!e.dead&&dist(e,q)<5.5)harm(s,e,120);s.last='수류탄 · 에너지 폭발';return true}
function support(s){if(s.phase!=='play'||s.support<=0)return false;s.support--;let g=GOALS[s.stage];effect(s,g.x,g.z,12,'support');for(const e of s.enemies)if(!e.dead&&dist(e,g)<12)harm(s,e,130);s.last='지원 공격 작동';return true}
function step(s,input={},dt=1/60){if(s.phase!=='play')return;dt=clamp(dt,0,.07);const p=s.p,spec=DIFF[s.diff];s.elapsed+=dt;s.cd=Math.max(0,s.cd-dt);s.flash=Math.max(0,s.flash-dt);s.kick=Math.max(0,s.kick-dt*7);s.hurt=Math.max(0,s.hurt-dt*2);
 if(s.reload>0){s.reload-=dt;if(s.reload<=0){s.reload=0;const a=s.arms[s.weapon],w=WEAPONS[s.weapon],n=Math.min(w.mag-a.ammo,a.reserve);a.ammo+=n;a.reserve-=n;s.last='재장전 완료'}}
 let f=clamp(input.forward||0,-1,1),r=clamp(input.right||0,-1,1),len=Math.max(1,Math.hypot(f,r)),speed=4.7*(input.sprint?1.5:1);f/=len;r/=len;
 move(p,(Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*speed*dt,(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*r)*speed*dt);
 if(input.fire)shoot(s);
 for(const e of s.enemies){if(e.dead)continue;e.hit=Math.max(0,e.hit-dt);e.walk+=dt;const d=dist(e,p);if(d<23&&d>4.5){let dx=(p.x-e.x)/d,dz=(p.z-e.z)/d;move(e,(dx+Math.cos(e.walk*2)*.25)*spec.speed*dt,(dz+Math.sin(e.walk*2)*.25)*spec.speed*dt,.6)}
 e.cd-=dt;if(d<18&&e.cd<=0){e.cd=spec.interval+s.random()*.6;const dx=(p.x-e.x)/Math.max(.1,d),dz=(p.z-e.z)/Math.max(.1,d);let clear=OBSTACLES.every(o=>rayBox(e.x,e.z,dx,dz,o)>d);if(clear){p.hp=clamp(p.hp-spec.damage,0,100);s.hurt=.6;effect(s,e.x,e.z,.6,'beam')}}}
 s.fx=s.fx.filter(e=>(e.t-=dt)>0);if(p.hp<=0){s.phase='over';return}
 const g=GOALS[s.stage],near=dist(p,g)<5.3,alive=s.enemies.some(e=>!e.dead&&dist(e,g)<13);if(near&&!alive){s.capture=Math.min(1,s.capture+dt/2.6);if(s.capture>=1){s.score+=500;s.stage++;s.capture=0;if(s.stage>=GOALS.length){s.phase='clear';return}s.p.hp=Math.min(100,s.p.hp+40);s.arms.forEach((a,i)=>{a.reserve=Math.min(WEAPONS[i].reserve,a.reserve+Math.ceil(WEAPONS[i].reserve/2))});s.grenades=Math.min(3,s.grenades+1);s.last='거점 확보 · 보급 완료';spawn(s)}}else s.capture=Math.max(0,s.capture-dt*.4);
 }
return {DIFF,WEAPONS,GOALS,OBSTACLES,make,move,blocked,rayBox,trace,step,shoot,reload,select,grenade,support,dist,clamp};
});
