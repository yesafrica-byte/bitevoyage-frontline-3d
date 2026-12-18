(()=>{'use strict';
 const root=document.getElementById('bv-frontline-blog');if(!root||root.dataset.flInit)return;root.dataset.flInit='1';
 const frame=document.getElementById('bv-frontline-frame'),section=document.getElementById('frontline-play'),loader=document.getElementById('bv-frontline-load'),fit=document.getElementById('bv-frontline-fit');
 if(!frame||!section||!loader)return;
 const origin=new URL(frame.dataset.src,location.href).origin;let loaded=false,ready=false,pending=null,lastViewport='',inView=true,raf=0,timeout=0;
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function viewport(){const v=window.visualViewport;return {width:v?.width||window.innerWidth,height:v?.height||window.innerHeight}}
 function header(){let v=viewport(),h=0;for(let x of [v.width*.1,v.width*.5,v.width*.9]){for(let y of [1,Math.min(32,v.height*.08)]){for(let el of document.elementsFromPoint(x,y)){for(let n=el;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n),r=n.getBoundingClientRect();if(['fixed','sticky'].includes(cs.position)&&r.top<=8&&r.bottom>0&&r.height<Math.min(220,v.height*.32)&&r.width>v.width*.4)h=Math.max(h,r.bottom)}}}}return Math.max(h,0)+8}
 function scrollToSection(el,smooth=true){const top=Math.max(0,el.getBoundingClientRect().top+window.scrollY-header());window.scrollTo({top,behavior:smooth&&!motion()?'smooth':'instant'})}
 function send(type,payload={}){if(loaded&&frame.contentWindow)frame.contentWindow.postMessage({type,...payload},origin)}
 function visibility(){if(ready)send('bv-frontline-visibility',{visible:inView&&!document.hidden})}
 function measure(force=false){raf=0;if(!loaded)return;const availableHeight=Math.max(200,Math.floor(viewport().height-header()-(frame.getBoundingClientRect().top-section.getBoundingClientRect().top)-6));
 const width=Math.round(frame.clientWidth||section.clientWidth),key=availableHeight+'|'+width;if(force||key!==lastViewport){lastViewport=key;send('bv-frontline-viewport',{availableHeight,width})}}
 function queueMeasure(){if(!raf)raf=requestAnimationFrame(()=>measure())}
 function load(){if(loaded)return;loaded=true;frame.hidden=false;frame.style.height=Math.max(360,Math.min(760,viewport().height-header()-45))+'px';frame.src=frame.dataset.src;loader.hidden=true;timeout=window.setTimeout(()=>{if(!ready&&fit)fit.hidden=false},8000)}
 frame.addEventListener('load',()=>{ready=false;lastViewport='';measure(true)});
 window.addEventListener('message',e=>{if(e.origin!==origin||e.source!==frame.contentWindow||!e.data||e.data.version!==3)return;const d=e.data;
 switch(d.type){case 'bv-frontline-ready':ready=true;clearTimeout(timeout);measure(true);visibility();if(pending){send('bv-frontline-select',{map:pending});pending=null}break;
 case 'bv-frontline-height':if(!Number.isFinite(d.height))return;{const h=Math.round(Math.max(240,Math.min(1500,d.height)));if(frame.style.height!==h+'px')frame.style.height=h+'px';if(fit)fit.hidden=!d.limited}break;
 case 'bv-frontline-scroll':scrollToSection(section,false);queueMeasure();break;
 case 'bv-frontline-hub':{const hub=document.getElementById('frontline-hub');if(hub)scrollToSection(hub);break}
 }});
 root.addEventListener('click',e=>{const a=e.target.closest('a,button');if(!a||!root.contains(a)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const map=a.dataset.flMap;
 if(map&&['ridge','dune','metro','frost','night'].includes(map)){e.preventDefault();load();if(ready)send('bv-frontline-select',{map});else pending=map;history.replaceState(null,'','#frontline-play');scrollToSection(section);return}
 const hash=a.getAttribute('href');if(!hash||!hash.startsWith('#'))return;const target=document.getElementById(hash.slice(1));if(!target||!root.contains(target))return;e.preventDefault();if(target===section)load();history.replaceState(null,'',hash);scrollToSection(target);queueMeasure()});
 function hashLoad(){if(location.hash==='#frontline-play'){load();requestAnimationFrame(()=>scrollToSection(section,false))}}hashLoad();window.addEventListener('hashchange',hashLoad);
 window.addEventListener('resize',queueMeasure);window.visualViewport?.addEventListener('resize',queueMeasure);document.addEventListener('visibilitychange',visibility);
 if('ResizeObserver'in window)new ResizeObserver(queueMeasure).observe(section);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&(entries[0].intersectionRatio===undefined||entries[0].intersectionRatio>=.12);visibility()},{threshold:[0,.12]}).observe(section);
 // Exactly one request per manual slot. Never refresh during play.
 const slots=[...root.querySelectorAll('ins.adsbygoogle')];
 function requestAd(ins){if(ins.dataset.flPushed||ins.dataset.adsbygoogleStatus)return;ins.dataset.flPushed='1';try{if(!document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')){const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9524179834302691';document.head.appendChild(s)}(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(err){console.warn('Ad slot not available',err)}}
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){requestAd(e.target);observer.unobserve(e.target)}},{rootMargin:'200px 0px'});slots.forEach(el=>observer.observe(el))}else slots.forEach(requestAd);
})();
