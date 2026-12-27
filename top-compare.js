/* Four reference finishes. The full catalogue and the quote form remain the source of product choices. */
(function () {
  'use strict';
  const section = document.getElementById('design');
  const gallery = document.getElementById('mt-top-compare');
  const dialog = document.getElementById('mt-top-dialog');
  const field = document.getElementById('quote-top');
  const rail = document.getElementById('design-catalog-rail');
  if (!section || !gallery || !dialog || !field || !rail || !dialog.showModal) return;
  const tools = section.querySelector('.compactCatalogTools');
  const toggle = section.querySelector('[data-catalog-all]');
  const intro = section.querySelector('.compactCatalogIntro');
  const title = dialog.querySelector('#mt-top-title');
  const photo = dialog.querySelector('#mt-top-photo');
  const zoom = dialog.querySelector('#mt-top-zoom');
  const hint = dialog.querySelector('#mt-top-hint');
  const add = dialog.querySelector('#mt-top-add');
  const note = gallery.querySelector('#mt-top-credit');
  const credit = note.textContent;
  const modes = [...gallery.querySelectorAll('[data-mt-mode]'), ...dialog.querySelectorAll('[data-mt-mode]')];
  const cards = [...gallery.querySelectorAll('.mt-top-card')].map(el => ({
    el, img: el.querySelector('img'), name: el.querySelector('.mt-top-caption span').textContent,
    quote: el.dataset.mtQuote, number: el.dataset.mtNo, credit: el.dataset.mtCredit
  }));
  if (!tools || !toggle || !intro || !cards.length ||
      cards.some(card => !Array.from(field.options).some(option => option.value === card.quote))) return;

  const asset = (card, size) => '/images/top-compare/' + card.number + '-' + mode + size + '.webp';
  const caption = card => mode === 'store' ? card.credit : '샘플판 AI 시안';
  let active = 0, mode = 'store', start = null, swiped = false;

  function setZoom(on, x = 50, y = 50) {
    photo.style.transformOrigin = x + '% ' + y + '%';
    zoom.setAttribute('aria-pressed', String(on));
    zoom.setAttribute('aria-label', on ? '무늬 축소' : '무늬 확대');
  }
  function showPhoto() {
    const card = cards[active];
    setZoom(false);
    title.textContent = card.number + ' · ' + card.name;
    photo.alt = card.name + ' ' + caption(card);
    photo.src = asset(card, '');
    hint.textContent = caption(card) + ' · 사진을 한 번 더 누르면 확대됩니다.';
    add.textContent = field.value === card.quote ? '견적에서 빼기' : field.value ? '이 상판으로 변경하기' : '이 상판을 견적에 담기';
  }
  function setMode(next) {
    if (mode === next) return;
    mode = next;
    modes.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.mtMode === mode)));
    cards.forEach(card => {
      card.img.alt = card.name + ' ' + caption(card);
      card.img.src = asset(card, '-sm');
    });
    note.textContent = mode === 'store' ? credit : '샘플판은 AI 시안으로, 실물과 색감이 다를 수 있어요.';
    if (dialog.open) showPhoto();
  }
  function move(step) {
    active = (active + step + cards.length) % cards.length;
    showPhoto();
  }
  modes.forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.mtMode)));
  cards.forEach((card, i) => card.el.addEventListener('click', () => {
    active = i;
    swiped = false;
    showPhoto();
    dialog.showModal();
  }));
  dialog.querySelectorAll('[data-mt-dir]').forEach(btn =>
    btn.addEventListener('click', () => move(Number(btn.dataset.mtDir))));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  photo.draggable = false;
  zoom.addEventListener('pointerdown', e => {
    swiped = false;
    start = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
  });
  zoom.addEventListener('pointercancel', () => { start = null; });
  zoom.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      move(dx < 0 ? 1 : -1);
    }
  });
  zoom.addEventListener('click', e => {
    if (swiped && e.detail) { swiped = false; return; }
    const r = zoom.getBoundingClientRect();
    setZoom(zoom.getAttribute('aria-pressed') !== 'true',
      e.detail ? (e.clientX - r.left) / r.width * 100 : 50,
      e.detail ? (e.clientY - r.top) / r.height * 100 : 50);
  });
  dialog.addEventListener('close', () => setZoom(false));
  add.addEventListener('click', event => {
    const value = cards[active].quote;
    field.value = field.value === value ? '' : value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
    dialog.close();
    if (!field.value) event.preventDefault();
  });

  // Reuse the original 53-product toggle, including its expanded state and keyboard handling.
  section.insertBefore(tools, rail);
  const syncList = () => {
    const expanded = section.classList.contains('is-expanded');
    toggle.textContent = expanded ? '상판 53종 접기' : '상판 53종 전체 보기';
    rail.setAttribute('aria-label', '전체 상판 디자인 53종');
  };
  toggle.addEventListener('click', syncList);
  const signature = document.getElementById('signature-design');
  function revealSignature() {
    if (!section.classList.contains('is-expanded')) toggle.click();
    rail.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  if (signature) {
    rail.before(signature);
    document.querySelectorAll('a[href="#signature-design"]').forEach(a => a.addEventListener('click', () => {
      if (!section.classList.contains('is-expanded')) toggle.click();
    }));
    if (location.hash === '#signature-design') window.addEventListener('load', revealSignature, {once:true});
  }
  intro.textContent = '사진을 눌러 무늬를 크게 보고 견적에 담아보세요.';
  syncList();
  section.classList.add('mt-top-ready');
  gallery.hidden = false;
})();
