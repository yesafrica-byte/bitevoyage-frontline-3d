(()=>{'use strict';
 const c=window.BVFrontlinePWA,btn=document.getElementById('install'),msg=document.getElementById('install-status'),online=document.getElementById('online');
 if(!c)return;
 online.href=c.blogURL+c.anchor;
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 if(standalone){location.replace('launch.html');return}
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(navigator.userAgent);document.getElementById(ios?'ios':android?'android':'pc').open=true;
 let request=null;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();request=e;btn.hidden=false;msg.textContent='앱 설치를 선택하면 기기의 설치 확인창이 열립니다.'});
 btn.addEventListener('click',async()=>{if(!request)return;const p=request;request=null;btn.disabled=true;
  try{await p.prompt();const r=await p.userChoice;msg.textContent=r.outcome==='accepted'?'설치 요청을 승인했습니다. 홈 화면 또는 앱 목록을 확인하세요.':'설치를 취소했습니다. 브라우저 메뉴에서도 설치할 수 있습니다.';}
  catch{msg.textContent='브라우저 메뉴에서 앱 설치를 이용하세요.'}
  finally{btn.hidden=!request;btn.disabled=false}
 });
 window.addEventListener('appinstalled',()=>{request=null;btn.hidden=true;msg.textContent='설치되었습니다. 홈 화면 또는 앱 목록에서 Frontline 3D를 실행하세요.'});
})();
