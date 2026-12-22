'use strict';

// All interactions use data already on this page. The demo only reads its six sample photographs.
(() => {
  const one = (q, node = document) => node.querySelector(q);
  const all = (q, node = document) => Array.from(node.querySelectorAll(q));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mast = one('.mast');
  const menu = one('.menu-toggle');
  const nav = one('#nav');
  const compact = matchMedia('(max-width: 910px)');
  const sizeHeader = () => {
    const h = Math.ceil(mast.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--bar', h + 'px');
    document.documentElement.classList.toggle('short-screen', h > innerHeight * 0.36);
  };
  function setMenu(open, back = false) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    if (open) one('a', nav).focus({preventScroll: true});
    if (back) menu.focus({preventScroll: true});
  }
  menu.hidden = false;
  mast.classList.add('ready');
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false, true);
  });
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, e => {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !menu.contains(e.target)) {
        const shade = e.target.classList.contains('menu-shade');
        if (shade) e.preventDefault();
        setMenu(false, shade);
      }
    });
  }
  compact.addEventListener('change', () => setMenu(false));
  sizeHeader();
  if ('ResizeObserver' in window) new ResizeObserver(sizeHeader).observe(mast);
  window.addEventListener('resize', sizeHeader, {passive: true});

  // Track the visible policy section without changing the URL while the reader scrolls.
  const contents = one('.legal-toc');
  if (contents) {
    const entries = all('a', contents);
    const sections = entries.map(a => document.getElementById(a.hash.slice(1)));
    let current = -1, waiting = false;
    const update = () => {
      waiting = false;
      const limit = mast.offsetHeight + 65;
      let active = sections.findLastIndex(s => s.getBoundingClientRect().top < limit);
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = entries.length - 1;
      if (current === active) return;
      if (current >= 0) entries[current].removeAttribute('aria-current');
      current = active;
      if (active >= 0) {
        const a = entries[active];
        a.setAttribute('aria-current', 'location');
        if (contents.scrollHeight > contents.clientHeight && !contents.matches(':hover,:focus-within')) {
          const y = a.offsetTop - contents.scrollTop;
          if (y < 0 || y + a.offsetHeight > contents.clientHeight)
            contents.scrollTop = Math.max(a.offsetTop - contents.clientHeight / 2, 0);
        }
      }
    };
    window.addEventListener('scroll', () => {
      if (!waiting) {waiting = true; requestAnimationFrame(update);}
    }, {passive: true});
    update();
  }

  const search = one('#guide-search');
  if (search) {
    const form = search.closest('form');
    const cards = all('.guide-card');
    const count = one('#match-count');
    const clear = one('.clear-search');
    const clean = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const keys = cards.map(card => clean(all('.tag, h2, p', card).map(n => n.textContent).join(' ') + ' ' + card.dataset.keywords));
    function filter() {
      const tokens = clean(search.value).split(/\s+/);
      const words = tokens.filter(w => !['to','the','a','on','in','how','my','of','an','from','do','i','can'].includes(w));
      let hits = 0;
      cards.forEach((card, i) => {
        card.hidden = !words.every(w => keys[i].includes(w));
        if (!card.hidden) hits++;
      });
      count.textContent = hits ? hits + (hits === 1 ? ' guide' : ' guides') : 'No results';
      one('.empty-results').hidden = Boolean(hits);
      clear.hidden = !search.value;
    }
    function reset() {search.value = ''; filter(); search.focus();}
    form.hidden = false;
    search.addEventListener('input', filter);
    form.addEventListener('submit', e => {e.preventDefault(); filter();});
    clear.addEventListener('click', reset);
    one('.all-guides').addEventListener('click', reset);
    filter();
  }

  const features = one('.features');
  if (features) {
    const buttons = all('[data-slide]', features);
    const slides = all('.screen', features);
    const activate = n => {
      buttons.forEach((btn, i) => {
        btn.setAttribute('aria-pressed', String(i === n));
        slides[i].hidden = i !== n;
      });
    };
    buttons.forEach((btn, i) => {
      btn.disabled = false;
      btn.addEventListener('click', () => activate(i));
    });
    features.classList.add('interactive');
  }

  const demo = one('[data-demo]');
  if (!demo || !('HTMLDialogElement' in window)) return;
  const el = q => one(q, demo);
  const tiles = all('.tile', demo);
  const gallery = el('.gallery');
  const grid = el('.tiles');
  const review = el('.review');
  const viewer = el('.viewer');
  const scan = el('.scan');
  const reset = el('.reset');
  const filter = el('#filter');
  const sort = el('#sort');
  const selected = new Set();
  let visible = tiles.slice();
  let viewing = null;
  function updateGallery() {
    visible = tiles.filter(t => {
      const d = t.dataset;
      const shape = Number(d.w) > Number(d.h) ? 'landscape' : 'portrait';
      return filter.value === 'selected' ? selected.has(t) : filter.value === 'all' || filter.value === shape;
    });
    tiles.forEach(t => {
      t.hidden = !visible.includes(t);
      one('.tile-select', t).setAttribute('aria-pressed', String(selected.has(t)));
    });
    const hasHidden = [...selected].some(t => !visible.includes(t));
    const count = selected.size + ' selected' + (hasHidden ? ' total' : '');
    el('.no-selection').hidden = visible.length !== 0;
    el('.demo-hint').hidden = visible.length === 0;
    el('.count').textContent = count;
    el('.show-review').disabled = !selected.size;
    el('.demo-live').textContent = visible.length + ' of 6 photos shown. ' + count + '.';
  }
  function order() {
    const area = t => Number(t.dataset.w) * Number(t.dataset.h);
    tiles.sort((a, b) => sort.value === 'page' ? a.dataset.order - b.dataset.order :
      (area(a) - area(b)) * (sort.value === 'big' ? -1 : 1) || a.dataset.order - b.dataset.order);
    grid.append(...tiles);
    updateGallery();
  }
  function toggle(t) {
    if (selected.has(t)) selected.delete(t);
    else selected.add(t);
    updateGallery();
  }
  function focusInside(target) {
    target.focus({preventScroll: true});
    const bounds = target.getBoundingClientRect();
    const header = mast.getBoundingClientRect().bottom;
    if (bounds.top < header + 6 || bounds.bottom > innerHeight - 10)
      target.scrollIntoView({block: 'center', behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  function showStage(name) {
    const initial = name === 'sample';
    el('.journal').hidden = !initial;
    el('.demo-label').hidden = !initial;
    gallery.hidden = name !== 'gallery';
    review.hidden = name !== 'review';
    scan.hidden = !initial;
    reset.hidden = initial;
    el('.selection-bar').hidden = gallery.hidden;
    el('.edit').hidden = review.hidden;
  }
  function showPhoto(t) {
    viewing = t;
    const meta = t.dataset;
    const picture = new Image();
    picture.alt = one('img', t).alt;
    picture.width = Number(meta.w);
    picture.height = Number(meta.h);
    picture.src = meta.full;
    el('.viewer-body').replaceChildren(picture);
    el('#viewer-title').textContent = meta.title + ' · ' + meta.w + ' × ' + meta.h;
    for (const dir of ['prev','next']) el('.viewer-' + dir).disabled = visible.length < 2;
    el('.viewer-live').textContent = meta.title + '. ' + (visible.indexOf(t) + 1) + ' of ' + visible.length;
    setPicker();
    if (!viewer.open) viewer.showModal();
  }
  function setPicker() {
    const picked = selected.has(viewing);
    el('.viewer-pick').textContent = picked ? 'Deselect photo' : 'Select photo';
  }
  const step = n => showPhoto(visible[(visible.indexOf(viewing) + visible.length + n) % visible.length]);
  tiles.forEach(t => {
    one('.tile-preview', t).addEventListener('click', () => showPhoto(t));
    one('.tile-select', t).addEventListener('click', () => {
      const i = visible.indexOf(t);
      toggle(t);
      if (t.hidden) focusInside(visible.length ? one('.tile-select', visible[Math.min(i, visible.length - 1)]) : el('.show-all'));
    });
  });
  el('.viewer-prev').addEventListener('click', () => step(-1));
  el('.viewer-next').addEventListener('click', () => step(1));
  el('.viewer-close').addEventListener('click', () => viewer.close());
  el('.viewer-pick').addEventListener('click', () => {
    toggle(viewing);
    if (viewing.hidden) {viewer.close(); return;}
    setPicker();
    el('.viewer-live').textContent = viewing.dataset.title + (selected.has(viewing) ? ' selected' : ' deselected');
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  viewer.addEventListener('close', () => {
    el('.viewer-body').replaceChildren();
    const tile = viewing.hidden ? visible[0] : viewing;
    focusInside(tile ? one('.tile-preview', tile) : el('.show-all'));
  });
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  });

  filter.addEventListener('change', updateGallery);
  sort.addEventListener('change', order);
  el('.show-all').addEventListener('click', () => {
    filter.value = 'all'; updateGallery(); focusInside(filter);
  });
  el('.show-review').addEventListener('click', () => {
    const pics = tiles.filter(t => selected.has(t)).map(t => {
      const item = document.createElement('li');
      item.append(one('img', t).cloneNode(true)); return item;
    });
    el('.picks').replaceChildren(...pics);
    el('.review h3').textContent = selected.size === 1 ? '1 photo selected' : selected.size + ' photos selected';
    el('.demo-live').textContent = '';
    showStage('review');
    focusInside(el('.review h3'));
  });
  el('.edit').addEventListener('click', () => {
    showStage('gallery');
    updateGallery();
    focusInside(filter);
  });
  reset.addEventListener('click', () => {
    selected.clear();
    filter.value = 'all';
    sort.value = 'page';
    order();
    el('.picks').replaceChildren();
    el('.demo-live').textContent = 'Demo reset. Sample webpage ready.';
    showStage('sample');
    focusInside(scan);
  });
  scan.addEventListener('click', () => {
    if (scan.getAttribute('aria-disabled') === 'true') return;
    scan.setAttribute('aria-disabled','true');
    el('.sweep').hidden = false;
    el('.scan span').textContent = 'Scanning photos…';
    el('.demo-live').textContent = 'Scanning sample photos.';
    window.setTimeout(() => {
      const focus = scan === document.activeElement || document.activeElement === document.body;
      el('.sweep').hidden = true;
      scan.removeAttribute('aria-disabled');
      el('.scan span').textContent = 'Scan sample page';
      showStage('gallery');
      updateGallery();
      if (focus) focusInside(filter);
    }, reduced.matches ? 0 : 790);
  });
  scan.hidden = false;
  one('.demo-link').setAttribute('href', '#demo');
  one('.demo-link span').textContent = 'Try the demo';
})();
