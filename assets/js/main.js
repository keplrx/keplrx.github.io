/* Nash · Drawn to spec. Small, dependency-free interactions. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const base = (document.querySelector('link[rel=stylesheet][href*="main.css"]')?.getAttribute('href') || '/assets/css/main.css').split('/assets/')[0];

  /* ---------- toast ---------- */
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  /* ---------- copy-email fallback ----------
     Mail links still open the mail app; the address is also copied, for people with no mail app set up. */
  $$('[data-email]').forEach(a => a.addEventListener('click', () => {
    const addr = (a.getAttribute('href') || '').replace(/^mailto:/, '').split('?')[0];
    if (!addr || !navigator.clipboard) return;
    navigator.clipboard.writeText(addr).then(() => toast(`Copied ${addr}`)).catch(() => {});
  }));

  /* ---------- sheet label in the nav follows the section you're in ---------- */
  const label = $('[data-sheet-label]');
  const sections = $$('[data-sheet]');
  if (label && sections.length && 'IntersectionObserver' in window) {
    let current = label.textContent;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const next = e.target.dataset.sheet;
        if (next && next !== current) {
          current = next;
          label.textContent = next;
          label.classList.add('is-changing');
          setTimeout(() => label.classList.remove('is-changing'), 500);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- scroll ruler + zone letters ---------- */
  const progress = $('[data-progress]');
  const cells = $$('.zone-ruler span');
  const letters = $$('.zone-letters span');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (progress) progress.style.setProperty('--p', p.toFixed(4));
    const ci = Math.min(cells.length - 1, Math.floor(p * cells.length));
    cells.forEach((c, i) => c.classList.toggle('is-on', i === ci));
    const mid = (scrollY + innerHeight / 2) / document.documentElement.scrollHeight;
    const li = Math.min(letters.length - 1, Math.floor(mid * letters.length));
    letters.forEach((l, i) => l.classList.toggle('is-on', i === li));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- reveal on scroll (dividers draw their rules) ---------- */
  const revealEls = $$('.reveal, .divider');
  if ('IntersectionObserver' in window && !reduced) {
    const ro = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => ro.observe(el));
  } else revealEls.forEach(el => el.classList.add('is-in'));

  /* ---------- count-up stats on case studies ---------- */
  $$('[data-count]').forEach(el => {
    const raw = el.dataset.count;
    const m = raw.match(/^([\d.]+)(.*)$/);
    if (!m || reduced || !('IntersectionObserver' in window)) return;
    const target = parseFloat(m[1]), suffix = m[2], dp = (m[1].split('.')[1] || '').length;
    const co = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      co.disconnect();
      const t0 = performance.now(), dur = 1100;
      const step = t => {
        const k = Math.min(1, (t - t0) / dur), v = target * (1 - Math.pow(1 - k, 3));
        el.textContent = v.toFixed(dp) + suffix;
        if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
      };
      requestAnimationFrame(step);
    }, { threshold: .6 });
    co.observe(el);
  });

  /* ---------- grid overlay (press G) ---------- */
  const gridBtn = $('[data-grid-toggle]');
  function toggleGrid() {
    const on = document.body.classList.toggle('show-grid');
    if (gridBtn) gridBtn.setAttribute('aria-pressed', on);
    toast(on ? 'Grid on: 12 columns, 24px gutters' : 'Grid off');
  }
  gridBtn?.addEventListener('click', toggleGrid);
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'g' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName) || $('[data-viewer]')?.open) return;
    toggleGrid();
  });

  /* ---------- "back to top" ---------- */
  $$('[data-top]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }));

  /* ---------- drawing index: thumbnail follows the cursor ---------- */
  const thumb = $('[data-thumb-float]');
  if (thumb && matchMedia('(hover: hover)').matches) {
    $$('[data-thumb]').forEach(row => {
      row.addEventListener('mouseenter', () => { thumb.src = row.dataset.thumb; thumb.classList.add('is-on'); });
      row.addEventListener('mouseleave', () => thumb.classList.remove('is-on'));
      row.addEventListener('mousemove', e => { thumb.style.left = e.clientX + 140 + 'px'; thumb.style.top = e.clientY + 'px'; });
    });
  }

  /* ---------- showreel: play button + chapters ---------- */
  const reel = $('[data-reel]');
  if (reel) {
    const wrap = reel.closest('.reel');
    const chapterBtns = $$('[data-seek]');
    const times = chapterBtns.map(b => +b.dataset.seek);
    const play = () => { wrap.classList.add('is-playing'); reel.controls = true; reel.play().catch(() => {}); };
    $('[data-reel-play]')?.addEventListener('click', play);
    reel.addEventListener('play', () => { wrap.classList.add('is-playing'); reel.controls = true; });
    chapterBtns.forEach(b => b.addEventListener('click', () => {
      const t = +b.dataset.seek;
      const go = () => { reel.currentTime = t; play(); };
      if (reel.readyState >= 1) go(); else { reel.preload = 'auto'; reel.addEventListener('loadedmetadata', go, { once: true }); reel.load(); }
      if (innerWidth < 1025) reel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }));
    reel.addEventListener('timeupdate', () => {
      let idx = 0;
      times.forEach((t, i) => { if (reel.currentTime >= t - .2) idx = i; });
      chapterBtns.forEach((b, i) => b.classList.toggle('is-on', i === idx));
    });
  }

  /* ---------- viewer (feed posts + zoomable images) ---------- */
  const viewer = $('[data-viewer]');
  const vMedia = $('[data-viewer-media]');
  const vInfo = $('[data-viewer-info]');
  const feedJson = $('[data-feed-json]');
  const posts = feedJson ? JSON.parse(feedJson.textContent) : [];
  const teams = { SPSU: "SP Students' Union", MADC: 'MAD Club', SP: 'Singapore Poly', YCS: 'YCS Dream Big', SPDB: 'SP Dragon Boat' };
  let list = [], cur = 0, slide = 0, lastFocus = null;

  function openViewer(mode) {
    if (!viewer) return;
    lastFocus = document.activeElement;
    viewer.classList.toggle('viewer--image', mode === 'image');
    if (!viewer.open) viewer.showModal ? viewer.showModal() : viewer.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
  }
  function closeViewer() {
    $('video', vMedia)?.pause();
    if (viewer.open) viewer.close ? viewer.close() : viewer.removeAttribute('open');
  }
  viewer?.addEventListener('close', () => { document.documentElement.style.overflow = ''; vMedia.innerHTML = ''; lastFocus?.focus?.(); });
  viewer?.addEventListener('click', e => { if (e.target === viewer) closeViewer(); });
  $('[data-viewer-close]')?.addEventListener('click', closeViewer);

  const asset = p => base + p;
  function renderMedia() {
    const p = list[cur];
    if (p.type === 'reel') {
      vMedia.innerHTML = `<video src="${asset('/assets/video/feed/' + p.id + '.mp4')}" poster="${asset('/assets/img/feed/' + p.id + '-poster.jpg')}" controls playsinline autoplay></video>`;
      return;
    }
    const n = Math.max(1, p.slides || 1);
    vMedia.innerHTML = `<img src="${asset('/assets/img/feed/' + p.id + '-' + (slide + 1) + '.jpg')}" alt="${esc(p.title)}, slide ${slide + 1} of ${n}">` +
      (n > 1 ? `${slide > 0 ? '<button class="viewer__nav viewer__nav--prev" data-slide="-1" aria-label="Previous slide">‹</button>' : ''}${slide < n - 1 ? '<button class="viewer__nav viewer__nav--next" data-slide="1" aria-label="Next slide">›</button>' : ''}<div class="viewer__dots">${Array.from({ length: n }, (_, k) => `<i class="${k === slide ? 'is-on' : ''}"></i>`).join('')}</div>` : '');
  }
  function renderPost() {
    const p = list[cur];
    const format = p.type === 'reel' ? 'Reel' : p.slides > 1 ? `${p.slides}-slide post` : p.banner ? 'Banner' : 'Single post';
    vInfo.innerHTML = `
      <p class="mono soft">${esc(p.account)} · ${esc(p.date)}</p>
      <h2>${esc(p.title)}</h2>
      <div class="viewer__roles">${(p.roles || []).map(r => `<span>${esc(r)}</span>`).join('')}</div>
      <p class="soft">${esc(p.caption)}</p>
      <dl class="meta">
        <div><dt class="mono soft">Team</dt><dd>${esc(teams[p.team] || p.team)}</dd></div>
        <div><dt class="mono soft">Format</dt><dd>${format}</dd></div>
        <div><dt class="mono soft">Source</dt><dd>${p.instagram ? `<a class="link-accent" href="${esc(p.instagram)}" target="_blank" rel="noopener">View on Instagram ↗</a>` : 'Original Canva file'}</dd></div>
      </dl>
      <div class="viewer__step"><button type="button" data-post="-1">← Previous</button><span class="mono soft">${cur + 1} / ${list.length}</span><button type="button" data-post="1">Next →</button></div>`;
    renderMedia();
  }
  function showPost(i) { cur = (i + list.length) % list.length; slide = 0; renderPost(); }
  function moveSlide(d) {
    const p = list[cur], n = Math.max(1, p.slides || 1);
    if (p.type !== 'reel' && slide + d >= 0 && slide + d < n) { slide += d; renderMedia(); return true; }
    return false;
  }
  viewer?.addEventListener('click', e => {
    const s = e.target.closest('[data-slide]'); if (s) { moveSlide(+s.dataset.slide); return; }
    const p = e.target.closest('[data-post]'); if (p) { $('video', vMedia)?.pause(); showPost(cur + +p.dataset.post); }
  });
  document.addEventListener('keydown', e => {
    if (!viewer?.open || viewer.classList.contains('viewer--image') || !list.length) return;
    if (e.key === 'ArrowRight') { if (!moveSlide(1)) showPost(cur + 1); }
    if (e.key === 'ArrowLeft') { if (!moveSlide(-1)) showPost(cur - 1); }
  });
  // swipe between slides / posts on touch screens
  let sx = null;
  vMedia?.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  vMedia?.addEventListener('touchend', e => {
    if (sx == null || viewer.classList.contains('viewer--image')) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) < 40) return;
    const d = dx < 0 ? 1 : -1;
    if (!moveSlide(d)) showPost(cur + d);
  });

  // zoomable images on case studies
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    vMedia.innerHTML = `<img src="${b.dataset.zoom}" alt="${esc(b.dataset.alt)}">`;
    vInfo.innerHTML = '';
    openViewer('image');
  }));

  /* ---------- feed: filters, reels-only, show all ---------- */
  const feed = $('[data-feed]');
  if (feed) {
    const tiles = $$('.tile', feed);
    const moreBtn = $('[data-feed-more]');
    const reelsOnly = $('[data-feed-reels]');
    let team = 'all', expanded = false;
    function apply() {
      const filtered = team !== 'all' || reelsOnly.checked;
      feed.classList.toggle('is-collapsed', !expanded && !filtered);
      tiles.forEach(t => {
        const ok = (team === 'all' || t.dataset.team === team) && (!reelsOnly.checked || t.dataset.type === 'reel');
        t.hidden = !ok;
      });
      moreBtn.hidden = expanded || filtered;
      list = tiles.filter(t => !t.hidden && getComputedStyle(t).display !== 'none').map(t => posts[+t.dataset.index]);
    }
    $$('[data-team]', $('[data-feed-filters]')).forEach(b => b.addEventListener('click', () => {
      team = b.dataset.team;
      $$('[data-feed-filters] [data-team]').forEach(x => x.setAttribute('aria-pressed', x === b));
      apply();
    }));
    reelsOnly.addEventListener('change', apply);
    moreBtn.addEventListener('click', () => { expanded = true; moreBtn.setAttribute('aria-expanded', 'true'); apply(); });
    feed.addEventListener('click', e => {
      const btn = e.target.closest('[data-open-post]'); if (!btn) return;
      apply();
      const p = posts[+btn.dataset.openPost];
      cur = Math.max(0, list.indexOf(p)); slide = 0;
      renderPost(); openViewer('post');
    });
    feed.classList.add('is-collapsed');
    apply();
  }
})();
