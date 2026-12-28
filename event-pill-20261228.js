/* 멋:테이블 고객감사제 스크롤 알림 · 12/28~1/10 (KST). 누르면 고객감사제 팝업을 다시 엽니다. */
(function(){'use strict';
var q=new URLSearchParams(location.search).get('evpreview')==='1',n=Date.now(),S=Date.parse('2026-12-28T00:00:00+09:00'),E=Date.parse('2027-01-11T00:00:00+09:00');
if(!(q||(n>=S&&n<E)))return;
try{if(sessionStorage.getItem('evpill-x')==='1')return;}catch(_){}
var t=Math.floor((n+324e5)/864e5),dl=Math.floor((Date.parse('2027-01-10T00:00:00+09:00')+324e5)/864e5),days=Math.max(0,dl-t);
var st=document.createElement('style');st.textContent='#evpill{position:fixed;right:12px;bottom:96px;z-index:70;display:flex;align-items:center;gap:6px;transition:transform .3s,opacity .3s}#evpill.off{opacity:0;transform:translateY(16px);pointer-events:none}#evpill .pl{display:flex;align-items:center;gap:8px;padding:11px 16px 11px 12px;border:2px solid #d7a72d;border-radius:99px;background:#17352a;color:#fff;font:800 14px/1.2 "Pretendard","Noto Sans KR",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);cursor:pointer;text-align:left}#evpill .pl i{font-style:normal;background:#d7a72d;color:#17352a;border-radius:99px;padding:3px 8px;font-size:12px;white-space:nowrap}#evpill .pl small{display:block;font-weight:600;font-size:11.5px;color:#f0d891;margin-top:2px}#evpill .px{width:26px;height:26px;border:0;border-radius:50%;background:rgba(23,53,42,.85);color:#fff;font-size:15px;cursor:pointer}@media(min-width:900px){#evpill{right:24px;bottom:110px}#evpill .pl{font-size:15px;padding:13px 20px 13px 14px}}';
document.head.append(st);
var el=document.createElement('div');el.id='evpill';el.className='off';
el.innerHTML='<button class="pl" type="button" aria-label="고객감사제 이벤트 보기"><i>'+(days===0?'오늘 마감':'D-'+days)+'</i><span>고객감사제 · 고급형을 중급형 가격으로<small>1/10(일)까지 계약금 입금 시</small></span></button><button class="px" type="button" aria-label="이벤트 알림 닫기">×</button>';
document.body.append(el);
var est=document.getElementById('estimate');
function upd(){var show=window.scrollY>500;if(est){var r=est.getBoundingClientRect();if(r.top<innerHeight*.6&&r.bottom>0)show=false;}var d=document.getElementById('meot-appreciation-popup');if(d&&d.open)show=false;el.classList.toggle('off',!show);}
addEventListener('scroll',upd,{passive:true});setInterval(upd,800);upd();
el.querySelector('.pl').onclick=function(){var d=document.getElementById('meot-appreciation-popup');if(d&&d.showModal){try{d.showModal();return;}catch(_){}}if(est)est.scrollIntoView({behavior:'smooth'});var r=document.querySelector('input[name="qb-grade"][value="premium"]');if(r)setTimeout(function(){r.click();},400);};
el.querySelector('.px').onclick=function(){el.remove();try{sessionStorage.setItem('evpill-x','1');}catch(_){}};
})();
