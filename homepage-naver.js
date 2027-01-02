
(function(){
  var ACCOUNT_ID="s_1f15dd13245c";
  function initialize(){
    if(!window.wcs)return;
    window.wcs_add=window.wcs_add||{};
    window.wcs_add.wa=ACCOUNT_ID;
    window.wcs.inflow("meottable.com");
    window.wcs_do();
  }
  function sendConversion(type){
    if(window.wcs&&typeof window.wcs.trans==="function")window.wcs.trans({type:type});
  }
  var kakaoSent=false;
  initialize();
  document.addEventListener("click",function(event){
    var target=event.target instanceof Element?event.target.closest("a[href]"):null;
    if(!target)return;
    var href=(target.getAttribute("href")||"").toLowerCase();
    if(href.indexOf("pf.kakao.com")!==-1){kakaoSent=true;sendConversion("custom001");}
    else if(href.indexOf("tel:")===0)sendConversion("custom002");
  },true);
  // Count an acknowledged callback request separately from a chat click.
  document.addEventListener('meot:lead-saved',function(){sendConversion('custom003');});
  // The copy button opens Kakao from script, not a link. Skip if this page view already counted a Kakao click.
  document.addEventListener("meot:kakao-open",function(){if(!kakaoSent){kakaoSent=true;sendConversion("custom001");}});
  window.meotNaverConversion=sendConversion;
})();

