(()=>{'use strict';
 if(window!==window.top||!('serviceWorker'in navigator)||!window.BVFrontlinePWA)return;
 const c=window.BVFrontlinePWA,stat=document.getElementById('cache-status');
 const tell=t=>{if(stat)stat.textContent=t};
 // Only the independent GitHub Pages app registers. Never register from the Blogger iframe.
 const registration=navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});
 window.BVFrontlineRegistration=registration;
 registration.then(reg=>{
  if(reg.waiting)tell('새 버전이 준비되었습니다. 열린 게임 탭과 앱을 종료한 뒤 다시 실행하세요.');
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)tell('새 버전 준비 완료. 게임을 종료한 뒤 다시 열어 주세요.');if(w.state==='redundant')tell('오프라인 캐시 준비를 완료하지 못했습니다. 온라인 게임은 이용할 수 있습니다.')})});
  if(stat)navigator.serviceWorker.ready.then(async()=>{
    if(reg.waiting){tell('새 버전 준비 완료. 열린 게임 탭과 앱을 종료 후 다시 실행하세요.');return}
    try{const hit=await caches.match(new URL('index.html?v='+c.version,location.href),{cacheName:c.cache});tell(hit?'오프라인 실행판 캐시 준비 완료':'오프라인 캐시 업데이트 대기 중입니다.')}
    catch{tell('기기의 오프라인 저장 허용 여부를 확인해 주세요.')}
  });
 }).catch(()=>tell('오프라인 캐시 준비 실패. 온라인 게임은 이용할 수 있습니다.'));
})();
