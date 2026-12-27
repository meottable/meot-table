/* Four featured finishes and an interactive preview for every catalogue swatch. */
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

  const frame = dialog.querySelector('#mt-top-frame');
  const layer = dialog.querySelector('#mt-projection');
  const selected = document.getElementById('mt-view-selected');
  const sampleNames = new Set(['bianco','marble','harim-lavant','terrazzo','white-vintage',
    'black-marble','black-gold-marble','light-larch','nosong-solid','walnut-natural']);
  const finishes = [...rail.querySelectorAll('[data-product]')].map(el => {
    const img = el.querySelector('img');
    const name = el.querySelector('h3').textContent.trim();
    const file = img.getAttribute('src').split('/').pop().replace(/\.webp$/, '');
    const featured = cards.find(c => c.quote === name);
    const sample = sampleNames.has(file) ? '/images/top-compare/' + file + '-sample.webp' : '';
    return { ...featured, el, name, img, quote:name, swatch:img.getAttribute('src'), sample };
  });
  const asset = (card, kind, size='') => '/images/top-compare/' + card.number + '-' + kind + size + '.webp';
  const caption = (card, kind) => kind === 'store' ? card.credit : '샘플판 AI 시안';
  let active = 0, mode = 'store', featuredMode = 'store', group = cards;
  let start = null, swiped = false, generation = 0, fromEstimate = false;

  function setZoom(on, x = 50, y = 50) {
    frame.style.transformOrigin = x + '% ' + y + '%';
    zoom.setAttribute('aria-pressed', String(on));
    zoom.setAttribute('aria-label', on ? '무늬 축소' : '무늬 확대');
  }
  // The swatch remains a separate layer. Its perspective is calibrated to the owner's 1440×1080 shop photo.
  function fitScene() {
    if (layer.hidden) return;
    layer.style.transform = 'scale(' + (zoom.getBoundingClientRect().width / 1440) + ')';
  }
  if (window.ResizeObserver) new ResizeObserver(fitScene).observe(zoom);
  else window.addEventListener('resize', fitScene);

  function load(url) {
    const img = new Image();
    img.src = url;
    if (img.decode) return img.decode();
    return new Promise((resolve,reject) => {
      img.onload = resolve; img.onerror = reject;
      if (img.complete) img.naturalWidth ? resolve() : reject();
    });
  }

  function showPhoto() {
    const card = group[active], isCatalog = group === finishes;
    const request = ++generation;
    setZoom(false);
    layer.hidden = true;
    if (mode === 'sample' && !card.sample && !card.number) mode = 'swatch';
    modes.forEach(btn => {
      if (gallery.contains(btn)) return;
      const kind = btn.dataset.mtMode;
      btn.hidden = (kind === 'sample' && !card.sample && !card.number) || (kind === 'swatch' && !isCatalog);
      btn.setAttribute('aria-pressed', String(kind === mode));
    });
    title.textContent = isCatalog ? card.name : card.number + ' · ' + card.name;
    add.textContent = field.value === card.quote ? (fromEstimate ? '선택 유지하고 견적으로 돌아가기' : '견적에서 빼기') :
      field.value ? '이 상판으로 변경하기' : '이 상판을 견적에 담기';
    const position = isCatalog && !card.number ? (active + 1) + ' / ' + group.length + ' · ' : '';
    const project = mode === 'store' && !card.number;
    const url = project ? '/images/top-compare/12-store.webp' : mode === 'swatch' ? card.swatch :
      mode === 'sample' && card.sample ? card.sample : asset(card, mode);
    const label = project ? '매장 적용 시뮬레이션' : mode === 'swatch' ? '무늬 원본' : caption(card, mode);
    photo.alt = card.name + ' ' + label;
    photo.style.visibility = 'hidden';
    zoom.setAttribute('aria-busy','true');
    hint.textContent = position + '사진을 불러오는 중입니다.';
    // Never show a previous selection against a new name while images are loading.
    Promise.all([load(url), ...(project ? [load(card.swatch)] : [])]).then(() => {
      if (generation !== request) return;
      photo.src = url;
      if (project) {
        layer.style.setProperty('--mt-pattern', 'url("' + card.swatch + '")');
        layer.hidden = false;
        fitScene();
      }
      photo.style.visibility = '';
      zoom.removeAttribute('aria-busy');
      hint.textContent = position + label + (project ? ' · 실제 색감과 무늬 크기는 달라질 수 있어요.' : ' · 사진을 누르면 확대됩니다.');
    }).catch(() => {
      if (generation !== request) return;
      zoom.removeAttribute('aria-busy');
      layer.hidden = true;
      photo.src = card.swatch || card.img.src;
      photo.alt = card.name;
      photo.style.visibility = '';
      hint.textContent = '큰 사진을 불러오지 못해 원래 이미지를 표시합니다.';
    });
  }
  function setMode(next) {
    mode = next;
    if (group === cards) {
      featuredMode = next;
      modes.filter(btn => gallery.contains(btn)).forEach(btn =>
        btn.setAttribute('aria-pressed', String(btn.dataset.mtMode === mode)));
      cards.forEach(card => {
        card.img.alt = card.name + ' ' + caption(card, mode);
        card.img.src = asset(card, mode, '-sm');
      });
      note.textContent = mode === 'store' ? credit : '샘플판은 AI 시안으로, 실물과 색감이 다를 수 있어요.';
    }
    if (dialog.open) showPhoto();
  }
  function openGroup(collection, index, picked = false) {
    group = collection; active = index; fromEstimate = picked;
    mode = group === cards && !picked ? featuredMode : 'store';
    swiped = false;
    showPhoto();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function move(step) {
    active = (active + step + group.length) % group.length;
    showPhoto();
  }
  modes.forEach(btn => btn.addEventListener('click', () => {
    if (gallery.contains(btn)) group = cards;
    setMode(btn.dataset.mtMode);
  }));
  cards.forEach((card, i) => card.el.addEventListener('click', () => openGroup(cards,i)));
  finishes.forEach((card,i) => {
    card.el.setAttribute('aria-label', card.name + ' 매장 적용 보기');
    card.el.setAttribute('aria-haspopup', 'dialog');
    card.el.setAttribute('aria-controls', dialog.id);
    card.el.addEventListener('meot:preview', e => {
      openGroup(finishes, i);
      e.preventDefault();
    });
  });
  if (selected) {
    selected.addEventListener('click', () => {
      const collection = finishes.some(c => c.quote === field.value) ? finishes : cards;
      const i = collection.findIndex(c => c.quote === field.value);
      if (i !== -1) openGroup(collection, i, true);
    });
    selected.hidden = false;
  }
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
  dialog.addEventListener('close', () => {
    if (!dialog.open) { generation++; setZoom(false); }
  });
  add.addEventListener('click', event => {
    const value = group[active].quote;
    if (fromEstimate && value === field.value) { dialog.close(); event.preventDefault(); return; }
    field.value = field.value === value ? '' : value;
    field.dispatchEvent(new Event('change', { bubbles: true }));
    dialog.close();
    if (!field.value) event.preventDefault();
  });

  // Reuse the original 53-product toggle, including its expanded state and keyboard handling.
  section.insertBefore(tools, section.querySelector('.mt-catalog-tip') || rail);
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
  intro.textContent = '사진을 눌러 크게 보고, 원하는 상판을 견적에 담아보세요.';
  syncList();
  section.classList.add('mt-top-ready');
  gallery.hidden = false;
})();
