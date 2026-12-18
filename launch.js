(()=>{'use strict';
 const c=window.BVFrontlinePWA,online=document.getElementById('online'),status=document.getElementById('launch-status');
 if(!c){status.textContent='실행 설정을 불러오지 못했습니다. 독립 실행판을 이용하세요.';return}
 const dest=c.blogURL+c.anchor;online.href=dest;
 if(navigator.onLine===false){
  status.textContent='오프라인 독립 실행판을 엽니다.';
  location.replace('index.html?v='+c.version+'&offline=1');
 }else{
  status.textContent='BiteVoyage 게임판으로 이동합니다.';
  location.replace(dest);
 }
})();
