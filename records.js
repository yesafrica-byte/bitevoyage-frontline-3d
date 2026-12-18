(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FrontlineRecords=api})(globalThis,function(){
'use strict';
const grades=['—','C','B','A','S'],blank=()=>({runs:0,wins:0,score:0,grade:'—',time:0,accuracy:0,combo:0});
const safe=n=>Number.isFinite(n)&&n>=0?Math.floor(n):0;
function normal(o){let b=blank();if(!o||typeof o!=='object')return b;for(let k of Object.keys(b))if(k!=='grade')b[k]=safe(o[k]);b.wins=Math.min(b.runs,b.wins);b.accuracy=Math.min(100,b.accuracy);b.grade=grades.includes(o.grade)?o.grade:'—';return b}
function normalize(o){let records={},daily={};if(o&&typeof o==='object'){for(const [k,v] of Object.entries(o.records||{}))if(/^(ridge|dune|metro|frost|night)\|(easy|normal|hard)$/.test(k))records[k]=normal(v);for(const [k,v] of Object.entries(o.daily||{}))if(/^\d{4}-\d{2}-\d{2}\|(ridge|dune|metro|frost|night)\|(easy|normal|hard)$/.test(k))daily[k]=normal(v)}
 const keys=Object.keys(daily).sort().slice(-60),seen=Array.isArray(o?.seen)?o.seen.filter(x=>typeof x==='string'&&x.length<=120).slice(-80):[];return {records,daily:Object.fromEntries(keys.map(k=>[k,daily[k]])),seen}}
function add(b,r){b=normal(b);b.runs++;b.score=Math.max(b.score,safe(r.score));b.accuracy=Math.max(b.accuracy,Math.min(100,safe(r.accuracy)));b.combo=Math.max(b.combo,safe(r.combo));if(r.clear){b.wins++;if(grades.indexOf(r.grade)>grades.indexOf(b.grade))b.grade=r.grade;let t=safe(r.elapsed);if(t>0)b.time=b.time?Math.min(b.time,t):t}return b}
function record(db,s,r){db=normalize(db);if(s.rules!==5||!['clear','over'].includes(s.phase))return db;const key=s.map+'|'+s.diff;if(s.runId&&db.seen.includes(s.runId))return db;if(s.runId)db.seen.push(s.runId);db.records[key]=add(db.records[key],r);if(s.challenge){const day=s.challenge+'|'+key;db.daily[day]=add(db.daily[day],r)}return normalize(db)}
function get(db,map,diff,day=''){return normal(day?db.daily[day+'|'+map+'|'+diff]:db.records[map+'|'+diff])}
return {normalize,record,get};
});
