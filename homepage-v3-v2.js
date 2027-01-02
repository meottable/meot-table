(function(){
 'use strict';
 const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s));
 // Keep page navigation short even when sections are far apart.
 let sectionScrollFrame=0;
 function cancelSectionScroll(){cancelAnimationFrame(sectionScrollFrame);sectionScrollFrame=0;}
 function closeMobileMenu(){
  q('#mobile-nav').hidden=true;
  q('#menu-toggle').setAttribute('aria-expanded','false');
  q('#menu-toggle').setAttribute('aria-label','메뉴 열기');
 }
 function scrollToSection(target){
  if(!target)return;
  cancelSectionScroll();closeMobileMenu();
  const start=window.scrollY,started=performance.now();
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:400;
  function destination(){
   const header=q('.site-header');
   const offset=(header?header.getBoundingClientRect().height:0)+12;
   return Math.max(0,Math.min(target.getBoundingClientRect().top+window.scrollY-offset,document.documentElement.scrollHeight-window.innerHeight));
  }
  function finish(){
   sectionScrollFrame=0;
   const temporary=!target.hasAttribute('tabindex');
   if(temporary)target.setAttribute('tabindex','-1');
   target.focus({preventScroll:true});
   if(temporary)target.addEventListener('blur',()=>target.removeAttribute('tabindex'),{once:true});
  }
  function step(now){
   const progress=duration?Math.min(1,(now-started)/duration):1;
   const eased=1-Math.pow(1-progress,3);
   window.scrollTo({top:start+(destination()-start)*eased,behavior:'instant'});
   if(progress<1)sectionScrollFrame=requestAnimationFrame(step);else finish();
  }
  if(duration)sectionScrollFrame=requestAnimationFrame(step);else step(started);
 }
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href^="#"]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const hash=link.getAttribute('href');let target;
  try{target=document.getElementById(decodeURIComponent(hash.slice(1)));}catch(_){return;}
  if(!target)return;
  event.preventDefault();
  if(location.hash!==hash)history.pushState(null,'',hash);
  scrollToSection(target);
 });
 ['wheel','touchstart','pointerdown'].forEach(type=>window.addEventListener(type,cancelSectionScroll,{passive:true}));
 window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Escape',' '].includes(event.key))cancelSectionScroll();});
 window.addEventListener('popstate',cancelSectionScroll);
 const prices={basic:{name:'기본형(스탠다드)',price:59000},middle:{name:'중급형(프로)',price:89000},premium:{name:'고급형(시그니처)',price:129000}};
 const state={grade:'basic',quantity:10,top:'',chair:''};
 const won=n=>n.toLocaleString('ko-KR')+'원';
 const BOOKING_CAPACITY=10;
 let bookingData={"capacity":10,"months":{"2026-09":{"confirmed":7}},"updatedAt":"2026-09-21T23:56:10+09:00"};
 let lastBookingFetch=0,bookingRequest=null;
 function monthKey(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit'}).formatToParts(date);
  return parts.find(p=>p.type==='year').value+'-'+parts.find(p=>p.type==='month').value;
 }
 function reservationStatus(key=monthKey()){
  const confirmed=bookingData.months?.[key]?.confirmed;
  const known=Number.isInteger(confirmed)&&confirmed>=0&&confirmed<=BOOKING_CAPACITY;
  return {key,known,confirmed:known?confirmed:null,remaining:known?BOOKING_CAPACITY-confirmed:null,closed:known&&confirmed===BOOKING_CAPACITY};
 }
 function renderBookings(){
  const status=reservationStatus(),month=Number(status.key.split('-')[1])+'월';
  qa('[data-confirmed-summary]').forEach(el=>el.textContent=status.known?'월 10팀 · 확정 '+status.confirmed+'팀':'월 10팀 · 예약 현황 문의');
  qa('[data-reservation-left]').forEach(el=>el.textContent=status.known?String(status.remaining):'문의');
  qa('[data-reservation-state]').forEach(el=>el.textContent=status.closed?'예약 마감':status.known?'남은 자리':'예약 현황');
  qa('[data-reservation-unit]').forEach(el=>el.hidden=!status.known);
  qa('[data-booking-panel]').forEach(el=>{
   el.classList.toggle('is-unknown',!status.known);
   el.classList.toggle('is-closed',status.closed);
   el.setAttribute('aria-label',month+' 고급형(시그니처) 등급 제작 예약: 월 10팀 한정, '+(status.known?'확정 '+status.confirmed+'팀, 남은 자리 '+status.remaining+'팀':'현재 예약 현황은 상담으로 안내합니다.'));
  });
  qa('[data-reservation-progress]').forEach(el=>{
   el.hidden=!status.known;
   el.setAttribute('aria-valuenow',status.known?String(status.confirmed):'0');
   el.setAttribute('aria-valuetext',status.known?'10팀 중 '+status.confirmed+'팀 확정, '+status.remaining+'팀 남음':'예약 현황 확인 중');
  });
  qa('[data-reservation-fill]').forEach(el=>el.style.width=status.known?String(status.confirmed/BOOKING_CAPACITY*100)+'%':'0%');
 }
 function loadBookings(){
  if(bookingRequest)return bookingRequest;
  bookingRequest=fetch('/production-bookings.json',{cache:'no-store'})
   .then(response=>{if(!response.ok)throw new Error('booking_unavailable');return response.json();})
   .then(data=>{if(data&&data.capacity===BOOKING_CAPACITY&&data.months&&typeof data.months==='object'&&!Array.isArray(data.months)){bookingData=data;renderBookings();}})
   .catch(()=>{})
   .finally(()=>{lastBookingFetch=Date.now();bookingRequest=null;});
  return bookingRequest;
 }
 let lastMonth=monthKey();
 function tickMonth(){const now=monthKey();if(now!==lastMonth){lastMonth=now;renderBookings();loadBookings();}}
 setInterval(tickMonth,60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){tickMonth();if(Date.now()-lastBookingFetch>60000)loadBookings();}});

 const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const catalog={top:[],chair:[]};
 qa('[data-product]').forEach(el=>{
  const kind=el.closest('#chairs')?'chair':'top',im=el.querySelector('img');
  const name=el.querySelector('h3,strong')?.textContent.trim()||im.alt;
  catalog[kind].push({name,el});
  const option=document.createElement('option');option.value=name;option.textContent=name;
  q(kind==='chair'?'#quote-chair':'#quote-top').append(option);
  el.setAttribute('aria-label',name+' 선택하고 견적 보기');
 });
 // Register photo references for quote restoration without counting them as new catalogue products.
 qa('#mt-top-compare [data-mt-quote]').forEach(el=>{
  const name=el.dataset.mtQuote;
  if(!name||catalog.top.some(t=>t.name===name))return;
  catalog.top.push({name,el});
  q('#quote-top').add(new Option(name,name));
 });
 const sizePrices={basic:[59000,110000,145000],middle:[89000,150000,185000],premium:[129000,180000,220000]};if((location.search.indexOf('evpreview')>-1||(Date.now()>=Date.parse('2026-12-28T00:00:00+09:00')&&Date.now()<Date.parse('2027-01-11T00:00:00+09:00')))){sizePrices.premium=sizePrices.middle.slice();prices.premium.price=89000;prices.premium.name='고급형(시그니처) · 고객감사제(중급형 가격)';}
 function tableUnitPrice(grade,width,depth){
  if(!sizePrices[grade]||!Number.isInteger(width)||!Number.isInteger(depth)||width<100||width>10000||depth<100||depth>800)return null;
  // 가격표 기준: 1200 이하 / 1201~1799 / 1800 이상. 세로 801 이상은 별도 단가라 상담 때 안내.
  return sizePrices[grade][width<=1200?0:width<=1799?1:2];
 }
 function renderSizePrices(){
  qa('#quote-size option[data-size-label]').forEach(option=>{
   const [width,depth]=option.value.split('×').map(Number);
   option.textContent=option.dataset.sizeLabel+' · '+won(tableUnitPrice(state.grade,width,depth));
  });
 }
 function config(){
  const size=q('#quote-size').value,qty=Number(q('#quantity').value);
  const [width,depth]=size==='custom'?[Number(q('#quote-width').value),Number(q('#quote-depth').value)]:size.split('×').map(Number);
  const unit=tableUnitPrice(state.grade,width,depth);
  const valid=Number.isInteger(qty)&&qty>=1&&qty<=999;
  const spoon=q('#estimate-cutlery').value==='yes';
  const extra=spoon&&valid?Number(q('#estimate-cutlery option[value="yes"]')?.dataset.unit || 28000)*qty:0;
  const supply=unit!==null&&valid?unit*qty+extra:null;
  return {top:state.top||'상담 후 결정',chair:q('#estimate-chair').checked?(state.chair||'상담 후 결정'):'미포함',chairQty:q('#quote-chair-quantity').value,
   size:size==='custom'?(q('#quote-width').value||'미정')+'×'+(q('#quote-depth').value||'미정'):size==='undecided'?'상담 후 결정':(q('#quote-size').selectedOptions[0].dataset.sizeLabel+' / 세로 800mm 이하'),
   qty,cutlery:spoon?qty+'개 · '+won(Math.round(extra*1.1))+' (부가세 포함)':q('#estimate-cutlery').selectedOptions[0].textContent,delivery:q('#quote-delivery').value||'상담 후 결정',supply,total:supply===null?null:Math.round(supply*1.1)};
 }
 function saveConfiguration(){
  // Store only product choices, never contact details; preserve choices after returning from Kakao.
  try{sessionStorage.setItem('meot_product_quote_v1',JSON.stringify({grade:state.grade,top:state.top,chair:state.chair,fields:Object.fromEntries(['quantity','quote-size','quote-width','quote-depth','quote-chair-quantity','estimate-cutlery','quote-delivery'].map(id=>[id,q('#'+id).value])),includeChair:q('#estimate-chair').checked}));}catch(_){}
 }
 function renderEstimate(){
  renderSizePrices();
  const c=config();
  qa('[data-grade]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.grade===state.grade)));
  q('#total').textContent=c.total===null?'맞춤 견적 안내':won(c.total);
  q('#estimate-breakdown').textContent=c.total===null?((q('#quote-size').value==='custom'&&Number(q('#quote-depth').value)>800)?'세로 800 mm를 넘는 테이블은 별도 단가로 바로 안내해 드려요. 이 구성으로 상담을 눌러 주세요.':'규격과 제작 사양을 확인해 금액을 안내합니다.'):'공급가 '+won(c.supply)+' + 부가세 '+won(c.total-c.supply);
  q('#qty-minus').disabled=state.quantity<=1;q('#qty-plus').disabled=state.quantity>=999;
  q('#quote-custom').hidden=q('#quote-size').value!=='custom';
  q('#quote-chair-quantity-label').hidden=!q('#estimate-chair').checked;
  q('#chair-scope').hidden=!q('#estimate-chair').checked;
  q('#quote-picked').textContent='선택한 구성 · 상판 '+c.top+' / 의자 '+c.chair;
  saveConfiguration();
 }
 let chairQtyTouched=false;
 function syncChairQty(){if(!chairQtyTouched&&q('#estimate-chair').checked&&state.quantity>=1)q('#quote-chair-quantity').value=String(Math.min(9999,state.quantity*4));}
 function validateQuantity(){
  const raw=q('#quantity').value,n=Number(raw),valid=raw.trim()!==''&&Number.isInteger(n)&&n>=1&&n<=999;
  q('#quantity').setAttribute('aria-invalid',String(!valid));q('#qty-error').textContent=valid?'':'수량은 1~999개의 정수로 입력해 주세요.';
  if(valid){state.quantity=n;syncChairQty();renderEstimate();}else{q('#total').textContent='수량 확인';q('#qty-minus').disabled=true;q('#qty-plus').disabled=true;}
  return valid;
 }
 function validateConfig(){
  if(!validateQuantity()){q('#quantity').focus();return false;}
  let field=null,message='';
  if(q('#quote-size').value==='custom'){
   field=['#quote-width','#quote-depth'].map(q).find(el=>!el.value||!el.checkValidity());
   if(field)message='가로·세로 규격을 100~10000 mm의 정수로 입력해 주세요.';
  }
  if(!field&&q('#estimate-chair').checked&&(!q('#quote-chair-quantity').value||!q('#quote-chair-quantity').checkValidity())){field=q('#quote-chair-quantity');message='의자 수량은 1~9999개의 정수로 입력해 주세요.';}
  q('#quote-config-error').textContent=message;if(field){field.focus();return false;}return true;
 }
 function chooseGrade(grade){if(!prices[grade])return;state.grade=grade;renderEstimate();validateQuantity();}
 qa('[data-grade]').forEach(el=>el.addEventListener('click',()=>chooseGrade(el.dataset.grade)));
 q('#quantity').addEventListener('input',validateQuantity);
 q('#qty-minus').addEventListener('click',()=>{q('#quantity').value=Math.max(1,state.quantity-1);validateQuantity();});
 q('#qty-plus').addEventListener('click',()=>{q('#quantity').value=Math.min(999,state.quantity+1);validateQuantity();});
 qa('[data-select-grade]').forEach(el=>el.addEventListener('click',()=>{chooseGrade(el.dataset.selectGrade);scrollToSection(q('#estimate'));}));
 ['quote-size','quote-width','quote-depth','quote-chair-quantity','estimate-cutlery','quote-delivery'].forEach(id=>q('#'+id).addEventListener('input',renderEstimate));
 q('#quote-chair-quantity').addEventListener('input',()=>{chairQtyTouched=true;});
 q('#quote-top').addEventListener('change',()=>{state.top=q('#quote-top').value;renderEstimate();});
 q('#quote-chair').addEventListener('change',()=>{state.chair=q('#quote-chair').value;q('#estimate-chair').checked=!!state.chair;syncChairQty();renderEstimate();});
 q('#estimate-chair').addEventListener('change',()=>{if(!q('#estimate-chair').checked){state.chair='';q('#quote-chair').value='';}else syncChairQty();renderEstimate();});
 function selectProduct(el){
  const kind=el.closest('#chairs')?'chair':'top',item=catalog[kind].find(x=>x.el===el);
  if(!item)return;
  if(kind==='top' && el.dispatchEvent(new CustomEvent('meot:preview',{cancelable:true}))===false)return;
  state[kind]=item.name;q(kind==='chair'?'#quote-chair':'#quote-top').value=item.name;
  if(kind==='chair'){q('#estimate-chair').checked=true;syncChairQty();}
  if(kind==='top')q('#quote-top').dispatchEvent(new Event('change',{bubbles:true}));
  qa('dialog[open]').forEach(d=>d.close());renderEstimate();scrollToSection(q('#estimate'));
 }
 // Keep the phone preview, Kakao clipboard and estimated total in agreement.
 function quoteRows(){
  const c=config();
  const opening=q('#estimate').classList.contains('qb-on');
  return [
   ['상판 디자인',c.top],['제작 등급',prices[state.grade].name],['규격·수량',c.size+' / '+c.qty+'개'],
   ['수저통',c.cutlery],['의자',c.chair+(c.chair==='미포함'?'':' / '+c.chairQty+'개')],
   [opening?'오픈 예정일':'희망 납품일',c.delivery],
   ['예상 합계',c.total===null?'상담 후 안내':won(c.total)+' (부가세 포함)']
  ];
 }
 function quoteSummary(){
  return quoteRows().map(([label,value])=>'<div class="summary-row"><span>'+label+'</span><strong>'+escapeHtml(value)+'</strong></div>').join('');
 }
 function quoteText(){
  const lines=quoteRows().map(([label,value])=>label+': '+value);
  if(state.grade==='premium'&&prices.premium.price===89000)lines.push('고객감사제는 12/28~1/10 계약금 입금 기준입니다.');
  return ['[멋:테이블 견적 상담]',...lines,'상판 타공 무료 · 의자·배송비·기타 유료 옵션 별도'].join('\n');
 }
 try{
  const saved=JSON.parse(sessionStorage.getItem('meot_product_quote_v1')||'null');
  if(saved){if(prices[saved.grade])state.grade=saved.grade;
   ['top','chair'].forEach(kind=>{if(catalog[kind].some(x=>x.name===saved[kind])||(kind==='chair'&&['목재 의자','철재 의자'].includes(saved.chair))){state[kind]=saved[kind];q('#quote-'+kind).value=saved[kind];}});
   for(const id of ['quantity','quote-size','quote-width','quote-depth','quote-chair-quantity','estimate-cutlery','quote-delivery'])if(typeof saved.fields?.[id]==='string')q('#'+id).value=saved.fields[id];
   if(!q('#quote-size').value)q('#quote-size').value='1200×800';if(!q('#estimate-cutlery').value)q('#estimate-cutlery').value='undecided';
   q('#estimate-chair').checked=saved.includeChair!==false&&!!state.chair;state.quantity=Number(q('#quantity').value)||10;chairQtyTouched=q('#estimate-chair').checked&&q('#quote-chair-quantity').value!==String(state.quantity*4);
  }
 }catch(_){}
 function openDialog(selector){qa('dialog[open]').forEach(d=>d.close());q(selector).showModal();}
 qa('[data-close]').forEach(el=>el.addEventListener('click',()=>el.closest('dialog').close()));
 qa('dialog').forEach(d=>d.addEventListener('click',event=>{if(event.target===d){const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();}}));
 q('#estimate-confirm').addEventListener('click',openKakaoQuote);
 // Preserve quick chat for visitors who have made no choices.
 let pickedQuote=false;
 q('#estimate').addEventListener('click',e=>{
  if(e.target.closest('.qb-opt,.qb-c,.qb-s,[data-g],[data-qb="plus"],[data-qb="minus"]'))pickedQuote=true;
 });
 function hasQuote(){
  return pickedQuote||state.top||state.chair||state.grade!=='basic'||state.quantity!==10||
    q('#quote-size').value!=='1200×800'||q('#estimate-cutlery').value!=='undecided'||q('#quote-delivery').value;
 }
 qa('.sticky-actions a[href*="pf.kakao.com"],.closing-actions a[href*="pf.kakao.com"],.nav-contact[href*="pf.kakao.com"]').forEach(link=>{
  link.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!hasQuote())return;
   e.preventDefault();
   openKakaoQuote();
  });
 });
 let toastTimer;
 function toast(text){q('#toast').textContent=text;q('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>q('#toast').hidden=true,2800);}
 function openQuoteChat(button){
  window.meotContactFlow.copyAndOpen({text:quoteText(),href:'https://pf.kakao.com/_BZeSX/chat',button,status:q('#quote-chat-status'),fallback:q('#quote-copy-fallback'),textarea:q('#quote-copy-text')});
 }
 function syncQuoteButton(){
  const byPhone=!!q('#qkPhone').value.trim();
  q('#copy-quote').textContent=byPhone?'이 번호로 견적 접수하기':'견적 복사하고 카카오톡 열기 →';
  q('#qkSteps').hidden=byPhone;
 }
 function showQuoteStep(step){
  const done=step==='done';
  q('#qkDone').hidden=!done;q('#qkForm').hidden=done;q('#copy-quote').hidden=done;q('#qkDirect').hidden=done;
  q('#qkKakao').hidden=step==='form';syncQuoteButton();
 }
 q('#qkPhone').addEventListener('input',()=>{showQuoteStep('form');q('#quote-chat-status').textContent='';});
 q('#qkKakao').addEventListener('click',()=>openQuoteChat(q('#qkKakao')));
 // Optional phone: store the quote before leaving, so an unsent Kakao message is not a lost inquiry.
 let quoteLeadId='',quoteLeadKey='',quoteLeadSaved='';
 async function saveQuoteLead(phone,text,status){
  const key=phone+'\n'+text;
  if(quoteLeadSaved===key)return true;
  if(quoteLeadKey!==key){quoteLeadKey=key;quoteLeadId=crypto.randomUUID();}
  status.textContent='견적을 접수하고 있습니다…';
  try{
   await window.meotLeadDb.save({requestId:quoteLeadId,name:'예상견적 요청',phone,consent:true,consentVersion:'20261020-v1',channel:'카카오톡',source:'홈페이지 예상견적',memo:text+'\n연락처: '+phone,page:location.href});
   quoteLeadSaved=key;return true;
  }catch(_){return false;
  }
 }
 q('#copy-quote').addEventListener('click',()=>{
  const text=quoteText(),fallback=q('#quote-copy-fallback'),textarea=q('#quote-copy-text');
  if(!window.meotContactFlow?.copyAndOpen){
   fallback.hidden=false;textarea.value=text;textarea.focus();textarea.select();return;
  }
  const status=q('#quote-chat-status'),phone=q('#qkPhone').value.replace(/\D/g,'');
  if(phone&&!/^0\d{9,10}$/.test(phone)){status.textContent='휴대폰 번호를 확인해 주세요. 번호 없이 진행하시려면 칸을 비워주세요.';q('#qkPhone').focus();return;}
  if(phone&&!q('#qkPrivacy').checked){status.textContent='번호를 남기시려면 개인정보 수집·이용에 동의해 주세요.';q('#qkPrivacy').focus();return;}
  if(!phone){openQuoteChat(q('#copy-quote'));return;}
  const button=q('#copy-quote');if(button.disabled)return;button.disabled=true;
  saveQuoteLead(phone,text,status).then(saved=>{
   if(saved){status.textContent='';showQuoteStep('done');q('#estimate-dialog').scrollTop=0;q('#qkDone').focus();return;}
   showQuoteStep('failed');status.textContent='접수를 확인하지 못했습니다. 다시 누르시거나 카카오톡으로 보내주세요.';
  }).finally(()=>{button.disabled=false;});
 });
 q('#menu-toggle').addEventListener('click',()=>{const expanded=q('#menu-toggle').getAttribute('aria-expanded')==='true';q('#menu-toggle').setAttribute('aria-expanded',String(!expanded));q('#menu-toggle').setAttribute('aria-label',expanded?'메뉴 열기':'메뉴 닫기');q('#mobile-nav').hidden=expanded;});
 qa('#mobile-nav a').forEach(a=>a.addEventListener('click',()=>{q('#mobile-nav').hidden=true;q('#menu-toggle').setAttribute('aria-expanded','false');q('#menu-toggle').setAttribute('aria-label','메뉴 열기');}));

 const photos=qa('.photo-card img').map(im=>({src:im.src,alt:im.alt}));let photoIndex=0;
 function renderPhoto(){q('#gallery-image').src=photos[photoIndex].src;q('#gallery-image').alt=photos[photoIndex].alt;q('#gallery-counter').textContent=(photoIndex+1)+' / '+photos.length;}
 qa('[data-photo]').forEach(el=>el.addEventListener('click',()=>{photoIndex=Number(el.dataset.photo);renderPhoto();openDialog('#gallery-dialog');}));
 q('#gallery-open')?.addEventListener('click',()=>scrollToSection(q('#full-portfolio')));
 function movePhoto(delta){photoIndex=(photoIndex+delta+photos.length)%photos.length;renderPhoto();}
 q('#photo-prev').addEventListener('click',()=>movePhoto(-1));q('#photo-next').addEventListener('click',()=>movePhoto(1));
 q('#gallery-dialog').addEventListener('keydown',event=>{if(event.key==='ArrowLeft')movePhoto(-1);if(event.key==='ArrowRight')movePhoto(1);});
 function showCatalog(el,review=false){
  const im=el.querySelector('img'),name=el.querySelector('h3,strong')?.textContent||im.alt;
  q('#catalog-dialog-title').textContent=review?'고객 후기':name;
  q('#catalog-image').src=im.src;q('#catalog-image').alt=im.alt;
  q('#catalog-actions').hidden=review;
  q('#catalog-consult').dataset.product=name;
  openDialog('#catalog-dialog');
 }
 qa('[data-product]').forEach(el=>{
  el.addEventListener('click',event=>{event.preventDefault();selectProduct(el);});
  if(el.getAttribute('role')==='button')el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectProduct(el);}});
 });
 qa('[data-review]').forEach(el=>el.addEventListener('click',()=>showCatalog(el,true)));
 q('#portfolio-more').addEventListener('click',()=>{
  const btn=q('#portfolio-more'),expanded=btn.getAttribute('aria-expanded')==='true';
  btn.setAttribute('aria-expanded',String(!expanded));q('#all-portfolio-cases').classList.toggle('portfolioCollapsed',expanded);
  btn.innerHTML=expanded?'포트폴리오 더보기 <span aria-hidden="true">↓</span>':'포트폴리오 접기 <span aria-hidden="true">↓</span>';
  if(expanded)scrollToSection(q('#full-portfolio'));
 });
 qa('.legacy-home .portfolioGallery').forEach(gallery=>{
  const track=gallery.querySelector('.galleryTrack'),slides=Array.from(track.querySelectorAll('.gallerySlide'));
  gallery.querySelectorAll('.galleryTop button').forEach((button,index)=>button.addEventListener('click',()=>{
   const left=track.scrollLeft;
   let active=slides.reduce((best,el,i)=>Math.abs(el.offsetLeft-left)<Math.abs(slides[best].offsetLeft-left)?i:best,0);
   active=(active+(index===0?-1:1)+slides.length)%slides.length;
   track.scrollTo({left:slides[active].offsetLeft,behavior:'smooth'});
  }));
 });

 // Existing Kakao channel is the public inquiry route while owner alerts await approval.
 function openKakaoQuote(){
  if(!validateConfig())return;
  q('#estimate-summary').innerHTML=quoteSummary();
  q('#quote-chat-status').textContent='';
  q('#quote-copy-fallback').hidden=true;
  showQuoteStep('form');
  openDialog('#estimate-dialog');
  q('#estimate-dialog').scrollTop=0;
  window.meotAnalytics?.track('quote_kakao_open');
 }
 function openRequest(){
  if(!validateConfig())return;
  q('#consult-config-summary').innerHTML=quoteSummary();
  if(completed&&requestPayload!==quoteText()+'\n연락처: '+q('#cPhone').value.replace(/\D/g,'')){completed=false;form.querySelector('[type="submit"]').disabled=false;form.querySelector('[type="submit"]').textContent='견적 요청하기';formStatus.textContent='';}
  openDialog('#consult-dialog');
  window.meotAnalytics?.track('quote_request_open');
 }
 qa('[data-contact-form]').forEach(el=>el.addEventListener('click',openKakaoQuote));
 q('#quote-request-open')?.addEventListener('click',openRequest);
 const form=q('#consultForm'),formStatus=q('#consultStatus');
 let formStarted=false,consultMessage='',consultPending=false,requestId='',requestPayload='',completed=false;
 form.addEventListener('focusin',()=>{if(!formStarted){formStarted=true;window.meotAnalytics?.track('form_start',{form:'consult_quick_v1'});}});
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(consultPending||completed||!form.reportValidity()||!validateConfig())return;
  const phone=q('#cPhone').value.replace(/\D/g,'');
  if(!/^0\d{9,10}$/.test(phone)){formStatus.textContent='연락받을 번호를 확인해 주세요.';q('#cPhone').focus();return;}
  consultMessage=quoteText()+'\n연락처: '+phone;
  q('#consult-copy-text').value=consultMessage;
  // Same payload reuses its id, including after a network timeout.
  if(requestPayload!==consultMessage){requestId=crypto.randomUUID();requestPayload=consultMessage;}
  const button=form.querySelector('[type="submit"]');
  consultPending=true;button.disabled=true;q('#cPhone').readOnly=true;q('#cPrivacy').disabled=true;form.setAttribute('aria-busy','true');
  formStatus.textContent='견적 요청을 접수하고 있습니다…';q('#consultFallback').hidden=true;
  try{
   if(!window.meotLeadDb?.save)throw new Error('service_unavailable');
   const receipt=await window.meotLeadDb.save({requestId,name:'홈페이지 견적 고객',phone,consent:true,consentVersion:'20261020-v1',channel:'전화',source:'홈페이지 간편 견적',memo:consultMessage,page:location.href});
   if(receipt.status!=='saved')throw new Error('unconfirmed');
   completed=true;
   formStatus.textContent='견적 요청이 접수되었습니다. 남겨주신 번호로 연락드리겠습니다.\n접수번호: '+receipt.requestId;
   button.textContent='접수 완료';
   window.meotAnalytics?.track('form_success');
  }catch(error){
   formStatus.textContent='접수 완료를 확인하지 못했습니다. 입력한 내용은 그대로 있습니다. 다시 시도하거나 아래 전화·카카오 상담을 이용해 주세요.';
   button.textContent='다시 접수하기';q('#consultFallback').hidden=false;
   window.meotAnalytics?.track('form_error');
  }finally{consultPending=false;q('#cPhone').readOnly=false;q('#cPrivacy').disabled=false;form.setAttribute('aria-busy','false');button.disabled=completed;}
 });
 q('#consult-copy-chat').addEventListener('click',()=>window.meotContactFlow.copyAndOpen({text:consultMessage,href:'https://pf.kakao.com/_BZeSX/chat',button:q('#consult-copy-chat'),status:formStatus,fallback:q('#consult-copy-manual'),textarea:q('#consult-copy-text')}));
 form.addEventListener('input',()=>{if(consultPending)return;if(completed){completed=false;form.querySelector('[type="submit"]').disabled=false;form.querySelector('[type="submit"]').textContent='견적 요청하기';formStatus.textContent='';}});
 syncChairQty();renderEstimate();renderBookings();loadBookings();
 window.MeotSite={monthKey,reservationStatus};
})();




/* Compact catalogs: native touch scrolling, keyboard arrows and full-grid toggle. */
(function(){
 'use strict';
 document.querySelectorAll('.compactCatalog').forEach(section=>{
  const rail=section.querySelector('.compactCatalogRail'),toggle=section.querySelector('[data-catalog-all]');
  const arrows=section.querySelector('.compactCatalogArrows'),buttons=[...arrows.querySelectorAll('button')];
  const original=toggle.textContent;
  function sync(){buttons[0].disabled=rail.scrollLeft<=2;buttons[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;}
  function move(direction){const card=rail.firstElementChild;const gap=parseFloat(getComputedStyle(rail).gap)||0;rail.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  buttons.forEach(button=>button.addEventListener('click',()=>move(Number(button.dataset.catalogStep))));
  rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);
  rail.addEventListener('keydown',event=>{if(event.target===rail&&!section.classList.contains('is-expanded')&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}});
  toggle.addEventListener('click',()=>{
   const expanded=section.classList.toggle('is-expanded');toggle.setAttribute('aria-expanded',String(expanded));
   toggle.textContent=expanded?'접고 옆으로 보기 ↑':original;arrows.hidden=expanded;
   rail.setAttribute('aria-label',expanded?'전체 디자인 목록':'디자인, 옆으로 넘겨 보기');
   if(!expanded){rail.scrollLeft=0;section.scrollIntoView({block:'start',behavior:'instant'});}
   sync();
  });sync();
 });
})();




