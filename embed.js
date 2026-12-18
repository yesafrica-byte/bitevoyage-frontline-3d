(()=>{'use strict';
 if(parent===window||new URLSearchParams(location.search).get('embed')!=='1')return;
 const origins=new Set(['https://www.bitevoyage.com','https://bitevoyage.com',location.origin]);
 let host=null,available=550,width=0,lastH=0,lastLimited=null,queued=false;
 const app=document.getElementById('app'),stage=document.getElementById('stage');
 if(!app||!stage)return;
 document.body.classList.add('fl-embed');
 function send(type,extra={}){if(host)parent.postMessage({type,version:3,...extra},host)}
 function dispatch(type,detail){document.dispatchEvent(new CustomEvent(type,{detail}))}
 function measure(){queued=false;if(!host||document.fullscreenElement||document.body.classList.contains('focusMode'))return;
   document.body.classList.toggle('fl-compact',available<560);
   const chrome=Math.max(0,app.getBoundingClientRect().height-stage.getBoundingClientRect().height);
   const min=width>=540?195:265,target=Math.round(Math.max(min,Math.min(680,available-chrome-5)));
   document.body.style.setProperty('--fl-stage-h',target+'px');
   const h=Math.ceil(app.getBoundingClientRect().height+1);
   const limited=h>available+3;if(Math.abs(h-lastH)>1||lastLimited!==limited){lastH=h;lastLimited=limited;send('bv-frontline-height',{height:h,limited})}
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(measure)}}
 window.addEventListener('message',e=>{
   if(e.source!==parent||!origins.has(e.origin)||!e.data||typeof e.data!=='object')return;
   const d=e.data;if(d.type==='bv-frontline-viewport'){
     if(!Number.isFinite(d.availableHeight)||!Number.isFinite(d.width))return;
     const first=!host;host=e.origin;window.BVFrontlineEmbedded=true;
     available=Math.max(200,Math.min(1400,d.availableHeight));width=Math.max(240,Math.min(1600,d.width));
     if(first)send('bv-frontline-ready');schedule();
   }else if(e.origin===host&&d.type==='bv-frontline-select'&&['ridge','dune','metro','frost','night'].includes(d.map)){
     dispatch('bv-frontline-select',{map:d.map});
   }else if(e.origin===host&&d.type==='bv-frontline-visibility'&&typeof d.visible==='boolean'){
     dispatch('bv-frontline-visibility',{visible:d.visible});
   }
 });
 document.addEventListener('bv-frontline-scroll',e=>send('bv-frontline-scroll',{reason:e.detail?.reason==='new'?'new':'start'}));
 document.addEventListener('bv-frontline-hub',()=>send('bv-frontline-hub'));
 document.addEventListener('fullscreenchange',schedule);
 if('ResizeObserver'in window)new ResizeObserver(schedule).observe(app);
 window.addEventListener('resize',schedule);
})();
