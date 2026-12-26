/* 등급 비교: 속자재 · 누르는 힘 · 고급형 · 가격 (2026-12-26) */
(function(){'use strict';
if(!document.getElementById('gx-v'))return;
const $=i=>document.getElementById('gx-'+i),GR='#28503c',GO='#d7a72d',INK='#1f2b26',WD='#a9682f';
const A=[
 {n:'기본형',a:'스탠다드',p:59000,c:'LPM 압착 상판',f:'36mm 테두리 · PVC 엣지',ton:150,deg:180,who:'초기 비용을 가장 줄일 때'},
 {n:'중급형',a:'프로 · BEST',p:89000,c:'중밀도 MDF · E1',f:'표면 방수 · 방염',ton:200,deg:190,who:'카페·분식처럼 불을 안 쓰는 매장'},
 {n:'고급형',a:'시그니처',p:129000,c:'고밀도 MDF · E0',f:'표면 방수 · 방염',ton:400,deg:200,who:'불판·화로를 쓰는 매장',x:'월 10팀 한정 제작'}];
const won=n=>n.toLocaleString('ko-KR');const EV=location.search.indexOf('evpreview')>-1||(Date.now()>=Date.parse('2026-12-28T00:00:00+09:00')&&Date.now()<Date.parse('2027-01-11T00:00:00+09:00'));if(EV)A[2].p=89000;
const CAP=[['겉은 비슷해도 속은 달라요','E0는 E1보다 폼알데하이드가 적게 나오는 등급이에요'],['누르는 힘도 달라요','상판을 압착할 때의 공정 설정값'],['고급형은 불판 매장에 추천해요','뜨거운 냄비나 불판은 꼭 받침을 쓰고 올려 주세요'],(EV?['이벤트 기간, 고급형도 89,000원','12/28~1/10 계약금 입금 기준 · 1200×800 이하 · 부가세 별도']:['고급형까지 하루 약 110원','중급형 → 고급형 +40,000원 ÷ 365일 · 1200×800 이하']) ],DUR=[5,3.6,5.4,5];
const cl=x=>Math.max(0,Math.min(1,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),eo=x=>1-(1-cl(x))**4,ei=x=>cl(x)**2.2,bk=x=>{x=cl(x);return 1+2.9*(x-1)**3+1.9*(x-1)**2},ring=(u,f,d)=>u<0?0:Math.exp(-d*u)*Math.sin(f*u);
const R=(x,y,w,h,r,a)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" ${a}/>`;
const T=(x,y,z,s,f=INK,w=800)=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" font-weight="${w}">${s}</text>`;
const pop=(x,y,k,s)=>k<=0?'':`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
const grid=(n,m)=>{const a=[];for(let y=0;y<m;y++)for(let x=0;x<n;x++)a.push([(x+.5+(rn()-.5)*.7)/n,(y+.5+(rn()-.5)*.7)/m,rn()]);return a};
const P=[[],grid(11,8),grid(20,15)],X=[190,540,890],W=300;
// 상판 단면. 기본형은 속자재 정보가 확인되지 않아 알갱이를 그리지 않는다
function slab(x,y,h,i,id){const L=Math.max(9,h*.11),r=(i==2?.0145:.02)*h;let d='';if(h>60)for(const q of P[i]){const px=-W/2+q[0]*W,py=-h/2+L+q[1]*(h-2*L),z=r*(.75+.5*q[2]);d+=`<ellipse cx="${px}" cy="${py}" rx="${z*3.3}" ry="${z}" fill="${q[2]>.5?'#8a5a38':'#a87750'}" transform="rotate(${q[2]*50-25} ${px} ${py})"/>`}
 return `<g transform="translate(${x} ${y})">${R(6,12,W,h,12,`fill="${INK}" opacity=".16"`)}<clipPath id="${id}">${R(0,0,W,h,12,'')}</clipPath><g clip-path="url(#${id})">${R(0,0,W,h,0,`fill="${['#ead2b0','#e2c39d','#c99a6c'][i]}"`)}${d}${R(0,-h/2+L/2,W,L,0,'fill="#57534f"')}${R(0,h/2-L/2,W,L,0,'fill="#57534f"')}</g>${R(0,0,W,h,12,`fill="none" stroke="${INK}" stroke-width="5"`)}</g>`}
// 고급형: 열기 / 색 / 기름때
function good(u){let o='';const H=230,Y=265,tile=(x,i,s)=>{const k=bk((u-.1-i*1.45)/.45)*(u>.1+i*1.45);return pop(x,Y,k,s)},
 wood=(id,c,s)=>`<clipPath id="${id}">${R(0,0,W,H+90,14,'')}</clipPath><g clip-path="url(#${id})">${R(0,0,W,H+90,0,`fill="${c}"`)}<path d="M-150 -90Q0 -70 150 -95M-150 -30Q0 -50 150 -25M-150 40Q0 60 150 35M-150 105Q0 85 150 110" stroke="${WD}" stroke-width="4" fill="none" opacity=".55"/>${s}</g>${R(0,0,W,H+90,14,`fill="none" stroke="${INK}" stroke-width="5"`)}`;
 const a=u-.5;let h='';for(let q=0;q<3;q++){const z=((a*.7+q/3)%1+1)%1;h+=`<rect x="${-62-60*z}" y="${-62-60*z}" width="${124+120*z}" height="${124+120*z}" rx="${22+18*z}" fill="none" stroke="#c4501f" stroke-width="9" opacity="${(1-z)*.9}"/>`}
 o+=tile(X[0],0,wood('gx-g0','#cf9f6c',h+R(0,0,128,128,18,`fill="${INK}" stroke="#fff" stroke-width="4"`)+[-36,-12,12,36].map(q=>`<path d="M${q} -42V42" stroke="#e2703a" stroke-width="9" stroke-linecap="round"/>`).join('')));
 const b=u-1.95,ang=-60+120*cl(b/1.6),sx=125*Math.sin(ang*Math.PI/180),sy=-20-95*Math.cos(ang*Math.PI/180);
 let ray='';for(let q=0;q<8;q++)ray+=`<path d="M0 -44V-60" stroke="${GO}" stroke-width="9" stroke-linecap="round" transform="rotate(${q*45+b*40})"/>`;
 o+=tile(X[1],1,wood('gx-g1','#cf9f6c',`<path d="M${sx-20} ${sy}L-150 165H150L${sx+20} ${sy}Z" fill="#fff3c4" opacity=".38"/><g transform="translate(${sx} ${sy})">${ray}<circle r="34" fill="${GO}" stroke="${INK}" stroke-width="4"/></g>`+R(-62,92,104,80,8,'fill="#cf9f6c" stroke="#fff" stroke-width="5"')+R(62,92,104,80,8,'fill="#c99866" stroke="#fff" stroke-width="5"')+T(-62,106,38,'처음','#1f2b26',700)+T(62,106,38,'나중','#1f2b26',700)));
 const c=cl((u-3.75)/1),wx=-215+430*c;let g='';for(const[p,q,z]of[[-90,-80,24],[-30,10,34],[60,-60,28],[95,60,22],[-100,85,26],[20,105,20]])if(p>wx+30||u<3.75)g+=`<ellipse cx="${p}" cy="${q}" rx="${z*1.25}" ry="${z}" fill="#7a4a14" opacity=".62"/><ellipse cx="${p-z*.35}" cy="${q-z*.35}" rx="${z*.3}" ry="${z*.2}" fill="#fff" opacity=".8"/>`;
 const sp=c>=1?bk((u-4.8)/.35):0;
 o+=tile(X[2],2,wood('gx-g2','#cf9f6c',g+(c<1?`<g transform="translate(${wx} ${14*Math.sin(u*18)})">${R(0,0,96,330,18,`fill="#fff" stroke="${INK}" stroke-width="5"`)}<path d="M-20 -150V150M20 -150V150" stroke="${GR}" stroke-width="7"/></g>`:[[-70,-60],[55,20],[-30,90]].map(([p,q])=>pop(p,q,sp,'<path d="M0 -34L8 -8L34 0L8 8L0 34L-8 8L-34 0L-8 -8Z" fill="#fff"/>')).join(''))));
 [['열기에 더','강한 구성'],['색이 잘','안 변해요'],['기름때가','잘 닦여요']].forEach((l,i)=>{const k=cl((u-.45-i*1.45)/.3);o+=`<g opacity="${k}">${T(X[i],520,54,l[0],INK,800)}${T(X[i],586,54,l[1],i?INK:'#a03c10',800)}</g>`});return o}
function draw(s,u){let o='';for(let q=1;q<9;q++)o+=`<path d="M${q*120} 0V700" stroke="${INK}" stroke-width="2" opacity=".06"/>`;
 A.forEach((g,i)=>{const x=X[i];
 if(s==0){const f=cl((u+.25-i*.14)/.4),op=bk((u-1.75-i*.12)/.55)*(u>1.75+i*.12),y=250-250*(1-ei(f))-100*op;
  if(op>0)o+=slab(x,410,20+190*op,i,'gx-c'+i);
  o+=`<g transform="translate(${x} ${y})">${R(6,12,W,200,12,`fill="${INK}" opacity=".16"`)}${R(0,0,W,200,12,`fill="#57534f" stroke="${INK}" stroke-width="5"`)}<path d="M-145 -30C-80 -80 -30 30 30 -20S110 -60 145 -15M-145 60C-90 20 -50 80 0 50S100 20 145 65" stroke="#fff" stroke-width="4" fill="none" opacity=".3"/>${T(0,18,54,g.n,'#fff')}</g>`;
  const k=bk((u-2.5-i*.35)/.4)*(u>2.5+i*.35);
  o+=pop(x,590,k,R(0,0,W,96,10,`fill="${i==2?GR:INK}"`)+T(0,17,i?46:44,['LPM 압착 상판','중밀도 · E1','고밀도 · E0'][i],'#fff',700))}
 if(s==1){const t0=.4+i*.5,v=u-t0-.28,k=ei((u-t0)/.28),sh=v>0?ring(v,60,10)*[3,5,11][i]:0,h=130,by=430,pt=by-h-(1-k)*110;
  o+=`<g transform="translate(0 ${sh})">`+slab(x,by-h/2,h,i,'gx-c'+i)+R(x,by+24,W+20,48,8,`fill="${INK}"`)+R(x,(pt-60)/2,80,pt-60,0,`fill="#a5aaa4" stroke="${INK}" stroke-width="5"`)+R(x,pt-32,W+10,64,8,`fill="${INK}"`)+'</g>';
  o+=pop(x,560,v>0?bk(v/.35):0,T(0,24,[78,90,112][i],g.ton+'톤',i==2?'#9a6a00':INK,850));o+=T(x,655,44,`${g.n} ${g.deg}℃`,INK,600)}
 if(s==3){const k=eo((u-.15-i*.35)/.6),mx=370,h=mx*g.p/129000*k,b=600,pr=i?A[i-1].p:0,top=b-h,pd=mx*pr/129000,dk=bk((u-1.7-(i-1)*.45)/.4)*(i&&u>1.7+(i-1)*.45);
  o+=R(x,b-h/2,230,h,0,`fill="#cf9f6c" stroke="${INK}" stroke-width="5"`);
  if(i&&dk>0&&g.p>pr){const dh=h-pd;o+=R(x,b-pd-dh/2,230,dh*cl(dk),0,`fill="${GR}" stroke="${INK}" stroke-width="5"`)+pop(x,b-pd-dh/2,dk,T(0,17,50,'+'+won(g.p-pr),'#fff',800))+`<path d="M${X[i-1]+115} ${b-pd}H${x-115}" stroke="${INK}" stroke-width="4" stroke-dasharray="12 9"/>`}
  if(k>.02)o+=`<g opacity="${cl(k*2-.6)}">${T(x,top-24,58,won(g.p)+'원',EV&&i==2?'#9a6a00':INK,850)}${EV&&i==2?T(x,top-92,34,'129,000원','#8a8f88',700)+`<path d="M${x-82} ${top-103}H${x+82}" stroke="#b5402f" stroke-width="5"/>`:''}</g>`;o+=T(x,662,48,g.n,INK,700)}
 });
 if(s==0&&u>.95&&u<1.85){const x=-60+1200*((u-.95)/.9);o+=`<path d="M20 358H${x}" stroke="${GO}" stroke-width="7" stroke-dasharray="20 12"/><g transform="translate(${x} 358) rotate(${u*900})"><circle r="50" fill="#d9d5d1" stroke="${INK}" stroke-width="5"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M-12 -47L5 -69L15 -45Z" fill="${INK}" transform="rotate(${a})"/>`).join('')}<circle r="12" fill="${INK}"/></g>`}
 if(s==3){o+=`<path d="M40 600H1040" stroke="${INK}" stroke-width="6"/>`;const q=eo((u-2.6)/.5);if(q>0)o+=`<g opacity="${q}" transform="translate(0 ${(1-q)*30})">${R(540,62,820,104,22,`fill="${GR}" stroke="${INK}" stroke-width="5"`)}${T(540,82,54,EV?'이벤트 기간 차이 0원':'+40,000원 = 하루 약 110원','#fff',850)}</g>`}
 if(s==2)o=good(u);
 $('v').innerHTML=o}
let sc=0,t=0,last=0,auto=true,vis=false,raf=0;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function head(){[$('ct').textContent,$('cs').textContent]=CAP[sc];$('v').setAttribute('aria-label',[ '속자재: 기본형 LPM 압착 상판, 중급형 중밀도 MDF E1, 고급형 고밀도 MDF E0','압착 힘: 기본형 150톤, 중급형 200톤, 고급형 400톤','고급형 특징: 열기에 더 강한 구성, 색이 잘 변하지 않는 표면, 닦아내기 쉬운 기름때',(EV?'가격: 이벤트 기간 고급형도 중급형과 같은 89,000원':'가격: 기본형 59,000원, 중급형 89,000원, 고급형 129,000원, 중급형에서 고급형까지 1년 쓰면 하루 약 110원')][sc]);document.querySelectorAll('#gx-steps [data-s]').forEach((b,i)=>{b.setAttribute('aria-pressed',i==sc);b.firstChild.style.width=0})}
function go(n,a){sc=n;t=still?DUR[n]:0;auto=a&&!still;last=0;head();draw(sc,t);run()}
const AT=[0, 6.82, 11.73, 21.42, 30.73],RT=[1.35,1.15,1.95,1.7],au=$('au');let on=false;
function label(){$('snd').textContent=on?'■ 설명 끄기':'🔊 설명 들으며 보기';$('snd').setAttribute('aria-pressed',on)}
function off(){if(!on)return;on=false;au.pause();label();t=DUR[sc];draw(sc,t)}
function voice(){if(!on)return;const c=au.currentTime;let n=c>=AT[3]?3:c>=AT[2]?2:c>=AT[1]?1:0;if(n!=sc){sc=n;head()}t=Math.min(DUR[n],(c-AT[n])/RT[n]);draw(sc,still?DUR[n]:t);$('s'+n).firstChild.style.width=cl((c-AT[n])/(AT[n+1]-AT[n]))*100+'%';requestAnimationFrame(voice)}
function listen(n){cancelAnimationFrame(raf);raf=0;auto=false;sc=n;t=0;head();draw(n,0);on=true;label();au.currentTime=AT[n];au.play().then(voice).catch(()=>{off();$('msg').textContent='소리를 재생하지 못했어요. 한 번 더 눌러 주세요.';$('msg').hidden=false;setTimeout(()=>$('msg').hidden=true,2600)})}
$('snd').onclick=()=>on?off():listen(0);au.onended=()=>{off();go(3,true)};document.addEventListener('visibilitychange',()=>{if(document.hidden)off()});
function run(){if(on)return;if(!raf&&vis&&!still)raf=requestAnimationFrame(tick)}
function tick(n){raf=0;if(!vis)return void(last=0);t+=last?Math.min(.05,(n-last)/1000):0;last=n;const e=t>=DUR[sc];
 draw(sc,t);$('s'+sc).firstChild.style.width=(auto?cl(t/DUR[sc])*100:0)+'%';
 if(e){if(auto&&sc<3)go(sc+1,true);else last=0;return}raf=requestAnimationFrame(tick)}
document.querySelectorAll('#gx-steps [data-s]').forEach(b=>b.onclick=()=>on?listen(+b.dataset.s):go(+b.dataset.s,false));$('re').onclick=()=>on?listen(0):go(0,true);
go(0,true);const seen=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis)off();if(vis&&t<DUR[sc])run()},{threshold:.35});seen.observe($('v'));
})();
