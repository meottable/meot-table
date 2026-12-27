/* 멋:테이블 고객감사제 · 팝업 사전 안내 12/27, 행사 12/28~1/10 (KST). */
(function () {
  'use strict';
  const preview = new URLSearchParams(location.search).get('evpreview') === '1';
  const announce = Date.parse('2026-12-27T00:00:00+09:00');
  const start = Date.parse('2026-12-28T00:00:00+09:00');
  const end = Date.parse('2027-01-11T00:00:00+09:00');
  const now = Date.now();
  if (!preview && (now < announce || now >= end)) return;
  const key = 'meot-customer-appreciation-20261227-hide';
  const kstDay = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  try { if (!preview && localStorage.getItem(key) === kstDay()) return; } catch (_) {}
  const img = new Image();
  img.src = '/images/customer-appreciation-20261227-price.webp';
  img.alt = '멋:테이블 고객감사제. 사장님들이 가장 좋아하셨던 혜택이 돌아왔어요. 중급형 가격 그대로 고급형 무료 업그레이드. 고급형 정상가 129,000원에서 고객감사제 가격 89,000원. 1200×800 이하 1개 기준, 부가세 별도. 12월 28일 월요일부터 1월 10일 일요일까지, 단 2주간. 기간 내 계약금 입금 기준. 업그레이드 견적 보기.';
  img.width = 1122; img.height = 1402;
  const style = document.createElement('style');
  style.textContent = `
    #meot-appreciation-popup { padding:0; margin:auto; border:0; border-radius:15px; width:min(420px, calc(100vw - 28px), calc((100dvh - 130px) * .80028)); max-width:none; max-height:calc(100dvh - 20px); box-shadow:0 12px 65px #0008; overflow:auto; background:#103126; color:#fff; line-height:1.4; }
    #meot-appreciation-popup::backdrop { background:#0a1810b5; backdrop-filter:blur(2px); }
    #meot-appreciation-popup .meot-appreciation-art { display:block; width:100%; border:0; padding:0; background:#103126; cursor:pointer; }
    #meot-appreciation-popup img { display:block; width:100%; height:auto; }
    #meot-appreciation-popup .meot-appreciation-x { position:absolute; top:8px; right:8px; z-index:2; display:grid; place-items:center; width:38px; height:38px; padding:0; font:27px/1 sans-serif; color:white; background:#0c261ee8; border:1px solid #ffffff66; border-radius:50%; cursor:pointer; }
    #meot-appreciation-popup .meot-appreciation-note { padding:7px 9px; font-size:11px; text-align:center; color:#efe7d5; margin:0; background:#103126; }
    #meot-appreciation-popup .meot-appreciation-footer { display:grid; grid-template-columns:1.5fr 1fr; background:#fffdf8; }
    #meot-appreciation-popup .meot-appreciation-footer button { min-height:42px; padding:7px 3px; background:none; border:0; color:#34443a; line-height:1.3; font-size:13px; font-weight:600; font-family:inherit; cursor:pointer; }
    #meot-appreciation-popup .meot-appreciation-footer button+button { border-left:1px solid #e1dbd0; }
    #meot-appreciation-popup button:focus-visible { outline:3px solid #e8b747; outline-offset:-4px; }
    @media (max-height:480px) and (orientation:landscape) { #meot-appreciation-popup { width:min(360px, calc(100vw - 28px)); } }
  `;
  document.head.append(style);
  const p = document.createElement('dialog');
  p.id = 'meot-appreciation-popup';
  p.setAttribute('aria-label', '멋테이블 고객감사제 무료 업그레이드 안내');
  p.innerHTML = '<button type="button" class="meot-appreciation-x" aria-label="고객감사제 팝업 닫기">×</button>' +
    '<button type="button" class="meot-appreciation-art" aria-label="고객감사제 고급형 업그레이드 견적 보기"></button>' +
    '<p class="meot-appreciation-note"></p>' +
    '<div class="meot-appreciation-footer"><button type="button" data-meot-appreciation-today>오늘 하루 보지 않기</button><button type="button" data-meot-appreciation-close>닫기</button></div>';
  p.querySelector('.meot-appreciation-art').append(img);
  p.querySelector('.meot-appreciation-note').textContent = (!preview && now < start ? '혜택은 12/28부터 적용됩니다. · ' : '') + '연출 이미지 · 부가세·배송·옵션 별도';
  document.body.append(p);
  let oldOverflow = '';
  let locked = false;
  function release() { if (locked) { document.body.style.overflow = oldOverflow; locked = false; } }
  function close() { if (p.open) p.close(); release(); }
  p.addEventListener('close', release);
  p.addEventListener('click', e => {
    if (e.target === p) {
      const r = p.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  p.querySelector('.meot-appreciation-x').onclick = close;
  p.querySelector('[data-meot-appreciation-close]').onclick = close;
  p.querySelector('[data-meot-appreciation-today]').onclick = () => {
    try { localStorage.setItem(key, kstDay()); } catch (_) {}
    close();
  };
  p.querySelector('.meot-appreciation-art').onclick = () => {
    close();
    try { window.meotAnalytics?.track('customer_appreciation_popup_estimate'); } catch (_) {}
    const radio = document.querySelector('input[name="qb-grade"][value="premium"]');
    const premium = document.querySelector('[data-select-grade="premium"]');
    if (radio) radio.click();
    if (premium) premium.click();
    else document.getElementById('estimate')?.scrollIntoView({ block: 'start' });
  };
  function open() {
    if (!p.isConnected || p.open || (!preview && Date.now() >= end)) return;
    if (document.querySelector('dialog[open], .meotLeadGate.on')) return;
    if (typeof p.showModal !== 'function') return;
    p.showModal();
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; locked = true;
  }
  if (img.complete && img.naturalWidth) open();
  else img.addEventListener('load', open, { once: true });
})();
