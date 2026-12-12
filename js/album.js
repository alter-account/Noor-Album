/* =====================================================================
   Album engine.  You should not need to edit this file - all the words,
   photos and music live in  js/album-data.js.

   What it does:
     1. Builds the cover, the pages and the last page from album-data.js
     2. Lets you turn pages by dragging (mouse) / swiping (touch),
        with the arrow buttons, the keyboard, or a trackpad swipe
     3. Sizes each page's photos so they always fit without cropping faces
     4. Plays videos only on the page you're looking at
     5. Handles the background music + the little music button
   ===================================================================== */
(() => {
  'use strict';

  const DATA = window.ALBUM;
  if (!DATA) { console.error('album-data.js did not load - check the <script> order in index.html'); return; }

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const VIDEO_RE = /\.(mp4|m4v|mov|webm)(\?.*)?$/i;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function make(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;     // textContent => safe, no HTML injection
    return n;
  }

  const SET_GAP = 16;   // px between photos on one page (matches .set gap in the CSS)
  const FRAME   = 8;    // px kept free around photos for their white frame + shadow

  /* ------------------------------------------------------------------
     1. Build the pages
     ------------------------------------------------------------------ */
  const stage = $('stage');
  const pages = [];     // { el, inner, set, note, items[], layout, warmed }

  document.title = DATA.title ? `${DATA.title} ♥` : 'Our album';

  /** Creates one photo/video "frame". Nothing downloads until the page is near. */
  function buildMedia(m, page) {
    const isVideo = m.type ? m.type === 'video' : VIDEO_RE.test(m.src);
    const fig = make('figure', 'photo');
    const item = { fig, isVideo, ratio: m.ratio || (isVideo ? 9 / 16 : 3 / 4) };

    let node;
    if (isVideo) {
      node = make('video');
      node.muted = true; node.loop = true; node.playsInline = true;
      node.setAttribute('muted', ''); node.setAttribute('playsinline', ''); node.setAttribute('webkit-playsinline', '');
      node.setAttribute('disablepictureinpicture', '');
      node.preload = 'none';
      const poster = m.poster === false ? '' : (m.poster || m.src.replace(VIDEO_RE, '-poster.jpg'));
      if (poster) node.poster = poster;
      if (m.alt) node.setAttribute('aria-label', m.alt);
    } else {
      node = make('img');
      node.alt = m.alt || '';
      node.draggable = false;
      node.decoding = 'async';
    }
    node.dataset.src = m.src;
    item.node = node;

    // When the real size is known, correct the layout if our guess was off.
    const onSize = () => {
      const w = node.naturalWidth || node.videoWidth, h = node.naturalHeight || node.videoHeight;
      if (w && h && Math.abs(w / h - item.ratio) > 0.01) { item.ratio = w / h; layoutPage(page); }
      fig.classList.add('is-ready');
    };
    node.addEventListener(isVideo ? 'loadedmetadata' : 'load', onSize);
    if (isVideo) fig.classList.add('is-ready');   // posters show straight away

    fig.appendChild(node);
    return item;
  }

  function buildPage(entry) {
    const page = { el: make('section', 'page'), inner: make('div', 'inner'), items: [], layout: entry.layout || 'auto', warmed: false };
    page.set = make('div', 'set');
    for (const m of entry.media || []) {
      const item = buildMedia(m, page);
      page.items.push(item);
      page.set.appendChild(item.fig);
    }
    page.note = make('p', 'note', entry.text || '');
    page.inner.append(page.set, page.note);
    page.el.appendChild(page.inner);
    return page;
  }

  function buildCover() {
    const page = { el: make('section', 'page page--cover'), inner: make('div', 'inner'), items: [], warmed: false, kind: 'cover' };
    if (DATA.coverPhoto && DATA.coverPhoto.src) {
      const item = buildMedia(DATA.coverPhoto, page);
      item.fig.classList.add('arch');
      page.items.push(item);
      page.inner.appendChild(item.fig);
    }
    page.inner.append(
      make('h1', 'title', DATA.title || ''),
      make('p', 'subtitle', DATA.subtitle || ''),
    );
    const open = make('button', 'open', DATA.openLabel || 'Open');
    open.type = 'button';
    open.addEventListener('click', openAlbum);
    page.openBtn = open;
    page.inner.appendChild(open);
    if (DATA.hint) page.inner.appendChild(make('p', 'hint', DATA.hint));
    page.el.appendChild(page.inner);
    return page;
  }

  function buildEnd() {
    const end = DATA.ending || {};
    const page = { el: make('section', 'page page--end'), inner: make('div', 'inner'), items: [], warmed: false, kind: 'end' };
    page.inner.append(make('p', 'end-script', end.script || ''), make('p', 'note', end.text || ''));
    const again = make('button', 'again', end.againLabel || 'start again');
    again.type = 'button';
    again.addEventListener('click', () => goTo(0));
    page.inner.appendChild(again);
    page.el.appendChild(page.inner);
    return page;
  }

  const cover = buildCover();
  const body  = (DATA.pages || []).map(buildPage);
  const end   = buildEnd();
  pages.push(cover, ...body, end);
  pages.forEach((p) => stage.appendChild(p.el));

  const LAST = pages.length - 1;
  const PHOTO_PAGES = body.length;

  /* ------------------------------------------------------------------
     2. Sizing: fit photos into the space left above the note
     ------------------------------------------------------------------ */
  function layoutPage(page) {
    if (!page.set || !page.items.length || page.kind === 'cover') return;

    const cs = getComputedStyle(page.inner);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const gap  = parseFloat(cs.rowGap) || 0;

    const availW = page.inner.clientWidth - padX - FRAME * 2;
    const availH = page.inner.clientHeight - padY - page.note.offsetHeight - gap - FRAME * 2;
    if (availW <= 0 || availH <= 0) return;

    const items = page.items, n = items.length;
    let layout = page.layout;
    if (layout === 'auto') layout = items.every((i) => i.ratio <= 1.15) ? 'row' : 'stack';   // portraits side by side, landscapes stacked
    if (n === 1) layout = 'row';
    page.set.classList.toggle('stack', layout === 'stack');

    if (layout === 'row') {
      const sum = items.reduce((s, i) => s + i.ratio, 0);
      const h = Math.max(60, Math.min(availH, (availW - (n - 1) * SET_GAP) / sum));
      items.forEach((i) => { i.fig.style.width = `${h * i.ratio}px`; i.fig.style.height = `${h}px`; });
    } else {
      const sumInv = items.reduce((s, i) => s + 1 / i.ratio, 0);
      const w = Math.max(60, Math.min(availW, (availH - (n - 1) * SET_GAP) / sumInv));
      items.forEach((i) => { i.fig.style.width = `${w}px`; i.fig.style.height = `${w / i.ratio}px`; });
    }
  }
  const layoutAll = () => { pages.forEach(layoutPage); measure(); render(); };

  /* ------------------------------------------------------------------
     3. Loading & video playback (only what's near, only what's visible)
     ------------------------------------------------------------------ */
  function warm(i) {
    const page = pages[i];
    if (!page || page.warmed) return;
    page.warmed = true;
    for (const it of page.items) {
      it.node.src = it.node.dataset.src;
      if (it.isVideo) it.node.preload = 'auto';
    }
  }

  function syncVideos() {
    pages.forEach((p, i) => p.items.forEach((it) => {
      if (!it.isVideo) return;
      if (i === index) { const pr = it.node.play(); if (pr && pr.catch) pr.catch(() => {}); }
      else it.node.pause();
    }));
  }

  /* ------------------------------------------------------------------
     4. Page position, rendering and the turn animation
     ------------------------------------------------------------------ */
  let index = 0;        // the page we're on (or heading to)
  let pos = 0;          // fractional position while dragging / animating
  let spacing = 700;    // px between page centres
  let raf = 0;

  function measure() { spacing = (pages[0].el.offsetWidth || 600) + 28; }

  /** Positions every page for the current `pos`. Gentle slide + fade + tiny tilt. */
  function render() {
    for (let i = 0; i < pages.length; i++) {
      const d = i - pos, a = Math.min(Math.abs(d), 1), el = pages[i].el;
      if (Math.abs(d) >= 1) { el.style.visibility = 'hidden'; continue; }
      el.style.visibility = 'visible';
      el.style.opacity = String(1 - a * a * 0.95);
      el.style.zIndex = String(10 - Math.round(a * 5));
      el.style.transform = `translate3d(${d * spacing}px,0,0) rotateY(${-d * 7}deg) scale(${1 - a * 0.045})`;
    }
  }

  const easeOut   = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /** Animate to a page. `released` = true after a drag (continue the motion smoothly). */
  function goTo(target, released = false) {
    target = clamp(Math.round(target), 0, LAST);
    cancelAnimationFrame(raf);
    settle(target);

    const from = pos, dist = target - from;
    const dur = reduceMotion ? 0 : clamp(Math.abs(dist) * 520 + 280, 360, 900);
    if (!dur || !dist) { pos = target; render(); return; }

    const ease = released ? easeOut : easeInOut, t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      pos = from + dist * ease(t);
      render();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  /** Update everything that depends on which page is current. */
  function settle(i) {
    index = i;
    for (let k = i - 1; k <= i + 2; k++) warm(k);       // current page first, then neighbours
    pages.forEach((p, k) => { p.el.inert = k !== i; p.el.setAttribute('aria-hidden', k !== i ? 'true' : 'false'); });
    document.body.classList.toggle('is-cover', i === 0);
    $('prev').disabled = i === 0;
    $('next').disabled = i === LAST;
    $('count').textContent = i === 0 ? '' : (i === LAST ? '♥' : `${i} / ${PHOTO_PAGES}`);
    syncVideos();
  }

  /* ------------------------------------------------------------------
     5. Drag / swipe, buttons, keyboard, trackpad
     ------------------------------------------------------------------ */
  let drag = null;

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('button')) return;
    cancelAnimationFrame(raf);
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: pos, active: false, lastX: e.clientX, lastT: e.timeStamp, v: 0, target: e.target };
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;

    if (!drag.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;       // still a tap
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // an up/down gesture - not ours
      drag.active = true;
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      stage.classList.add('dragging');
    }

    const dt = e.timeStamp - drag.lastT;                        // smoothed speed in px/ms
    if (dt > 0) drag.v = 0.7 * drag.v + 0.3 * ((e.clientX - drag.lastX) / dt);
    drag.lastX = e.clientX; drag.lastT = e.timeStamp;

    let p = drag.pos0 - dx / spacing;
    if (p < 0) p *= 0.35;                                       // gentle resistance at the very first / last page
    else if (p > LAST) p = LAST + (p - LAST) * 0.35;
    pos = p; render();
  });

  function endDrag(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    stage.classList.remove('dragging');

    if (!d.active) {                                            // it was a tap: toggle a tapped video
      const vid = !cancelled && d.target.closest && d.target.closest('video');
      if (vid) { vid.paused ? vid.play().catch(() => {}) : vid.pause(); }
      return;
    }
    const dx = e.clientX - d.x0, base = Math.round(d.pos0);
    const flick = Math.abs(d.v) > 0.4;                          // a quick flick turns the page even if short
    let target = base;
    if (!cancelled && (Math.abs(dx) > spacing * 0.16 || flick)) {
      target = base + ((flick ? d.v : dx) < 0 ? 1 : -1);
    }
    goTo(target, true);
  }
  stage.addEventListener('pointerup',     (e) => endDrag(e, false));
  stage.addEventListener('pointercancel', (e) => endDrag(e, true));

  $('prev').addEventListener('click', () => goTo(index - 1));
  $('next').addEventListener('click', () => goTo(index + 1));

  window.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;  // let buttons work normally
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); goTo(index + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp')                 { e.preventDefault(); goTo(index - 1); }
    else if (e.key === 'Home') goTo(0);
    else if (e.key === 'End')  goTo(LAST);
  });

  // Two-finger sideways swipe on a laptop trackpad: one swipe = one page
  let wheelSum = 0, wheelFired = false, wheelTimer = 0;
  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    wheelSum += e.deltaX;
    if (!wheelFired && Math.abs(wheelSum) > 60) { wheelFired = true; goTo(index + (wheelSum > 0 ? 1 : -1)); }
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheelSum = 0; wheelFired = false; }, 160);   // gesture finished (momentum has died down)
  }, { passive: false });

  /* ------------------------------------------------------------------
     6. Music
     ------------------------------------------------------------------ */
  const musicBtn = $('music');
  const M = DATA.music && DATA.music.src ? DATA.music : null;
  let audio = null, fadeRaf = 0, musicTried = false, userPaused = false;

  function musicUI(on) {
    musicBtn.classList.toggle('is-off', !on);
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }

  function fadeTo(target, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume, t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / ms, 0, 1);
      try { audio.volume = from + (target - from) * t; } catch (_) {}   // iOS ignores volume changes - that's fine
      if (t < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
    };
    fadeRaf = requestAnimationFrame(step);
  }

  async function playMusic() {
    if (!audio) return;
    musicTried = true; userPaused = false;
    try {
      audio.volume = 0;
      await audio.play();
      fadeTo(clamp(M.volume ?? 0.7, 0, 1), 2200);
      musicUI(true);
    } catch (err) {
      musicTried = false;   // not started - allow the next tap to try again
      musicUI(false);
      console.warn('Music could not start yet:', err && err.name);
    }
  }

  function pauseMusic() {
    if (!audio) return;
    userPaused = true;
    fadeTo(0, 500, () => audio.pause());
    musicUI(false);
  }

  if (M) {
    audio = new Audio();
    audio.src = M.src; audio.loop = true; audio.preload = 'auto';
    if (M.title) audio.setAttribute('title', M.title);
    musicBtn.addEventListener('click', () => (audio.paused || userPaused ? playMusic() : pauseMusic()));
    // If she swipes instead of pressing "Open", the first touch/click still starts the song.
    const firstGesture = (e) => {
      if (musicTried || userPaused) return;
      if (e.target && e.target.closest && e.target.closest('#music')) return;   // she's using the music button itself
      playMusic();
    };
    window.addEventListener('pointerup', firstGesture, { once: false });
    window.addEventListener('keydown',   firstGesture, { once: false });
  } else {
    musicBtn.hidden = true;
  }

  function openAlbum() { if (audio && !musicTried) playMusic(); goTo(1); }

  /* ------------------------------------------------------------------
     Go!
     ------------------------------------------------------------------ */
  settle(0);
  layoutAll();
  window.addEventListener('resize', layoutAll);
  window.addEventListener('orientationchange', () => setTimeout(layoutAll, 250));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);   // text height changes once fonts arrive
  document.addEventListener('visibilitychange', () => { if (document.hidden) pages.forEach((p) => p.items.forEach((it) => it.isVideo && it.node.pause())); else syncVideos(); });
})();
