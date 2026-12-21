/* 견적 직접 맞춰보기: a friendlier front for the existing #estimate form.
   Every choice is written into the original (hidden) form, and sending uses the
   original confirm button, so tracking, lead saving and the Kakao copy flow stay the same. */
(function(){
 'use strict';
 const sec=document.getElementById('estimate');
 if(!sec||!document.getElementById('quote-top'))return;
 const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s));
 const P={basic:[59000,110000,145000],middle:[89000,150000,185000],premium:[129000,180000,220000]};
 const GN={basic:'기본형(스탠다드)',middle:'중급형(프로)',premium:'고급형(시그니처)'};
 const SIZES=['1200×800','1600×800','1800×800'],SN=['가로 1200 이하','가로 1201~1799','가로 1800 이상'];
 const won=n=>n.toLocaleString('ko-KR')+'원';
 const cardName=el=>(el.querySelector('h3,strong')?.textContent||el.querySelector('img')?.alt||'').trim();
 const cardImg=el=>{const im=el.querySelector('img');return im?(im.currentSrc||im.getAttribute('src')):'';};
 const tops=qa('#design [data-product]').map(el=>({n:cardName(el),img:cardImg(el)})).filter(x=>x.n);
 const chairs=qa('#chairs [data-product]').map(el=>({n:cardName(el),img:cardImg(el),c:el.dataset.cat||'',p:!!el.dataset.pick})).filter(x=>x.n);let ccat='pick';
 const st={top:'',grade:'basic',size:0,qty:10,chair:'',spoon:false,open:'',leg:''};const lines=[];
 const LEGS=[['철제 사각','4발 · 가장 많이 씀','<path d="M10 14h44M14 14v36M50 14v36M18 14v30M46 14v30"/>'],['철제 H형','양쪽 받침 · 긴 테이블','<path d="M8 14h48M16 14v34M48 14v34M16 32h32M10 48h12M42 48h12"/>'],['철제 원기둥','1발 · 2인석·원형','<path d="M12 14h40M32 14v30"/><ellipse cx="32" cy="48" rx="12" ry="3"/>'],['목재 다리','나무 · 카페 분위기','<path d="M10 14h44M15 14l-3 36M49 14l3 36M20 14l-1 30M44 14l1 30"/>']];const SPOON=26000;

 function readLegacy(){
  st.top=q('#quote-top').value||'';
  const g=q('#estimate [data-grade][aria-pressed="true"]');if(g&&P[g.dataset.grade])st.grade=g.dataset.grade;
  const i=SIZES.indexOf(q('#quote-size').value);st.size=i<0?0:i;
  const n=parseInt(q('#quantity').value,10);st.qty=n>=1&&n<=999?n:10;
  st.chair=q('#estimate-chair').checked?(q('#quote-chair').value||''):'';
  st.spoon=q('#estimate-cutlery').value==='yes';st.open=q('#quote-delivery').value||'';
 }
 function fire(el,type){el.dispatchEvent(new Event(type,{bubbles:true}));}
 function writeLegacy(){
  const t=q('#quote-top');if(t.value!==st.top){t.value=st.top;fire(t,'change');}
  const g=q('#estimate [data-grade="'+st.grade+'"]');if(g&&g.getAttribute('aria-pressed')!=='true')g.click();
  const s=q('#quote-size');if(s.value!==SIZES[st.size]){s.value=SIZES[st.size];fire(s,'input');fire(s,'change');}
  const qt=q('#quantity');if(qt.value!==String(st.qty)){qt.value=String(st.qty);fire(qt,'input');}
  const c=q('#quote-chair'),ec=q('#estimate-chair');
  if(c.value!==st.chair){c.value=st.chair;fire(c,'change');}
  if(ec.checked!==!!st.chair){ec.checked=!!st.chair;fire(ec,'change');}
  const cu=q('#estimate-cutlery'),cv=st.spoon?'yes':'undecided';if(cu.value!==cv&&!(cu.value==='no'&&!st.spoon)){cu.value=cv;fire(cu,'change');}
  const dl=q('#quote-delivery');if(dl.value!==st.open){dl.value=st.open;fire(dl,'input');fire(dl,'change');}
 }

 const sigFirst=[...tops.filter(t=>/시그니처|MT0/.test(t.n)),...tops.filter(t=>!/시그니처|MT0/.test(t.n))];
 const box=document.createElement('div');box.className='qb';
 box.innerHTML=`
  <h2>견적, 직접 맞춰보세요</h2>
  <p class="qb-lead">고르는 대로 금액이 바로 바뀝니다. 다 고르면 그 구성 그대로 카카오톡으로 보내실 수 있어요.</p>
  <div class="qb-step"><h3>상판 무늬 <em>${tops.length}종</em></h3><p class="qb-pick">선택: <b data-qb="pickTop"></b></p><div class="qb-sw" data-qb="tops"></div><button type="button" class="qb-more" data-qb="more"></button></div>
  <div class="qb-step"><h3>등급</h3><div class="qb-opts">
   <label class="qb-opt"><input type="radio" name="qb-grade" value="basic"><span><span class="n">기본형<em class="alias-i">스탠다드</em></span><span class="s">압착 180℃ · 가압력 150톤</span></span><span class="p">59,000<small>원부터</small></span></label>
   <label class="qb-opt"><input type="radio" name="qb-grade" value="middle"><span><span class="n">중급형<em class="alias-i">프로</em><i>BEST</i></span><span class="s">압착 190℃ · 가압력 200톤</span></span><span class="p">89,000<small>원부터</small></span></label>
   <label class="qb-opt"><input type="radio" name="qb-grade" value="premium"><span><span class="n">고급형<em class="alias-i">시그니처</em></span><span class="s">압착 200℃ · 가압력 400톤 · 월 10팀 한정</span></span><span class="p">129,000<small>원부터</small></span></label>
  </div><p class="qb-pick" style="margin-top:10px">온도와 가압력은 제조 공정 설정값입니다. 사용 가능 온도나 수명을 뜻하지 않습니다.</p></div>
  <div class="qb-step"><h3>다리 모양 <em>선택 · 금액 동일</em></h3><div class="qb-legs" data-qb="legs"></div></div>
  <div class="qb-step"><h3>규격과 수량 <em>세로 800mm 이하 · 900은 별도 안내</em></h3><div class="qb-opts">
   ${SN.map((n,i)=>`<label class="qb-opt"><input type="radio" name="qb-size" value="${i}"><span><span class="n">${n}</span><span class="s">${['2~4인석','4~6인석','단체석'][i]}</span></span><span class="p" data-qb-sp="${i}"></span></label>`).join('')}
  </div><div class="qb-qty" role="group" aria-label="테이블 수량"><button type="button" data-qb="minus" aria-label="수량 줄이기">−</button><output data-qb="qty" aria-live="polite"></output><button type="button" data-qb="plus" aria-label="수량 늘리기">+</button></div>
   <div class="qb-cart" data-qb="cart" hidden></div>
   <button type="button" class="qb-addline" data-qb="addline">＋ 다른 사이즈도 같이 담기</button><p class="qb-pick" style="margin-top:8px">예: 4인석 1200 5개 + 단체석 1800 3개처럼 섞어서 견적 받을 수 있어요.</p></div>
  <div class="qb-step"><h3>추가 옵션</h3>
   <label class="qb-opt qb-chk"><input type="checkbox" data-qb="spoon"><span><span class="n">수저통 추가</span><span class="s">테이블당 1개 · 개당 26,000원</span></span><span class="p" data-qb="spoonP"></span></label>
   <p class="qb-pick qb-free">✔ 불판·인덕션 타공은 <b>무료</b>예요. 쓰실 기기 모델만 상담 때 알려주세요.</p></div>
  <div class="qb-step"><h3>오픈 예정일 <em>선택</em></h3>
   <label class="qb-date"><input type="date" data-qb="open" aria-label="오픈 예정일"></label>
   <p class="qb-sched" data-qb="sched" aria-live="polite">날짜를 넣으면 언제까지 사양을 정하면 되는지 알려드려요.</p></div>
  <div class="qb-step"><h3>의자 <em>선택 · 테이블당 4개 기준</em></h3><p class="qb-pick">선택: <b data-qb="pickChair"></b></p><div class="qb-rail" data-qb="chairs"></div></div>
  <div class="qb-sum">
   <div class="qb-tag" data-qb="tag"><small>예상 금액 · 부가세 포함</small><b data-qb="total"></b>
    <dl><dt>상판</dt><dd data-qb="sTop"></dd><dt>등급</dt><dd data-qb="sGrade"></dd><dt>규격</dt><dd data-qb="sSize"></dd><dt>다리</dt><dd data-qb="sLeg"></dd><dt>의자</dt><dd data-qb="sChair"></dd><dt>공급가</dt><dd data-qb="sSupply"></dd><dt>수저통</dt><dd data-qb="sSpoon"></dd></dl><div class="qb-cmp" data-qb="cmp"></div><div class="qb-ev" data-qb="ev" hidden></div></div>
   <div><p class="qb-note">배송비, 다리 형태, 의자 금액은 견적서에 항목별로 따로 적어드립니다. 최종 금액은 상담 후 확정됩니다.</p><button type="button" class="qb-send" data-qb="send">이 구성으로 카카오톡 견적 받기</button><button type="button" class="qb-sms" data-qb="sms">카톡이 부담되면? 번호만 남기고 견적 받기</button><p class="qb-get">상담하면 받는 것: 매장에 맞춘 크기·배치 제안 · 항목별 견적서 · 상권분석 보고서(테이블 제작 고객 무료)</p></div>
  </div>`;
 sec.prepend(box);sec.classList.add('qb-on');
 const bar=document.createElement('div');bar.className='qb-bar';bar.setAttribute('aria-hidden','true');
 bar.innerHTML='<div><small>예상 금액</small><b data-qb="barTotal"></b></div><button type="button" tabindex="-1" data-qb="barSend">이 구성으로 상담</button>';
 document.body.append(bar);
 const $=k=>document.querySelector('[data-qb="'+k+'"]');

 let showAll=false;
 function drawTops(){
  const el=$('tops');el.innerHTML='';
  (showAll?sigFirst:sigFirst.slice(0,16)).forEach(t=>{
   const b=document.createElement('button');b.type='button';b.className='qb-s'+(/시그니처|MT0/.test(t.n)?' sig':'');
   b.setAttribute('aria-pressed',String(st.top===t.n));b.setAttribute('aria-label',t.n+' 상판 선택');
   b.innerHTML='<img alt="" loading="lazy"><span></span>';b.querySelector('img').src=t.img;b.querySelector('span').textContent=t.n.replace('고급형(시그니처) ','');
   b.onclick=()=>{st.top=st.top===t.n?'':t.n;drawTops();sync();};el.append(b);
  });
  $('more').textContent=showAll?'접기':'상판 '+tops.length+'종 모두 보기';
 }
 $('more').onclick=()=>{showAll=!showAll;drawTops();if(!showAll)$('tops').scrollIntoView({block:'start'});};
 const CT=[['목재 의자','나무 프레임 · 따뜻한 느낌',(chairs.find(c=>/곡선 등받이 원목 의자 · 월넛/.test(c.n))||{}).img],['철재 의자','철제 프레임 · 튼튼하고 깔끔',(chairs.find(c=>/^철재캐빈의자$/.test(c.n))||{}).img]];
 (function(){const sel=q('#quote-chair');CT.forEach(([n])=>{if(![...sel.options].some(o=>o.value===n)){const o=document.createElement('option');o.value=n;o.textContent=n;sel.append(o);}});})();
 function drawChairs(){
  const el=$('chairs');el.innerHTML='';el.classList.add('qb-ctype');
  const mk=(val,title,sub,img)=>{const b=document.createElement('button');b.type='button';b.className='qb-c qb-ct'+(img?'':' none');b.setAttribute('aria-pressed',String(st.chair===val));
   b.innerHTML=(img?'<img alt="" loading="lazy">':'')+'<span></span><small></small>';if(img)b.querySelector('img').src=img;b.querySelector('span').textContent=title;b.querySelector('small').textContent=sub;
   b.onclick=()=>{st.chair=val;drawChairs();sync();};el.append(b);};
  mk('','선택 안 함','테이블만 견적','');
  CT.forEach(([n,sub,img])=>mk(n,n,sub,img));
  if(st.chair&&!CT.some(([n])=>n===st.chair))mk(st.chair,st.chair,'위에서 고른 모델',(chairs.find(c=>c.n===st.chair)||{}).img);
 }
 qa('input[name=qb-grade]').forEach(i=>i.onchange=()=>{st.grade=i.value;sync();});
 qa('input[name=qb-size]').forEach(i=>i.onchange=()=>{st.size=+i.value;sync();});
 $('minus').onclick=()=>{st.qty=Math.max(1,st.qty-1);sync();};
 $('spoon').onchange=e=>{st.spoon=e.target.checked;sync();};
 $('open').onchange=e=>{st.open=e.target.value;sync();};
 $('plus').onclick=()=>{st.qty=Math.min(999,st.qty+1);sync();};
 function drawLegs(){const el=$('legs');el.innerHTML='';
  [['','상담 후 결정','사진 보고 정해요',''],...LEGS.map(([n,sub,svg])=>[n,n,sub,svg])].forEach(([v,n,sub,svg])=>{
   const b=document.createElement('button');b.type='button';b.className='qb-leg';b.setAttribute('aria-pressed',String(st.leg===v));
   b.innerHTML=(svg?'<svg viewBox="0 0 64 56" aria-hidden="true">'+svg+'</svg>':'<svg viewBox="0 0 64 56" aria-hidden="true"><text x="32" y="36" text-anchor="middle" font-size="22" fill="currentColor" stroke="none">?</text></svg>')+'<span></span><small></small>';
   b.querySelector('span').textContent=n;b.querySelector('small').textContent=sub;
   b.onclick=()=>{st.leg=v;drawLegs();render();};el.append(b);});}
 const lineSup=l=>(P[l.grade][l.size]+(l.spoon?SPOON:0))*l.qty;
 const lineTxt=l=>SN[l.size]+' '+GN[l.grade].replace(/\(.*\)/,'')+' × '+l.qty+'개'+(l.leg?' · '+l.leg:'')+(l.spoon?' · 수저통':'');
 function drawCart(){const el=$('cart');el.hidden=!lines.length;
  el.innerHTML='<p>담은 테이블</p>'+lines.map((l,i)=>'<div class="qb-line"><span>'+(i+1)+'. '+lineTxt(l)+'</span><b>'+won(lineSup(l))+'</b><button type="button" data-del="'+i+'" aria-label="'+(i+1)+'번 삭제">삭제</button></div>').join('')+'<p class="qb-now">'+(lines.length+1)+'. 지금 고르는 중: '+lineTxt(st)+'</p>';
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{lines.splice(+b.dataset.del,1);render();});}
 $('addline').onclick=()=>{lines.push({grade:st.grade,size:st.size,qty:st.qty,spoon:st.spoon,leg:st.leg});st.size=st.size===2?0:2;st.qty=2;sync();window.meotAnalytics?.track('qb_add_line');$('cart').scrollIntoView({block:'nearest',behavior:'smooth'});};
 window.meotQuoteExtra=()=>{const sup=lines.reduce((a,l)=>a+lineSup(l),0)+(P[st.grade][st.size]+(st.spoon?SPOON:0))*st.qty;
  return {leg:st.leg||'상담 후 결정',current:lineTxt(st),lines:lines.map(lineTxt),total:Math.round(sup*1.1),count:lines.reduce((a,l)=>a+l.qty,0)+st.qty};};

 function render(){
  const spoonSup=st.spoon?SPOON*st.qty:0,extraSup=lines.reduce((a,l)=>a+lineSup(l),0),calc=g=>Math.round((P[g][st.size]*st.qty+spoonSup+extraSup)*1.1);
  const unit=P[st.grade][st.size],supply=unit*st.qty+extraSup,total=calc(st.grade);drawCart();
  qa('input[name=qb-grade]').forEach(i=>i.checked=i.value===st.grade);
  qa('input[name=qb-size]').forEach(i=>i.checked=+i.value===st.size);
  qa('[data-qb-sp]').forEach(e=>e.innerHTML=P[st.grade][+e.dataset.qbSp].toLocaleString('ko-KR')+'<small>원 / 개</small>');
  $('qty').textContent=st.qty;
  $('total').innerHTML=total.toLocaleString('ko-KR')+'<span>원</span>';
  const tag=$('tag');tag.classList.remove('qb-bump');void tag.offsetWidth;tag.classList.add('qb-bump');
  $('barTotal').textContent=won(total);
  $('pickTop').textContent=st.top||'아직 안 골랐어요 (상담 때 골라도 돼요)';
  $('pickChair').textContent=st.chair||'선택 안 함';
  $('sTop').textContent=st.top||'상담 후 결정';
  $('sGrade').textContent=GN[st.grade];
  $('sSize').textContent=lines.length?[...lines.map(lineTxt),lineTxt(st)].join(' / '):SN[st.size]+' × '+st.qty+'개';$('sLeg').textContent=lines.length?'줄마다 표시':(st.leg||'상담 후 결정');
  $('sChair').textContent=st.chair?st.chair+' '+(st.qty*4)+'개 (금액은 견적서에서)':'선택 안 함';
  $('sSupply').innerHTML=won(supply+spoonSup)+'<small>'+(lines.length?'테이블 '+(lines.reduce((a,l)=>a+l.qty,0)+st.qty)+'개 합계':'테이블 개당 '+won(unit))+'</small>';
  $('sSpoon').textContent=st.spoon?st.qty+'개 · '+won(spoonSup):'미포함';
  $('spoon').checked=st.spoon;$('spoonP').innerHTML=st.spoon?'+'+(SPOON*st.qty).toLocaleString('ko-KR')+'<small>원</small>':'';
  $('open').value=st.open;
  const sc=$('sched');
  if(!st.open){sc.className='qb-sched';sc.textContent='날짜를 넣으면 언제까지 사양을 정하면 되는지 알려드려요.';}
  else{const td=new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())+'T00:00:00'),od=new Date(st.open+'T00:00:00');
   const days=Math.round((od-td)/864e5),dd=n=>{const d=new Date(od);d.setDate(d.getDate()-n);return (d.getMonth()+1)+'월 '+d.getDate()+'일';};
   if(days<0){sc.className='qb-sched';sc.textContent='지난 날짜예요. 날짜를 다시 확인해 주세요.';}
   else if(days>=14){sc.className='qb-sched ok';sc.innerHTML='<b>'+dd(14)+'</b>까지 사양을 정하시면 여유 있게 준비할 수 있어요. (제작은 사양 확정 후 보통 7일)';}
   else if(days>=8){sc.className='qb-sched warn';sc.innerHTML='늦어도 <b>'+dd(7)+'</b>까지는 사양을 정하셔야 해요. 주문이 많을 땐 2주까지 걸릴 수 있어 빨리 상담하시는 게 좋아요.';}
   else{sc.className='qb-sched hot';sc.innerHTML='일정이 빠듯해요. <a href="tel:050713118562">바로 전화</a> 주시면 가능한지 먼저 확인해 드릴게요.';}}
  const cmp=$('cmp');
  cmp.innerHTML='<p>'+(lines.length?'지금 고르는 테이블만 등급 바꾸면':'같은 구성, 등급별 예상 금액')+'</p>'+['basic','middle','premium'].map(g=>{const v=calc(g),d=v-total;
   return '<button type="button" data-g="'+g+'" aria-pressed="'+(g===st.grade)+'"><span>'+GN[g].replace(/\(.*\)/,'')+'</span><em>'+(g===st.grade?'선택 중':(d>0?'+':'−')+Math.abs(d).toLocaleString('ko-KR'))+'</em><b>'+won(v)+'</b></button>';}).join('');
  cmp.querySelectorAll('button').forEach(b=>b.onclick=()=>{st.grade=b.dataset.g;sync();});
  // 12/7~12/20(연장) 고급형 무료 업그레이드(가로 1200 이하, 기간 내 계약금 입금 기준)
  const ev=$('ev'),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  if(today>='2026-12-07'&&today<='2026-12-20'&&st.size===0){
   const save=(P.premium[0]-P.middle[0])*st.qty,evTotal=Math.round(P.middle[0]*st.qty*1.1);
   let t;
   if(st.grade==='premium')t='<b>이벤트 연장 · 적용 가능</b> 12/20(일)까지 계약금 입금 시 고급형을 중급형 가격으로 — 개당 129,000원 → 89,000원, 이 구성 기준 <b>'+won(save)+'</b>(부가세 별도) 아껴요. 이벤트 적용 시 '+won(evTotal)+'(부가세 포함).';
   else if(st.grade==='middle')t='<b>이벤트 1주 연장</b> 같은 89,000원에 <b>고급형(시그니처)</b>으로 만들 수 있어요. 12/20(일)까지 계약금 입금 기준.';
   else t='<b>이벤트 1주 연장</b> 개당 30,000원만 더하면 고급형(시그니처)을 중급형 가격 89,000원에 만들 수 있어요. 12/20(일)까지 계약금 입금 기준.';
   ev.innerHTML=t+'<button type="button" class="qb-ev-btn" data-qb-ev>고급형으로 바꿔 보기</button>';ev.hidden=false;
   const eb=ev.querySelector('[data-qb-ev]');if(st.grade==='premium')eb.remove();else eb.onclick=()=>{st.grade='premium';sync();};
  }else ev.hidden=true;
 }
 function sync(){writeLegacy();render();}
 function send(){writeLegacy();q('#estimate-confirm').click();}
 $('send').onclick=send;$('barSend').onclick=send;
 $('sms').onclick=()=>{writeLegacy();const b=document.getElementById('quote-request-open');if(b)b.click();window.meotAnalytics?.track('qb_sms_open');};

 // Picks made elsewhere on the page (design/chair cards, grade table) land in the legacy form; pull them in.
 function pull(){readLegacy();drawTops();drawChairs();drawLegs();render();}
 new IntersectionObserver(es=>es.forEach(e=>{
  bar.classList.toggle('show',e.isIntersecting);
  if(e.isIntersecting)pull();
 }),{threshold:.06}).observe(box);
 pull();
})();

(function(){const st=document.createElement('style');st.textContent='.qb-ctype{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;overflow:visible!important}.qb-ct{width:auto!important;min-height:0!important;display:flex!important;flex-direction:column;align-items:stretch;text-align:center!important}.qb-ct img{border-radius:8px;background:#f4efe6}.qb-ct span{white-space:normal!important;text-align:center;margin-top:6px}.qb-ct small{display:block;font-size:11px;color:#7a6e60;margin-top:2px;line-height:1.35}.qb-ct.none{justify-content:center}.qb-chk{cursor:pointer}.qb-chk input{accent-color:#1f3a2e}.qb-free{margin-top:10px}.qb-date input{font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid #d9cfbd;border-radius:12px;background:#fff;width:100%;max-width:260px;box-sizing:border-box}.qb-sched{margin:10px 0 0;font-size:14px;line-height:1.55;color:#6b5f52}.qb-sched.ok{color:#1f3a2e}.qb-sched.warn{color:#8a5a00}.qb-sched.hot{color:#a33}.qb-sched a{color:inherit;font-weight:800}.qb-tag>b{white-space:nowrap;font-size:clamp(30px,9vw,38px)}.qb-tag dd{word-break:keep-all}.qb-tag dd small{display:block;font-size:12px;font-weight:600;opacity:.7}.qb-cmp{margin-top:16px;display:grid;gap:6px}.qb-cmp p{margin:0 0 2px;font-size:13px;font-weight:700;opacity:.75}.qb-cmp button{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;text-align:left;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.55);border-radius:10px;padding:10px 12px;font:inherit;cursor:pointer;color:inherit;white-space:nowrap}.qb-cmp button span{font-size:14px;font-weight:800}.qb-cmp button em{font-style:normal;font-size:12px;font-weight:600;opacity:.7;text-align:right}.qb-cmp button b{font-size:15px;font-weight:900;text-align:right;letter-spacing:-.02em}.qb-cmp button[aria-pressed=true]{background:#fff;border-color:#1f3a2e;box-shadow:inset 0 0 0 1px #1f3a2e}.qb-ccat{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px;scrollbar-width:none}.qb-ccat button{flex:none;border:1px solid #d9cfbd;background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.qb-ccat button[aria-pressed=true]{background:#1f3a2e;color:#fff;border-color:#1f3a2e}';document.head.append(st);})();

(function(){const st=document.createElement('style');st.textContent='.qb-legs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:12px}.qb-leg{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border:1.5px solid #d9cfbd;border-radius:12px;background:#fff;font:inherit;cursor:pointer;color:#2b2520}.qb-leg svg{width:44px;height:38px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}.qb-leg span{font-size:13px;font-weight:800;word-break:keep-all;text-align:center}.qb-leg small{font-size:10.5px;color:#7a6e60;text-align:center;line-height:1.3;word-break:keep-all}.qb-leg[aria-pressed=true]{border-color:#1f3a2e;box-shadow:inset 0 0 0 1px #1f3a2e;background:#f3f7f4}@media(max-width:600px){.qb-legs{grid-template-columns:repeat(3,minmax(0,1fr))}}.qb-addline{margin-top:14px;width:100%;padding:14px;border:1.5px dashed #1f3a2e;border-radius:12px;background:#f3f7f4;color:#1f3a2e;font:inherit;font-size:16px;font-weight:800;cursor:pointer}.qb-cart{margin-top:16px;border:1px solid #d9cfbd;border-radius:12px;padding:12px;background:#fbf8f2}.qb-cart>p{margin:0 0 8px;font-size:13px;font-weight:800;color:#6b5f52}.qb-cart .qb-now{margin:10px 0 0;color:#1f3a2e}.qb-line{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #eee4d4;font-size:14px}.qb-line span{word-break:keep-all}.qb-line b{white-space:nowrap}.qb-line button{border:0;background:none;color:#a33;font:inherit;font-size:13px;cursor:pointer;padding:4px}';document.head.append(st);})();
