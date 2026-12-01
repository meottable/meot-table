/* December 2026 event: popup + top strip. Dates use Asia/Seoul, never visitor timezone.
   시안(event/2026-12) — 대표 컨펌 전. 기본안은 PLAN=1.
   - PLAN 1: 12월 첫 주 프로 → 시그니처 무료 업그레이드 (11월 첫 주와 같은 조건)
   - PLAN 2: 새해 오픈 준비 — 12월 계약금 입금 시 1월 시그니처 제작 자리 먼저 배정 (배정 규칙·기간 대표 확인 필요)
   다른 안으로 바꾸려면 아래 PLAN 숫자만 바꾸면 된다.
   미리보기: /?eventPreview=dec2026 (안 1) · /?eventPreview=dec2026&plan=2 (안 2) */
(function(){
'use strict';
var PLAN=1;
var qs=new URLSearchParams(location.search);
var preview=qs.get('eventPreview')==='dec2026';
if(preview&&qs.get('plan'))PLAN=qs.get('plan')==='2'?2:1;
var KAKAO='https://pf.kakao.com/_BZeSX/chat';
var PLANS={
 1:{start:'2026-12-01T00:00:00+09:00',end:'2026-12-08T00:00:00+09:00',key:'meot-event-dec2026-up',
    region:'12월 첫 주 이벤트 안내',
    stripLong:'<b>12월 첫 주 한정</b> 프로 가격으로 시그니처 등급 제작, 12월 7일(월) 계약금 입금분까지',
    stripShort:'<b>프로 가격에 시그니처</b> · 12/7까지',
    stripBtn:'업그레이드 문의 →',
    eyebrow:'DECEMBER, WEEK 1',badge:'프로 → 시그니처<br>무료 업그레이드',
    title:'프로 등급 가격으로<br>시그니처 등급을 받아보세요',
    period:'12월 7일(월)까지 계약금 입금 고객',
    price:{from:'129,000원',to:'89,000원'},
    body:'1200×800 이하 테이블 1개 기준, 부가세·배송비 별도입니다. 프로 가격 그대로 시그니처 등급으로 제작해 드립니다.',
    list:['상판 압착 조건 190℃ 200t → 200℃ 400t','시그니처는 공장 일정상 한 달 10팀까지만 제작','테이블 제작 고객 무료 상권분석'],
    cta:'카카오톡으로 업그레이드 문의',
    memo:'12월 첫 주 프로→시그니처 무료 업그레이드 문의',src:'12월 첫 주 이벤트'},
 2:{start:'2026-12-01T00:00:00+09:00',end:'2027-01-01T00:00:00+09:00',key:'meot-event-dec2026-jan',
    region:'새해 오픈 준비 안내',
    stripLong:'<b>새해 오픈 준비</b> 12월 계약금 입금 시 1월 시그니처 제작 자리 먼저 배정',
    stripShort:'<b>1월 제작 자리 미리 잡기</b> · 12월 계약',
    stripBtn:'자리 문의 →',
    eyebrow:'NEW YEAR OPEN',badge:'1월 오픈,<br>12월에 미리 준비',
    title:'1월 오픈 예정이라면<br>제작 자리부터 잡아두세요',
    period:'12월 31일(목)까지 계약금 입금 고객',
    price:null,
    body:'시그니처 등급은 공장 생산 일정상 한 달 10팀까지만 받습니다. 12월에 계약하시면 1월 제작 자리를 먼저 배정해 드립니다.',
    list:['30만원 상당 상권분석 보고서 무료 (테이블 제작 고객)','김해 공장 직접 제작, 매장에 맞춘 규격','오픈 날짜에 맞춘 제작·출고 일정 상담'],
    cta:'카카오톡으로 1월 자리 문의',
    memo:'새해 오픈 준비 1월 시그니처 자리 문의',src:'새해 오픈 준비 이벤트'}
};
var P=PLANS[PLAN];
var start=Date.parse(P.start),end=Date.parse(P.end),key=P.key;
function day(){return new Date(Date.now()+9*3600000).toISOString().slice(0,10)}
function active(){return Date.now()>=start&&Date.now()<end}
function daysLeft(){var today=Date.parse(day()+'T00:00:00+09:00');return Math.max(0,Math.round((end-today)/86400000)-1)}
if(!preview&&!active())return;

var style=document.createElement('style');
style.textContent=[
'#meotDecStrip{position:relative;z-index:5;background:#173326;color:#f5efe5;font-size:14px}',
'#meotDecStrip .mns-in{max-width:1180px;margin:auto;padding:9px 48px 9px 34px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;text-align:center}',
'#meotDecStrip b{color:#e4cca0;font-weight:700}',
'#meotDecStrip .mns-dday{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:12px;background:#e4cca0;color:#173326;border-radius:999px;padding:2px 9px;font-weight:500}',
'#meotDecStrip button.mns-go{border:0;background:none;color:#fffdfa;text-decoration:underline;text-underline-offset:3px;font:inherit;font-weight:600;cursor:pointer;padding:4px 2px;min-height:0}',
'#meotDecStrip .mns-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:none;color:#f5efe5;font-size:22px;width:40px;height:40px;min-height:0;cursor:pointer;opacity:.75}',
'#meotDecStrip .mns-short{display:none}',
'@media(max-width:600px){#meotDecStrip{font-size:13px}#meotDecStrip .mns-in{padding:7px 40px 7px 12px;gap:8px;flex-wrap:nowrap;justify-content:flex-start;text-align:left}#meotDecStrip .mns-long{display:none}#meotDecStrip .mns-short{display:inline;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#meotDecStrip button.mns-go{margin-left:auto;white-space:nowrap;flex:none}#meotDecStrip .mns-x{width:36px;height:36px;right:4px}}',
'#meotDecEvent{box-sizing:border-box;padding:0;border:0;border-radius:16px;width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;background:#fffdfa;color:#243b2e;box-shadow:0 30px 90px #0006;font-family:inherit}',
'#meotDecEvent::backdrop{background:rgba(16,24,20,.7);backdrop-filter:blur(4px)}',
'#meotDecEvent *{box-sizing:border-box}',
'#meotDecEvent:focus{outline:none}',
'#meotDecEvent .mne-media{position:relative;height:190px;background:#173326}',
'#meotDecEvent .mne-media img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 60%}',
'#meotDecEvent .mne-media:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(23,51,38,.15),rgba(23,51,38,.85))}',
'#meotDecEvent .mne-badge{position:absolute;z-index:2;left:20px;bottom:16px;color:#fffdfa}',
'#meotDecEvent .mne-badge small{display:block;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:11.5px;letter-spacing:.14em;color:#e4cca0}',
'#meotDecEvent .mne-badge strong{display:block;font-size:30px;line-height:1.15;letter-spacing:-.03em;margin-top:4px}',
'#meotDecEvent .mne-dday{position:absolute;z-index:2;right:16px;top:14px;background:#e4cca0;color:#173326;border-radius:999px;padding:5px 12px;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:13px;font-weight:500}',
'#meotDecEvent .mne-close{position:absolute;z-index:3;left:8px;top:6px;border:0;background:none;color:#fffdfa;width:44px;height:44px;min-height:0;font-size:28px;cursor:pointer}',
'#meotDecEvent .mne-copy{padding:22px 24px 0}',
'#meotDecEvent h2{font-size:22px;line-height:1.4;letter-spacing:-.03em;margin:0;color:#173326}',
'#meotDecEvent .mne-period{margin:8px 0 0;font-size:14px;color:#9a7a45;font-weight:600}',
'#meotDecEvent .mne-price{display:flex;align-items:center;gap:10px;margin:14px 0 0}',
'#meotDecEvent .mne-price div{flex:1;border:1px solid #d9cbbb;border-radius:10px;padding:9px 12px}',
'#meotDecEvent .mne-price div.is-up{border-color:#28523e;background:#e1eadf}',
'#meotDecEvent .mne-price span{display:block;font-size:12px;color:#627165}',
'#meotDecEvent .mne-price b{font-size:17px;color:#173326}',
'#meotDecEvent .mne-price[hidden]{display:none}',
'#meotDecEvent .mne-price div:first-child b{text-decoration:line-through;text-decoration-color:#9a7a45;color:#627165}',
'#meotDecEvent .mne-price i{font-style:normal;color:#9a7a45;font-weight:700}',
'#meotDecEvent .mne-body{margin:12px 0 0;font-size:14.5px;line-height:1.7;color:#3d4a41}',
'#meotDecEvent ul{list-style:none;margin:16px 0 0;padding:12px 14px;background:#f5efe5;border-radius:10px;display:grid;gap:6px}',
'#meotDecEvent li{position:relative;padding-left:20px;font-size:13.5px;color:#3d4a41}',
'#meotDecEvent li:before{content:"";position:absolute;left:3px;top:6px;width:8px;height:4px;border-left:2px solid #28523e;border-bottom:2px solid #28523e;transform:rotate(-45deg)}',
'#meotDecEvent .mne-cta{margin-top:18px;width:100%;min-height:52px;border:0;border-radius:999px;background:#28523e;color:#fffdfa;font:inherit;font-size:15.5px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer}',
'#meotDecEvent .mne-cta:hover{background:#173326}',
'#meotDecEvent .mne-chat{width:19px;height:16px;background:#fee500;border-radius:50%;position:relative}',
'#meotDecEvent .mne-chat:after{content:"";position:absolute;bottom:-3px;left:3px;border-top:6px solid #fee500;border-right:5px solid transparent}',
'#meotDecEvent footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #e7dfd2;margin:18px 24px 0;min-height:50px;font-size:12.5px;color:#627165}',
'#meotDecEvent footer label{display:flex;align-items:center;gap:8px;cursor:pointer}',
'#meotDecEvent footer input{width:18px;height:18px;accent-color:#28523e}',
'#meotDecEvent footer button{border:0;background:none;padding:12px;color:#3d4a41;font:inherit;font-size:13px;cursor:pointer;min-height:0}',
'#meotDecEvent button:focus-visible,#meotDecStrip button:focus-visible{outline:2px solid #9a7a45;outline-offset:3px}',
'@media(max-height:700px){#meotDecEvent .mne-media{height:140px}#meotDecEvent .mne-badge strong{font-size:25px}}',
'@media(max-width:600px){#meotDecEvent .mne-media{height:130px}#meotDecEvent .mne-badge strong{font-size:24px}#meotDecEvent .mne-copy{padding:16px 20px 0}#meotDecEvent h2{font-size:19px}#meotDecEvent ul{margin-top:12px}#meotDecEvent footer{margin-top:10px}}'
].join('');
document.head.appendChild(style);

function openChat(source){
  if(window.meotLeadDb&&window.meotLeadDb.openGate){window.meotLeadDb.openGate({href:KAKAO,channel:'카카오톡',source:source,memo:P.memo})}
  else location.href=KAKAO;
}
var isMobile=window.matchMedia&&matchMedia('(max-width:700px)').matches;
var left=daysLeft(),dday=left===0?'D-DAY':'D-'+left;

/* Top strip: stays visible for the whole event, can be dismissed for the session.
   data-meot-event-strip 가 있으면 limited-slots.js 는 위쪽 띠를 겹쳐 띄우지 않는다(등급표 위 카드는 그대로). */
var stripHidden=false;try{stripHidden=sessionStorage.getItem(key+'-strip')==='1'}catch(e){}
if(!stripHidden){
  var strip=document.createElement('div');strip.id='meotDecStrip';strip.setAttribute('data-meot-event-strip','');strip.setAttribute('role','region');strip.setAttribute('aria-label',P.region);
  strip.innerHTML='<div class="mns-in"><span class="mns-dday">'+dday+'</span><span class="mns-long">'+P.stripLong+'</span><span class="mns-short">'+P.stripShort+'</span><button type="button" class="mns-go">'+(isMobile?'자세히 →':P.stripBtn)+'</button></div><button type="button" class="mns-x" aria-label="이벤트 안내 닫기">×</button>';
  var header=document.querySelector('.site-header');
  if(header&&header.parentNode)header.parentNode.insertBefore(strip,header);else document.body.insertBefore(strip,document.body.firstChild);
  strip.querySelector('.mns-go').onclick=function(){if(isMobile&&window.meotDecOpen)window.meotDecOpen();else openChat(P.src+' 띠배너')};
  strip.querySelector('.mns-x').onclick=function(){strip.remove();try{sessionStorage.setItem(key+'-strip','1')}catch(e){}};
}

/* Popup: once per day unless dismissed for today. */
var hiddenToday=false;try{hiddenToday=!preview&&localStorage.getItem(key)===day()}catch(e){}
var d=document.createElement('dialog');d.id='meotDecEvent';d.setAttribute('aria-labelledby','meDecTitle');d.tabIndex=-1;
var priceHtml=P.price?'<div class="mne-price"><div><span>시그니처 정가</span><b>'+P.price.from+'</b></div><i aria-hidden="true">→</i><div class="is-up"><span>이벤트가 (프로 가격)</span><b>'+P.price.to+'</b></div></div>':'';
d.innerHTML='<div class="mne-media"><img src="/images/grades/premium-real-20260928.webp" alt="시그니처 등급 실제 제작 테이블"><button type="button" class="mne-close" aria-label="이벤트 팝업 닫기">×</button><span class="mne-dday">'+dday+'</span><div class="mne-badge"><small>'+P.eyebrow+'</small><strong>'+P.badge+'</strong></div></div>'+
'<div class="mne-copy"><h2 id="meDecTitle">'+P.title+'</h2><p class="mne-period">'+P.period+'</p>'+priceHtml+'<p class="mne-body">'+P.body+'</p>'+
'<ul>'+P.list.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul>'+
'<button type="button" class="mne-cta"><span class="mne-chat" aria-hidden="true"></span>'+P.cta+'</button></div>'+
'<footer><label><input type="checkbox">오늘 하루 보지 않기</label><button type="button" class="mne-dismiss">닫기</button></footer>';
document.body.appendChild(d);
function close(){if(d.querySelector('footer input').checked){try{localStorage.setItem(key,day())}catch(e){}}d.close()}
d.querySelector('.mne-close').onclick=close;
d.querySelector('.mne-dismiss').onclick=close;
d.addEventListener('cancel',function(e){e.preventDefault();close()});
d.addEventListener('click',function(e){if(e.target===d){var r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
d.querySelector('.mne-cta').onclick=function(){close();openChat(P.src+' 팝업')};
window.meotDecOpen=function(){if(!d.open){d.showModal();d.focus({preventScroll:true})}};

// Never interrupt a visitor who has started navigating or using the estimate.
var autoShowTimer=null,activityEvents=['pointerdown','keydown','input','scroll','hashchange'];
function stopScheduledShow(){
  if(autoShowTimer!==null){clearTimeout(autoShowTimer);autoShowTimer=null}
  activityEvents.forEach(function(type){window.removeEventListener(type,stopScheduledShow,true)});
}
function show(){
  stopScheduledShow();
  if(document.querySelector('dialog[open],.meotLeadGate.on'))return;
  if(!preview){
    var focused=document.activeElement;
    if((location.hash&&location.hash!=='#top')||window.scrollY>80||(focused&&focused.matches('input,textarea,select,[contenteditable="true"]')))return;
  }
  if(preview||active()){d.showModal();d.focus({preventScroll:true});}
}
if(!preview)activityEvents.forEach(function(type){window.addEventListener(type,stopScheduledShow,{capture:true,passive:true})});
if(preview||(!isMobile&&!hiddenToday))autoShowTimer=setTimeout(show,900);
if(!preview){var timer=setInterval(function(){if(!active()){if(d.open)d.close();var s=document.getElementById('meotDecStrip');if(s)s.remove();clearInterval(timer)}},30000)}
})();
