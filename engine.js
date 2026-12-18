(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Frontline=api;})(globalThis,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const DIFF={easy:{label:'초보',count:4,health:55,speed:1.8,damage:3,interval:2.7},normal:{label:'중수',count:6,health:80,speed:2.3,damage:5,interval:2.1},hard:{label:'고수',count:8,health:100,speed:2.8,damage:7,interval:1.7}};
const WEAPONS=[{name:'돌격소총',mag:30,reserve:180,damage:27,interval:.12,reload:1.15,range:45},{name:'정밀소총',mag:8,reserve:48,damage:78,interval:.52,reload:1.4,range:70},{name:'기관총',mag:60,reserve:180,damage:18,interval:.085,reload:1.8,range:38},{name:'유탄발사기',mag:1,reserve:9,damage:100,interval:.75,reload:1.45,range:35}];
WEAPONS[3].blast=4.7;
const makeObs=(rows)=>rows.map(([x,z,w,d,h])=>({x,z,w,d,h}));
const makeGoals=(rows)=>rows.map(([x,z,name])=>({x,z,name}));
const MAPS={
ridge:{name:'산악 고지',en:'IRON RIDGE',description:'고지 전초기지 · 균형형',theme:'ridge',seed:23,goals:makeGoals([[-18,-12,'알파 전초기지'],[18,-27,'브라보 관측소'],[0,-47,'정상 거점']]),obstacles:makeObs([[-12,7,5,4,1.8],[11,4,6,3,1.8],[-26,-6,7,6,3.4],[-8,-17,5,4,2.8],[8,-12,8,4,2.5],[25,-20,6,5,3.4],[9,-34,4,6,2.1],[-20,-30,8,4,3.5],[-9,-43,4,5,2.8],[12,-47,5,5,3.2],[0,-58,9,4,3.6],[-19,0,3,1.8,1.1],[1,-2,4,1.5,1.15],[17,-17,4,1.4,1.2],[-4,-29,4,1.5,1.1],[26,-33,2.5,1.5,1.2],[-14,-49,3,1.5,1.3]])},
dune:{name:'사막 요새',en:'AMBER DUNES',description:'넓은 모래 평원 · 개방형',theme:'dune',seed:745,goals:makeGoals([[15,-9,'모래 감시소'],[-16,-27,'중앙 보급소'],[9,-49,'사막 요새']]),obstacles:makeObs([[-13,8,7,5,2],[-22,-6,9,6,3],[4,-5,5,3,1.2],[25,-2,7,5,3],[22,-18,8,4,2.7],[-2,-18,6,3,1.2],[-28,-25,6,6,3.5],[-7,-33,3,5,2.4],[18,-31,8,5,3.2],[0,-43,4,4,1.8],[-18,-50,8,6,3.5],[25,-47,7,8,3],[9,-59,12,4,3.8],[-17,0,3,2,1.1],[5,-29,3,2,1.1]])},
metro:{name:'폐허 도시',en:'NEON RUINS',description:'폐쇄된 도시 외곽 · 골목형',theme:'metro',seed:371,goals:makeGoals([[-15,-10,'광장 통제점'],[16,-30,'중앙 관제소'],[-9,-51,'도시 중계탑']]),obstacles:makeObs([[-24,6,9,9,6],[18,7,8,7,5],[-5,0,5,6,2.2],[4,-12,7,8,5.5],[-28,-13,7,12,7],[-3,-24,6,6,4],[-20,-28,8,7,5],[27,-25,8,14,6.5],[3,-39,8,7,5.7],[-26,-44,9,8,6.2],[17,-50,10,9,7],[-9,-59,10,4,4.5],[10,1,3,2,1.2],[-13,-22,2,3,1.4],[8,-48,3,2,1.4]])},
frost:{name:'설원 기지',en:'POLAR WATCH',description:'설벽과 관측소 · 장거리형',theme:'frost',seed:963,goals:makeGoals([[12,-12,'빙하 관측점'],[-15,-30,'설원 전력소'],[8,-50,'극지 중계소']]),obstacles:makeObs([[-15,5,8,5,2.5],[18,3,7,5,3],[-26,-9,6,5,2.4],[-5,-9,4,5,1.7],[27,-15,7,5,3.2],[1,-23,8,4,2.6],[-26,-29,7,6,3.6],[15,-33,7,5,3.1],[-5,-41,4,5,1.7],[-21,-48,7,6,2.9],[23,-51,7,6,3.5],[8,-59,10,4,4],[-17,-2,3,2,1.0],[20,-23,3,2,1.2]])},
night:{name:'야간 관제소',en:'NIGHT SIGNAL',description:'발광 표지와 야간 안개 · 탐색형',theme:'night',seed:137,goals:makeGoals([[-17,-8,'외곽 신호소'],[14,-29,'중앙 발전소'],[-4,-49,'주 관제탑']]),obstacles:makeObs([[12,6,6,5,2.4],[-14,5,5,5,2.7],[-29,-9,6,5,3],[-4,-11,6,4,2.5],[18,-14,8,5,3.5],[-17,-23,8,6,4],[1,-27,3,4,1.3],[28,-30,7,6,4],[11,-40,6,4,3],[-22,-43,7,5,3.2],[7,-51,5,5,3.4],[-4,-59,8,4,5],[0,1,3,2,1.2],[23,-19,3,2,1.3],[-12,-36,3,2,1.3]])}
};
const GOALS=MAPS.ridge.goals,OBSTACLES=MAPS.ridge.obstacles;
// Original collision maps and 3-stage campaign are retained. V5 rules are opt-in for new operations.
const MISSIONS={
 ridge:[{label:'거점 확보',hold:2.5},{label:'관측소 확보',hold:2.5},{label:'정상 거점 확보',hold:2.5}],
 dune:[{label:'감시소 확보',hold:2.5},{label:'보급 에너지 회수',hold:2.8,bonus:150,med:25},{label:'사막 요새 확보',hold:2.8}],
 metro:[{label:'광장 활성화',hold:2.5},{label:'추가 드론 파동',hold:2.8,reinforce:true},{label:'중계탑 활성화',hold:3.1}],
 frost:[{label:'빙하 센서 복구',hold:3.3},{label:'전력 안정화',hold:4.0},{label:'극지 신호 동기화',hold:4.5}],
 night:[{label:'신호소 복구',hold:3.0,radar:22},{label:'비상 전원 활성화',hold:3.3,radar:22},{label:'최종 신호 방어',hold:3.5,radar:22,reinforce:true}]
};
const MISSION_INFO={ridge:'균형형 · 기본 점령',dune:'보급형 · 2단계 추가 체력 및 점수',metro:'파동형 · 2단계 추가 드론 등장',frost:'동기화형 · 더 긴 거점 유지',night:'신호형 · 근거리 레이더 및 마지막 추가 파동'};
const mission=s=>s.rules===5?(MISSIONS[s.map]?.[Math.min(s.stage,2)]||MISSIONS.ridge[0]):{label:'거점 확보',hold:2.5};
const dailyDate=(now=Date.now())=>new Date(now+9*3600000).toISOString().slice(0,10);
function dailySeed(date,map,diff){let a=2166136261;for(const ch of date+'|'+map+'|'+diff)a=Math.imul(a^ch.charCodeAt(0),16777619);return a>>>0}
function result(s){const accuracy=s.shots?Math.round(Math.min(1,s.hits/s.shots)*100):0;let grade='—';if(s.phase==='clear'){const stars=(s.p.hp>=75?1:0)+(accuracy>=55?1:0)+(s.maxCombo>=3?1:0)+(s.elapsed<=360?1:0);grade=stars>=3?'S':stars>=2?'A':stars>=1?'B':'C'}return {grade,accuracy,score:s.score,elapsed:Math.floor(s.elapsed),stage:s.stage,combo:s.maxCombo,assisted:s.assistedShots||0,clear:s.phase==='clear'};}

const config=s=>MAPS[typeof s==='string'?s:s?.map]||MAPS.ridge;
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function blocked(x,z,r=.48,map='ridge'){return x<-34+r||x>34-r||z<-62+r||z>21-r||config(map).obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
function move(a,dx,dz,r=.48,map='ridge'){if(!blocked(a.x+dx,a.z,r,map))a.x+=dx;if(!blocked(a.x,a.z+dz,r,map))a.z+=dz}
function rayBox(x,z,dx,dz,o){let lo=0,hi=Infinity;for(const [p,v,min,max] of [[x,dx,o.x-o.w/2,o.x+o.w/2],[z,dz,o.z-o.d/2,o.z+o.d/2]]){if(Math.abs(v)<1e-8){if(p<min||p>max)return Infinity;continue}let a=(min-p)/v,b=(max-p)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return Infinity}return lo}
function rayBox3(p,dir,o){let lo=0,hi=Infinity;for(const [pos,v,min,max] of [[p.x,dir.x,o.x-o.w/2,o.x+o.w/2],[p.y,dir.y,0,o.h],[p.z,dir.z,o.z-o.d/2,o.z+o.d/2]]){if(Math.abs(v)<1e-8){if(pos<min||pos>max)return Infinity;continue}let a=(min-pos)/v,b=(max-pos)/v;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return Infinity}return lo}
function clearLine(s,a,b){let d=dist(a,b),dx=(b.x-a.x)/Math.max(d,.001),dz=(b.z-a.z)/Math.max(d,.001);return config(s).obstacles.every(o=>rayBox(a.x,a.z,dx,dz,o)>d)}
// Coarse navigation field, shared by all NPCs; immutable collision grid per arena.
const N=2.25,NX=30,NZ=36,X0=-32.625,Z0=-60.375,grids=new Map();
function cell(x,z){return clamp(Math.round((x-X0)/N),0,NX-1)+NX*clamp(Math.round((z-Z0)/N),0,NZ-1)}
function xy(i){return {x:X0+(i%NX)*N,z:Z0+Math.floor(i/NX)*N}}
function getGrid(map){if(!grids.has(map)){let a=new Uint8Array(NX*NZ);for(let i=0;i<a.length;i++){let p=xy(i);a[i]=blocked(p.x,p.z,.85,map)?1:0}grids.set(map,a)}return grids.get(map)}
function neighbors(i){let x=i%NX,z=Math.floor(i/NX);return [x>0?i-1:-1,x<NX-1?i+1:-1,z>0?i-NX:-1,z<NZ-1?i+NX:-1].filter(n=>n>=0)}
function nearestFree(grid,x,z){let i=cell(x,z);if(!grid[i])return i;let best=-1,d=Infinity;for(let j=0;j<grid.length;j++){if(grid[j])continue;let k=dist(xy(j),{x,z});if(k<d){d=k;best=j}}return best}
function field(map,target){let grid=getGrid(map),d=new Int16Array(grid.length);d.fill(-1);let start=nearestFree(grid,target.x,target.z);if(start<0)return d;let q=[start];d[start]=0;for(let j=0;j<q.length;j++)for(const n of neighbors(q[j]))if(!grid[n]&&d[n]<0){d[n]=d[q[j]]+1;q.push(n)}return d}
function make(diff='easy',seed=123,map='ridge',options={}){if(!DIFF[diff])diff='easy';if(!MAPS[map])map='ridge';const s={v:2,rules:options.premium?5:2,challenge:options.dailyDate||'',runId:options.runId||'',wave:0,assistedShots:0,map,diff,seed:seed>>>0,phase:'ready',p:{x:0,z:13,yaw:0,pitch:0,hp:100},weapon:0,arms:WEAPONS.map(w=>({ammo:w.mag,reserve:w.reserve})),grenades:3,support:1,stage:0,capture:0,score:0,kills:0,elapsed:0,cd:0,reload:0,kick:0,flash:0,hurt:0,hitmark:0,fx:[],enemies:[],last:'',shots:0,hits:0,combo:0,comboTime:0,maxCombo:0,navTime:0,nav:null};spawn(s);return s}
function spawn(s,extra=false){let g=config(s).goals[s.stage],d=DIFF[s.diff],n=extra?(s.diff==='hard'?3:2):d.count+(s.stage===2?1:0);s.enemies=[];let reachable=field(s.map,g);
 for(let i=0;i<n;i++){let x,z,ok=false;for(let j=0;j<120;j++){let th=random(s)*Math.PI*2,r=4.4+random(s)*8.5;x=clamp(g.x+Math.cos(th)*r,-31,31);z=clamp(g.z+Math.sin(th)*r,-59,18);
 if(!blocked(x,z,.85,s.map)&&dist({x,z},s.p)>6&&s.enemies.every(e=>dist(e,{x,z})>1.5)&&reachable[nearestFree(getGrid(s.map),x,z)]>=0){ok=true;break}}
 if(!ok){for(let j=0;j<reachable.length;j++){let p=xy(j);if(reachable[j]>=0&&dist(p,g)<15&&dist(p,g)>3&&dist(p,s.p)>6&&s.enemies.every(e=>dist(e,p)>1.5)){x=p.x;z=p.z;ok=true;break}}}if(!ok)continue;
 let kind=!extra&&s.stage===2&&i===n-1?'warden':(s.stage>0&&i%3===0?'guard':i%3===1?'scout':'drone'),hp=Math.round(d.health*(kind==='warden'?2.1:kind==='guard'?1.4:kind==='scout'?.78:1));s.enemies.push({x,z,kind,hp,maxHp:hp,cd:1+random(s)*2,walk:random(s)*6.28,hit:0,dead:false,yaw:0,charge:0})}
 s.nav=null;s.navTime=0;
}
function effect(s,x,z,r,type='blast',more={}){if(s.fx.length>=36)s.fx.shift();let time=type==='beam'?.16:type==='tracer'?.09:type==='hit'?.22:type==='burst'?.7:1.0;s.fx.push({x,z,r,type,t:time,max:time,...more})}
function harm(s,e,n){if(e.dead)return;e.hp=Math.max(0,e.hp-n);e.hit=.17;s.hitmark=.17;if(e.hp<=0){e.dead=true;s.kills++;s.combo=s.comboTime>0?s.combo+1:1;s.comboTime=5;s.maxCombo=Math.max(s.maxCombo,s.combo);let bonus=e.kind==='warden'?300:e.kind==='guard'?150:100;bonus+=Math.min(5,s.combo-1)*20;s.score+=bonus;effect(s,e.x,e.z,e.kind==='warden'?2.6:1.6,'burst');s.last='+'+bonus+' · '+(e.kind==='warden'?'워든 무력화':s.combo>1?'COMBO ×'+s.combo:'드론 무력화')}}
function reload(s){let a=s.arms[s.weapon],w=WEAPONS[s.weapon];if(s.phase!=='play'||s.reload||a.ammo===w.mag||a.reserve<=0)return false;s.reload=w.reload;return true}
function select(s,i){if(!Number.isInteger(i)||!WEAPONS[i])return false;if(i!==s.weapon){s.weapon=i;s.reload=0;s.cd=Math.max(.1,s.cd)}return true}
function trace(s,range){const p=s.p,dir={x:Math.sin(p.yaw)*Math.cos(p.pitch),y:Math.sin(p.pitch),z:-Math.cos(p.yaw)*Math.cos(p.pitch)},start={x:p.x,y:1.62,z:p.z};let t=range;for(const o of config(s).obstacles)t=Math.min(t,rayBox3(start,dir,o));if(dir.y<-.0001)t=Math.min(t,-start.y/dir.y);let hit=null;for(const e of s.enemies){if(e.dead)continue;let box={x:e.x,z:e.z,w:e.kind==='warden'?1.45:1.02,d:e.kind==='warden'?1.45:1.02,h:e.kind==='warden'?2.45:1.9},n=rayBox3(start,dir,box);if(n<t){t=n;hit=e}}
 return {hit,x:p.x+dir.x*t,z:p.z+dir.z*t,y:Math.max(.03,start.y+dir.y*t),t}}
function assistAim(s){if(s.rules!==5)return false;const p=s.p,w=WEAPONS[s.weapon];if(trace(s,w.range).hit)return false;
 let chosen=null,best=.105;for(const e of s.enemies){if(e.dead)continue;const d=dist(e,p);if(d<.4||d>w.range)continue;const yaw=Math.atan2(e.x-p.x,-(e.z-p.z)),pitch=Math.atan2(1.28-1.62,d),delta=Math.atan2(Math.sin(yaw-p.yaw),Math.cos(yaw-p.yaw)),pd=pitch-p.pitch,z=Math.hypot(delta,pd);if(z<best){best=z;chosen={yaw,pitch,e}}}if(!chosen)return false;
 let y=p.yaw,t=p.pitch;p.yaw=chosen.yaw;p.pitch=clamp(chosen.pitch,-.65,.65);if(trace(s,w.range).hit!==chosen.e){p.yaw=y;p.pitch=t;return false}return true}
function shoot(s,assist=false){if(s.phase!=='play'||s.cd>0||s.reload)return false;const a=s.arms[s.weapon],w=WEAPONS[s.weapon];if(!a.ammo){reload(s);return false}if(assist&&assistAim(s))s.assistedShots++;a.ammo--;s.cd=w.interval;s.shots++;s.kick=1;s.flash=.075;const q=trace(s,w.range);effect(s,q.x,q.z,0,'tracer',{x1:s.p.x,z1:s.p.z,y1:1.45,y:q.y,weapon:s.weapon});if(w.blast){effect(s,q.x,q.z,w.blast);let any=false;for(const e of s.enemies)if(!e.dead&&dist(e,q)<w.blast&&clearLine(s,q,e)){harm(s,e,w.damage);any=true}if(any)s.hits++}else if(q.hit){harm(s,q.hit,w.damage);s.hits++;effect(s,q.hit.x,q.hit.z,.5,'hit',{y:q.y})}else effect(s,q.x,q.z,.25,'hit',{y:q.y});return true}
function grenade(s){if(s.phase!=='play'||s.grenades<=0)return false;s.grenades--;let q=trace(s,14);effect(s,q.x,q.z,5.5);for(const e of s.enemies)if(!e.dead&&dist(e,q)<5.5&&clearLine(s,q,e))harm(s,e,120);s.last='에너지 수류탄 폭발';return true}
function support(s){if(s.phase!=='play'||s.support<=0)return false;s.support--;let g=config(s).goals[s.stage];effect(s,g.x,g.z,12,'support');for(const e of s.enemies)if(!e.dead&&dist(e,g)<12)harm(s,e,130);s.last='지원 공격 작동';return true}
function step(s,input={},dt=1/60){if(s.phase!=='play')return;dt=clamp(dt,0,.07);const p=s.p,spec=DIFF[s.diff],map=config(s);s.elapsed+=dt;s.cd=Math.max(0,s.cd-dt);s.flash=Math.max(0,s.flash-dt);s.kick=Math.max(0,s.kick-dt*7);s.hurt=Math.max(0,s.hurt-dt*2);s.hitmark=Math.max(0,s.hitmark-dt);s.comboTime=Math.max(0,s.comboTime-dt);if(!s.comboTime)s.combo=0;
 if(s.reload>0){s.reload-=dt;if(s.reload<=0){s.reload=0;const a=s.arms[s.weapon],w=WEAPONS[s.weapon],n=Math.min(w.mag-a.ammo,a.reserve);a.ammo+=n;a.reserve-=n;s.last='재장전 완료'}}
 let f=clamp(input.forward||0,-1,1),r=clamp(input.right||0,-1,1),len=Math.max(1,Math.hypot(f,r)),speed=4.9*(input.sprint?1.45:1);f/=len;r/=len;
 move(p,(Math.sin(p.yaw)*f+Math.cos(p.yaw)*r)*speed*dt,(-Math.cos(p.yaw)*f+Math.sin(p.yaw)*r)*speed*dt,.48,s.map);
 if(input.fire)shoot(s,!!input.assist);
 s.navTime-=dt;if(!s.nav||s.navTime<=0){s.nav=field(s.map,p);s.navTime=.9}
 for(const e of s.enemies){if(e.dead)continue;e.hit=Math.max(0,e.hit-dt);let d=dist(e,p),target=p,clear=clearLine(s,e,p);e.yaw=Math.atan2(p.x-e.x,p.z-e.z);if(d<28&&d>(s.rules===5&&e.kind==='guard'?8.5:4.5)){if(!clear){let idx=nearestFree(getGrid(s.map),e.x,e.z),near=neighbors(idx).filter(i=>s.nav[i]>=0&&(s.nav[idx]<0||s.nav[i]<s.nav[idx])).sort((a,b)=>s.nav[a]-s.nav[b])[0];if(near!==undefined)target=xy(near)}
 let nd=dist(e,target)||1,dx=(target.x-e.x)/nd,dz=(target.z-e.z)/nd;for(const other of s.enemies){if(other===e||other.dead)continue;let gap=dist(e,other);if(gap>0&&gap<1.45){dx+=(e.x-other.x)/gap*.65;dz+=(e.z-other.z)/gap*.65}}if(s.rules===5&&clear&&e.kind==='scout'&&d<15){let sway=Math.sin(e.walk*1.7)*.53;const ox=dx;dx+=-dz*sway;dz+=ox*sway}
 let rate=spec.speed*(e.kind==='scout'?1.25:e.kind==='warden'?.7:1),norm=s.rules===5?Math.max(1,Math.hypot(dx,dz)):1;move(e,dx*rate*dt/norm,dz*rate*dt/norm,.58,s.map);e.walk+=dt*rate}
 else e.walk+=dt*.3;
 const strike=()=>{p.hp=clamp(p.hp-spec.damage*(e.kind==='warden'?1.5:1),0,100);s.hurt=.6;effect(s,e.x,e.z,.6,'beam',{x1:p.x,z1:p.z,y1:1.4,y:1.35})};
 if(s.rules===5&&e.kind==='warden'){
  if(e.charge>0){e.charge=Math.max(0,e.charge-dt);if(e.charge===0&&d<18&&clear)strike()}
  else{e.cd-=dt;if(d<18&&clear&&e.cd<=0){e.cd=spec.interval+.75+random(s)*.65;e.charge=.65;s.last='워든 에너지 충전'}}}
 else{e.cd-=dt;if(d<18&&e.cd<=0){e.cd=spec.interval+random(s)*.65+(e.kind==='warden'?.5:0);if(clear)strike()}}}
 s.fx=s.fx.filter(e=>(e.t-=dt)>0);if(p.hp<=0){s.phase='over';return}
 const g=map.goals[s.stage],near=dist(p,g)<5.3,alive=s.enemies.some(e=>!e.dead),task=mission(s);
 if(near&&!alive&&task.reinforce&&!s.wave){s.wave=1;const old=s.enemies;spawn(s,true);if(!s.enemies.length)s.enemies=old;else{s.last='추가 드론 파동 등장';effect(s,g.x,g.z,4,'support');return}}
 if(near&&!s.enemies.some(e=>!e.dead)){s.capture=Math.min(1,s.capture+dt/task.hold);if(s.capture>=1){s.score+=500+(task.bonus||0);s.stage++;s.capture=0;s.wave=0;if(s.stage>=map.goals.length){s.phase='clear';s.last='작전 완료';return}s.p.hp=Math.min(100,s.p.hp+40+(task.med||0));s.arms.forEach((a,i)=>{a.reserve=Math.min(WEAPONS[i].reserve,a.reserve+Math.ceil(WEAPONS[i].reserve/2))});s.grenades=Math.min(3,s.grenades+1);s.support=Math.min(1,s.support+1);s.last=task.bonus?'에너지 보급 · 추가 점수 +'+task.bonus:'거점 확보 · 보급 완료';spawn(s)}}else s.capture=Math.max(0,s.capture-dt*.4);
}
function snapshot(s){const {nav,fx,...rest}=s;return {...rest,phase:'pause',fx:[],nav:null,navTime:0}}
function restore(o){try{if(!o||o.v!==2||!MAPS[o.map]||!DIFF[o.diff]||o.phase!=='pause'||!Number.isInteger(o.stage)||o.stage<0||o.stage>2||!Number.isInteger(o.weapon)||!WEAPONS[o.weapon]||!o.p||!Array.isArray(o.arms)||o.arms.length!==4||!Array.isArray(o.enemies)||o.enemies.length<1||o.enemies.length>10)return null;
 const finite=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;if(!finite(o.p.x,-34,34)||!finite(o.p.z,-62,21)||blocked(o.p.x,o.p.z,.4,o.map)||!finite(o.p.hp,.01,100)||!finite(o.p.yaw,-7,7)||!finite(o.p.pitch,-.65,.65))return null;
 if(!o.arms.every((a,i)=>a&&Number.isInteger(a.ammo)&&finite(a.ammo,0,WEAPONS[i].mag)&&Number.isInteger(a.reserve)&&finite(a.reserve,0,WEAPONS[i].reserve)))return null;
 for(let e of o.enemies)if(!e||!['drone','scout','guard','warden'].includes(e.kind)||!finite(e.x,-34,34)||!finite(e.z,-62,21)||!finite(e.hp,0,300)||!finite(e.maxHp,1,300)||e.hp>e.maxHp||!finite(e.walk,0,1e6)||!finite(e.cd,-1e6,10)||!finite(e.yaw,-7,7)||typeof e.dead!=='boolean'||(e.dead!==(e.hp===0)))return null;
 if(o.rules!==undefined&&![2,5].includes(o.rules))return null;
 const premium=o.rules===5;
 if(premium&&(!finite(o.wave,0,1)||!Number.isInteger(o.wave)||!finite(o.assistedShots,0,o.shots)||typeof o.challenge!=='string'||(o.challenge&&!/^\d{4}-\d{2}-\d{2}$/.test(o.challenge))||typeof o.runId!=='string'||o.runId.length>120||o.enemies.some(e=>!finite(e.charge??0,0,.65))))return null;
 let s=make(o.diff,o.seed,o.map);for(const [k,a,b] of [['score',0,1e7],['kills',0,100],['elapsed',0,1e6],['capture',0,1],['grenades',0,3],['support',0,1],['shots',0,1e7],['hits',0,1e7],['maxCombo',0,100],['cd',0,3],['reload',0,3]])if(!finite(o[k],a,b))return null;
 return {...s,...o,rules:premium?5:2,wave:premium?o.wave:0,challenge:premium?o.challenge:'',assistedShots:premium?o.assistedShots:0,enemies:o.enemies.map(e=>({...e,charge:premium?(e.charge??0):0})),phase:'pause',fx:[],nav:null,navTime:0,flash:0,hurt:0,hitmark:0,combo:0,comboTime:0,last:'',kick:0};
 }catch{return null}}
return {DIFF,WEAPONS,GOALS,OBSTACLES,MAPS,config,make,snapshot,restore,move,blocked,rayBox,trace,step,shoot,reload,select,grenade,support,dist,clamp,field,mission,MISSION_INFO,MISSIONS,dailyDate,dailySeed,result};
});
