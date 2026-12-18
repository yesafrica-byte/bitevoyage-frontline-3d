(function(){
'use strict';
const F=Frontline,clamp=F.clamp;
const PI=Math.PI,normalize=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function perspective(fov,a,n,f){let t=1/Math.tan(fov/2);return [t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function view(eye,target){let z=normalize(eye.map((x,i)=>x-target[i])),x=normalize(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function mult(a,b){let r=Array(16).fill(0);for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[c*4+i]+=a[k*4+i]*b[c*4+k];return r}
const col=s=>[parseInt(s.slice(0,2),16)/255,parseInt(s.slice(2,4),16)/255,parseInt(s.slice(4,6),16)/255];
function tri(out,a,b,c,color,shade=1){for(let v of [a,b,c])out.push(...v,...color.map(n=>n*shade))}
function quad(out,a,b,c,d,color,shade=1){tri(out,a,b,c,color,shade);tri(out,a,c,d,color,shade)}
function box(out,x,y,z,w,h,d,color,rot=0){let c=typeof color==='string'?col(color):color,si=Math.sin(rot),co=Math.cos(rot);let v=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(([a,b,e])=>[x+(a*w/2)*co+(e*d/2)*si,y+b*h,z-(a*w/2)*si+(e*d/2)*co]);for(const [a,b,e,f,s] of [[0,1,5,4,.68],[1,2,6,5,.82],[2,3,7,6,1],[3,0,4,7,.75],[4,5,6,7,1.14],[0,3,2,1,.5]])quad(out,v[a],v[b],v[e],v[f],c,s)}
function circle(out,x,y,z,r,c,n=40,width=.14){c=typeof c==='string'?col(c):c;for(let i=0;i<n;i++){let a=i/n*2*PI,b=(i+1)/n*2*PI;let v=(a,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];quad(out,v(a,r),v(b,r),v(b,r-width),v(a,r-width),c)}}
function hill(out,x,z,r,h,color){let n=12,c=col(color);const pt=(i,ring)=>{let a=i/n*2*PI,rr=r*(1-ring*.62)*(1+.13*Math.sin(i*3.7+x));return [x+Math.cos(a)*rr+ring*2,ring*h*(.68+.13*Math.cos(i*4.2+z)),z+Math.sin(a)*rr-ring*2]};for(let i=0;i<n;i++){let a=i/n*2*PI,sh=.76+.19*Math.sin(a+.6);quad(out,pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1),c,sh);tri(out,pt(i,1),pt(i+1,1),[x+2,h,z-3],c,sh*1.08)}}
const BOSSES={
 ridge:{name:'RIDGE SENTINEL',armor:'4e675d',core:'ffd078',plate:'9aab85',form:0},
 dune:{name:'AMBER TITAN',armor:'81664b',core:'fff09c',plate:'d8af6d',form:1},
 metro:{name:'NEON CORE',armor:'3c5569',core:'80e9ff',plate:'91aebe',form:2},
 frost:{name:'POLAR AEGIS',armor:'597d91',core:'b7f4ff',plate:'d0e6f1',form:3},
 night:{name:'NIGHT SPECTRE',armor:'423e65',core:'e6a6ff',plate:'8078ab',form:4}
};
const THEMES={
ridge:{fog:[.53,.67,.72],ground:['7a8568','7f8c72','839074','818970'],hill:['4b6558','657b68','788b7a'],wall:'677c73',roof:'a3a99a',trim:'a2b5a2',dark:'243a3e',crate:'8c8867',road:'a2a18a',veg:'49654a',sun:[.88,.83,.65]},
dune:{fog:[.80,.69,.50],ground:['ad925f','b89b66','b49a6b','b99f71'],hill:['a3885c','b2986c','c9aa75'],wall:'a99a78',roof:'d2ba91',trim:'d4c39d',dark:'4c4941',crate:'937749',road:'c9b18b',veg:'7c7853',sun:[1,.90,.68]},
metro:{fog:[.47,.57,.63],ground:['777c7a','747c80','818785','797e80'],hill:['4f5a5e','687277','59676d'],wall:'7b8789',roof:'a9adab',trim:'adb9b6',dark:'283b44',crate:'6d7c79',road:'b3b3a4',veg:'576b58',sun:[.76,.84,.89]},
frost:{fog:[.69,.80,.86],ground:['c1d1d4','c5d7da','bacbd1','c9dbdf'],hill:['8ba9bc','a5bdc7','c0d4dc'],wall:'758f9e',roof:'d8edf2',trim:'c0dfe3',dark:'2f4c5f',crate:'7d9ca5',road:'8da7aa',veg:'426477',sun:[.89,.96,1]},
night:{fog:[.13,.23,.32],ground:['263e48','2c454e','304955','29424c'],hill:['233644','304656','3b5260'],wall:'3d5964',roof:'719097',trim:'527c87',dark:'101f2b',crate:'51696a',road:'779198',veg:'263c46',sun:[.57,.74,.89]}
};
function cylinder(out,x,y,z,rx,rz,h,color,n=10,rot=0,topScale=1){let c=typeof color==='string'?col(color):color,pt=(a,top)=>[x+Math.cos(a)*rx*(top?topScale:1),y+(top?h:0),z+Math.sin(a)*rz*(top?topScale:1)];for(let i=0;i<n;i++){let a=i/n*PI*2+rot,b=(i+1)/n*PI*2+rot;quad(out,pt(a,0),pt(b,0),pt(b,1),pt(a,1),c,.72+.28*Math.cos(a-.6));if(topScale>0)tri(out,pt(a,1),pt(b,1),[x,y+h,z],c,1.13)}}
function orb(out,x,y,z,rx,ry,rz,c,n=10,bands=5){c=typeof c==='string'?col(c):c;let pt=(a,b)=>[x+rx*Math.cos(a)*Math.sin(b),y+ry*Math.cos(b),z+rz*Math.sin(a)*Math.sin(b)];for(let j=0;j<bands;j++){let v=j/bands*PI,v2=(j+1)/bands*PI;for(let i=0;i<n;i++){let a=i/n*2*PI,b=(i+1)/n*2*PI;quad(out,pt(a,v),pt(b,v),pt(b,v2),pt(a,v2),c,.65+.34*Math.sin(v+.6)*Math.cos(a-.8)+.16*Math.cos(v))}}}
function beam(out,a,b,r,c){let d=b.map((v,i)=>v-a[i]),u=normalize(cross(d,[0,1,0]));if(Math.hypot(...u)<.1)u=[1,0,0];let v=normalize(cross(d,u)),color=typeof c==='string'?col(c):c;for(let i=0;i<5;i++){let p=i*PI*2/5,q=(i+1)*PI*2/5,pt=(o,t)=>o.map((x,k)=>x+r*(u[k]*Math.cos(t)+v[k]*Math.sin(t)));quad(out,pt(a,p),pt(a,q),pt(b,q),pt(b,p),color)}}
function chassis(out,x,y,z,w,h,d,color){let c=typeof color==='string'?col(color):color,cut=Math.min(w,h)*.18,ring=[[-w/2+cut,0],[w/2-cut,0],[w/2,cut],[w/2,h-cut],[w/2-cut,h],[-w/2+cut,h],[-w/2,h-cut],[-w/2,cut]],p=(i,f)=>[x+ring[i%8][0],y+ring[i%8][1],z+d*f/2];for(let i=0;i<8;i++){let shade=[.56,.71,.84,1.03,1.16,.96,.79,.64][i];quad(out,p(i,-1),p(i+1,-1),p(i+1,1),p(i,1),c,shade);tri(out,p(i,-1),p(i+1,-1),[x,y+h/2,z-d/2],c,.78);tri(out,p(i,1),p(i+1,1),[x,y+h/2,z+d/2],c,.69)}}
function shadow(out,x,z,rx,rz,c,y=.016){let color=typeof c==='string'?col(c):c;for(let i=0;i<15;i++){let a=i/15*PI*2,b=(i+1)/15*PI*2;tri(out,[x,y,z],[x+Math.cos(a)*rx,y,z+Math.sin(a)*rz],[x+Math.cos(b)*rx,y,z+Math.sin(b)*rz],color)}}
function makeScene(key){let m=F.config(key),theme=THEMES[m.theme],out=[],seed=m.seed;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Sky shell: shader supplies atmospheric gradient and soft cloud bands.
 box(out,0,-35,-20,270,180,270,'a0b8bf');
 for(let x=-75;x<75;x+=4)for(let z=-106;z<46;z+=4){let c=col(theme.ground[Math.floor(rand()*theme.ground.length)]);quad(out,[x,0,z],[x+4,0,z],[x+4,0,z+4],[x,0,z+4],c)}
 for(let i=0;i<34;i++){let a=i/34*PI*2,r=72+rand()*22;let xx=Math.cos(a)*r,zz=Math.sin(a)*r-20;if(key==='metro'){let h=10+rand()*24;box(out,xx,0,zz,8+rand()*8,h,8+rand()*9,theme.hill[i%3]);for(let j=3;j<h-1;j+=3)box(out,xx,j,zz+5,3,.5,.06,'667d83')}else hill(out,xx,zz,13+rand()*15,10+rand()*22,theme.hill[i%3])}
 for(let z=-61;z<21;z+=4){box(out,-34.7,0,z,.25,.7,.25,theme.trim);box(out,34.7,0,z,.25,.7,.25,theme.trim);if(z<17){box(out,-34.7,.42,z+2,.12,.12,4,theme.dark);box(out,34.7,.42,z+2,.12,.12,4,theme.dark)}}
 for(let i=0;i<m.obstacles.length;i++){let o=m.obstacles[i],wall=o.h>2,shade=theme.hill[0];shadow(out,o.x+.8,o.z+.5,o.w*.68,o.d*.71,shade);box(out,o.x,0,o.z,o.w,o.h,o.d,wall?theme.wall:theme.crate);box(out,o.x,o.h,o.z,o.w+.16,.14,o.d+.16,theme.roof);
  if(wall){const stories=Math.max(1,Math.floor(o.h/2.25));for(let j=0;j<stories;j++){let y=.85+j*2.2;for(let n=-1;n<=1;n++){box(out,o.x+n*o.w*.27,y,o.z+o.d/2+.02,o.w*.17,.54,.045,theme.dark);box(out,o.x+n*o.w*.27,y+.45,o.z+o.d/2+.055,o.w*.18,.07,.07,key==='night'?'93d7b7':theme.trim);box(out,o.x+o.w/2+.02,y,o.z+n*o.d*.27,.045,.54,o.d*.17,theme.dark)}box(out,o.x,y+.72,o.z+o.d/2+.035,o.w,.09,.08,theme.trim)}
  box(out,o.x,0,o.z+o.d/2+.023,o.w*.21,Math.min(1.7,o.h*.55),.05,theme.dark);for(let j of [-1,1]){box(out,o.x+j*o.w*.46,0,o.z+o.d/2+.04,.13,o.h,.1,theme.trim);box(out,o.x+o.w/2+.04,0,o.z+j*o.d*.46,.1,o.h,.13,theme.trim)}box(out,o.x,o.h+.14,o.z,o.w*.55,.24,o.d*.5,theme.dark);if(i%3===0){cylinder(out,o.x,o.h+.3,o.z,.06,.06,1.2,theme.trim,6);box(out,o.x,o.h+1.35,o.z,.65,.12,.12,key==='night'?'7ee4c5':'e1be71')}}
  else{for(let j=-1;j<=1;j++){box(out,o.x+j*o.w*.3,.07,o.z+o.d/2+.03,.09,o.h*.88,.05,theme.trim);box(out,o.x+j*o.w*.3,o.h-.15,o.z,o.w*.12,.12,o.d+.06,theme.dark)}}
 }
 for(let i=0;i<115;i++){let x=rand()*66-33,z=rand()*80-60;if(F.blocked(x,z,1.0,key)||m.goals.some(g=>F.dist(g,{x,z})<5.8)||F.dist({x,z},{x:0,z:13})<3)continue;let size=.25+rand()*.37;if(i%7===0&&key==='ridge'||i%8===0&&key==='frost'){cylinder(out,x,0,z,.12,.12,1.0,'655b49',6);cylinder(out,x,.5,z,.65,.65,1.6,theme.veg,7,0,0);cylinder(out,x,1.15,z,.46,.46,1.4,key==='frost'?'c7d8dd':theme.veg,7,0,0)}else if(key==='dune'){orb(out,x,size*.32,z,size,size*.4,size*.73,theme.hill[i%3],6,3)}else{cylinder(out,x,0,z,size,size,.18+rand()*.25,theme.veg,5,0,.32)}}
 // Premium decorative geometry, entirely within existing obstacle/roof footprints.
 for(let i=0;i<m.obstacles.length;i++){const o=m.obstacles[i];if(o.h<2.1)continue;
  const y=o.h+.15,accent=key==='night'?'73bcbf':key==='frost'?'c0e7f3':key==='dune'?'dfbe80':key==='metro'?'90b7c3':'a5b49a';
  for(let j of [-1,1]){
   box(out,o.x+j*o.w*.32,.0,o.z+o.d/2+.055,.18,Math.max(.2,o.h*.87),.07,theme.dark);
   box(out,o.x+j*o.w*.32,.1,o.z-o.d/2-.05,.17,Math.max(.2,o.h*.85),.07,theme.trim);
  }
  if(key==='metro'){for(let v of [-1,0,1])box(out,o.x+v*o.w*.18,y,o.z,.22,.22,o.d*.55,theme.dark);box(out,o.x,y+.22,o.z,o.w*.68,.05,.11,accent)}
  else if(key==='night'){box(out,o.x,y,o.z,o.w*.74,.055,o.d*.66,theme.dark);for(let j of [-1,1])box(out,o.x+j*o.w*.27,y+.055,o.z,.09,.06,o.d*.65,accent)}
  else if(key==='frost'){box(out,o.x,y,o.z,o.w*.72,.16,o.d*.58,'d9e9ed');box(out,o.x,y+.17,o.z,o.w*.32,.06,o.d*.48,theme.dark)}
  else if(key==='dune'){for(let j of [-1,1])box(out,o.x+j*o.w*.17,y,o.z,o.w*.22,.065,o.d*.55,accent)}
  else{box(out,o.x,y,o.z,o.w*.42,.08,o.d*.42,theme.dark);box(out,o.x,y+.09,o.z,o.w*.32,.06,o.d*.32,accent)}
 }
 // Flat ground markings are decorative only: no extra collision shapes.
 for(const g of m.goals){const c=col(key==='night'?'527b87':key==='frost'?'91aeb7':key==='dune'?'c7ad77':'809b8e');
  for(let j=0;j<8;j++){let a=j*PI/4,r=5.9,x=g.x+Math.cos(a)*r,z=g.z+Math.sin(a)*r;if(!F.blocked(x,z,.45,key))box(out,x,.013,z,.48,.012,.14,c,-a)}
 }
 // Walkable markings and goal pads: decoration does not change collision.
 for(let i=0;i<63;i++){let z=15-i*1.2;quad(out,[-.055,.009,z],[.055,.009,z],[.055,.009,z-.55],[-.055,.009,z-.55],col(theme.road))}
 for(let g of m.goals){circle(out,g.x,.018,g.z,5.5,theme.road,48,.08);for(let j=0;j<8;j++){let a=j*PI*.25;box(out,g.x+Math.sin(a)*4.85,.018,g.z+Math.cos(a)*4.85,.32,.055,.16,'e3bd77',a)}}
 return out
}
function robot(out,e,player,theme,detail=true,friendly=false,boss=BOSSES.ridge){let a=e.yaw||0,sc=e.kind==='warden'?1.24:e.kind==='scout'?.85:1,osc=Math.sin(e.walk*8),bob=Math.abs(osc)*.042,body=e.hit?'eaa75c':friendly?'335f63':e.kind==='warden'?boss.armor:e.kind==='guard'?'536575':'435964',accent=friendly?'91d5c7':e.kind==='warden'?boss.core:'f98c73',metal='6d7f83';const point=(x,y,z)=>[e.x+(x*Math.cos(a)+z*Math.sin(a))*sc,(y+bob)*sc,e.z+(-x*Math.sin(a)+z*Math.cos(a))*sc],b=(x,y,z,w,h,d,c)=>{let p=point(x,y,z);box(out,...p,w*sc,h*sc,d*sc,c,a)},o=(x,y,z,rx,ry,rz,c)=>{let p=point(x,y,z);orb(out,...p,rx*sc,ry*sc,rz*sc,c,detail?8:6,detail?4:2)};
 shadow(out,e.x,e.z,.68*sc,.48*sc,theme.hill[0],.023);b(0,.64,0,.62,.67,.43,body);b(0,.95,.19,.52,.29,.13,metal);b(0,1.04,.27,.4,.08,.052,accent);b(0,.54,0,.42,.16,.34,'273744');o(0,1.5,0,.28,.24,.25,metal);b(0,1.48,.225,.38,.09,.10,accent);b(0,1.38,.195,.38,.055,.08,'1e3442');for(let side of [-1,1]){let dz=osc*.16*side;b(side*.18,.31,dz,.22,.28,.25,body);b(side*.18,.04,-dz,.25,.27,.34,'21343e');o(side*.40,1.12,0,.18,.15,.17,metal);b(side*.43,.70,osc*.11*side,.21,.35,.25,body);b(side*.43,.60,.09,.22,.12,.26,'2a4250')}
 b(.35,.70,.28,.18,.18,.38,'263943');if(detail){b(0,.8,-.26,.34,.41,.18,'324b55');for(let j of [-1,1])b(j*.21,.87,.23,.075,.26,.052,accent);b(0,1.74,0,.07,.12,.08,body)}
 if(e.kind==='warden'){
  b(0,1.22,0,.86,.14,.5,boss.plate);for(let j of [-1,1]){b(j*.43,1.00,.035,.25,.29,.37,boss.plate);b(j*.43,.83,.25,.21,.11,.12,boss.core);b(j*.24,.68,.235,.10,.25,.06,boss.plate)}
  o(0,.96,.28,.17,.17,.085,boss.core);b(0,1.64,.10,.36,.10,.32,boss.plate);b(0,1.68,.29,.28,.055,.035,boss.core);
  if(detail){if(boss.form===0){for(let j of [-1,1])b(j*.20,1.51,.25,.09,.16,.07,boss.plate)}
   else if(boss.form===1)b(0,.70,.27,.46,.12,.07,boss.plate);
   else if(boss.form===2){for(let j of [-1,1])b(j*.22,.89,.30,.048,.28,.045,boss.core)}
   else if(boss.form===3){for(let j of [-1,1])b(j*.28,1.19,.23,.13,.18,.08,boss.plate)}
   else{b(0,1.34,.20,.42,.08,.08,boss.core);b(0,.56,.23,.32,.08,.06,boss.core)}}
 }
}
function create(canvas){
 let gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'});if(!gl)throw Error('WebGL을 사용할 수 없습니다.');
 const vs='attribute vec3 p;attribute vec3 c;uniform mat4 vp;uniform mediump vec3 eye;varying vec3 v;varying vec3 wp;varying float fd;void main(){gl_Position=vp*vec4(p,1.);v=c;wp=p;fd=distance(p,eye);}';
 const fs=`precision mediump float;
 varying vec3 v;varying vec3 wp;varying float fd;
 uniform vec3 fog;uniform vec3 eye;uniform vec3 sun;uniform float mood;uniform float low;uniform float overlay;
 float hash(vec2 p){return fract(sin(dot(mod(p,61.),vec2(12.9898,78.233)))*4375.45);}
 void main(){
 vec3 d=normalize(wp-eye);
 if(overlay<.5&&(abs(wp.x)>120.||abs(wp.z+20.)>120.||wp.y>135.)){
   float h=max(0.,d.y);float cloud=sin(d.x*13.+sin(d.z*10.)*1.7)*sin(d.z*17.+d.y*5.);
   vec3 top=mix(fog,vec3(.10,.29,.51),.55);
   if(mood>3.5)top=vec3(.035,.075,.16);
   vec3 sky=mix(fog,top,smoothstep(0.,.85,h));
   float light=max(0.,dot(d,normalize(vec3(-.42,.43,-.82))));
   if(mood<3.5){sky+=sun*(.10*pow(light,7.)+.48*smoothstep(.996,.999,light));sky+=max(0.,cloud-.55)*.19*smoothstep(.03,.3,h);}
   else{float star=step(.984,hash(floor(d.xz*220.)))*smoothstep(.15,.55,h);sky+=vec3(.36,.45,.58)*star;}
   gl_FragColor=vec4(clamp(sky,0.,1.),1.);return;
 }
 float f=smoothstep(20.,118.,fd);float n=hash(floor(wp.xz*13.+wp.y*2.));float grain=(n-.5)*.042*(1.-smoothstep(2.,50.,fd));
 vec3 base=clamp(v+grain,0.,1.);
 if(overlay<.5){
   if(wp.y<.008&&low<.5){float pattern=sin(wp.x*.64+sin(wp.z*.42))*sin(wp.z*.43);base+=pattern*.027;}
   if(wp.y>.04&&wp.y<1.15)base*=mix(.88,1.,smoothstep(.04,1.15,wp.y));
   float warm=clamp(.5+wp.x*.003,0.,1.);base=mix(base,base*sun*1.12,.17+warm*.12);
   if(mood>3.5)base=mix(base,base*vec3(.84,.95,1.15),.30);
 }
 gl_FragColor=vec4(clamp(mix(base,fog,f*.86),0.,1.),1.);
 }`;
 function sh(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let program=gl.createProgram();gl.attachShader(program,sh(gl.VERTEX_SHADER,vs));gl.attachShader(program,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const attrP=gl.getAttribLocation(program,'p'),attrC=gl.getAttribLocation(program,'c'),uVP=gl.getUniformLocation(program,'vp'),uEye=gl.getUniformLocation(program,'eye'),uFog=gl.getUniformLocation(program,'fog'),uSun=gl.getUniformLocation(program,'sun'),uMood=gl.getUniformLocation(program,'mood'),uLow=gl.getUniformLocation(program,'low'),uOverlay=gl.getUniformLocation(program,'overlay');
 gl.enableVertexAttribArray(attrP);gl.enableVertexAttribArray(attrC);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 const staticBuffer=gl.createBuffer(),dynamicBuffer=gl.createBuffer(),viewBuffer=gl.createBuffer();let staticCount=0,current='';function loadScene(key){if(key===current)return;let stat=makeScene(key);gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(stat),gl.STATIC_DRAW);staticCount=stat.length/6;current=key}
 const dynArrays=new Map(),geometry=[],firstPerson=[];
 function drawBuffer(b,count,arr){gl.bindBuffer(gl.ARRAY_BUFFER,b);if(arr){
  if(typeof gl.bufferSubData==='function'){
   let a=dynArrays.get(b);if(!a||a.length<arr.length){let cap=1024;while(cap<arr.length)cap*=2;a=new Float32Array(cap);dynArrays.set(b,a);gl.bufferData(gl.ARRAY_BUFFER,a.byteLength,gl.DYNAMIC_DRAW)}
   a.set(arr);gl.bufferSubData(gl.ARRAY_BUFFER,0,a.subarray(0,arr.length));
  }else gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
 }gl.vertexAttribPointer(attrP,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(attrC,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,count)}
 const lowDevice=(typeof navigator!=='undefined'&&((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)));
 let quality='auto',factor=lowDevice?.82:1,avg=16.7,qualityTime=0,detail='normal';
 function draw(s,dt=1/60,third=false){let m=F.config(s),theme=THEMES[m.theme];loadScene(s.map||'ridge');avg=avg*.97+dt*1000*.03;let q=quality==='high'?Math.min(2,devicePixelRatio||1):quality==='low'?.75:Math.min(1.4,devicePixelRatio||1);qualityTime+=dt;if(qualityTime>1){qualityTime=0;if(quality==='auto'&&avg>25)factor=Math.max(.55,factor-.1);else if(avg<18)factor=Math.min(1,factor+.05)}const simple=quality==='low'||(quality==='auto'&&factor<.82);detail=simple?'low':'normal';q=Math.min(q*factor,Math.sqrt((simple?1450000:2300000)/Math.max(1,canvas.clientWidth*canvas.clientHeight)));let w=Math.max(1,Math.round(canvas.clientWidth*q)),h=Math.max(1,Math.round(canvas.clientHeight*q));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(...theme.fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let p=s.p,sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),back=3.5;if(third)for(const o of m.obstacles)back=Math.min(back,Math.max(.4,F.rayBox(p.x,p.z,-sy,cy,o)-.3));let eye=third?[p.x-sy*back+cy*.55,2.5,p.z+cy*back+sy*.55]:[p.x,1.62,p.z],target=[p.x+sy*20,1.62+Math.tan(p.pitch)*20,p.z-cy*20];let projection=perspective(PI*.40,w/h,.08,240),vp=mult(projection,view(eye,target));gl.uniformMatrix4fv(uVP,false,vp);gl.uniform3fv(uEye,eye);gl.uniform3fv(uFog,theme.fog);gl.uniform3fv(uSun,theme.sun);gl.uniform1f(uMood,['ridge','dune','metro','frost','night'].indexOf(s.map));gl.uniform1f(uLow,simple?1:0);gl.uniform1f(uOverlay,0);drawBuffer(staticBuffer,staticCount);
 const a=geometry;a.length=0;m.goals.forEach((g,i)=>{let active=i===s.stage,c=i<s.stage?'5fe2c0':active?'f3cf68':'73888c';circle(a,g.x,.055,g.z,5.25,c,48,.20);cylinder(a,g.x,0,g.z,.095,.095,4.05,'c8d5cb',8);let flutter=Math.sin(s.elapsed*2)*.14;box(a,g.x+.53,3.35,g.z+flutter,1.05,.54,.08,c);if(active){circle(a,g.x,.063,g.z,4.7,'ffd979',36,.09);cylinder(a,g.x,0,g.z,.65,.65,.16,'a28c56',10);for(let k=0;k<3;k++)circle(a,g.x,.11+k*.06,g.z,.52+k*.07,c,16,.07);
 if(s.capture>0){const segments=48,done=Math.ceil(s.capture*segments);for(let j=0;j<done;j++){let a1=j/segments*PI*2,b1=(j+1)/segments*PI*2,v=(t,r)=>[g.x+Math.cos(t)*r,.095,g.z+Math.sin(t)*r];quad(a,v(a1,5.05),v(b1,5.05),v(b1,4.76),v(a1,4.76),col('85f0bc'))}}
 }}); 
 for(const e of s.enemies){if(e.dead)continue;if(F.dist(e,p)>72)continue;robot(a,e,p,theme,!simple&&F.dist(e,p)<32,false,BOSSES[s.map]||BOSSES.ridge);
 if(e.charge>0){const pulse=1+(1-e.charge/.65)*1.7;circle(a,e.x,.045,e.z,pulse,'ffb858',28,.17)}
 if(e.hp<e.maxHp&&F.dist(e,p)<27){const y=e.kind==='warden'?2.48:1.96,dx=Math.cos(p.yaw)*.58,dz=Math.sin(p.yaw)*.58,portion=clamp(e.hp/e.maxHp,0,1),a0=[e.x-dx,y,e.z-dz],a1=[e.x+dx,y,e.z+dz],a2=[e.x-dx+2*dx*portion,y,e.z-dz+2*dz*portion];beam(a,a0,a1,.046,'283a3b');if(portion>0)beam(a,[a0[0],y+.018,a0[2]],[a2[0],y+.018,a2[2]],.032,'83e2ae')}}
 if(third)robot(a,{x:p.x,z:p.z,yaw:p.yaw+PI,walk:s.elapsed*2,kind:'drone',hit:0},p,theme,true,true);
 for(const e of s.fx){let t=1-e.t/e.max,c=e.type==='beam'?'ff896b':e.type==='hit'?'ffedb3':e.type==='tracer'?(['ffdf9d','bdeaff','eed087','ffba79'][e.weapon]||'ffdf9d'):'ffc262';if(e.type==='tracer'||e.type==='beam'){beam(a,[e.x1,e.y1,e.z1],[e.x,e.y,e.z],e.type==='beam'?.024:.019,c);continue}
 circle(a,e.x,.075,e.z,Math.max(.15,e.r*t),c,24,.15);let count=simple?4:13;for(let i=0;i<count;i++){let ang=i*PI*2/count+t,r=e.r*Math.min(1,t*1.7)*.6,y=(e.y||.25)+Math.sin(t*PI)*(e.type==='hit'?.3:1.6+i%3*.22);orb(a,e.x+Math.cos(ang)*r,y,e.z+Math.sin(ang)*r,.07+.14*(1-t),.08+.1*(1-t),.09,c,5,2)}if(e.type==='blast'||e.type==='burst'||e.type==='support'){
 if(!simple){circle(a,e.x,.081,e.z,Math.max(.2,e.r*t*.77),'ffe4aa',32,.09);for(let j=0;j<4;j++){let theta=j*1.57+t*.5,r=e.r*t*.38;orb(a,e.x+Math.cos(theta)*r,.45+t*.8,e.z+Math.sin(theta)*r,.2+t*.23,.17+t*.28,.2+t*.23,t>.6?'71858a':'ffd17b',6,3)}}
 orb(a,e.x,.3+t*1.2,e.z,Math.min(e.r*.42,.6+t*1.2),.3+t*1.1,Math.min(e.r*.42,.6+t*1.2),t>.58?'73828a':'f2a655',8,4);if(e.type==='support')beam(a,[e.x,12,e.z],[e.x,.1,e.z],.06,'f9db8d')}}
 drawBuffer(dynamicBuffer,a.length/6,a);
 if(!third){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(uVP,false,projection);gl.uniform3fv(uEye,[0,0,0]);gl.uniform3fv(uFog,[.5,.6,.63]);gl.uniform1f(uOverlay,1);const b=firstPerson;b.length=0;let k=s.kick*([.075,.14,.06,.17][s.weapon]||.1),re=s.reload?Math.sin(s.reload*3)*.16:0,side=.18,base=-.47-re,bar=s.weapon===1?.47:s.weapon===3?.22:.34,wide=s.weapon===2?.27:s.weapon===3?.3:.21;
 chassis(b,side,base,-.78+k,wide,.19,.46,'24343e');chassis(b,side,base+.13,-1.03+k,wide*.85,.115,.50,'52676b');beam(b,[side,base+.18,-1.18+k],[side,base+.18,-1.31-bar+k],.043,'394e58');chassis(b,side,base+.125,-1.26+k,wide*.58,.11,.26,'354b55');box(b,side,base-.14,-.74+k,.15,.17,.18,'1c2d37');chassis(b,side+.115,base-.15,-.56+k,.25,.17,.3,'617779');chassis(b,side-.09,base-.11,-1.08+k,.19,.12,.26,'435c60');
 for(let i=0;i<5;i++)box(b,side,base+.255,-.86-i*.064+k,.15,.027,.033,'889c99');for(let i of [-1,1])box(b,side+i*wide*.45,base+.066,-.98+k,.04,.09,.36,'607579');
 box(b,side,base+.255,-.93+k,.062,.053,.07,'dfbc78');box(b,side,base+.246,-.61+k,.09,.045,.09,'3a525b');
 if(s.weapon===1){box(b,side,base+.26,-.97+k,.13,.12,.37,'202e37');box(b,side,base+.26,-1.18+k,.17,.14,.07,'627987');box(b,side,base+.26,-1.223+k,.10,.10,.025,'8eb8b2')}if(s.weapon===2){box(b,side,base-.05,-.98+k,.28,.24,.25,'626b58');box(b,side,base+.13,-1.38+k,.13,.13,.24,'34464c')}if(s.weapon===3){box(b,side,base+.06,-1.16+k,.29,.24,.47,'718070');box(b,side,base+.095,-1.43+k,.19,.17,.04,'26373a')}
 if(s.flash>0){const muzzle=-1.31-bar+k,c=['ffcf76','b4e4fa','ffcf76','ffa967'][s.weapon]||'ffcf76',size=s.weapon===3?.23:s.weapon===1?.11:.15;orb(b,side,base+.18,muzzle-.09,size,size*.8,.19,c,7,3);if(!simple)orb(b,side,base+.18,muzzle-.22,size*.5,size*.5,.15,'fff1bd',6,3)}drawBuffer(viewBuffer,b.length/6,b)}
 }
 return {draw,quality:v=>{quality=v;factor=v==='auto'&&lowDevice?.82:1},info:()=>({detail,triangles:staticCount/3,width:canvas.width,height:canvas.height,avg:Math.round(avg)})};
}
window.FrontlineRenderer={create,BOSSES};
})();
