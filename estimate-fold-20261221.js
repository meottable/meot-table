/* 2026-12-21 견적 계산기 접기: 등급·규격·수량·금액만 먼저 보여주고, 추가 옵션·오픈일·의자는 "더 고르기"로 접는다. */
(function(){
  function run(){
    var qb=document.querySelector('#estimate .qb'); if(!qb||qb.dataset.folded) return false;
    var steps=[].slice.call(qb.querySelectorAll('.qb-step')).filter(function(s){
      var h=s.querySelector('h3'); return h&&/^(추가 옵션|오픈 예정일|의자)/.test(h.textContent.trim());});
    if(!steps.length) return false;
    var d=document.createElement('details'); d.className='qb-fold';
    d.innerHTML='<summary><span>수저통 · 의자 · 오픈일 더 고르기</span><small>선택 사항</small></summary>';
    steps[0].parentNode.insertBefore(d,steps[0]);
    steps.forEach(function(s){d.appendChild(s)});
    d.addEventListener('toggle',function(){try{window.meotAnalytics&&window.meotAnalytics.track('qb_more_'+(d.open?'open':'close'))}catch(e){}});
    qb.dataset.folded='1';
    var st=document.createElement('style');
    st.textContent='.qb-fold{margin:6px 0 18px;border:1.5px solid #d9cfbd;border-radius:14px;background:#fff}'+
      '.qb-fold>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:16px 18px;font-weight:800;font-size:16px;color:#1f3a2e}'+
      '.qb-fold>summary::-webkit-details-marker{display:none}'+
      '.qb-fold>summary span::after{content:" ▾";color:#9a8f80}.qb-fold[open]>summary span::after{content:" ▴"}'+
      '.qb-fold>summary span{flex:1}.qb-fold>summary small{flex:none;white-space:nowrap;font-size:12px;font-weight:600;color:#8a7f70}'+
      '.qb-fold>.qb-step{padding:0 18px 4px}'+
      '@media(max-width:899px){.qb-sum dl{display:none}}';
    document.head.appendChild(st);
    return true;
  }
  if(!run()){var n=0,t=setInterval(function(){if(run()||++n>40)clearInterval(t)},150);}
})();
