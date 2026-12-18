(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FrontlineActivity=api})(globalThis,function(){
'use strict';
// Local-only estimated active time. No identifiers, cookies beyond existing game storage, or network.
const KEY='bv_frontline_v06_activity',day=now=>new Date(now+32400000).toISOString().slice(0,10);
function normalize(x){const n=v=>Number.isFinite(v)?Math.max(0,Math.min(v,1e9)):0;let days={};if(x&&typeof x.days==='object'&&x.days)for(const [k,v] of Object.entries(x.days))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&n(v)>0)days[k]=n(v);const ks=Object.keys(days).sort().slice(-90);return {seconds:n(x?.seconds),sessions:Math.floor(n(x?.sessions)),days:Object.fromEntries(ks.map(k=>[k,days[k]]))}}
function create(storage,clock=()=>Date.now()){
 let pending={},seconds=0,newSession=0,started=false;
 function read(){try{return normalize(JSON.parse(storage.getItem(KEY)||'null'))}catch{return normalize(null)}}
 function count(dt){if(!Number.isFinite(dt)||dt<=0)return;const v=Math.min(.25,dt);const k=day(clock());if(!started){started=true;newSession=1}seconds+=v;pending[k]=(pending[k]||0)+v}
 function summary(){let q=read();q.seconds+=seconds;q.sessions+=newSession;for(const [k,v] of Object.entries(pending))q.days[k]=(q.days[k]||0)+v;return normalize(q)}
 function flush(){if(!seconds&&!newSession)return true;try{storage.setItem(KEY,JSON.stringify(summary()));pending={};seconds=0;newSession=0;return true}catch{return false}}
 function report(){const q=summary(),today=day(clock()),since=day(clock()-6*86400000);return {seconds:Math.floor(q.seconds),sessions:q.sessions,today:Math.floor(q.days[today]||0),days7:Object.keys(q.days).filter(k=>k>=since&&k<=today&&q.days[k]>=1).length}}
 return {count,flush,report}
}
return {create,normalize,KEY};
});
